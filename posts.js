/**
 * posts.js - 文章注册表
 *
 * 新文章发布流程：
 *   1. 在 posts/ 目录下新建 xxx.md 文件（Markdown 正文）
 *   2. 在下方 POSTS 数组开头添加一条记录
 *   3. 部署（push 到 GitHub 或上传 EdgeOne Pages）即完成发布
 *
 * 字段说明：
 *   id       - 唯一标识，同时是 posts/ 目录下的文件名（不含 .md）
 *   title    - 文章标题
 *   date     - 发布日期（ISO 格式，用于排序与显示）
 *   excerpt  - 摘要，显示在文章列表卡片上
 *   tags     - 标签数组，用于首页筛选
 */
const POSTS = [
  {
    id: "hello-world",
    title: "Hello World：我的博客启航",
    date: "2026-11-10",
    excerpt:
      "为什么要自己搭一个博客？在这个 AI 辅助编程的时代，从零构建一个纯静态博客既是一次有趣的实践，也是重新掌控自己内容的方式。",
    tags: ["随笔", "建站"],
  },
  {
    id: "build-blog-with-ai",
    title: "用 AI 辅助搭建纯静态博客",
    date: "2026-11-08",
    excerpt:
      "纯 HTML + CSS + JavaScript，Markdown 驱动内容，无需任何构建工具。记录这次用 AI 结对完成博客的全过程与技术选型。",
    tags: ["建站", "AI", "JavaScript"],
  },
  {
    id: "markdown-writing-guide",
    title: "Markdown 写作排版指南",
    date: "2026-11-05",
    excerpt:
      "标题层级、代码块、表格、引用块的正确使用姿势，让你的技术文章在纯 Markdown 里也保持优雅排版。",
    tags: ["写作", "Markdown"],
  },
];

// 按 date 字段倒序排序（该文件同时被 index.html 与 post.html 引用）
if (typeof POSTS !== "undefined") {
  POSTS.sort((a, b) => new Date(b.date) - new Date(a.date));
}
