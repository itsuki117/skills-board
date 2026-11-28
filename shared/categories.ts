/**
 * カテゴリ定義(仮)。
 * 割り当ての優先順位:
 *   1. SKILL.md frontmatter の `category`(id でも日本語名でも可)
 *   2. skills-board.config.json の `categoryOverrides`
 *   3. 名前と説明文のキーワード一致(下の keywords。一致数が最多のもの)
 *   4. どれにも当たらなければ「その他」
 */
export interface CategoryDef {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  keywords: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'dev-support',
    name: '開発支援',
    nameEn: 'Development Support',
    description: '開発の設計から実装までを支援するコアスキル',
    icon: 'Layers',
    keywords: ['code', 'coding', 'debug', 'bug', 'refactor', 'review', 'test', 'implement', 'architecture', 'design',
      'コード', '実装', 'デバッグ', 'レビュー', 'テスト', 'リファクタ', '設計', '不具合'],
  },
  {
    id: 'project',
    name: 'プロジェクト管理',
    nameEn: 'Project Management',
    description: 'ブランチ・PR・タスクなど開発の流れを管理するスキル',
    icon: 'GitBranch',
    keywords: ['git', 'github', 'pull request', 'issue', 'branch', 'commit', 'release', 'project', 'task', 'plan',
      'プロジェクト', 'タスク', 'ブランチ', 'コミット', '計画', 'リリース'],
  },
  {
    id: 'efficiency',
    name: '開発効率化',
    nameEn: 'Productivity',
    description: '繰り返し作業を自動化して開発を速くするスキル',
    icon: 'Zap',
    keywords: ['automate', 'automation', 'workflow', 'script', 'loop', 'hook', 'recurring', 'batch', 'shortcut', 'schedule',
      '自動', '効率', 'ワークフロー', '定期', '繰り返し'],
  },
  {
    id: 'integration',
    name: '拡張・連携',
    nameEn: 'Extensions & Integrations',
    description: '外部サービスやツールとつなぐスキル',
    icon: 'LayoutGrid',
    keywords: ['api', 'mcp', 'integration', 'slack', 'chrome', 'browser', 'connector', 'plugin', 'sdk', 'google', 'web',
      '連携', '拡張', 'ブラウザ', '外部'],
  },
  {
    id: 'docs',
    name: '技術ドキュメント',
    nameEn: 'Technical Docs',
    description: 'ドキュメントや資料を作成・編集するスキル',
    icon: 'BookOpen',
    keywords: ['doc', 'docs', 'document', 'readme', 'pdf', 'docx', 'pptx', 'xlsx', 'markdown', 'spec', 'report', 'slides', 'spreadsheet',
      'ドキュメント', '仕様', '文書', '資料', 'レポート'],
  },
  {
    id: 'customize',
    name: 'カスタマイズ・運用',
    nameEn: 'Customize & Operations',
    description: '設定や環境を整えて日々の運用を楽にするスキル',
    icon: 'Sparkles',
    keywords: ['config', 'configure', 'settings', 'setting', 'customize', 'keybinding', 'keybindings', 'statusline', 'permission', 'permissions', 'theme', 'environment',
      '設定', 'カスタマイズ', '運用', '環境'],
  },
];

export const OTHER_CATEGORY: CategoryDef = {
  id: 'other',
  name: 'その他',
  nameEn: 'Others',
  description: 'どのカテゴリにも当てはまらなかったスキル',
  icon: 'Shapes',
  keywords: [],
};

export const ALL_CATEGORIES = [...CATEGORIES, OTHER_CATEGORY];
