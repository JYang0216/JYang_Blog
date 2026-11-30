/**
 * post.js - 文章详情页逻辑
 * 从 URL 参数 ?id=xxx 读取文章 ID，拉取对应 Markdown 并渲染
 */

const contentEl = document.getElementById("postContent");
const navEl = document.getElementById("postNav");

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
}

// ---------- 获取文章 ID ----------
const params = new URLSearchParams(window.location.search);
const postId = params.get("id");
const post = POSTS.find((p) => p.id === postId);

if (!post) {
  contentEl.innerHTML = `
    <div class="loading">
      <p>未找到该文章 😢</p>
      <p style="margin-top:12px"><a href="index.html">← 返回文章列表</a></p>
    </div>`;
} else {
  // ---------- 配置 marked ----------
  if (typeof marked !== "undefined") {
    marked.setOptions({
      breaks: true,       // 单个换行渲染为 <br>
      gfm: true,          // GitHub 风格 Markdown（表格、任务列表等）
    });
  }

  // ---------- 页面标题 ----------
  document.title = `${post.title} - JYang's Blog`;

  // ---------- 拉取 Markdown ----------
  fetch(`posts/${encodeURIComponent(post.id)}.md`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    })
    .then((md) => {
      const bodyHtml =
        typeof marked !== "undefined" ? marked.parse(md) : `<pre>${escapeHtml(md)}</pre>`;

      contentEl.innerHTML = `
        <header class="post-header">
          <h1 class="post-title">${escapeHtml(post.title)}</h1>
          <div class="post-meta">
            <span>${formatDate(post.date)}</span>
            <span>·</span>
            <div class="post-tags">
              ${post.tags.map((t) => `<span class="post-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
        </header>
        <div class="markdown-body">${bodyHtml}</div>`;

      // 代码高亮
      if (typeof hljs !== "undefined") {
        contentEl.querySelectorAll("pre code").forEach((block) => {
          hljs.highlightElement(block);
        });
      }
    })
    .catch((err) => {
      contentEl.innerHTML = `
        <div class="loading">
          <p>文章加载失败：${escapeHtml(err.message)}</p>
          <p style="margin-top:8px; color: var(--text-muted); font-size: 0.85rem">
            本地直接打开 HTML 文件时 fetch 会被浏览器拦截，请通过本地服务器访问（如 VS Code Live Server）。
          </p>
          <p style="margin-top:12px"><a href="index.html">← 返回文章列表</a></p>
        </div>`;
    });

  // ---------- 上一篇 / 下一篇 ----------
  const idx = POSTS.indexOf(post);
  const newer = POSTS[idx - 1]; // 列表按日期倒序，idx-1 为更新的一篇
  const older = POSTS[idx + 1];

  navEl.innerHTML =
    (older
      ? `<a class="prev" href="post.html?id=${encodeURIComponent(older.id)}">
           <span class="nav-label">← 上一篇</span>
           <span class="nav-title">${escapeHtml(older.title)}</span>
         </a>`
      : `<span></span>`) +
    (newer
      ? `<a class="next" href="post.html?id=${encodeURIComponent(newer.id)}">
           <span class="nav-label">下一篇 →</span>
           <span class="nav-title">${escapeHtml(newer.title)}</span>
         </a>`
      : "");
}
