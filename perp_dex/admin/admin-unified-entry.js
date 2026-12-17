/**
 * 在运营控制台内加载本地 HTML 时隐藏历史侧栏（?chromeless=1 或位于 iframe 中）。
 * 不做跳转到壳；菜单与路由由 perp_ops_console 统一管理。
 */
(function () {
    function isChromeless() {
        try {
            if (new URLSearchParams(location.search).get('chromeless') === '1') return true;
        } catch (e) { /* ignore */ }
        try {
            return window.self !== window.top;
        } catch (e) {
            return true;
        }
    }

    function hideLegacySidebar() {
        document.documentElement.classList.add('admin-chromeless-mode');
        var aside = document.getElementById('admin-sidebar');
        if (aside) aside.setAttribute('hidden', 'hidden');
    }

    if (isChromeless()) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', hideLegacySidebar);
        } else {
            hideLegacySidebar();
        }
    }
})();