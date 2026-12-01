/**
 * config.js — 站点与内容配置
 *
 * 发布新文章：
 *   1. 在 posts/ 目录下新建 <slug>.md（文件名即 slug）
 *   2. 在下方 posts 数组开头添加一条记录
 *   3. 部署（push 仓库）即完成发布
 *
 * baseUrl 使用相对路径 './'，本地和 GitHub Pages 子路径部署都无需修改。
 */
var SITE_CONFIG = {
  title: 'JYang Blog',
  description: 'JYang Blog | 嵌入式开发 / C语言 / STM32 / ESP32 / RTOS / AI 工具实践',
  author: 'JYang',
  bio: '在嵌入式开发与 AI 工具之间来回折腾，喜欢用简单的方案解决实际问题。',
  authorTitle: '嵌入式开发工程师',
  baseUrl: './',
  socials: [
    { name: 'GitHub', url: 'https://jyang0216.github.io/JYang_Blog/' },
    { name: 'CSDN', url: 'https://geekyang.blog.csdn.net' }
  ],
  // 侧边栏标签云（可自由增删，点击后可筛选文章）
  globalTags: [
    '学习路线', 'STM32', 'C语言', 'FreeRTOS', 'ESP32',
    '嵌入式Linux', '建站', 'AI', 'JavaScript', '写作', '随笔'
  ],
  posts: [
    {
      slug: 'embedded-learning-roadmap',
      title: '嵌入式学习路线指南：从零基础到项目实战',
      date: '2026-11-28',
      category: '入门指南',
      tags: ['学习路线', '入门指南', 'C语言'],
      excerpt: '系统梳理嵌入式开发的学习路线，从 C 语言基础到单片机实战，再到 RTOS 和嵌入式 Linux，帮你建立清晰的技术地图，少走弯路。',
      published: true
    },
    {
      slug: 'hello-world',
      title: 'Hello World：我的博客启航',
      date: '2026-11-10',
      category: '随笔',
      tags: ['随笔', '建站'],
      excerpt: '为什么要自己搭一个博客？在 AI 辅助编程的时代，从零构建一个纯静态博客既是一次有趣的实践，也是重新掌控自己内容的方式。',
      published: true
    },
    {
      slug: 'build-blog-with-ai',
      title: '用 AI 辅助搭建纯静态博客',
      date: '2026-11-08',
      category: '建站',
      tags: ['建站', 'AI', 'JavaScript'],
      excerpt: '纯 HTML + CSS + JavaScript，Markdown 驱动内容，无需任何构建工具。记录这次用 AI 结对完成博客的全过程与技术选型。',
      published: true
    },
    {
      slug: 'stm32-getting-started',
      title: 'STM32 从零开始：开发环境搭建与第一个工程',
      date: '2026-11-06',
      category: '外设驱动',
      tags: ['STM32', '开发工具', 'C语言'],
      excerpt: '详细介绍 STM32 开发环境的搭建过程，涵盖 Keil MDK 安装、STM32CubeMX 配置、HAL 库工程创建与调试下载的完整流程。',
      published: true
    },
    {
      slug: 'markdown-writing-guide',
      title: 'Markdown 写作排版指南',
      date: '2026-11-05',
      category: '写作',
      tags: ['写作', 'Markdown'],
      excerpt: '标题层级、代码块、表格、引用块的正确使用姿势，让你的技术文章在纯 Markdown 里也保持优雅排版。',
      published: true
    }
  ]
};
