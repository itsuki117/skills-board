import { BookMarked } from 'lucide-react';
import { STATUS_LABELS } from '../../shared/catalog';
import type { SkillSummary } from '../types';

/** カタログ項目かどうかとステータスを小さなバッジで出す */
export function ItemBadges({ item, onDark = false }: { item: Pick<SkillSummary, 'source' | 'status'>; onDark?: boolean }) {
  if (item.source !== 'catalog' && !item.status) return null;
  return (
    <span className={`badges ${onDark ? 'on-dark' : ''}`}>
      {item.source === 'catalog' && (
        <span className="badge badge-catalog" title="catalog.json の手動エントリ(SKILL.md なし)">
          <BookMarked size={12} /> カタログ
        </span>
      )}
      {item.status && <span className={`badge status-${item.status}`}>{STATUS_LABELS[item.status]}</span>}
    </span>
  );
}
