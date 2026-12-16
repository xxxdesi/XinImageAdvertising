// ==========================================
// load-nav.js - 动态加载导航与页脚
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
  // ========== 加载导航 ==========
  fetch('nav.html')
    .then(res => res.text())
    .then(html => {
      const navEl = document.getElementById('navbar-placeholder');
      if (navEl) {
        navEl.innerHTML = html;
        
        // ★ 关键修复：获取注入后的导航栏高度，赋给占位符，防止下方内容被遮挡
        const navbar = navEl.querySelector('.main-navbar');
        if (navbar) {
            navEl.style.height = navbar.offsetHeight + 'px'; 
        }

        // 初始化交互
        if (typeof window.initNavInteractions === 'function') window.initNavInteractions();
        // 设置高亮
        if (typeof window.setActiveNav === 'function') window.setActiveNav();
      }
    })
    .catch(err => console.error('导航加载失败:', err));

    // ========== 2. 加载页脚 ==========
    fetch('footer.html')
        .then(res => {
            if (!res.ok) throw new Error('网络请求失败');
            return res.text();
        })
        .then(html => {
            const footerEl = document.getElementById('footer-placeholder');
            if (footerEl) {
                footerEl.innerHTML = html;
            }
        })
        .catch(err => console.error('页脚加载失败:', err));
        
});