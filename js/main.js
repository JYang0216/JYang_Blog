/**
 * main.js - 公共逻辑（年份填充 + 首页文章列表渲染 + 标签筛选）
 */

// 当前年份
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- 首页逻辑 ----------
const postListEl = document.getElementById("postList");
const tagFilterEl = document.getElementById("tagFilter");

if (postListEl) {
  let activeTag = null;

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

  function render() {
    const posts = activeTag
      ? POSTS.filter((p) => p.tags.includes(activeTag))
      : POSTS;

    if (posts.length === 0) {
      postListEl.innerHTML = '<div class="loading">该标签下暂无文章</div>';
      return;
    }

    postListEl.innerHTML = posts
      .map(
        (p) => `
        <div class="post-card">
          <h2 class="post-card-title">
            <a href="post.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.title)}</a>
          </h2>
          <p class="post-card-excerpt">${escapeHtml(p.excerpt)}</p>
          <div class="post-card-meta">
            <span class="post-date">${formatDate(p.date)}</span>
            <span class="dot"></span>
            <span>阅读约 ${Math.max(1, Math.round((p.excerpt.length * 40) / 400))} 分钟</span>
            <div class="post-tags">
              ${p.tags.map((t) => `<span class="post-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderTagFilter() {
    // 收集所有标签及出现次数
    const counts = {};
    POSTS.forEach((p) =>
      p.tags.forEach((t) => (counts[t] = (counts[t] || 0) + 1))
    );

    const tags = Object.keys(counts).sort();

    tagFilterEl.innerHTML =
      `<span class="tag-chip${activeTag === null ? " active" : ""}" data-tag="">
         全部文章
       </span>` +
      tags
        .map(
          (t) =>
            `<span class="tag-chip${activeTag === t ? " active" : ""}" data-tag="${escapeHtml(t)}">
               ${escapeHtml(t)} <small>(${counts[t]})</small>
             </span>`
        )
        .join("");

    tagFilterEl.querySelectorAll(".tag-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeTag = chip.dataset.tag || null;
        renderTagFilter();
        render();
      });
    });
  }

  renderTagFilter();
  render();
}
