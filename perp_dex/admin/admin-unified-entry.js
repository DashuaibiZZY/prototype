/**
 * Perp 后台统一入口：壳内嵌入隐藏侧栏；顶层直达旧 HTML 时跳转到 perp_ops_console Hash 路由。
 */
(function () {
    var CONSOLE = 'perp-ops-console/perp_ops_console.html';

    /** @type {Record<string, string>} 页面文件名（小写）→ 壳内 Hash 路径（含 #） */
    var ROUTE_BY_PAGE = {
        '权限配置后台.html': '#/platform/permissions',
        '合约交易后台.html': '#/platform/contract-trading',
        '邀请返佣后台.html': '#/platform/invite-rebate',
        '代理中心后台.html': '#/platform/partners',
        '体验金后台.html': '#/platform/bonus-card-config',
        '排行榜后台.html': '#/platform/leaderboard-users',
        'vip配置.html': '#/platform/vip-config',
        '用户费率设置.html': '#/platform/fee-settings',
        '费率操作记录.html': '#/platform/fee-logs',
        '积分后台.html': '#/platform/points-overview',
        '法币汇率配置.html': '#/system-config',
        '风险保障基金管理.html': '#/platform/contract-trading',
        '用户中心.html': '#/dashboard',
        '用户中心详情.html': '#/dashboard',
        '用户中心api管理.html': '#/dashboard',
        '用户冻结设置.html': '#/dashboard',
        '冻结操作记录.html': '#/dashboard',
        '做市商数据看板.html': '#/dashboard',
        '做市商数据详情.html': '#/dashboard',
        '做市商数据详情-日交易额展开.html': '#/dashboard',
        '做市商数据详情-日资产展开.html': '#/dashboard',
        '活动上架管理系统.html': '#/activities',
        '消息中心后台.html': '#/message-data'
    };

    var HASH_REFINEMENT = {
        '代理中心后台.html': {
            agent: '#/platform/partners',
            'partner-applications': '#/platform/partner-applications',
            migrate: '#/platform/rebate-migrations',
            approval: '#/platform/partner-approvals',
            settlement: '#/platform/commission-settlement',
            logs: '#/platform/partner-logs'
        },
        '体验金后台.html': {
            config: '#/platform/bonus-card-config',
            issue: '#/platform/bonus-batch-issue',
            approval: '#/platform/bonus-approvals',
            users: '#/platform/bonus-query-reclaim',
            logs: '#/platform/bonus-logs'
        },
        '用户费率设置.html': {
            approval: '#/platform/fee-approvals'
        },
        '积分后台.html': {
            overview: '#/platform/points-overview',
            config: '#/platform/points-pool',
            bonus: '#/platform/points-bonus',
            users: '#/platform/points-users',
            manual: '#/platform/points-manual',
            approval: '#/platform/points-approvals',
            logs: '#/platform/points-logs'
        },
        '权限配置后台.html': {
            staff: '#/platform/permissions'
        }
    };

    function fileNameFromPath() {
        var path = (location.pathname || '').split('/').pop() || '';
        try {
            path = decodeURIComponent(path);
        } catch (e) { /* ignore */ }
        return path;
    }

    function searchAllowsEmbed() {
        try {
            return new URLSearchParams(location.search).get('embed') === '1';
        } catch (e) {
            return false;
        }
    }

    function searchBlocksRedirect() {
        try {
            var q = new URLSearchParams(location.search);
            return q.get('no-redirect') === '1' || q.get('embed') === '1';
        } catch (e) {
            return false;
        }
    }

    function isEmbedContext() {
        if (searchAllowsEmbed()) return true;
        try {
            return window.self !== window.top;
        } catch (e) {
            return true;
        }
    }

    function resolveConsoleHash(page) {
        var key = (page || '').toLowerCase();
        var base = ROUTE_BY_PAGE[key] || '#/dashboard';
        var refined = HASH_REFINEMENT[page] || HASH_REFINEMENT[key];
        if (refined) {
            var fragment = (location.hash || '').replace(/^#/, '');
            var part = fragment.split('?')[0];
            if (part && refined[part]) return refined[part];
        }
        return base;
    }

    function redirectToConsole() {
        var page = fileNameFromPath();
        var hash = resolveConsoleHash(page);
        var target = new URL(CONSOLE + hash, location.href);
        location.replace(target.href);
    }

    function markEmbedDom() {
        document.documentElement.classList.add('admin-embed-mode');
        function hideSidebar() {
            var aside = document.getElementById('admin-sidebar');
            if (aside) aside.setAttribute('hidden', 'hidden');
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', hideSidebar);
        } else {
            hideSidebar();
        }
    }

    if (!isEmbedContext()) {
        if (!searchBlocksRedirect() && fileNameFromPath().toLowerCase().endsWith('.html')) {
            redirectToConsole();
            return;
        }
    } else {
        markEmbedDom();
    }
})();