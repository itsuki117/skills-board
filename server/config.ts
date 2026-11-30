import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface ToolConfig {
  id: string;
  name: string;
  description: string;
  skillDirs: string[];
  /**
   * プラグインキャッシュのフォルダ。配下を再帰して skills/<名前>/SKILL.md を拾う。
   * skillDirs と同名のスキルは skillDirs 側を優先する。
   */
  pluginDirs?: string[];
}

export interface BoardConfig {
  tools: ToolConfig[];
  /** スキルID → カテゴリID */
  categoryOverrides: Record<string, string>;
}

/** 既定のツール(仮定: スキルは各ツールのホーム直下 skills/<名前>/SKILL.md にある) */
export const DEFAULT_TOOLS: ToolConfig[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    description: 'プランニングから実装まで自律的な開発を支援',
    skillDirs: ['~/.claude/skills'],
  },
  {
    id: 'codex',
    name: 'Codex',
    description: 'コード生成と開発支援に特化',
    skillDirs: ['~/.codex/skills'],
    pluginDirs: ['~/.codex/plugins/cache'],
  },
];

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const CONFIG_PATH = path.join(ROOT, 'skills-board.config.json');
export const DEMO = process.env.SKILLS_BOARD_DEMO === '1';

export function expandHome(p: string): string {
  if (p === '~') return os.homedir();
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return path.resolve(ROOT, p);
}

export function loadConfig(): BoardConfig {
  let user: Partial<BoardConfig> & { tools?: Partial<ToolConfig>[] } = {};
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      user = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    } catch (e) {
      console.warn(`[skills-board] ${CONFIG_PATH} を読めませんでした:`, e);
    }
  }

  // 既定ツールに設定ファイルの内容を上書き・追加する
  const tools = DEFAULT_TOOLS.map((t) => ({ ...t }));
  for (const t of user.tools ?? []) {
    if (!t.id) continue;
    const existing = tools.find((x) => x.id === t.id);
    if (existing) Object.assign(existing, t);
    else tools.push({ id: t.id, name: t.name ?? t.id, description: t.description ?? '', skillDirs: t.skillDirs ?? [], pluginDirs: t.pluginDirs ?? [] });
  }

  if (DEMO) {
    for (const t of tools) {
      t.skillDirs = [path.join(ROOT, 'examples', t.id)];
      t.pluginDirs = [path.join(ROOT, 'examples', 'plugins', t.id)];
    }
  }

  return { tools, categoryOverrides: user.categoryOverrides ?? {} };
}
