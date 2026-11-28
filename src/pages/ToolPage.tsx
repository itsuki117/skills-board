import { ChevronRight, Terminal } from 'lucide-react';
import { useState } from 'react';
import { api, useFetch } from '../api';
import { DemoBanner, Status, ToolHeader } from '../components/Header';
import { Icon } from '../components/Icon';
import { CONFIG_EXAMPLE, Modal } from '../components/Modal';
import { href } from '../router';

export default function ToolPage({ toolId }: { toolId: string }) {
  const { data, loading, error } = useFetch(() => api.toolSkills(toolId), [toolId]);
  const [settings, setSettings] = useState(false);
  const tool = data?.tool;

  return (
    <div className="page">
      <ToolHeader backHref={href.home()} toolId={toolId} toolName={tool?.name ?? toolId}
        count={tool?.skillCount} onSettings={() => setSettings(true)} />
      <DemoBanner show={data?.demo} />
      <Status loading={loading} error={error} />

      {tool && (
        <div className="tool-layout">
          <aside className="dark-card summary-card">
            <Terminal size={34} strokeWidth={1.8} />
            <div>
              <h2>{tool.name}</h2>
              <p>開発のための<br />スキルボード</p>
            </div>
            <div className="summary-total">
              <span>総スキル数</span>
              <b>{tool.skillCount}</b>
            </div>
          </aside>

          {tool.skillCount === 0 ? (
            <div className="empty glass">
              <h3>スキルが見つかりません</h3>
              <p>次のフォルダの下に <code>*/SKILL.md</code> がありませんでした。</p>
              <ul>{tool.skillDirs.map((d) => <li key={d}><code>{d}</code></li>)}</ul>
              <p className="muted">場所が違う場合は右上の設定ボタンから変更方法を確認できます。</p>
            </div>
          ) : (
            <div className="category-grid">
              {data.categories.map((c) => (
                <a key={c.id} href={href.category(toolId, c.id)} className={`category-card glass ${c.count === 0 ? 'is-empty' : ''}`}>
                  <Icon name={c.icon} size={30} />
                  <div>
                    <strong>{c.name}</strong>
                    <span>{c.count} 件</span>
                  </div>
                  <ChevronRight size={20} className="chev" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {settings && tool && (
        <Modal title="読み込み設定" onClose={() => setSettings(false)}>
          <p>{tool.name} のスキルは次のフォルダから読み込んでいます。</p>
          <ul className="dir-list">
            {tool.skillDirs.map((d) => <li key={d}><code>{d}</code></li>)}
          </ul>
          <p>
            変更するにはリポジトリ直下の <code>skills-board.config.json</code> を編集します。
            カテゴリは SKILL.md の frontmatter に <code>category: 開発支援</code> のように書くか、
            <code>categoryOverrides</code> で指定できます。指定がなければ名前と説明文から自動で振り分けます。
          </p>
          <pre className="code-block">{CONFIG_EXAMPLE}</pre>
        </Modal>
      )}
    </div>
  );
}
