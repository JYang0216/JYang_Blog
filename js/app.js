/**
 * app.js — 应用入口：搜索、移动端菜单、回到顶部、路由注册
 */
var currentSearch = '';
var currentTag = '';

/* 搜索框与当前查询保持同步（renderer.js 渲染首页后调用） */
function syncSearchInput(query) {
  var input = document.getElementById('searchInput');
  if (input) input.value = query || '';
}

function handleSearch(query) {
  currentSearch = query;

  var hash = window.location.hash;
  if (hash === '#/' || hash === '' || hash === '#') {
    // 已在首页：只重渲染列表，不跳转
    renderHome({ search: currentSearch, tag: currentTag });
  } else {
    window.location.hash = '#/';
  }
}

function resetHomeFilter(event) {
  if (event) event.preventDefault();

  currentSearch = '';
  currentTag = '';
  syncSearchInput('');

  var hash = window.location.hash;
  if (hash && hash !== '#/' && hash !== '#') {
    window.location.hash = '#/';
  } else {
    renderHome({ search: '', tag: '' });
  }
}

function toggleMobileMenu() {
  var menu = document.getElementById('navMenu');
  if (menu) menu.classList.toggle('open');
}

/* 回到顶部按钮 */
window.addEventListener('scroll', function () {
  var btn = document.getElementById('backToTop');
  if (!btn) return;
  if (window.scrollY > 300) {
    btn.classList.add('visible');
  } else {
    btn.classList.remove('visible');
  }
});

/* 页脚年份 */
(function () {
  var yearEl = document.getElementById('footerYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

/* 搜索框事件 */
(function () {
  var input = document.getElementById('searchInput');
  if (!input) return;

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      handleSearch(input.value.trim());
    }, 120);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      input.value = '';
      handleSearch('');
    }
  });
})();

/* 点击卡片外部关闭移动端菜单 */
document.addEventListener('click', function (e) {
  var menu = document.getElementById('navMenu');
  var toggle = document.getElementById('mobileToggle');
  if (!menu || !menu.classList.contains('open')) return;
  if (menu.contains(e.target) || (toggle && toggle.contains(e.target))) return;
  menu.classList.remove('open');
});

/* ---------------- 路由注册 ---------------- */
(function () {
  Router.addRoute(/^#\/$/, function () {
    currentTag = '';
    renderHome({ search: currentSearch, tag: currentTag });
  });

  Router.addRoute(/^#\/\?tag=(.+)$/, function (tag) {
    currentTag = decodeURIComponent(tag);
    renderHome({ search: currentSearch, tag: currentTag });
  });

  Router.addRoute(/^#\/home$/, function () {
    currentTag = '';
    renderHome({ search: currentSearch, tag: currentTag });
  });

  Router.addRoute(/^#\/article\/(.+)$/, renderArticle);

  Router.addRoute(/^#\/about$/, renderAbout);

  // 解析初始 URL 中的标签参数
  var hash = window.location.hash || '#/';
  var tagMatch = hash.match(/^#\/\?tag=(.+)$/);
  if (tagMatch) {
    currentTag = decodeURIComponent(tagMatch[1]);
  }

  Router.start();
})();
