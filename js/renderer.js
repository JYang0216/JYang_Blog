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

/* Markdown 与代码高亮按需加载，首页和关于页不依赖 CDN */
var markdownLibsPromise = null;
var markedConfigured = false;
var highlightCssRequested = false;

function ensureHighlightCss() {
  if (highlightCssRequested) return;
  highlightCssRequested = true;

  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/styles/github-dark.min.css';
  document.head.appendChild(link);
}

function configureMarked() {
  if (!markedConfigured && typeof marked !== 'undefined') {
    marked.use({ breaks: true, gfm: true });
    markedConfigured = true;
  }
}

function loadScript(src) {
  return new Promise(function (resolve, reject) {
    var script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = function () { reject(new Error('脚本加载失败：' + src)); };
    document.head.appendChild(script);
  });
}

function ensureMarkdownLibs() {
  ensureHighlightCss();

  if (typeof marked !== 'undefined' && typeof hljs !== 'undefined') {
    configureMarked();
    return Promise.resolve();
  }

  if (!markdownLibsPromise) {
    var tasks = [];
    if (typeof marked === 'undefined') {
      tasks.push(loadScript('https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js'));
    }
    if (typeof hljs === 'undefined') {
      tasks.push(loadScript('https://cdn.jsdelivr.net/gh/highlightjs/cdn-release@11.11.1/build/highlight.min.js'));
    }
    markdownLibsPromise = Promise.all(tasks).then(function () {
      configureMarked();
    }).catch(function (err) {
      markdownLibsPromise = null;
      throw err;
    });
  }
  return markdownLibsPromise;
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
  var allPosts = getPublishedPosts();
  var posts = allPosts.slice();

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

  var isFiltering = !!(searchQuery || selectedTag);
  var featured = (!isFiltering && posts.length) ? posts[0] : null;
  var listPosts = featured ? posts.slice(1) : posts;

  var html = '<div class="home-page">';

  // 首屏只在无筛选时出现，避免干扰检索结果
  if (!isFiltering) {
    html += '<section class="home-hero" aria-labelledby="homeTitle">';
    html += '  <div class="home-masthead">';
    html += '    <div class="home-masthead-left">';
    html += '      <span class="home-masthead-brand">JYang Blog</span>';
    html += '      <span class="home-masthead-meta">嵌入式开发 / 技术写作</span>';
    html += '    </div>';
    html += '    <span class="home-masthead-year">2026</span>';
    html += '  </div>';

    html += '  <div class="home-hero-body">';
    html += '    <h1 class="home-title" id="homeTitle">把调试现场，<br><span>写成能复用的笔记。</span></h1>';
    html += '    <div class="home-hero-aside">';
    html += '      <p class="home-lead">记录 C 语言、STM32、RTOS、ESP32 与 AI 工具实践。项目里踩过的坑、验证过的方案，整理成可以直接复用的文字。</p>';
    html += '      <div class="home-actions">';
    html += '        <button type="button" class="home-btn home-btn--primary" onclick="document.getElementById(\'latest\').scrollIntoView({behavior:\'smooth\'})">浏览文章 <svg class="home-btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>';
    html += '        <a class="home-btn home-btn--ghost" href="#/about">关于作者 <svg class="home-btn-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>';
    html += '      </div>';
    html += '      <div class="home-stats-inline">';
    html += '        <span><strong>' + allPosts.length + '</strong> 篇文章</span>';
    html += '        <span><strong>' + Object.keys(getCategories()).length + '</strong> 个分类</span>';
    html += '        <span><strong>' + SITE_CONFIG.globalTags.length + '</strong> 个标签</span>';
    html += '      </div>';
    html += '    </div>';
    html += '  </div>';

    if (featured) {
      html += '  <a class="home-cover" href="#/article/' + encodeURIComponent(featured.slug) + '">';
      html += '    <span class="home-cover-index" aria-hidden="true">01</span>';
      html += '    <div class="home-cover-main">';
      html += '      <span class="home-cover-label">最新文章 · ' + formatDate(featured.date) + '</span>';
      html += '      <h2 class="home-cover-title">' + escapeHtml(featured.title) + '</h2>';
      html += '      <p class="home-cover-excerpt">' + escapeHtml(featured.excerpt) + '</p>';
      html += '    </div>';
      html += '    <div class="home-cover-side">';
      html += '      <div class="home-cover-tags">';
      if (featured.tags) {
        for (var f = 0; f < Math.min(featured.tags.length, 3); f++) {
          html += '<span class="home-cover-tag">#' + escapeHtml(featured.tags[f]) + '</span>';
        }
      }
      html += '      </div>';
      html += '      <span class="home-cover-more">阅读全文 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
      html += '    </div>';
      html += '  </a>';
    }

    html += '</section>';
  }

  html += '<div class="container" id="latest"><div class="home-layout"><div class="home-main">';

  // 过滤提示条
  if (searchQuery || selectedTag) {
    html += '<div class="filter-bar"><div>';
    html += '<span class="filter-bar-label">当前过滤：</span>';
    if (selectedTag) html += '<span class="filter-bar-badge">#' + escapeHtml(selectedTag) + '</span>';
    if (searchQuery) html += '<span class="filter-bar-badge">"' + escapeHtml(searchQuery) + '"</span>';
    html += '</div><a href="#/" class="filter-bar-clear" onclick="resetHomeFilter(event)">重置</a></div>';
  }

  var heading = '更多文章';
  if (selectedTag) heading = '# ' + escapeHtml(selectedTag) + ' 的文章';
  else if (searchQuery) heading = '搜索结果';

  html += '<div class="home-section-head">';
  html += '  <span class="home-section-kicker">ARCHIVE</span>';
  html += '  <h2>' + heading + '</h2>';
  html += '  <span class="home-section-count">' + listPosts.length + ' 篇</span>';
  html += '</div>';

  html += '<div class="card-list">';
  for (var i = 0; i < listPosts.length; i++) {
    var post = listPosts[i];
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
  html += '</div>';

  if (listPosts.length === 0) {
    html += '<div class="empty-state">';
    if (isFiltering) {
      html += '<p>暂无匹配的文章</p><a href="#/" onclick="resetHomeFilter(event)">清除检索条件</a>';
    } else {
      html += '<p>已经看完全部文章</p><a href="#/" onclick="resetHomeFilter(event)">回到最新</a>';
    }
    html += '</div>';
  }

  html += '</div>';
  html += renderSidebar(selectedTag);
  html += '</div></div>';

  html += '</div>';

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

  var libsFailed = false;

  fetch(SITE_CONFIG.baseUrl + 'posts/' + encodeURIComponent(slug) + '.md')
    .then(function (res) {
      if (!res.ok) throw new Error('Not found');
      return res.text();
    })
    .then(function (md) {
      return ensureMarkdownLibs().catch(function (err) {
        libsFailed = true;
        throw err;
      }).then(function () {
        return md;
      });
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
      if (libsFailed) {
        renderArticleError();
      } else {
        render404();
      }
    });
}

function renderArticleError() {
  var html = '<div class="container container--narrow text-center">';
  html += '<div class="not-found">';
  html += '  <h1 class="not-found-title">!</h1>';
  html += '  <p class="not-found-text">文章渲染组件加载失败，请检查网络后刷新。</p>';
  html += '  <a href="#/" class="back-link">&larr; 返回首页</a>';
  html += '</div></div>';

  app.innerHTML = html;
  document.title = '加载失败 - ' + SITE_CONFIG.title;
  window.scrollTo(0, 0);
}

function renderAbout() {
  var template = document.getElementById('aboutTemplate');
  if (!template) { render404(); return; }

  app.innerHTML = '';
  app.appendChild(template.content.cloneNode(true));

  var stats = {
    posts: getPublishedPosts().length,
    categories: Object.keys(getCategories()).length,
    tags: SITE_CONFIG.globalTags.length
  };
  var nodes = app.querySelectorAll('[data-about-count]');
  for (var i = 0; i < nodes.length; i++) {
    var key = nodes[i].getAttribute('data-about-count');
    nodes[i].textContent = stats[key] || 0;
  }

  document.title = '关于 - ' + SITE_CONFIG.title;
  window.scrollTo(0, 0);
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
