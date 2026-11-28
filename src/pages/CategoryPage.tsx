import { ChevronRight } from 'lucide-react';
import { api, useFetch } from '../api';
import { DemoBanner, Status, ToolHeader } from '../components/Header';
import { Icon } from '../components/Icon';
import { href } from '../router';

export default function CategoryPage({ toolId, categoryId }: { toolId: string; categoryId: string }) {
  const { data, loading, error } = useFetch(() => api.toolSkills(toolId), [toolId]);
  const category = data?.categories.find((c) => c.id === categoryId);
  const skills = data?.skills.filter((s) => s.category === categoryId) ?? [];

  return (
    <div className="page narrow">
      <ToolHeader backHref={href.tool(toolId)} toolId={toolId} toolName={data?.tool.name ?? toolId} count={data?.tool.skillCount} />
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
              <span>スキル数</span>
              <b>{category.count}<small> 件</small></b>
            </div>
          </section>
          <p className="category-desc">{category.description}</p>

          <ul className="skill-list">
            {skills.map((s) => (
              <li key={s.id}>
                <a href={href.skill(toolId, s.id)} className="skill-row glass">
                  <Icon name={s.icon} size={30} />
                  <div className="skill-text">
                    <strong>{s.name}</strong>
                    <span>{s.description || '説明なし'}</span>
                  </div>
                  <ChevronRight size={20} className="chev" />
                </a>
              </li>
            ))}
            {skills.length === 0 && <li className="muted">このカテゴリのスキルはまだありません。</li>}
          </ul>
        </>
      )}
    </div>
  );
}
