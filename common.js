// ==========================================
// common.js - 导航高亮、移动端菜单、下拉菜单位置修正
// ==========================================

// 1. 移动端菜单与下拉绑定（导航注入后需重新调用）
window.initNavInteractions = function() {
    const toggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    // 防止重复绑定：先克隆节点替换自身，清除旧事件
    if (toggle && navMenu) {
        const newToggle = toggle.cloneNode(true);
        toggle.parentNode.replaceChild(newToggle, toggle);

        newToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            // 关闭整个菜单时，顺便收起所有下拉
            if (!navMenu.classList.contains('open')) {
                document.querySelectorAll('.nav-item.mega-open').forEach(item => {
                    item.classList.remove('mega-open');
                });
            }
        });
    }

    // 给每个带下拉的标题右侧自动加一个向下箭头（桌面端隐藏，手机端显示）
    document.querySelectorAll('.nav-item.has-mega > a').forEach(link => {
        if (!link.querySelector('.nav-arrow')) {
            const arrow = document.createElement('span');
            arrow.className = 'nav-arrow';
            arrow.innerHTML = '<i class="fas fa-chevron-down"></i>';
            link.appendChild(arrow);

            // 点击箭头：只展开/收起下拉，不跳转页面
            arrow.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();

                const item = this.closest('.nav-item');
                if (!item) return;

                const isOpen = item.classList.contains('mega-open');

                // 先收起其他已展开的
                document.querySelectorAll('.nav-item.mega-open').forEach(other => {
                    if (other !== item) other.classList.remove('mega-open');
                });

                // 再切换当前
                if (isOpen) {
                    item.classList.remove('mega-open');
                } else {
                    item.classList.add('mega-open');
                }
            });
        }
    });

    // 点击标题或菜单项：正常跳转，手机端同时关闭整个菜单
    document.querySelectorAll('.nav-menu a, .mega-link-item').forEach(el => {
        if (el.dataset.navCloseBound) return;
        el.dataset.navCloseBound = '1';

        el.addEventListener('click', (e) => {
            // 点的是箭头，不触发关闭/跳转逻辑
            if (e.target.closest('.nav-arrow')) return;

            if (window.innerWidth <= 900 && navMenu) {
                navMenu.classList.remove('open');
                document.querySelectorAll('.nav-item.mega-open').forEach(item => {
                    item.classList.remove('mega-open');
                });
            }
        });
    });

    // 下拉菜单位置修正绑定（仅桌面端）
    document.querySelectorAll('.nav-item.has-mega').forEach(item => {
        item.addEventListener('mouseenter', () => {
            if (window.innerWidth > 900) {
                setTimeout(() => adjustMegaMenuPosition(), 10);
            }
        });
    });
};

// 2. 导航栏高亮当前页面
window.setActiveNav = function() {
    // 获取当前页面文件名（如 index.html）
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-menu > .nav-item');

    navItems.forEach(item => {
        const link = item.querySelector('a');
        if (link) {
            const href = link.getAttribute('href');
            if (!href) return;

            // 兼容带参数和锚点的链接匹配（如 case.html?type=tech 提取出 case.html）
            const hrefFile = href.split('?')[0].split('#')[0];

            if (hrefFile === currentPath) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        }
    });
};

// 3. 调整下拉菜单位置（避免超出视口）
function adjustMegaMenuPosition() {
    if (window.innerWidth <= 900) return;

    const megaMenus = document.querySelectorAll('.nav-item.has-mega .mega-menu');
    megaMenus.forEach(menu => {
        menu.style.left = '';
        menu.style.right = '';
        const rect = menu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            menu.style.left = 'auto';
            menu.style.right = 'auto';
        } else if (rect.left < 0) {
            menu.style.left = '0';
            menu.style.right = 'auto';
        }
    });
}

// 窗口缩放时重新计算下拉位置
window.addEventListener('resize', () => {
    if (window.innerWidth <= 900) return;
    const visibleMenu = document.querySelector('.nav-item.has-mega:hover .mega-menu');
    if (visibleMenu) adjustMegaMenuPosition();
});

// 全局懒加载：滚动到附近再加载带 data-src 的图片
document.addEventListener('DOMContentLoaded', function () {
    const lazyImages = document.querySelectorAll('img[data-src]');
    if (!lazyImages.length) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        }, { rootMargin: '200px 0px' });

        lazyImages.forEach(img => observer.observe(img));
    } else {
        lazyImages.forEach(img => img.src = img.getAttribute('data-src'));
    }
});
// ==========================================
// 页面加载遮罩：等导航、logo、页面第一张图加载完再显示
// ==========================================
(function initPageLoading() {
    let loading = document.getElementById('pageLoading');
    if (!loading) {
        loading = document.createElement('div');
        loading.id = 'pageLoading';
        loading.className = 'page-loading';
        loading.innerHTML = '<div class="page-loading-spinner"></div>';
        document.body.prepend(loading);
    }

    let finished = false;

    function hideLoading() {
        if (finished) return;
        finished = true;
        loading.classList.add('hide');
        setTimeout(() => {
            if (loading && loading.parentNode) loading.remove();
        }, 350);
    }

    function getFirstImageSrc() {
        // 首页轮播图：优先取第一个 slide 的内联 background-image
        const firstSlide = document.querySelector('.mySwiper .swiper-slide');
        if (firstSlide) {
            const inlineBg = firstSlide.style.backgroundImage || getComputedStyle(firstSlide).backgroundImage;
            const match = inlineBg.match(/url\(["']?([^"')]+)["']?\)/);
            if (match && match[1]) return match[1];
        }

        // 广告 / 商业 / 活动 / 展厅页主图
        const adMain = document.querySelector('.ad-main-image');
        if (adMain) return adMain.getAttribute('src') || adMain.getAttribute('data-src');

        // 案例详情主图
        const detailMain = document.querySelector('.main-img');
        if (detailMain) return detailMain.getAttribute('src');

        // 案例列表第一张背景图
        const caseImg = document.querySelector('#caseGrid .case-img');
        if (caseImg) {
            const bg = caseImg.style.backgroundImage || getComputedStyle(caseImg).backgroundImage;
            const match = bg.match(/url\(["']?([^"')]+)["']?\)/);
            if (match && match[1]) return match[1];
        }

        return null;
    }

    function checkReady() {
        return new Promise(resolve => {
            const navbar = document.querySelector('.main-navbar');
            if (!navbar) return resolve(false);

            const logo = navbar.querySelector('.logo-area img');
            if (logo && !(logo.complete && logo.naturalWidth > 0)) {
                // 正在加载或失败：加载完成再判断
                return resolve(false);
            }

            const src = getFirstImageSrc();
            if (!src) return resolve(true);

            const img = new Image();
            img.onload = () => resolve(true);
            img.onerror = () => resolve(true);
            img.src = src;
            if (img.complete) resolve(true);
        });
    }

    const start = Date.now();
    const timer = setInterval(async () => {
        const ready = await checkReady();
        if (ready || Date.now() - start > 10000) {
            clearInterval(timer);
            hideLoading();
        }
    }, 120);
})();