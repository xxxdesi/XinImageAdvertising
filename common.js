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
        });
    }

    // 点击菜单项后关闭移动菜单
    document.querySelectorAll('.nav-menu a, .mega-link-item').forEach(el => {
        el.addEventListener('click', () => {
            if (window.innerWidth < 900 && navMenu) {
                navMenu.classList.remove('open');
            }
        });
    });

    // 下拉菜单位置修正绑定
    document.querySelectorAll('.nav-item.has-mega').forEach(item => {
        item.addEventListener('mouseenter', () => {
            setTimeout(() => adjustMegaMenuPosition(), 10);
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
            
            // 兼容带参数的链接匹配（如 case.html?type=tech 提取出 case.html）
            const hrefFile = href.split('?')[0];
            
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
    const visibleMenu = document.querySelector('.nav-item.has-mega:hover .mega-menu');
    if (visibleMenu) adjustMegaMenuPosition();
});