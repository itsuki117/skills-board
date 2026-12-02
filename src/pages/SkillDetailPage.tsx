import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, useFetch } from '../api';
import { ItemBadges } from '../components/Badges';
import { DemoBanner, Status, ToolHeader } from '../components/Header';
import { Icon } from '../components/Icon';
import { href } from '../router';

/** 上部で別表示するので、その他の frontmatter 一覧からは除く項目 */
const SHOWN_KEYS = new Set(['name', 'description', 'icon', 'category']);

/** 外部リンクは新しいタブで開く */
const mdComponents: Components = {
  a: ({ href: url, children, ...rest }) => {
    const external = !!url && /^https?:\/\//.test(url);
    return (
      <a href={url} {...rest} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {children}
        {external && <ExternalLink size={12} className="md-ext" />}
      </a>
    );
  },
};

function formatValue(v: unknown): string {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(formatValue).join(', ');
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

function CopyPath({ path }: { path: string }) {
  const [done, setDone] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(path).then(() => {
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    });
  };
  return (
    <div className="detail-path">
      <code title={path}>{path}</code>
      <button className="icon-btn" onClick={copy} aria-label="パスをコピー" title="パスをコピー">
        {done ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </div>
  );
}

export default function SkillDetailPage({ toolId, skillId }: { toolId: string; skillId: string }) {
  const { data: skill, loading, error } = useFetch(() => api.skill(toolId, skillId), [toolId, skillId]);
  // ヘッダーのツール名・件数とカテゴリ名のために一覧も取る(失敗しても詳細は表示する)
  const { data: list } = useFetch(() => api.toolSkills(toolId), [toolId]);

  const category = skill && list?.categories.find((c) => c.id === skill.category);
  const back = skill ? href.category(toolId, skill.category) : href.tool(toolId);
  const extras = skill
    ? Object.entries(skill.frontmatter ?? {}).filter(([k, v]) => !SHOWN_KEYS.has(k) && formatValue(v) !== '')
    : [];

  return (
    <div className="page narrow">
      <ToolHeader backHref={back} toolId={toolId} toolName={list?.tool.name ?? toolId} toolIcon={list?.tool.icon} count={list?.tool.skillCount} />
      <DemoBanner show={list?.demo} />
      <Status loading={loading} error={error} />

      {skill && (
        <>
          <section className="dark-card detail-hero">
            <Icon name={skill.icon} size={56} strokeWidth={1.5} />
            <div className="detail-hero-text">
              <div className="detail-chips">
                {category && (
                  <a className="detail-chip" href={href.category(toolId, category.id)}>
                    {category.name}
                  </a>
                )}
                <ItemBadges item={skill} onDark />
              </div>
              <h1>{skill.name}</h1>
              <p>{skill.description || '説明なし'}</p>
            </div>
          </section>

          <section className="glass detail-meta">
            {skill.url && (
              <a className="detail-link" href={skill.url} target="_blank" rel="noreferrer">
                <ExternalLink size={16} />
                <span>{skill.url}</span>
              </a>
            )}
            {skill.path ? (
              <CopyPath path={skill.path} />
            ) : (
              <p className="muted detail-note">catalog.json の手動エントリです(SKILL.md はありません)。</p>
            )}
            {extras.length > 0 && (
              <dl className="detail-fm">
                {extras.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{formatValue(v)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <article className="glass markdown">
            {skill.body.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                {skill.body}
              </ReactMarkdown>
            ) : (
              <p className="muted">{skill.source === 'catalog' ? 'メモはありません(catalog.json の note に書けます)。' : '本文はありません。'}</p>
            )}
          </article>
        </>
      )}
    </div>
  );
}
