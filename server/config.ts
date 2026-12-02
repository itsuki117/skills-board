import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { CategoryDef } from '../shared/categories';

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
  /** 一覧での呼び方。既定は「スキル」 */
  itemLabel?: string;
  /** ロゴに使う lucide アイコン名 */
  icon?: string;
  /** このツール専用のカテゴリ(指定すると既定の6カテゴリの代わりに使う) */
  categories?: CategoryDef[];
  /** 既定(または categories)のカテゴリに足すカテゴリ */
  extraCategories?: CategoryDef[];
}

/** catalog.json の手動エントリ(SKILL.md が無いツール・プラグイン・アセットなど) */
export interface CatalogItem {
  /** 表示先のツールID(claude-code / codex / blender など) */
  tool: string;
  /** 省略時は name から作る */
  id?: string;
  name: string;
  description?: string;
  /** カテゴリID か カテゴリ名。省略時は名前と説明文から自動 */
  category?: string;
  /** installed / want / reference(導入済み / 試したい / 参考 でも可) */
  status?: string;
  url?: string;
  /** 詳細画面に出すメモ(Markdown) */
  note?: string;
  icon?: string;
  /** 同じツールにこのフォルダ名のスキルがあれば、別項目にせずそのスキルに status/url を付ける */
  skill?: string;
}

interface CatalogFile {
  tools?: Partial<ToolConfig>[];
  items?: CatalogItem[];
}

export interface BoardConfig {
  tools: ToolConfig[];
  catalog: CatalogItem[];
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
export const DEFAULT_CATALOG_PATH = path.join(ROOT, 'catalog.json');
export const DEMO = process.env.SKILLS_BOARD_DEMO === '1';

export function expandHome(p: string): string {
  if (p === '~') return os.homedir();
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return path.resolve(ROOT, p);
}

function readJson<T>(file: string): T | undefined {
  if (!fs.existsSync(file)) return undefined;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  } catch (e) {
    console.warn(`[skills-board] ${file} を読めませんでした:`, e);
    return undefined;
  }
}

function mergeTools(tools: ToolConfig[], add: Partial<ToolConfig>[] | undefined) {
  for (const t of add ?? []) {
    if (!t.id) continue;
    const existing = tools.find((x) => x.id === t.id);
    if (existing) Object.assign(existing, t);
    else tools.push({ ...t, id: t.id, name: t.name ?? t.id, description: t.description ?? '', skillDirs: t.skillDirs ?? [], pluginDirs: t.pluginDirs ?? [] });
  }
}

export function loadConfig(): BoardConfig {
  const user = readJson<{ tools?: Partial<ToolConfig>[]; categoryOverrides?: Record<string, string>; catalogFiles?: string[] }>(CONFIG_PATH) ?? {};

  // 既定ツール ← catalog.json のツール ← 設定ファイルのツール の順に上書き・追加する
  const tools = DEFAULT_TOOLS.map((t) => ({ ...t }));
  const catalogFiles = user.catalogFiles?.map(expandHome) ?? [DEFAULT_CATALOG_PATH];
  const catalog: CatalogItem[] = [];
  for (const file of catalogFiles) {
    const c = readJson<CatalogFile>(file);
    if (!c) continue;
    mergeTools(tools, c.tools);
    catalog.push(...(c.items ?? []).filter((i) => i && i.tool && i.name));
  }
  mergeTools(tools, user.tools);

  if (DEMO) {
    for (const t of tools) {
      if (!t.skillDirs.length && !t.pluginDirs?.length) continue; // カタログだけのツール
      t.skillDirs = [path.join(ROOT, 'examples', t.id)];
      t.pluginDirs = [path.join(ROOT, 'examples', 'plugins', t.id)];
    }
  }

  return { tools, catalog, categoryOverrides: user.categoryOverrides ?? {} };
}
