import assert from "node:assert/strict";
import test from "node:test";
import {
  buildEurostatUrl,
  normalizeEurostatResponse,
} from "./eurostat-catalog-lib.mjs";

const config = {
  code: "test_dataset",
  expectedLabel: "Test dataset",
  dimensions: ["freq", "age", "geo", "time"],
  filters: { freq: "A" },
  geography: {
    kind: "eu-countries",
    codes: ["IT", "FR"],
    territoryLevel: "country",
  },
  frequency: "annual",
  indicator: {
    id: "test-indicator",
    name: "Test indicator",
    description: "Test source series.",
    unit: "persons",
  },
  notes: [],
};

function makeJsonStat() {
  return {
    class: "dataset",
    label: "Test dataset",
    updated: "2026-12-01T11:00:00+0100",
    id: ["freq", "age", "geo", "time"],
    size: [1, 2, 2, 2],
    dimension: {
      freq: {
        category: {
          index: { A: 0 },
          label: { A: "Annual" },
        },
      },
      age: {
        category: {
          index: { TOTAL: 0, Y15_24: 1 },
          label: { TOTAL: "Total", Y15_24: "15 to 24 years" },
        },
      },
      geo: {
        category: {
          index: { IT: 0, FR: 1 },
          label: { IT: "Italy", FR: "France" },
        },
      },
      time: {
        category: {
          index: { 2020: 0, 2021: 1 },
          label: { 2020: "2020", 2021: "2021" },
        },
      },
    },
    value: [10, null, 20, 21, 30, 31, 40, 41],
    status: { 4: "b" },
  };
}

test("normalizes multidimensional rows and keeps source status flags", () => {
  const dataset = normalizeEurostatResponse(makeJsonStat(), config, {
    retrievedAt: "2026-12-08T19:00:00.000Z",
    sourceUrl: "https://example.test/test_dataset?freq=A",
  });

  assert.equal(dataset.observations.length, 7);
  assert.deepEqual(dataset.observations[0], {
    indicatorId: "test-indicator",
    territoryId: "IT",
    period: "2020",
    value: 10,
    dimensions: { age: "TOTAL" },
  });
  assert.equal(
    dataset.observations.find(
      ({ territoryId, period, dimensions }) =>
        territoryId === "IT" &&
        period === "2020" &&
        dimensions?.age === "Y15_24",
    )?.status,
    "b",
  );
  assert.equal(dataset.metadata.sourceSelections.freq[0], "A");
  assert.equal(dataset.territories.length, 2);
});

test("builds repeated Eurostat query parameters for multi-category selections", () => {
  const url = buildEurostatUrl("demo_gind", {
    freq: "A",
    indic_de: ["JAN", "DEATH"],
  });

  assert.deepEqual(url.searchParams.getAll("indic_de"), ["JAN", "DEATH"]);
});

test("rejects a response with an unexpected source selection", () => {
  const data = makeJsonStat();
  data.dimension.freq.category.index = { Q: 0 };
  data.dimension.freq.category.label = { Q: "Quarterly" };

  assert.throws(
    () =>
      normalizeEurostatResponse(data, config, {
        retrievedAt: "2026-12-08T19:00:00.000Z",
        sourceUrl: "https://example.test/test_dataset?freq=A",
      }),
    /unexpected freq selection/,
  );
});
