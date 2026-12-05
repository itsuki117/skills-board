import { ArrowRight, Plus, User } from 'lucide-react';
import { useState } from 'react';
import { api, useFetch } from '../api';
import { DemoBanner, Status } from '../components/Header';
import { CONFIG_EXAMPLE, Modal } from '../components/Modal';
import { ToolLogo } from '../components/ToolLogo';
import { href } from '../router';

export default function HomePage() {
  const { data, loading, error } = useFetch(api.tools, []);
  const [adding, setAdding] = useState(false);

  return (
    <div className="page home">
      <div className="home-bg" aria-hidden />
      <div className="home-top">
        <span className="my-skills">
          <User size={16} /> My Skills <b>{data?.totalSkills ?? '–'}</b>
        </span>
      </div>
      <DemoBanner show={data?.demo} />
      <h1 className="home-title">AI Development Hub</h1>
      <p className="home-sub">AIツールを選んで、開発スキルを整理・管理</p>
      <Status loading={loading} error={error} />

      <div className="tool-cards">
        {data?.tools.map((t, i) => (
          <a key={t.id} href={href.tool(t.id)} className={`tool-card glass tone-${i % 2 === 0 ? 'warm' : 'cool'}`}>
            <ToolLogo toolId={t.id} name={t.name} icon={t.icon} size={52} />
            <h2>{t.name}</h2>
            <p>{t.description}</p>
            <div className="tool-card-foot">
              <span className="tool-count">
                {t.available ? `${t.skillCount} ${t.itemLabel}` : 'フォルダなし'}
                {t.catalogCount > 0 && t.catalogCount < t.skillCount && <small>(うちカタログ {t.catalogCount})</small>}
              </span>
              <span className="arrow-btn"><ArrowRight size={18} /></span>
            </div>
          </a>
        ))}
        <button className="tool-card add-card glass" onClick={() => setAdding(true)}>
          <span className="plus"><Plus size={26} /></span>
          <h3>AIを追加</h3>
          <p>他のAIツールも<br />連携して管理</p>
        </button>
      </div>

      {adding && (
        <Modal title="AIツールを追加" onClose={() => setAdding(false)}>
          <p>
            リポジトリ直下に <code>skills-board.config.json</code> を作り、<code>tools</code> にツールとスキルフォルダを書きます。
            保存したらページを再読み込みしてください。
          </p>
          <pre className="code-block">{CONFIG_EXAMPLE}</pre>
          <p className="muted">各フォルダの下にある <code>*/SKILL.md</code> をスキルとして読み込みます。</p>
          <p>
            SKILL.md の無いツールやプラグイン(Blender のアドオンなど)は、リポジトリ直下の <code>catalog.json</code> に
            ツールと項目を書くと、同じボードに並びます。
          </p>
        </Modal>
      )}
    </div>
  );
}
