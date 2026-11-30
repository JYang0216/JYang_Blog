/**
 * renderer.js — 页面渲染
 * 提供 renderHome / renderArticle / renderAbout / render404
 */
var app = document.getElementById('app');

function escapeHtml(str) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(str == null ? '' : String(str)));
  return div.innerHTML;
}

function formatDate(dateStr) {
  var parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return parts[0] + '-' + parts[1] + '-' + parts[2];
}

/** 中文按 400 字/分钟估算阅读时长 */
function estimateReadingTime(text) {
  var chineseChars = (text.match(/[一-鿿]/g) || []).length;
  var otherChars = (text.match(/[A-Za-z0-9]/g) || []).length;
  var minutes = Math.max(1, Math.ceil(chineseChars / 400 + otherChars / 800));
  return minutes + ' min';
}

function renderLoading() {
  return '<div class="loading"><div class="spinner"></div></div>';
}

function getCategories() {
  var cats = {};
  SITE_CONFIG.posts.forEach(function (p) {
    if (p.published && p.category) cats[p.category] = (cats[p.category] || 0) + 1;
  });
  return cats;
}

function getPublishedPosts() {
  return SITE_CONFIG.posts
    .filter(function (p) { return p.published; })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });
}

function renderSidebar(selectedTag) {
  var published = getPublishedPosts();
  var cats = getCategories();

  var html = '<aside class="sidebar">';

  // 作者卡片
  html += '<div class="sidebar-card author-card">';
  html += '  <div class="author-avatar">' + escapeHtml(SITE_CONFIG.author.charAt(0)) + '</div>';
  html += '  <h3 class="author-name">' + escapeHtml(SITE_CONFIG.author) + '</h3>';
  html += '  <span class="author-title">' + escapeHtml(SITE_CONFIG.authorTitle) + '</span>';
  html += '  <p class="author-bio">' + escapeHtml(SITE_CONFIG.bio) + '</p>';
  html += '  <div class="author-stats">';
  html += '    <div class="author-stat"><span class="author-stat-label">文章</span><span class="author-stat-value">' + published.length + '</span></div>';
  html += '    <div class="author-stat"><span class="author-stat-label">分类</span><span class="author-stat-value">' + Object.keys(cats).length + '</span></div>';
  html += '    <div class="author-stat"><span class="author-stat-label">标签</span><span class="author-stat-value">' + SITE_CONFIG.globalTags.length + '</span></div>';
  html += '  </div>';
  if (SITE_CONFIG.socials && SITE_CONFIG.socials.length) {
    html += '<div class="author-socials">';
    SITE_CONFIG.socials.forEach(function (s) {
      html += '<a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener" class="social-btn">' + escapeHtml(s.name) + '</a>';
    });
    html += '</div>';
  }
  html += '</div>';

  // 标签云
  html += '<div class="sidebar-card">';
  html += '  <h4 class="sidebar-card-title"><span class="sidebar-card-title-bar indigo"></span>标签</h4>';
  html += '  <div class="tag-cloud">';
  SITE_CONFIG.globalTags.forEach(function (tag) {
    var active = selectedTag === tag;
    var cls = active ? ' style="background:#eff6ff;color:#2563eb;border-color:#bfdbfe;"' : '';
    html += '<a href="#/?tag=' + encodeURIComponent(tag) + '" class="tag"' + cls + '>#' + escapeHtml(tag) + '</a>';
  });
  html += '  </div>';
  html += '</div>';

  html += '</aside>';
  return html;
}

function renderHome(params) {
  var searchQuery = (params && params.search) || '';
  var selectedTag = (params && params.tag) || '';

  var posts = getPublishedPosts();

  if (searchQuery) {
    var q = searchQuery.toLowerCase();
    posts = posts.filter(function (p) {
      return p.title.toLowerCase().indexOf(q) >= 0 ||
             p.excerpt.toLowerCase().indexOf(q) >= 0 ||
             (p.category && p.category.toLowerCase().indexOf(q) >= 0) ||
             (p.tags && p.tags.some(function (t) { return t.toLowerCase().indexOf(q) >= 0; }));
    });
  }
  if (selectedTag) {
    posts = posts.filter(function (p) {
      return p.tags && p.tags.indexOf(selectedTag) >= 0;
    });
  }

  var html = '<div class="container"><div class="home-layout"><div>';

  // 过滤提示条
  if (searchQuery || selectedTag) {
    html += '<div class="filter-bar"><div>';
    html += '<span class="filter-bar-label">当前过滤：</span>';
    if (selectedTag) html += '<span class="filter-bar-badge">#' + escapeHtml(selectedTag) + '</span>';
    if (searchQuery) html += '<span class="filter-bar-badge">"' + escapeHtml(searchQuery) + '"</span>';
    html += '</div><a href="#/" class="filter-bar-clear">重置</a></div>';
  }

  // 区块标题
  html += '<div class="section-heading"><div class="section-heading-left"><span class="section-heading-bar"></span>';
  html += selectedTag ? '# ' + escapeHtml(selectedTag) + ' 的文章' : '最新文章';
  html += ' <span class="section-heading-count">(' + posts.length + ')</span></div></div>';

  // 卡片列表
  html += '<div class="card-list">';
  for (var i = 0; i < posts.length; i++) {
    var post = posts[i];
    var url = '#/article/' + encodeURIComponent(post.slug);
    html += '<div class="card" onclick="window.location.hash=\'' + url + '\'">';
    html += '  <div class="card-meta">';
    if (post.category) {
      html += '<span class="card-category">' + escapeHtml(post.category) + '</span>';
    }
    html += '    <span>' + formatDate(post.date) + '</span>';
    html += '    <span>·</span>';
    html += '    <span>~ ' + estimateReadingTime(post.excerpt) + '</span>';
    html += '  </div>';
    html += '  <h3 class="card-title"><a href="' + url + '">' + escapeHtml(post.title) + '</a></h3>';
    html += '  <p class="card-excerpt">' + escapeHtml(post.excerpt) + '</p>';
    html += '  <div class="card-bottom">';
    html += '    <div class="card-tags">';
    if (post.tags) {
      for (var j = 0; j < Math.min(post.tags.length, 4); j++) {
        html += '<span class="tag" onclick="event.stopPropagation();window.location.hash=\'#/?tag=' + encodeURIComponent(post.tags[j]) + '\'">#' + escapeHtml(post.tags[j]) + '</span>';
      }
    }
    html += '    </div>';
    html += '    <a href="' + url + '" class="card-read-more">查看详情 &rarr;</a>';
    html += '  </div>';
    html += '</div>';
  }
  if (posts.length === 0) {
    html += '<div class="empty-state">';
    html += '  <p>暂无匹配的文章</p>';
    html += '  <a href="#/">清除检索条件</a>';
    html += '</div>';
  }
  html += '</div>';

  html += '</div>';
  html += renderSidebar(selectedTag);
  html += '</div></div>';

  app.innerHTML = html;
  document.title = SITE_CONFIG.title;
  window.scrollTo(0, 0);
  syncSearchInput(searchQuery);
}

