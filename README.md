# JYang Blog

纯静态个人博客：HTML + CSS + JavaScript，Markdown 驱动内容，零构建、零依赖。

页面采用 **hash 路由 SPA**：`#/` 首页、`#/article/<slug>` 文章详情、`#/about` 关于页。

## 目录结构

```
├── index.html           # 唯一页面壳（导航 + #app + 页脚 + 关于页模板）
├── posts/               # 文章正文
│   ├── embedded-learning-roadmap.md
│   ├── hello-world.md
│   ├── build-blog-with-ai.md
│   ├── stm32-getting-started.md
│   └── markdown-writing-guide.md
├── css/
│   ├── style.css        # 核心样式（导航、卡片、侧边栏、页脚）
│   ├── article.css      # 文章正文排版
│   ├── about.css        # 关于页样式
│   ├── home.css         # 首页首屏与文章列表样式
│   └── responsive.css   # 响应式 + 深色模式 + 打印
├── js/
│   ├── config.js        # 站点配置 + 文章元数据
│   ├── router.js        # hash 路由
│   ├── renderer.js      # 页面渲染
│   └── app.js           # 搜索、菜单、回到顶部、路由注册
└── .nojekyll            # 告知 GitHub Pages 不走 Jekyll
```

> 提示：旧版文件 `post.html`、`about.html`、`posts.js`、`js/main.js`、`js/post.js`
> 已被新架构取代，不再被任何页面引用，可以安全删除。

## 写新文章

1. 在 `posts/` 下新建 `<slug>.md`（文件名即文章 slug）
2. 在 `js/config.js` 的 `posts` 数组开头登记：

```javascript
{
  slug: 'your-post-slug',
  title: '文章标题',
  date: '2026-12-01',
  category: '分类名',
  tags: ['标签1', '标签2'],
  excerpt: '摘要，显示在列表卡片上',
  published: true
}
```

保存即完成，无需构建。

## 本地预览

浏览器对 `file://` 下的 fetch 有限制，文章页需要通过 HTTP 访问；关于页内容已内联在 `index.html` 的模板中，直接打开也能正常显示。

```bash
# 任选其一
python -m http.server 8000
npx serve .
```

访问 http://localhost:8000 。VS Code 的 Live Server 插件同样可用。

## 部署

### GitHub Pages

1. 推送到 GitHub 仓库
2. Settings → Pages → Source 选择目标分支（根目录）
3. 访问 `https://<用户名>.github.io/<仓库名>/`

### EdgeOne Pages

1. EdgeOne 控制台 → Pages → 创建项目
2. 关联 Git 仓库，框架预设选择"静态站点 / 无"
3. 构建命令留空，输出目录为根目录

`js/config.js` 中的 `baseUrl` 使用相对路径 `./`，部署在子路径下也无需修改。

## 技术说明

- Markdown 渲染：[marked.js](https://github.com/markedjs/marked)，文章页按需加载
- 关于页：内容内联在 `index.html` 的 `<template id="aboutTemplate">`，由 `renderAbout()` 克隆渲染，不依赖网络请求
- 代码高亮：[highlight.js](https://highlightjs.org/)，样式与脚本均随文章页按需加载
- 字体：Inter / Space Grotesk / JetBrains Mono / Noto Sans SC，样式异步加载，不阻塞首屏
- 首页与关于页只依赖本地脚本，CDN 不可用时仍可正常浏览
- 字体：Inter / Space Grotesk / JetBrains Mono / Noto Sans SC
- 深色模式：跟随系统 `prefers-color-scheme`
- 响应式：1024px 以上双栏，以下单栏；移动端折叠菜单
