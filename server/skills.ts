import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { ALL_CATEGORIES, CATEGORIES, OTHER_CATEGORY } from '../shared/categories';
import type { CategoryInfo, Skill, SkillSummary, Tool } from '../shared/types';
import { expandHome, loadConfig, type ToolConfig } from './config';

const MAX_DEPTH = 4;

/** dir 以下の SKILL.md を探す(隠しフォルダと node_modules は除く) */
function findSkillFiles(dir: string, depth = 0): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  const own = entries.find((e) => e.isFile() && e.name === 'SKILL.md');
  if (own && depth > 0) {
    out.push(path.join(dir, own.name));
    return out; // スキルフォルダの中はそれ以上潜らない
  }
  if (depth >= MAX_DEPTH) return out;
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    let isDir = e.isDirectory();
    if (e.isSymbolicLink()) {
      try { isDir = fs.statSync(full).isDirectory(); } catch { isDir = false; }
    }
    if (isDir) out.push(...findSkillFiles(full, depth + 1));
  }
  return out;
}

const PLUGIN_MAX_DEPTH = 8;

/** プラグインキャッシュ以下の `skills/<名前>/SKILL.md` を探す(例: openai-curated-remote/<plugin>/skills/<名前>/SKILL.md) */
function findPluginSkillFiles(dir: string, depth = 0): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const out: string[] = [];
  if (depth > 1 && path.basename(path.dirname(dir)) === 'skills' && entries.some((e) => e.isFile() && e.name === 'SKILL.md')) {
    out.push(path.join(dir, 'SKILL.md'));
    return out;
  }
  if (depth >= PLUGIN_MAX_DEPTH) return out;
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    let isDir = e.isDirectory();
    if (e.isSymbolicLink()) {
      try { isDir = fs.statSync(full).isDirectory(); } catch { isDir = false; }
    }
    if (isDir) out.push(...findPluginSkillFiles(full, depth + 1));
  }
  return out;
}

const ASCII = /^[\x00-\x7f]+$/;

function keywordHits(text: string, keywords: string[]): number {
  let hits = 0;
  for (const k of keywords) {
    if (ASCII.test(k)) {
      const re = new RegExp(`(^|[^a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?([^a-z0-9]|$)`, 'i');
      if (re.test(text)) hits++;
    } else if (text.includes(k)) hits++;
  }
  return hits;
}

function resolveCategory(id: string, name: string, description: string, fm: Record<string, unknown>, overrides: Record<string, string>): string {
  const fromFm = typeof fm.category === 'string' ? fm.category.trim() : '';
  const explicit = fromFm || overrides[id] || overrides[name];
  if (explicit) {
    const hit = ALL_CATEGORIES.find((c) => c.id === explicit || c.name === explicit || c.nameEn.toLowerCase() === explicit.toLowerCase());
    if (hit) return hit.id;
  }
  const text = `${name} ${id} ${description}`.toLowerCase();
  let best = OTHER_CATEGORY.id;
  let bestHits = 0;
  for (const c of CATEGORIES) {
    const hits = keywordHits(text, c.keywords);
    if (hits > bestHits) { best = c.id; bestHits = hits; }
  }
  return best;
}

const ICON_RULES: [RegExp, string][] = [
  [/debug|bug|デバッグ|不具合|エラー/i, 'Bug'],
  [/refactor|リファクタ/i, 'SquarePen'],
  [/review|レビュー|フィードバック/i, 'ClipboardList'],
  [/architect|design|設計|提案|idea/i, 'Lightbulb'],
  [/test|テスト/i, 'FlaskConical'],
  [/keybind|shortcut|キーバインド|ショートカット/i, 'Keyboard'],
  [/release|リリース/i, 'Tag'],
  [/task|todo|タスク/i, 'ListChecks'],
  [/git|branch|pull request|commit|ブランチ/i, 'GitBranch'],
  [/slide|pptx|presentation|スライド/i, 'Presentation'],
  [/xlsx|spreadsheet|csv|表計算/i, 'Table'],
  [/chart|graph|viz|dashboard|グラフ/i, 'ChartColumn'],
  [/pdf|docx|doc|readme|document|markdown|ドキュメント|文書/i, 'FileText'],
  [/browser|chrome|web|ブラウザ/i, 'Globe'],
  [/slack|message|chat|メッセージ/i, 'MessageSquare'],
  [/api|mcp|sdk|connector|plugin|連携/i, 'Plug'],
  [/config|setting|keybinding|statusline|permission|設定/i, 'Settings'],
  [/loop|schedule|recurring|cron|定期/i, 'Repeat'],
  [/hook|automat|自動/i, 'Workflow'],
  [/research|search|調査|検索/i, 'Search'],
  [/memory|記憶/i, 'Brain'],
  [/code|コード|実装/i, 'Code'],
];

