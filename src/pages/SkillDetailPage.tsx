// 仮の詳細画面。Markdown 表示などの本実装は別スレッドで差し替える予定。
import { api, useFetch } from '../api';
import { Status, ToolHeader } from '../components/Header';
import { href } from '../router';

export default function SkillDetailPage({ toolId, skillId }: { toolId: string; skillId: string }) {
  const { data: skill, loading, error } = useFetch(() => api.skill(toolId, skillId), [toolId, skillId]);
  const back = skill ? href.category(toolId, skill.category) : href.tool(toolId);

  return (
    <div className="page narrow">
      <ToolHeader backHref={back} toolId={toolId} toolName={toolId} />
      <Status loading={loading} error={error} />
      {skill && (
        <article className="glass detail">
          <h1>{skill.name}</h1>
          <p>{skill.description}</p>
          <p className="muted"><code>{skill.path}</code></p>
          <pre className="code-block">{skill.body}</pre>
        </article>
      )}
    </div>
  );
}
