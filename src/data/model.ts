export type NativeFrequency = "annual" | "quarterly";

export type ReferencePeriod =
  | `${number}`
  | `${number}-Q${1 | 2 | 3 | 4}`;

export type TerritoryLevel =
  | "country"
  | "macro-area"
  | "region"
  | "autonomous-province";

export interface Indicator {
  id: string;
  name: string;
  description: string;
  unit: string;
  source: string;
  nativeFrequency: NativeFrequency;
}

export interface Territory {
  id: string;
  name: string;
  level: TerritoryLevel;
  parentTerritoryId?: string;
}

export interface Observation {
  indicatorId: string;
  territoryId: string;
  period: ReferencePeriod;
  value: number;
  dimensions?: Record<string, string>;
  status?: string;
}

export interface DatasetMetadata {
  source: string;
  sourceUrl: string;
  retrievedAt: string;
  sourceVersion?: string;
  edition?: string;
  sourceLabel?: string;
  sourceSelections?: Record<string, string[]>;
  dimensionLabels?: Record<string, Record<string, string>>;
  methodologicalNotes: string[];
}

export interface NormalizedDataset {
  indicator: Indicator;
  territories: Territory[];
  metadata: DatasetMetadata;
  observations: Observation[];
}

export function isNormalizedDataset(
  value: unknown,
): value is NormalizedDataset {
  if (!isRecord(value) || !isRecord(value.indicator) || !isRecord(value.metadata)) {
    return false;
  }

  const { indicator, metadata } = value;
  if (
    !isString(indicator.id) ||
    !isString(indicator.name) ||
    !isString(indicator.description) ||
    !isString(indicator.unit) ||
    !isString(indicator.source) ||
    (indicator.nativeFrequency !== "annual" &&
      indicator.nativeFrequency !== "quarterly") ||
    !isString(metadata.source) ||
    !isString(metadata.sourceUrl) ||
    !isString(metadata.retrievedAt) ||
    (metadata.sourceVersion !== undefined &&
      !isString(metadata.sourceVersion)) ||
    (metadata.edition !== undefined && !isString(metadata.edition)) ||
    (metadata.sourceLabel !== undefined && !isString(metadata.sourceLabel)) ||
    (metadata.sourceSelections !== undefined &&
      !isStringArrayRecord(metadata.sourceSelections)) ||
    (metadata.dimensionLabels !== undefined &&
      !isStringRecordRecord(metadata.dimensionLabels)) ||
    !Array.isArray(metadata.methodologicalNotes) ||
    !metadata.methodologicalNotes.every(isString) ||
    !Array.isArray(value.territories) ||
    !Array.isArray(value.observations)
  ) {
    return false;
  }

  const territoryIds = new Set<string>();
  for (const territory of value.territories) {
    if (
      !isRecord(territory) ||
      !isString(territory.id) ||
      !isString(territory.name) ||
      !isTerritoryLevel(territory.level) ||
      territoryIds.has(territory.id)
    ) {
      return false;
    }
    territoryIds.add(territory.id);
  }

  if (
    value.territories.some(
      (territory) =>
        isRecord(territory) &&
        territory.parentTerritoryId !== undefined &&
        (typeof territory.parentTerritoryId !== "string" ||
          !territoryIds.has(territory.parentTerritoryId)),
    )
  ) {
    return false;
  }

  const observationKeys = new Set<string>();
  for (const observation of value.observations) {
    if (
      !isRecord(observation) ||
      observation.indicatorId !== indicator.id ||
      !isString(observation.territoryId) ||
      !territoryIds.has(observation.territoryId) ||
      !isString(observation.period) ||
      !isValidPeriod(observation.period, indicator.nativeFrequency) ||
      typeof observation.value !== "number" ||
      !Number.isFinite(observation.value) ||
      (observation.status !== undefined && !isString(observation.status)) ||
      (observation.dimensions !== undefined &&
        !isStringRecord(observation.dimensions))
    ) {
      return false;
    }

    const dimensions = observation.dimensions ?? {};
    const dimensionKey = Object.entries(dimensions)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([id, code]) => `${id}=${code}`)
      .join(",");
    const key = `${observation.territoryId}:${observation.period}:${dimensionKey}`;
    if (observationKeys.has(key)) {
      return false;
    }
    observationKeys.add(key);
  }

  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    isRecord(value) &&
    Object.values(value).every(isString)
  );
}

function isStringArrayRecord(
  value: unknown,
): value is Record<string, string[]> {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (item) => Array.isArray(item) && item.length > 0 && item.every(isString),
    )
  );
}

function isStringRecordRecord(
  value: unknown,
): value is Record<string, Record<string, string>> {
  return isRecord(value) && Object.values(value).every(isStringRecord);
}

function isTerritoryLevel(value: unknown): value is TerritoryLevel {
  return (
    value === "country" ||
    value === "macro-area" ||
    value === "region" ||
    value === "autonomous-province"
  );
}

function isValidPeriod(
  value: string,
  frequency: NativeFrequency,
): value is ReferencePeriod {
  return frequency === "annual"
    ? /^\d{4}$/.test(value)
    : /^\d{4}-Q[1-4]$/.test(value);
}
