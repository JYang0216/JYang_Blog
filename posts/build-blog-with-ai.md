这个博客本身就是这篇文章最好的案例：纯 HTML + CSS + JavaScript，Markdown 驱动内容，零构建、零依赖安装。

## 技术选型

### 为什么不用框架

| 方案 | 优点 | 缺点 |
| --- | --- | --- |
| React/Vue + SSG | 生态丰富，组件化 | 需要构建流程和 Node 环境 |
| WordPress | 功能全面 | 需要服务器和数据库 |
| **纯静态 + Markdown** | **零构建，部署即发布** | 需要自己写渲染逻辑 |

对于内容为主的博客，第三种的"缺点"其实也是乐趣所在——总共不到 400 行 JavaScript，所有逻辑都能一眼看懂。

### 整体架构

```
index.html          # 唯一页面壳：导航 + <main id="app"> + 页脚
js/config.js        # 站点信息 + 文章元数据
js/router.js        # hash 路由表
js/renderer.js      # 页面渲染（首页 / 文章 / 关于 / 404）
js/app.js           # 搜索、菜单、回到顶部、路由注册
posts/*.md          # 文章正文
css/about.css       # 关于页样式（内容内联在 index.html）
```

页面切换靠 hash（`#/`、`#/article/xxx`、`#/about`），刷新不会 404，静态托管零配置。

### Markdown 渲染

浏览器端通过 CDN 引入两个库：

```html
<script src="https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/highlight.min.js"></script>
```

文章页读取 hash 中的 slug，`fetch` 对应的 `.md` 文件，交给 marked 解析成 HTML，再由 highlight.js 完成代码高亮。

### 内容管理

文章元数据集中在 `js/config.js`：

```javascript
var SITE_CONFIG = {
  posts: [
    {
      slug: 'hello-world',      // 对应 posts/hello-world.md
      title: 'Hello World',
      date: '2026-11-10',
      category: '随笔',
      tags: ['随笔', '建站'],
      excerpt: '摘要...',
      published: true
    }
  ]
};
```

发布 = 新增一个 Markdown 文件 + 登记一条记录，push 即上线。

## 页面设计

- **导航栏**：深蓝渐变 + 毛玻璃模糊，滚动时始终吸顶
- **首页**：左侧文章卡片流，右侧作者卡片与标签云（宽屏双栏，窄屏自动单列）
- **文章页**：800px 窄容器、大圆角卡片、面包屑导航、终端风格代码块
- **细节**：跟随系统的深色模式、图片/表格溢出保护、回到顶部按钮

## 部署

- **GitHub Pages**：仓库 Settings → Pages → 选择分支，即自动托管
- **EdgeOne Pages**：控制台创建项目，关联 Git 仓库，自动部署

两个平台对纯静态站点都是零配置开箱即用。

## 与 AI 结对的体验

整个站点从结构规划、样式设计到代码实现，都是和 AI 结对完成的。我的角色更像一个需求方和评审者：描述想要的效果、审查产出的代码、提出修改意见。

这种模式下最重要的三点：

1. **把约束说清楚**（纯前端、零构建、可静态托管）
2. **分步验收**，不要一次性生成所有文件
3. **保持架构简单**，否则连自己都难以维护

> 工具越强大，克制的价值越高。
