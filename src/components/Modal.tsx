import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="round-btn" onClick={onClose} aria-label="閉じる"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const CONFIG_EXAMPLE = `{
  "tools": [
    { "id": "claude-code", "skillDirs": ["~/.claude/skills"] },
    { "id": "codex", "skillDirs": ["~/.codex/skills"],
      "pluginDirs": ["~/.codex/plugins/cache"] },
    { "id": "gemini", "name": "Gemini CLI",
      "description": "ターミナルで動くAIエージェント",
      "skillDirs": ["~/.gemini/skills"] }
  ],
  "categoryOverrides": { "pdf": "docs" }
}`;
