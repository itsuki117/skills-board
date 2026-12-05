import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { STATUS_LABELS, STATUSES } from '../../shared/catalog';
import { api, useFetch } from '../api';
import { ItemBadges } from '../components/Badges';
import { DemoBanner, Status, ToolHeader } from '../components/Header';
import { Icon } from '../components/Icon';
import { href } from '../router';
import type { CatalogStatus } from '../../shared/types';

type Filter = 'all' | 'skill' | 'catalog' | CatalogStatus;

export default function CategoryPage({ toolId, categoryId }: { toolId: string; categoryId: string }) {
  const { data, loading, error } = useFetch(() => api.toolSkills(toolId), [toolId]);
  const [filter, setFilter] = useState<Filter>('all');
  const category = data?.categories.find((c) => c.id === categoryId);
  const inCategory = data?.skills.filter((s) => s.category === categoryId) ?? [];
  const label = data?.tool.itemLabel ?? 'スキル';

  // 絞り込みボタンは、カテゴリ内に該当があるものだけ出す
  const hasSkill = inCategory.some((s) => s.source === 'skill');
  const hasCatalog = inCategory.some((s) => s.source === 'catalog');
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all' as Filter, label: 'すべて', count: inCategory.length },
    ...(hasSkill && hasCatalog
      ? [
          { id: 'skill' as Filter, label: 'スキル', count: inCategory.filter((s) => s.source === 'skill').length },
          { id: 'catalog' as Filter, label: 'カタログ', count: inCategory.filter((s) => s.source === 'catalog').length },
        ]
      : []),
    ...STATUSES.map((st) => ({ id: st as Filter, label: STATUS_LABELS[st], count: inCategory.filter((s) => s.status === st).length })),
  ].filter((f) => f.id === 'all' || f.count > 0);
  const showFilters = filters.length > 2 || (filters.length === 2 && filters[1].count < inCategory.length);

  const skills = inCategory.filter((s) =>
    filter === 'all' ? true : filter === 'skill' || filter === 'catalog' ? s.source === filter : s.status === filter,
  );

  return (
    <div className="page narrow">
      <ToolHeader backHref={href.tool(toolId)} toolId={toolId} toolName={data?.tool.name ?? toolId} toolIcon={data?.tool.icon} count={data?.tool.skillCount} />
      <DemoBanner show={data?.demo} />
      <Status loading={loading} error={error} />
      {data && !category && <p className="status error">カテゴリが見つかりません。</p>}

      {category && (
        <>
          <section className="dark-card hero">
            <Icon name={category.icon} size={64} strokeWidth={1.5} />
            <div className="hero-title">
              <h1>{category.name}</h1>
              <span>{category.nameEn}</span>
            </div>
            <div className="hero-count">
              <span>{label}数</span>
              <b>{category.count}<small> 件</small></b>
            </div>
          </section>
          <p className="category-desc">{category.description}</p>

          {showFilters && (
            <div className="filter-row" role="group" aria-label="絞り込み">
              {filters.map((f) => (
                <button key={f.id} className={`filter-chip ${filter === f.id ? 'is-active' : ''}`} onClick={() => setFilter(f.id)}>
                  {f.label} <span>{f.count}</span>
                </button>
              ))}
            </div>
          )}

          <ul className="skill-list">
            {skills.map((s) => (
              <li key={s.id}>
                <a href={href.skill(toolId, s.id)} className={`skill-row glass ${s.source === 'catalog' ? 'is-catalog' : ''}`}>
                  <Icon name={s.icon} size={30} />
                  <div className="skill-text">
                    <div className="skill-title">
                      <strong>{s.name}</strong>
                      <ItemBadges item={s} />
                    </div>
                    <span>{s.description || '説明なし'}</span>
                  </div>
                  <ChevronRight size={20} className="chev" />
                </a>
              </li>
            ))}
            {skills.length === 0 && <li className="muted">このカテゴリの{label}はまだありません。</li>}
          </ul>
        </>
      )}
    </div>
  );
}
