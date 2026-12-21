// ==========================================
// load-nav.js - 动态加载导航与页脚（支持中英文目录）
// ==========================================

document.addEventListener('DOMContentLoaded', function () {
    // 判断是否在英文目录 en/ 下
    const isEn = location.pathname.includes('/en/');

    // 中文页：根目录的 nav.html / footer.html
    // 英文页：en/ 目录下的 nav-en.html / footer-en.html
    const navFile = isEn ? 'nav-en.html' : 'nav.html';
    const footerFile = isEn ? 'footer-en.html' : 'footer.html';

    // ========== 加载导航 ==========
    fetch(navFile)
        .then(res => {
            if (!res.ok) throw new Error('导航请求失败');
            return res.text();
        })
        .then(html => {
            const navEl = document.getElementById('navbar-placeholder');
            if (navEl) {
                navEl.innerHTML = html;

                const navbar = navEl.querySelector('.main-navbar');
                if (navbar) {
                    navEl.style.height = navbar.offsetHeight + 'px';
                }

                if (typeof window.initNavInteractions === 'function') {
                    window.initNavInteractions();
                }
                if (typeof window.setActiveNav === 'function') {
                    window.setActiveNav();
                }
            }
        })
        .catch(err => console.error('导航加载失败:', err));

    // ========== 加载页脚 ==========
    fetch(footerFile)
        .then(res => {
            if (!res.ok) throw new Error('页脚请求失败');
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