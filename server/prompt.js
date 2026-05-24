export function buildPrompt({ product, sellingPoints, audience, style }) {
  const selling = sellingPoints?.trim() || '未提供，请根据商品名称合理推断'
  const target = audience?.trim() || '未指定，请面向大众消费者'

  return `你是一个带货文案专家，请根据以下信息生成内容：

商品：${product}
卖点：${selling}
人群：${target}
风格：${style}

请生成：
1. 3个吸引点击的标题
2. 30秒短视频口播脚本
3. 60秒口播脚本
4. 3条不同风格带货文案（正式版、强转化版、情绪版）

要求：
- 语言自然口语化，适合短视频口播
- 符合「${style}」的表达风格
- 不要出现 markdown 格式
- 严格按 JSON 返回，不要额外说明

返回格式：
{
  "titles": ["标题1", "标题2", "标题3"],
  "script_30s": "30秒口播脚本",
  "script_60s": "60秒口播脚本",
  "copy": ["正式版文案", "强转化版文案", "情绪版文案"]
}`
}

export function normalizeResult(raw) {
  const titles = Array.isArray(raw.titles)
    ? raw.titles.filter(Boolean).slice(0, 3)
    : []
  const copies = Array.isArray(raw.copy)
    ? raw.copy.filter(Boolean).slice(0, 3)
    : Array.isArray(raw.copies)
      ? raw.copies.filter(Boolean).slice(0, 3)
      : []

  return {
    titles,
    scripts: {
      '30s': raw.script_30s || raw.scripts?.['30s'] || '',
      '60s': raw.script_60s || raw.scripts?.['60s'] || '',
    },
    copies,
  }
}
