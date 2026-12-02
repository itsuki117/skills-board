import { ArrowLeft, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { ToolLogo } from './ToolLogo';

export function MySkills({ count }: { count: number | undefined }) {
  return (
    <span className="my-skills">
      My Skills <b>{count ?? '–'}</b>
    </span>
  );
}

export function ToolHeader(props: {
  backHref: string;
  toolId: string;
  toolName: string;
  toolIcon?: string;
  count?: number;
  onSettings?: () => void;
  extra?: ReactNode;
}) {
  return (
    <header className="tool-header">
      <a className="round-btn" href={props.backHref} aria-label="戻る">
        <ArrowLeft size={20} />
      </a>
      <ToolLogo toolId={props.toolId} name={props.toolName} icon={props.toolIcon} size={40} />
      <div className="tool-header-title">
        <strong>{props.toolName}</strong>
        <span>Skill Board</span>
      </div>
      <div className="spacer" />
      {props.extra}
      <MySkills count={props.count} />
      {props.onSettings && (
        <button className="round-btn" onClick={props.onSettings} aria-label="設定">
          <Settings size={20} />
        </button>
      )}
    </header>
  );
}

export function DemoBanner({ show }: { show?: boolean }) {
  if (!show) return null;
  return <div className="demo-banner">サンプルデータを表示中です(npm run demo)。実際のスキルを見るには npm run dev で起動してください。</div>;
}

export function Status({ loading, error }: { loading: boolean; error?: string }) {
  if (loading) return <p className="status">読み込み中…</p>;
  if (error) return <p className="status error">読み込めませんでした: {error}</p>;
  return null;
}
