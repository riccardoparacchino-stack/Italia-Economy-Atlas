const apiBase =
  "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";

export function buildEurostatUrl(code, filters) {
  const url = new URL(code, apiBase);
  for (const [dimension, selection] of Object.entries(filters)) {
    for (const value of asArray(selection)) {
      url.searchParams.append(dimension, value);
    }
  }
  url.searchParams.set("lang", "en");
  return url;
}

export function normalizeEurostatResponse(
  jsonStat,
  config,
  { retrievedAt, sourceUrl },
) {
  validateJsonStatHeader(jsonStat, config);

  const indexes = Object.fromEntries(
    config.dimensions.map((id) => [
      id,
      getCategoryIndexes(jsonStat.dimension?.[id], id, config.code),
    ]),
  );
  const labels = Object.fromEntries(
    config.dimensions.map((id) => [
      id,
      getCategoryLabels(jsonStat.dimension?.[id], indexes[id], id, config.code),
    ]),
  );
  validateSelections(jsonStat, config, indexes, labels);

  const geoCodes = [...indexes.geo.entries()]
    .sort((left, right) => left[1] - right[1])
    .map(([code]) => code)
    .filter((code) => isIncludedGeography(code, config.geography));
  if (geoCodes.length === 0) {
    throw new Error(`${config.code} returned no geographies in the requested scope`);
  }

  const periods = [...indexes.time.entries()]
    .sort((left, right) => left[1] - right[1])
    .map(([period]) => period);
  if (periods.some((period) => !isValidPeriod(period, config.frequency))) {
    throw new Error(`${config.code} returned a period outside ${config.frequency} frequency`);
  }

  const variableDimensions = config.dimensions.filter(
    (id) =>
      id !== "freq" &&
      id !== "geo" &&
      id !== "time" &&
      (config.filters[id] === undefined || Array.isArray(config.filters[id])),
  );
  const variableCategories = variableDimensions.map((id) =>
    [...indexes[id].entries()]
      .sort((left, right) => left[1] - right[1])
      .map(([code]) => code),
  );
  const observations = [];
  const observedGeographies = new Map();
  const coverageByPeriod = new Map(periods.map((period) => [period, new Set()]));
  const variableSelections = cartesianProduct(variableCategories);

  for (const geo of geoCodes) {
    for (const period of periods) {
      for (const selection of variableSelections) {
        const dimensions = Object.fromEntries(
          variableDimensions.map((id, index) => [id, selection[index]]),
        );
        const coordinates = config.dimensions.map((id) => {
          if (id === "geo") return indexes.geo.get(geo);
          if (id === "time") return indexes.time.get(period);
          if (Object.hasOwn(dimensions, id)) {
            return indexes[id].get(dimensions[id]);
          }
          const fixedSelection = config.filters[id];
          return indexes[id].get(asArray(fixedSelection)[0]);
        });
        if (coordinates.some((position) => position === undefined)) {
          throw new Error(`${config.code} has an invalid JSON-stat coordinate`);
        }

        const flatIndex = coordinates.reduce(
          (index, position, dimensionIndex) =>
            index * jsonStat.size[dimensionIndex] + position,
          0,
        );
        const value = getValue(jsonStat.value, flatIndex);
        if (value === undefined || value === null) continue;
        if (typeof value !== "number" || !Number.isFinite(value)) {
          throw new Error(`${config.code} returned a non-finite value`);
        }

        const observation = {
          indicatorId: config.indicator.id,
          territoryId: geo,
          period,
          value,
        };
        if (Object.keys(dimensions).length > 0) {
          observation.dimensions = dimensions;
        }
        const status = getValue(jsonStat.status, flatIndex);
        if (typeof status === "string" && status.length > 0) {
          observation.status = status;
        }
        observations.push(observation);
        observedGeographies.set(geo, labels.geo[geo]);
        coverageByPeriod.get(period).add(geo);
      }
    }
  }

  if (observations.length === 0) {
    throw new Error(`${config.code} returned no numeric observations in the requested scope`);
  }

  const territories = [...observedGeographies.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([id, name]) => ({
      id,
      name,
      level: config.geography.territoryLevel,
    }));
  const selectionLabels = Object.fromEntries(
    config.dimensions
      .filter((id) => id !== "geo" && id !== "time")
      .map((id) => [
        id,
        Object.fromEntries(
          [...indexes[id].entries()].map(([code]) => [code, labels[id][code]]),
        ),
      ]),
  );
  const expectedGeographyCount =
    config.geography.kind === "eu-countries"
      ? config.geography.codes.length
      : territories.length;
  const coverageByPeriodNote = periods
    .map(
      (period) =>
        `${period}=${coverageByPeriod.get(period).size}/${expectedGeographyCount}`,
    )
    .join(", ");
  const geographyLabel =
    config.geography.kind === "eu-countries"
      ? `${config.geography.codes.length} EU countries`
      : `${config.geography.kind.replace("eu-", "EU ")} source geographies`;
  const methodologicalNotes = [
    `Eurostat dataset ${config.code}; source data updated ${jsonStat.updated}.`,
    `Dataset label: ${jsonStat.label}.`,
    `Geography selection: ${geographyLabel}; territory labels and codes are retained as returned by Eurostat.`,
    `Selected source categories: ${formatSelections(config.filters)}.`,
    `Observed coverage: ${territories.length} territories, ${observations.length} numeric observations, ${periods[0]}–${periods.at(-1)}.`,
    `Period coverage counts territories with at least one numeric observation, not every dimensional series: ${coverageByPeriodNote}.`,
    ...config.notes,
    "Only numeric source observations are included. Missing observations remain absent and are never replaced with zero.",
    "Eurostat status flags are retained on individual observations when supplied.",
  ];

  const dataset = {
    indicator: {
      ...config.indicator,
      source: "Eurostat",
      nativeFrequency: config.frequency,
    },
    territories,
    metadata: {
      source: `Eurostat Statistics API, dataset ${config.code}`,
      sourceUrl,
      retrievedAt,
      sourceVersion: jsonStat.updated,
      ...(config.geography.edition ? { edition: config.geography.edition } : {}),
      sourceLabel: jsonStat.label,
      sourceSelections: Object.fromEntries(
        Object.entries(config.filters).map(([id, selection]) => [
          id,
          asArray(selection),
        ]),
      ),
      dimensionLabels: selectionLabels,
      methodologicalNotes,
    },
    observations,
  };
  validateNormalizedOutput(dataset, config);
  return dataset;
}

