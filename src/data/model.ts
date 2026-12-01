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
}

export interface DatasetMetadata {
  source: string;
  sourceUrl: string;
  retrievedAt: string;
  sourceVersion?: string;
  edition?: string;
  methodologicalNotes: string[];
}

export interface NormalizedDataset {
  indicator: Indicator;
  territories: Territory[];
  metadata: DatasetMetadata;
  observations: Observation[];
}
