import { isNormalizedDataset, type NormalizedDataset } from '@/data/model'

export function resolveDataUrl(filename: string) {
  return new URL(`data/${filename}`, document.baseURI).toString()
}

export async function loadNormalizedDataset(
  filename: string,
  expectedIndicatorId?: string,
  signal?: AbortSignal,
): Promise<NormalizedDataset> {
  const response = await fetch(resolveDataUrl(filename), { signal })
  if (!response.ok) {
    throw new Error(`Caricamento di ${filename} non riuscito (HTTP ${response.status}).`)
  }

  const payload: unknown = await response.json()
  if (
    !isNormalizedDataset(payload) ||
    (expectedIndicatorId !== undefined && payload.indicator.id !== expectedIndicatorId)
  ) {
    throw new Error(`Il file ${filename} non corrisponde al dataset atteso.`)
  }

  return payload
}
