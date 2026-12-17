/**
 * 历史侧栏：仅在独立打开本地 HTML 时展示；由 perp_ops_console 加载时通过 admin-unified-entry.js（chromeless）隐藏。
 */
(function () {
    const MODULES = [
        {
            title: '系统',
            hidden: true, // legacy 权限与用户 / #staff 已下线，敏感组页保留但不再进侧栏
            items: [
                { key: 'sys-admin', label: '权限与用户', href: '权限配置后台.html#groups' }
            ]
        },
        {
            title: '平台配置',
            items: [
                { key: 'platform-fiat-rate', label: '法币汇率配置', href: '法币汇率配置.html' }
            ]
        },
        {
            title: '邀请返佣',
            items: [
                { key: 'invite-rebate', label: '邀请返佣管理', href: '邀请返佣后台.html' }
            ]
        },
        {
            title: '合伙人中心',
            items: [
                { key: 'agent-mgmt', label: '合伙人管理', href: '代理中心后台.html#agent' },
                { key: 'agent-applications', label: '合伙人申请管理', href: '代理中心后台.html#partner-applications' },
                { key: 'agent-migrate', label: '迁移返佣关系', href: '代理中心后台.html#migrate' },
                { key: 'agent-approval', label: '合伙人审核', href: '代理中心后台.html#approval' },
                { key: 'agent-settlement', label: '佣金对账与发放', href: '代理中心后台.html#settlement' },
                { key: 'agent-logs', label: '操作记录', href: '代理中心后台.html#logs' }
            ]
        },
        {
            title: '体验金',
            items: [
                { key: 'trial-config', label: '卡组配置', href: '体验金后台.html#config' },
                { key: 'trial-issue', label: '批量发放', href: '体验金后台.html#issue' },
                { key: 'trial-approval', label: '发放审批', href: '体验金后台.html#approval' },
                { key: 'trial-users', label: '数据查询&回收', href: '体验金后台.html#users' },
                { key: 'trial-logs', label: '操作记录', href: '体验金后台.html#logs' }
            ]
        },
        {
            title: '用户中心',
            items: [
                { key: 'user-data', label: '用户数据', href: '用户中心.html' },
                { key: 'mm-dashboard', label: '做市商数据看板', href: '做市商数据看板.html' }
            ]
        },
        {
            title: '风控冻结',
            hidden: true, // 模块暂缓开发；需要时去掉 hidden 即可恢复侧栏
            items: [
                { key: 'freeze-settings', label: '用户冻结设置', href: '用户冻结设置.html' },
                { key: 'freeze-log', label: '冻结操作记录', href: '冻结操作记录.html' }
            ]
        },
        {
            title: '合约配置',
            items: [
                { key: 'contract-pairs', label: '交易对配置', href: '合约交易后台.html' },
                { key: 'risk-fund', label: '风险保障基金管理', href: '风险保障基金管理.html' }
            ]
        },
        {
            title: '排行榜',
            items: [
                { key: 'leaderboard', label: '排行榜用户数据配置', href: '排行榜后台.html' }
            ]
        },
        {
            title: 'VIP & 费率',
            items: [
                { key: 'fee-vip-config', label: 'VIP 配置', href: 'VIP配置.html' },
                { key: 'fee-settings', label: '用户费率设置', href: '用户费率设置.html' },
                { key: 'fee-approval', label: '费率审批', href: '用户费率设置.html#approval' },
                { key: 'fee-log', label: '费率操作记录', href: '费率操作记录.html' }
            ]
        },
        {
            title: '积分',
            items: [
                { key: 'points-overview', label: '积分发放总览', href: '积分后台.html#overview' },
                { key: 'points-config', label: '每周积分总池设置', href: '积分后台.html#config' },
                { key: 'points-bonus', label: '积分加成配置', href: '积分后台.html#bonus' },
                { key: 'points-users', label: '用户积分查询', href: '积分后台.html#users' },
                { key: 'points-manual', label: '手动发放积分', href: '积分后台.html#manual' },
                { key: 'points-approval', label: '积分审核', href: '积分后台.html#approval' },
                { key: 'points-logs', label: '操作记录', href: '积分后台.html#logs' }
            ]
        }
    ];

    let lastSidebarKey = '';
    let lastSidebarFooter = '';

    function renderSidebar(activeKey, footerText) {
        if (activeKey) lastSidebarKey = activeKey;
        if (footerText !== undefined) lastSidebarFooter = footerText;
        const key = lastSidebarKey;
        const foot = lastSidebarFooter;
        const aside = document.getElementById('admin-sidebar');
        if (!aside) return;

        let html = '<div class="p-6 shrink-0"><span class="text-white font-black text-2xl tracking-tighter italic uppercase">ForX Admin</span></div>';
        html += '<nav class="flex-1 overflow-y-auto px-3 pb-4 space-y-4">';

        MODULES.filter(function (mod) { return !mod.hidden; }).forEach(function (mod) {
            html += '<div><div class="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">' + mod.title + '</div><div class="space-y-0.5">';
            mod.items.forEach(function (item) {
                const isActive = item.key === key;
                const cls = isActive
                    ? 'sidebar-item-active flex items-center px-3 py-2.5 text-[12px] font-medium rounded-lg transition-colors'
                    : 'flex items-center px-3 py-2.5 text-[12px] font-medium text-slate-300 hover:bg-slate-800 rounded-lg transition-colors';
                html += '<a href="' + item.href + '" class="' + cls + '">' + item.label + '</a>';
            });
            html += '</div></div>';
        });

        html += '</nav>';
        if (foot) {
            html += '<div class="p-4 border-t border-slate-800 text-slate-500 text-[11px] shrink-0">' + foot + '</div>';
        }
        aside.innerHTML = html;
    }

    function initHashRouter(routeMap, defaultHash, activeKeyMap) {
        function apply() {
            const hash = (location.hash || '').replace('#', '') || defaultHash;
            const baseHash = hash.split('?')[0];
            if (routeMap[baseHash]) routeMap[baseHash]();
            if (activeKeyMap && activeKeyMap[baseHash]) {
                renderSidebar(activeKeyMap[baseHash]);
            }
        }
        window.addEventListener('hashchange', apply);
        apply();
        return apply;
    }

    window.initAdminSidebar = renderSidebar;
    window.initAdminHashRouter = initHashRouter;
})();
