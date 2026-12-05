# skills-board

手元にある AI ツールのスキル(`SKILL.md`)を、ツール別・カテゴリ別に見やすく表示するローカル Web アプリです。

## 使い方

```bash
npm install
npm run dev     # 実際のスキルを表示 → http://127.0.0.1:5173
npm run demo    # 同梱のサンプルスキル(examples/)で表示
```

SKILL.md を追加・編集したら、ブラウザを再読み込みするだけで反映されます。

## 画面

1. **AI Development Hub** … AI ツール(Claude Code / Codex など)を選ぶ
2. **ツール別スキルボード** … カテゴリごとの件数と総スキル数
3. **カテゴリ内スキル一覧** … スキル名と説明
4. スキル詳細(`#/:toolId/skills/:skillId`)

## スキルの読み込み場所(既定)

| ツール | フォルダ |
| --- | --- |
| Claude Code | `~/.claude/skills` |
| Codex | `~/.codex/skills`、プラグイン: `~/.codex/plugins/cache` |

各フォルダの下を 4 階層まで探し、`<スキル名>/SKILL.md` をスキルとして読みます。
プラグインのフォルダ(`pluginDirs`)は 8 階層まで再帰して `**/skills/<スキル名>/SKILL.md` を読みます(例: `openai-curated-remote/<プラグイン>/skills/<スキル名>/SKILL.md`)。
同じスキル名(またはフォルダ名)が `skillDirs` にもある場合は `skillDirs` 側を表示します。
変更・追加はリポジトリ直下に `skills-board.config.json` を作ります(git 管理外)。

```json
{
  "tools": [
    { "id": "claude-code", "skillDirs": ["~/.claude/skills", "~/work/my-repo/.claude/skills"] },
    { "id": "gemini", "name": "Gemini CLI", "description": "ターミナルで動くAIエージェント", "skillDirs": ["~/.gemini/skills"] }
  ],
  "categoryOverrides": { "pdf": "docs" }
}
```

## カタログ(SKILL.md の無い項目)

`catalog.json` に書いた項目も、スキャンしたスキルと同じボードに並びます。一覧では「カタログ」バッジと点線の枠で区別し、ステータス(導入済み / 試したい / 参考)のバッジも付きます。カテゴリ画面ではステータスで絞り込めます。

```json
{
  "tools": [
    { "id": "blender", "name": "Blenderプラグイン", "description": "…", "icon": "Box", "itemLabel": "プラグイン",
      "categories": [{ "id": "npr", "name": "NPR・トゥーン", "nameEn": "NPR & Toon", "description": "…", "icon": "Palette", "keywords": ["toon"] }] },
    { "id": "claude-code", "extraCategories": [{ "id": "creative", "name": "クリエイティブ制作", "icon": "WandSparkles" }] }
  ],
  "items": [
    { "tool": "blender", "name": "Make It Toon! Lights and Shadows", "description": "…", "category": "npr", "status": "want", "url": "https://…" },
    { "tool": "claude-code", "name": "動画制作5ツール", "skill": "video-production-stack", "status": "installed" }
  ]
}
```

- `tools`: 新しいツール枠(Blender、Unity など)を足すか、既存のツールに設定を足します。`categories` を書くとそのツール専用のカテゴリになり、`extraCategories` は既定の6カテゴリに追加します。
- `items`: `tool` と `name` が必須。`category` はカテゴリIDか名前(省略時はキーワードで自動)、`status` は `installed` / `want` / `reference`(日本語でも可)、`note` は詳細画面に出すメモ(Markdown)です。
- `skill` に同じツールのスキルのフォルダ名を書くと、別項目にはせず、そのスキルにステータスとリンクを付けます。
- 別の場所のファイルを使うときは `skills-board.config.json` に `"catalogFiles": ["~/catalog.json"]` と書きます。

## カテゴリ

開発支援 / プロジェクト管理 / 開発効率化 / 拡張・連携 / 技術ドキュメント / カスタマイズ・運用(どれにも当たらないものは「その他」)。
定義は `shared/categories.ts` にあります。割り当ての優先順位は次のとおりです。

1. SKILL.md の frontmatter `category`(`dev-support` のような id でも `開発支援` でも可)
2. `skills-board.config.json` の `categoryOverrides`
3. 名前と説明文のキーワード一致
4. その他

frontmatter には任意で `icon`([lucide](https://lucide.dev/icons/) のアイコン名。`src/components/Icon.tsx` に登録済みのもの)と `order`(並び順の数値)も書けます。

## API

| メソッド | パス | 内容 |
| --- | --- | --- |
| GET | `/api/tools` | ツール一覧と総スキル数 |
| GET | `/api/tools/:toolId/skills` | カテゴリ別件数とスキル一覧(本文なし) |
| GET | `/api/tools/:toolId/skills/:skillId` | スキル 1 件(本文 `body` あり) |

型は `shared/types.ts` にあります。API は Vite の開発サーバーに組み込んでいるので、起動コマンドは 1 つで済みます。
