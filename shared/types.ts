/** スキル1件(一覧用。本文なし) */
export interface SkillSummary {
  /** スキルのフォルダ名(同名があれば末尾に -2 などを付ける) */
  id: string;
  toolId: string;
  name: string;
  description: string;
  /** カテゴリID(shared/categories.ts の id) */
  category: string;
  /** lucide アイコン名(frontmatter の icon、なければ自動推定) */
  icon?: string;
  /** SKILL.md の絶対パス */
  path: string;
}

/** スキル1件(詳細用。本文あり) */
export interface Skill extends SkillSummary {
  /** frontmatter を除いた SKILL.md 本文(Markdown) */
  body: string;
  /** frontmatter の全項目 */
  frontmatter: Record<string, unknown>;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  /** 読み込んだフォルダ */
  skillDirs: string[];
  /** フォルダが1つでも存在するか */
  available: boolean;
  skillCount: number;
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
