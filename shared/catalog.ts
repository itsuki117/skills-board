import type { CatalogStatus } from './types';

export const STATUS_LABELS: Record<CatalogStatus, string> = {
  installed: '導入済み',
  want: '試したい',
  reference: '参考',
};

export const STATUSES = Object.keys(STATUS_LABELS) as CatalogStatus[];

/** 'installed' / '導入済み' のどちらでも受け付ける */
export function parseStatus(v: unknown): CatalogStatus | undefined {
  if (typeof v !== 'string') return undefined;
  const t = v.trim();
  return STATUSES.find((s) => s === t || STATUS_LABELS[s] === t);
}
