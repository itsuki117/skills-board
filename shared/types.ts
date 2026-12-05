/** カタログ項目のステータス: 導入済み / 試したい / 参考 */
export type CatalogStatus = 'installed' | 'want' | 'reference';

/** スキル1件(一覧用。本文なし) */
export interface SkillSummary {
  /** skill = フォルダから読んだ SKILL.md、catalog = catalog.json の手動エントリ */
  source: 'skill' | 'catalog';
  /** カタログのステータス(カタログ項目と、カタログに紐づいたスキルだけ) */
  status?: CatalogStatus;
  /** 配布元などのリンク */
  url?: string;
  /** スキャンしたスキルにカタログの情報(status/url)が紐づいているか */
  inCatalog?: boolean;
  /** スキルのフォルダ名(同名があれば末尾に -2 などを付ける) */
  id: string;
  toolId: string;
  name: string;
  description: string;
  /** カテゴリID(shared/categories.ts の id) */
  category: string;
  /** lucide アイコン名(frontmatter の icon、なければ自動推定) */
  icon?: string;
  /** SKILL.md の絶対パス(カタログ項目は空文字) */
  path: string;
}

/** スキル1件(詳細用。本文あり) */
export interface Skill extends SkillSummary {
  /** frontmatter を除いた SKILL.md 本文(Markdown)。カタログ項目は note */
  body: string;
  /** frontmatter の全項目 */
  frontmatter: Record<string, unknown>;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  /** 一覧での呼び方(スキル / プラグイン など) */
  itemLabel: string;
  /** ロゴに使う lucide アイコン名(Claude Code / Codex は専用ロゴ) */
  icon?: string;
  /** 読み込んだフォルダ */
  skillDirs: string[];
  /** フォルダが1つでも存在するか、カタログ項目が1件以上あるか */
  available: boolean;
  /** スキルとカタログ項目の合計 */
  skillCount: number;
  /** そのうちカタログだけの項目数 */
  catalogCount: number;
}

export interface CategoryInfo {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  count: number;
}

export interface ToolsResponse {
  demo: boolean;
  totalSkills: number;
  tools: Tool[];
}

export interface ToolSkillsResponse {
  demo: boolean;
  tool: Tool;
  categories: CategoryInfo[];
  skills: SkillSummary[];
}