export function comparableSnapshot(dataset) {
  const metadata = { ...dataset.metadata };
  delete metadata.retrievedAt;
  return JSON.stringify({ ...dataset, metadata });
}

function validateJsonStatHeader(data, config) {
  if (
    data?.class !== "dataset" ||
    data.label !== config.expectedLabel ||
    typeof data.updated !== "string" ||
    Number.isNaN(Date.parse(data.updated)) ||
    !Array.isArray(data.id) ||
    !Array.isArray(data.size) ||
    data.id.length !== config.dimensions.length ||
    config.dimensions.some((id, index) => data.id[index] !== id) ||
    data.size.length !== config.dimensions.length ||
    data.size.some((size) => !Number.isInteger(size) || size < 1)
  ) {
    throw new Error(`${config.code} returned unexpected identity or dimensions`);
  }
}

function validateSelections(jsonStat, config, indexes, labels) {
  if (
    jsonStat.size.some(
      (size, dimensionIndex) =>
        size !== indexes[jsonStat.id[dimensionIndex]].size,
    )
  ) {
    throw new Error(`${config.code} returned inconsistent dimension sizes`);
  }
  for (const [dimension, selection] of Object.entries(config.filters)) {
    const expected = asArray(selection);
    const actual = indexes[dimension];
    if (
      !actual ||
      actual.size !== expected.length ||
      expected.some((code) => !actual.has(code) || !labels[dimension][code])
    ) {
      throw new Error(`${config.code} returned an unexpected ${dimension} selection`);
    }
  }
}

function getCategoryIndexes(dimension, id, code) {
  const rawIndex = dimension?.category?.index;
  const entries = Array.isArray(rawIndex)
    ? rawIndex.map((value, index) => [value, index])
    : rawIndex && typeof rawIndex === "object"
      ? Object.entries(rawIndex).map(([value, index]) => [value, Number(index)])
      : [];
  const indexes = new Map(entries);
  if (
    indexes.size === 0 ||
    [...indexes.values()].some(
      (index) =>
        !Number.isInteger(index) || index < 0 || index >= indexes.size,
    ) ||
    new Set(indexes.values()).size !== indexes.size
  ) {
    throw new Error(`${code} has invalid ${id} categories`);
  }
  return indexes;
}

function getCategoryLabels(dimension, indexes, id, code) {
  const rawLabels = dimension?.category?.label;
  const labels = {};
  for (const [category, index] of indexes) {
    const label = Array.isArray(rawLabels)
      ? rawLabels[index]
      : rawLabels?.[category];
    if (typeof label !== "string" || label.length === 0) {
      throw new Error(`${code} is missing the ${id} label for ${category}`);
    }
    labels[category] = label;
  }
  return labels;
}

function isIncludedGeography(code, geography) {
  if (geography.kind === "eu-countries") {
    return geography.codes.includes(code);
  }
  if (!geography.countries.some((country) => code.startsWith(country))) {
    return false;
  }
  const expectedLength = geography.kind === "eu-nuts2" ? 4 : 5;
  return code.length === expectedLength && /^[A-Z0-9]+$/.test(code);
}

function isValidPeriod(period, frequency) {
  return frequency === "annual"
    ? /^\d{4}$/.test(period)
    : /^\d{4}-Q[1-4]$/.test(period);
}

function getValue(values, index) {
  if (Array.isArray(values)) return values[index];
  if (values && typeof values === "object") return values[String(index)];
  return undefined;
}

function cartesianProduct(categories) {
  if (categories.length === 0) return [[]];
  return categories.reduce(
    (rows, values) => rows.flatMap((row) => values.map((value) => [...row, value])),
    [[]],
  );
}

function asArray(value) {
  return Array.isArray(value) ? value : [value];
}

function formatSelections(filters) {
  return Object.entries(filters)
    .map(([id, selection]) => `${id}=${asArray(selection).join("|")}`)
    .join(", ");
}

function validateNormalizedOutput(dataset, config) {
  const territoryIds = new Set(dataset.territories.map(({ id }) => id));
  const observationKeys = new Set();
  if (
    dataset.indicator.id !== config.indicator.id ||
    dataset.indicator.nativeFrequency !== config.frequency ||
    territoryIds.size !== dataset.territories.length
  ) {
    throw new Error(`${config.code} output failed normalized header validation`);
  }
  for (const observation of dataset.observations) {
    const dimensions = observation.dimensions ?? {};
    const dimensionKey = Object.entries(dimensions)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, value]) => `${id}=${value}`)
      .join(",");
    const key = `${observation.territoryId}:${observation.period}:${dimensionKey}`;
    if (
      !territoryIds.has(observation.territoryId) ||
      !isValidPeriod(observation.period, config.frequency) ||
      !Number.isFinite(observation.value) ||
      (observation.status !== undefined && typeof observation.status !== "string") ||
      observationKeys.has(key)
    ) {
      throw new Error(`${config.code} output has an invalid or duplicate observation`);
    }
    observationKeys.add(key);
  }
}
