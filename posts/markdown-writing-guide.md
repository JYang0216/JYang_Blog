技术文章的可读性，一半来自内容，一半来自排版。这篇是本站 Markdown 排版能力的完整自测，同时也是一份写作参考。

## 标题层级

一篇文章只有一个 `h1`（文章标题本身），正文从 `h2` 开始，层级不要跳跃。

## 代码块

行内代码如 `const posts = []`，块级代码指定语言以获得高亮：

```javascript
// 计算阅读时长
function readingTime(text) {
  const words = text.length / 400; // 中文按字数估算
  return Math.max(1, Math.round(words));
}
```

```python
def fibonacci(n: int) -> int:
    """递归版斐波那契"""
    return n if n < 2 else fibonacci(n - 1) + fibonacci(n - 2)
```

## 引用与强调

> 简单胜于复杂（Simple is better than complex）。
> —— The Zen of Python

**粗体**用于关键结论，*斜体*用于术语或轻强调，不要整段加粗。

## 列表

有序列表描述步骤：

1. 写 Markdown 正文
2. 登记到 `posts.js`
3. 部署

无序列表罗列要点：

- 一篇文章聚焦一个主题
- 段落之间用空行分隔
- 图表优于长篇文字

## 表格

| 语法 | 渲染效果 | 使用场景 |
| --- | --- | --- |
| `**text**` | **text** | 关键结论 |
| `` `code` `` | `code` | 变量名、命令 |
| `> quote` | 引用块 | 名言、补充说明 |

## 分隔线

---

## 小结

排版是为内容服务的。规则不多，但坚持下来，文章的"观感质量"会明显不同。