function guessIcon(text: string): string {
  for (const [re, icon] of ICON_RULES) if (re.test(text)) return icon;
  return 'Puzzle';
}

function readSkill(file: string, toolId: string, id: string, overrides: Record<string, string>): Skill | null {
  let raw: string;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
  let fm: Record<string, unknown> = {};
  let body = raw;
  try {
    const parsed = matter(raw);
    fm = parsed.data ?? {};
    body = parsed.content;
  } catch {
    // frontmatter が壊れていても本文だけは表示する
  }
  const name = typeof fm.name === 'string' && fm.name.trim() ? fm.name.trim() : id;
  const description = typeof fm.description === 'string' ? fm.description.trim() : '';
  const icon = typeof fm.icon === 'string' && fm.icon ? fm.icon : guessIcon(`${name} ${description}`);
  return {
    id,
    toolId,
    name,
    description,
    category: resolveCategory(id, name, description, fm, overrides),
    icon,
    path: file,
    body: body.trim(),
    frontmatter: fm,
  };
}

function scanTool(tool: ToolConfig, overrides: Record<string, string>): { tool: Tool; skills: Skill[] } {
  const dirs = tool.skillDirs.map(expandHome);
  const pluginDirs = (tool.pluginDirs ?? []).map(expandHome);
  const skills: Skill[] = [];
  const used = new Set<string>();
  const names = new Set<string>();
  for (const dir of dirs) {
    for (const file of findSkillFiles(dir).sort()) {
      const base = path.basename(path.dirname(file));
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      const skill = readSkill(file, tool.id, id, overrides);
      if (skill) {
        used.add(id);
        names.add(skill.name);
        skills.push(skill);
      }
    }
  }
  // プラグイン側は、skillDirs(や先に見つけたプラグイン)と同じスキル名・フォルダ名なら読まない
  for (const dir of pluginDirs) {
    for (const file of findPluginSkillFiles(dir).sort()) {
      const id = path.basename(path.dirname(file));
      if (used.has(id)) continue;
      const skill = readSkill(file, tool.id, id, overrides);
      if (skill && !names.has(skill.name)) {
        used.add(id);
        names.add(skill.name);
        skills.push(skill);
      }
    }
  }
  // frontmatter の order があればその順、なければフォルダ名順
  const order = (s: Skill) => (typeof s.frontmatter.order === 'number' ? s.frontmatter.order : Number.MAX_SAFE_INTEGER);
  skills.sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id));
  return {
    tool: {
      id: tool.id,
      name: tool.name,
      description: tool.description,
      skillDirs: [...dirs, ...pluginDirs],
      available: [...dirs, ...pluginDirs].some((d) => fs.existsSync(d)),
      skillCount: skills.length,
    },
    skills,
  };
}

export function scanAll() {
  const config = loadConfig();
  return config.tools.map((t) => scanTool(t, config.categoryOverrides));
}

export function scanOne(toolId: string) {
  const config = loadConfig();
  const t = config.tools.find((x) => x.id === toolId);
  return t ? scanTool(t, config.categoryOverrides) : null;
}

export function toSummary({ body: _b, frontmatter: _f, ...rest }: Skill): SkillSummary {
  return rest;
}

export function categoriesFor(skills: SkillSummary[]): CategoryInfo[] {
  return ALL_CATEGORIES.map(({ keywords: _k, ...c }) => ({ ...c, count: skills.filter((s) => s.category === c.id).length }))
    // 「その他」は該当があるときだけ出す
    .filter((c) => c.id !== OTHER_CATEGORY.id || c.count > 0);
}
