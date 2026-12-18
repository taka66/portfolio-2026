<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# 日本語コピーの品質基準

サイトに載る日本語(src/data/ontology.ts の ja テキスト、UI文言)には優先順位がある:

1. **本人の既存文章を最優先で流用する**(portfolio-2025 の src/i18n/dictionaries、note.com)。AI臭対策として最も効くのは本人の声そのもの。
2. 新規に書く場合のみ、`.claude/skills/stop-ai-slop-jp/SKILL.md` の基準でレビューしてから確定する。特に:

- 体言止めを連発しない(リズムのムラを作る)
- 全角ダッシュ、普通語の「」囲み、3項並列を使わない
- 主体を明示する(false agency を作らない)
- 中間温度の表現を混ぜ、全文をキメ台詞で終わらせない

E2E が日本語文言に依存しているため(「プロダクトエンジニア」「経歴」「講演」など)、該当文字列を変える場合は e2e/smoke.spec.ts と e2e/query-views.spec.ts も更新する。

## Arcade のキャラクター画像

Arcade のキャラクターや技の絵、アニメーション、アイコンを生成・修正するときは、最初に [agent.md](./agent.md) と対象キャラの基準画像を確認する。顔とポーズが自然につながらない場合は、基準画像を参照してポーズ全体を描き直す。