function renderArticle(slug) {
  var post = null;
  for (var i = 0; i < SITE_CONFIG.posts.length; i++) {
    if (SITE_CONFIG.posts[i].slug === slug) { post = SITE_CONFIG.posts[i]; break; }
  }
  if (!post) { render404(); return; }

  app.innerHTML = renderLoading();

  fetch(SITE_CONFIG.baseUrl + 'posts/' + encodeURIComponent(slug) + '.md')
    .then(function (res) {
      if (!res.ok) throw new Error('Not found');
      return res.text();
    })
    .then(function (md) {
      var html = '<div class="container container--narrow">';
      html += '<article class="article-detail">';

      // 面包屑
      html += '<div class="article-breadcrumb">';
      html += '  <a href="#/" class="back-link">&larr; 返回首页</a>';
      html += '  <div class="breadcrumb-path">';
      html += '    <span>首页</span><span class="breadcrumb-sep">/</span>';
      if (post.category) {
        html += '<span>' + escapeHtml(post.category) + '</span><span class="breadcrumb-sep">/</span>';
      }
      html += '    <span class="breadcrumb-current">' + escapeHtml(post.title) + '</span>';
      html += '  </div>';
      html += '</div>';

      // 标题
      html += '<h1 class="article-title">' + escapeHtml(post.title) + '</h1>';

      // 元信息
      html += '<div class="article-meta">';
      html += '  <span class="article-meta-item">' + escapeHtml(SITE_CONFIG.author) + '</span>';
      html += '  <span class="meta-separator">|</span>';
      html += '  <span class="article-meta-item">' + formatDate(post.date) + '</span>';
      html += '  <span class="meta-separator">|</span>';
      html += '  <span class="article-meta-item">' + estimateReadingTime(md) + '</span>';
      html += '</div>';

      // 正文
      html += '<div class="article-content">' + marked.parse(md) + '</div>';

      // 标签
      if (post.tags && post.tags.length) {
        html += '<div class="article-footer-tags">';
        html += '  <span class="article-footer-label">标签：</span>';
        for (var k = 0; k < post.tags.length; k++) {
          html += '<a class="tag" href="#/?tag=' + encodeURIComponent(post.tags[k]) + '">#' + escapeHtml(post.tags[k]) + '</a>';
        }
        html += '</div>';
      }

      html += '</article></div>';

      app.innerHTML = html;
      document.title = post.title + ' - ' + SITE_CONFIG.title;
      window.scrollTo(0, 0);
      if (typeof hljs !== 'undefined') {
        app.querySelectorAll('pre code').forEach(function (block) {
          hljs.highlightElement(block);
        });
      }
    })
    .catch(function () {
      render404();
    });
}

function renderAbout() {
  app.innerHTML = renderLoading();

  fetch(SITE_CONFIG.baseUrl + 'about.md')
    .then(function (res) {
      if (!res.ok) throw new Error('Not found');
      return res.text();
    })
    .then(function (md) {
      var html = '<div class="container container--narrow">';
      html += '<article class="article-detail">';
      html += '  <div class="article-breadcrumb">';
      html += '    <a href="#/" class="back-link">&larr; 返回首页</a>';
      html += '    <div class="breadcrumb-path"><span class="breadcrumb-current">关于我</span></div>';
      html += '  </div>';
      html += '  <div class="article-content">' + marked.parse(md) + '</div>';
      html += '</article></div>';

      app.innerHTML = html;
      document.title = '关于 - ' + SITE_CONFIG.title;
      window.scrollTo(0, 0);
      if (typeof hljs !== 'undefined') {
        app.querySelectorAll('pre code').forEach(function (block) {
          hljs.highlightElement(block);
        });
      }
    })
    .catch(function () {
      render404();
    });
}

function render404() {
  var html = '<div class="container container--narrow text-center">';
  html += '<div class="not-found">';
  html += '  <h1 class="not-found-title">404</h1>';
  html += '  <p class="not-found-text">页面未找到</p>';
  html += '  <a href="#/" class="back-link">&larr; 返回首页</a>';
  html += '</div></div>';

  app.innerHTML = html;
  document.title = '404 - ' + SITE_CONFIG.title;
  window.scrollTo(0, 0);
}
