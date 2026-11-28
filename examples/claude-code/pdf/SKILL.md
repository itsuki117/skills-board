---
name: PDF
description: PDF の読み込み・結合・作成
license: MIT
allowed-tools: [Bash, Read, Write]
---

# PDF

PDF の読み込み・結合・作成を行うスキルです。詳細画面での Markdown 表示を確認できるよう、見出し・表・コードブロックなどを含めています。

## 使い方

1. 目的を伝える(例: 「この2つのPDFを1つにまとめて」)
2. 結果を確認する

> 大きなファイルはページ範囲を指定すると速くなります。

## できること

| 操作 | 説明 | 使うライブラリ |
| --- | --- | --- |
| 読み込み | テキストと表を抽出 | `pdfplumber` |
| 結合 | 複数のPDFを1つに | `pypdf` |
| 作成 | 新しいPDFを生成 | `reportlab` |

## 例

```python
from pypdf import PdfWriter

writer = PdfWriter()
for path in ["a.pdf", "b.pdf"]:
    writer.append(path)
writer.write("merged.pdf")
```

- [x] テキスト抽出
- [ ] OCR(未対応)

参考: [pypdf のドキュメント](https://pypdf.readthedocs.io/)

(サンプル用のダミースキルです)
