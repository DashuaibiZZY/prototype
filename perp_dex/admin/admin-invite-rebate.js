/**
 * 邀请返佣管理 — 数据预览 / 用户列表 / 回收待结算
 */
(function () {
    const PERIOD_SCALES = { '1D': 0.05, '1W': 0.24, '1M': 0.52, '3M': 0.81, 'ALL': 1 };

    const INVITE_REBATE_USERS = [
        {
            uid: '100234',
            wallet: '0xA1b2...9F3e',
            email: 'alice@forx.io',
            level: 3,
            rebateRatio: 25,
            inviteCount: 18,
            activeFriends: 11,
            directClientVol: 12800000,
            directClientFee: 18420,
            totalRebated: 4286.50,
            pendingRebate: 312.80,
            reclaimedRebate: 92.20,
            pendingReclaimRebate: 24.50,
            settlementStatus: 'normal'
        },
        {
            uid: '100891',
            wallet: '0xB3c4...2D8a',
            email: '',
            level: 2,
            rebateRatio: 20,
            inviteCount: 9,
            activeFriends: 6,
            directClientVol: 6200000,
            directClientFee: 8920,
            totalRebated: 1684.00,
            pendingRebate: 156.40,
            reclaimedRebate: 32.55,
            pendingReclaimRebate: 12.00,
            settlementStatus: 'normal'
        },
        {
            uid: '100567',
            wallet: '0xC5d6...7E1b',
            email: 'carol@mail.com',
            level: 1,
            rebateRatio: 15,
            inviteCount: 5,
            activeFriends: 3,
            directClientVol: 3100000,
            directClientFee: 4210,
            totalRebated: 612.35,
            pendingRebate: 48.20,
            reclaimedRebate: 15.20,
            pendingReclaimRebate: 8.00,
            settlementStatus: 'normal'
        },
        {
            uid: '100802',
            wallet: '0xD7e8...4C2f',
            email: 'david@forx.io',
            level: 0,
            rebateRatio: 10,
            inviteCount: 2,
            activeFriends: 0,
            directClientVol: 420000,
            directClientFee: 580,
            totalRebated: 58.00,
            pendingRebate: 12.60,
            reclaimedRebate: 0,
            pendingReclaimRebate: 5.50,
            settlementStatus: 'frozen'
        },
        {
            uid: '100915',
            wallet: '0xE9f0...8A5d',
            email: '',
            level: 2,
            rebateRatio: 20,
            inviteCount: 7,
            activeFriends: 5,
            directClientVol: 5400000,
            directClientFee: 7680,
            totalRebated: 1420.80,
            pendingRebate: 0,
            reclaimedRebate: 0,
            pendingReclaimRebate: 0,
            settlementStatus: 'normal'
        },
        {
            uid: '100678',
            wallet: '0xF1a2...3B6c',
            email: 'eva@forx.io',
            level: 1,
            rebateRatio: 15,
            inviteCount: 4,
            activeFriends: 2,
            directClientVol: 2680000,
            directClientFee: 3520,
            totalRebated: 498.20,
            pendingRebate: 36.75,
            reclaimedRebate: 18.40,
            pendingReclaimRebate: 6.25,
            settlementStatus: 'frozen'
        },
        {
            uid: '100443',
            wallet: '0x12Ab...Cd45',
            email: 'frank@forx.io',
            level: 0,
            rebateRatio: 10,
            inviteCount: 1,
            activeFriends: 0,
            directClientVol: 86000,
            directClientFee: 120,
            totalRebated: 12.00,
            pendingRebate: 4.80,
            reclaimedRebate: 0,
            pendingReclaimRebate: 0,
            settlementStatus: 'normal'
        },
        {
            uid: '100329',
            wallet: '0x34Cd...Ef67',
            email: '',
            level: 3,
            rebateRatio: 25,
            inviteCount: 22,
            activeFriends: 12,
            directClientVol: 15200000,
            directClientFee: 22100,
            totalRebated: 5120.00,
            pendingRebate: 428.50,
            reclaimedRebate: 45.80,
            pendingReclaimRebate: 20.00,
            settlementStatus: 'normal'
        },
        {
            uid: '100776',
            wallet: '0x56Ef...Gh89',
            email: 'grace@forx.io',
            level: 2,
            rebateRatio: 20,
            inviteCount: 8,
            activeFriends: 4,
            directClientVol: 4980000,
            directClientFee: 7120,
            totalRebated: 1288.40,
            pendingRebate: 92.30,
            reclaimedRebate: 22.10,
            pendingReclaimRebate: 0,
            settlementStatus: 'normal'
        },
        {
            uid: '100512',
            wallet: '0x78Gh...Ij01',
            email: 'henry@forx.io',
            level: 1,
            rebateRatio: 15,
            inviteCount: 3,
            activeFriends: 3,
            directClientVol: 2850000,
            directClientFee: 3680,
            totalRebated: 520.60,
            pendingRebate: 0,
            reclaimedRebate: 0,
            pendingReclaimRebate: 0,
            settlementStatus: 'normal'
        },
        {
            uid: '100998',
            wallet: '0x90Ij...Kl23',
            email: '',
            level: 0,
            rebateRatio: 10,
            inviteCount: 0,
            activeFriends: 0,
            directClientVol: 0,
            directClientFee: 0,
            totalRebated: 0,
            pendingRebate: 0,
            reclaimedRebate: 0,
            pendingReclaimRebate: 0,
            settlementStatus: 'normal'
        },
        {
            uid: '100654',
            wallet: '0xAb12...Mn34',
            email: 'iris@forx.io',
            level: 2,
            rebateRatio: 20,
            inviteCount: 6,
            activeFriends: 4,
            directClientVol: 4720000,
            directClientFee: 6540,
            totalRebated: 1186.00,
            pendingRebate: 74.15,
            reclaimedRebate: 8.75,
            pendingReclaimRebate: 4.20,
            settlementStatus: 'normal'
        }
    ];

    INVITE_REBATE_USERS.forEach(function (u) {
        u.statsByPeriod = {};
        Object.keys(PERIOD_SCALES).forEach(function (p) {
            const sc = PERIOD_SCALES[p];
            u.statsByPeriod[p] = {
                directVol: (u.directClientVol || 0) * sc,
                directFee: (u.directClientFee || 0) * sc,
                rebated: (u.totalRebated || 0) * sc
            };
        });
    });

    let listPage = 1;
    let listStatsPeriod = 'ALL';
    let listFilters = { q: '', level: '', status: '' };
    let reclaimState = { uid: null };
    let detailInviterUid = null;
    let detailFilters = { uid: '' };
    let detailInviteePage = 1;
    let detailReclaimPage = 1;
    const DETAIL_TABLE_PAGE_SIZE = 5;

    const INVITEE_DEMO_ROWS = [
        {
            uid: '201001',
            inviterUid: '100234',
            registeredAt: '2024-03-18 14:22:08',
            cumVolUsdc: 2458232.32,
            vol30dUsdc: 823232.00,
            rebatedUsdc: 412.50,
            pendingRebateUsdc: 18.65,
            trades: [
                { time: '2024-05-22 23:58:12', amountUsdc: 8232.32, feeUsdc: 82.00, ratioPct: 10, rebateUsdc: 0.82 },
                { time: '2024-05-20 18:04:51', amountUsdc: 12500.00, feeUsdc: 125.00, ratioPct: 10, rebateUsdc: 1.25 }
            ]
        },
        {
            uid: '201118',
            inviterUid: '100234',
            registeredAt: '2024-04-02 09:15:33',
            cumVolUsdc: 980120.50,
            vol30dUsdc: 210045.80,
            rebatedUsdc: 186.20,
            pendingRebateUsdc: 6.40,
            trades: [
                { time: '2024-05-19 12:30:00', amountUsdc: 4500.00, feeUsdc: 45.00, ratioPct: 10, rebateUsdc: 0.45 }
            ]
        },
        {
            uid: '201205',
            inviterUid: '100234',
            registeredAt: '2024-05-08 21:06:17',
            cumVolUsdc: 156430.00,
            vol30dUsdc: 156430.00,
            rebatedUsdc: 28.40,
            pendingRebateUsdc: 0.82,
            trades: [
                { time: '2024-05-22 23:58:12', amountUsdc: 8232.32, feeUsdc: 82.00, ratioPct: 10, rebateUsdc: 0.82 }
            ]
        },
        {
            uid: '201306',
            inviterUid: '100234',
            registeredAt: '2024-05-22 08:41:05',
            cumVolUsdc: 88420.25,
            vol30dUsdc: 44210.00,
            rebatedUsdc: 14.20,
            pendingRebateUsdc: 1.15,
            trades: [
                { time: '2024-05-17 09:00:11', amountUsdc: 2100.00, feeUsdc: 21.00, ratioPct: 10, rebateUsdc: 0.21 }
            ]
        },
        {
            uid: '201422',
            inviterUid: '100234',
            registeredAt: '2024-06-03 16:12:44',
            cumVolUsdc: 324800.80,
            vol30dUsdc: 98500.40,
            rebatedUsdc: 56.90,
            pendingRebateUsdc: 4.25,
            trades: [
                { time: '2024-05-16 14:18:33', amountUsdc: 8500.00, feeUsdc: 85.00, ratioPct: 10, rebateUsdc: 0.85 }
            ]
        },
        {
            uid: '201501',
            inviterUid: '100234',
            registeredAt: '2024-06-18 11:05:27',
            cumVolUsdc: 61200.00,
            vol30dUsdc: 61200.00,
            rebatedUsdc: 9.80,
            pendingRebateUsdc: 0.55,
            trades: [
                { time: '2024-05-15 20:22:01', amountUsdc: 980.00, feeUsdc: 9.80, ratioPct: 10, rebateUsdc: 0.10 }
            ]
        },
        {
            uid: '201612',
            inviterUid: '100234',
            registeredAt: '2024-07-01 19:33:51',
            cumVolUsdc: 128880.12,
            vol30dUsdc: 72000.00,
            rebatedUsdc: 22.40,
            pendingRebateUsdc: 2.10,
            trades: [
                { time: '2024-05-14 07:44:55', amountUsdc: 3600.00, feeUsdc: 36.00, ratioPct: 10, rebateUsdc: 0.36 }
            ]
        },
        {
            uid: '201334',
            inviterUid: '100891',
            registeredAt: '2024-02-11 11:44:02',
            cumVolUsdc: 512800.00,
            vol30dUsdc: 88400.00,
            rebatedUsdc: 92.15,
            pendingRebateUsdc: 12.30,
            trades: [
                { time: '2024-05-18 08:12:44', amountUsdc: 3200.00, feeUsdc: 32.00, ratioPct: 20, rebateUsdc: 0.64 }
            ]
        },
        {
            uid: '201447',
            inviterUid: '100891',
            registeredAt: '2024-06-01 16:28:55',
            cumVolUsdc: 68420.00,
            vol30dUsdc: 68420.00,
            rebatedUsdc: 12.80,
            pendingRebateUsdc: 0,
            trades: [
                { time: '2024-05-21 15:22:10', amountUsdc: 1200.00, feeUsdc: 12.00, ratioPct: 20, rebateUsdc: 0.24 }
            ]
        }
    ];

  /** 待结算回收记录 — 按邀请人 UID（日结批次执行成功后写入） */
    const PENDING_RECLAIM_RECORDS = [
        { inviterUid: '100234', date: '2026-08-28', amountUsdc: 42.50, reason: '异常套利风控复核，扣减待结算返佣' },
        { inviterUid: '100234', date: '2026-08-15', amountUsdc: 18.00, reason: '重复结算差错修正' },
        { inviterUid: '100234', date: '2026-06-02', amountUsdc: 12.30, reason: '下级好友违规交易连带回收' },
        { inviterUid: '100234', date: '2026-05-10', amountUsdc: 6.80, reason: '运营误发待结算额度冲正' },
        { inviterUid: '100234', date: '2026-04-22', amountUsdc: 3.50, reason: '关联账户风控联动回收' },
        { inviterUid: '100234', date: '2026-03-11', amountUsdc: 9.10, reason: '活动奖励重复发放冲正' },
        { inviterUid: '100891', date: '2026-07-18', amountUsdc: 24.15, reason: '刷量行为核实后回收' },
        { inviterUid: '100891', date: '2026-06-30', amountUsdc: 8.40, reason: '结算批次前用户申诉部分成立' },
        { inviterUid: '100567', date: '2026-08-01', amountUsdc: 15.20, reason: '邀请链路异常，扣减待结算' }
    ];

    function fmtNum(n) {
        if (n == null || isNaN(n)) return '—';
        return Number(n).toLocaleString('en-US');
    }

    function fmtMoney(n) {
        if (n == null || isNaN(n)) return '—';
        return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function fmtUsdc(n) {
        if (n == null || isNaN(n)) return '—';
        return Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function fmtCompactMoney(n) {
        if (n == null || isNaN(n)) return '—';
        const num = Number(n);
        if (num >= 1000000) return '$' + (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return '$' + (num / 1000).toFixed(1) + 'K';
        return fmtMoney(num);
    }

    function fmtCompactUsdc(n) {
        if (n == null || isNaN(n)) return '—';
        const num = Number(n);
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return fmtUsdc(num);
    }

    function chip(v, type) {
        if (!v || v === '—') return '<span class="text-slate-400">—</span>';
        if (window.AdminCopyChip) return AdminCopyChip.render(v, { type: type || (String(v).indexOf('0x') >= 0 ? 'wallet' : 'uid') });
        return v;
    }

    function levelLabel(level) {
        return 'Lv ' + level;
    }

    function formatWalletEmail(user) {
        if (user.email) return chip(user.email, 'email');
        if (user.wallet) return chip(user.wallet, 'wallet');
        return '<span class="text-slate-400">—</span>';
    }

    function settlementStatusBadge(status) {
        if (status === 'frozen') {
            return '<span class="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[10px]">冻结</span>';
        }
        return '<span class="px-2 py-0.5 rounded bg-green-50 text-green-700 font-bold text-[10px]">正常</span>';
    }

    function getUser(uid) {
        return INVITE_REBATE_USERS.find(function (u) { return u.uid === uid; });
    }

    function getUserPeriodStats(user, period) {
        if (!user || !user.statsByPeriod) return { directVol: 0, directFee: 0, rebated: 0 };
        return user.statsByPeriod[period] || user.statsByPeriod.ALL;
    }

    function updatePeriodTabUi(period) {
        document.querySelectorAll('.invite-stats-period-btn').forEach(function (btn) {
            const active = btn.getAttribute('data-period') === period;
            btn.className = 'invite-stats-period-btn px-3 py-1 rounded border text-[11px] font-bold ' +
                (active ? 'bg-white text-slate-900 border-white' : 'border-white/20 text-slate-200 hover:bg-white/10');
        });
    }

    function matchesFilters(user) {
        const q = (listFilters.q || '').trim().toLowerCase();
        if (q) {
            const hay = [user.uid, user.wallet, user.email].join(' ').toLowerCase();
            if (hay.indexOf(q) < 0) return false;
        }
        if (listFilters.level !== '' && String(user.level) !== String(listFilters.level)) return false;
        if (listFilters.status && user.settlementStatus !== listFilters.status) return false;
        return true;
    }

    function getFilteredUsers() {
        return INVITE_REBATE_USERS.filter(matchesFilters);
    }

    function computeOverviewMetrics(users, period) {
        const scoped = users || INVITE_REBATE_USERS;
        period = period || listStatsPeriod || 'ALL';
        let registeredCount = 0;
        let directVol = 0;
        let rebated = 0;
        let pending = 0;
        let frozenCount = 0;
        let frozenPending = 0;
        scoped.forEach(function (u) {
            const ps = getUserPeriodStats(u, period);
            registeredCount += u.inviteCount || 0;
            directVol += ps.directVol;
            rebated += ps.rebated;
            pending += u.pendingRebate || 0;
            if (u.settlementStatus === 'frozen') {
                frozenCount += 1;
                frozenPending += u.pendingRebate || 0;
            }
        });
        return {
            registeredCount: registeredCount,
            directVol: directVol,
            rebated: rebated,
            pending: pending,
            frozenCount: frozenCount,
            frozenPending: frozenPending
        };
    }

    function renderOverview() {
        const m = computeOverviewMetrics(getFilteredUsers(), listStatsPeriod);
        const setText = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        setText('invite-overview-registered', fmtNum(m.registeredCount));
        setText('invite-overview-direct-vol', fmtCompactMoney(m.directVol));
        setText('invite-overview-rebated', fmtMoney(m.rebated));
        setText('invite-overview-pending', fmtMoney(m.pending));
        setText('invite-overview-frozen', fmtNum(m.frozenCount));
        setText('invite-overview-frozen-pending', fmtMoney(m.frozenPending));
        updatePeriodTabUi(listStatsPeriod);
    }

    function renderUserList() {
        const filtered = getFilteredUsers();
        const period = listStatsPeriod || 'ALL';
        const pageSize = 10;
        const total = filtered.length;
        const start = (listPage - 1) * pageSize;
        const pageItems = filtered.slice(start, start + pageSize);
        const tbody = document.getElementById('invite-rebate-list-body');
        if (!tbody) return;

        if (!pageItems.length) {
            tbody.innerHTML = '<tr><td colspan="14" class="px-4 py-12 text-center text-slate-400 font-bold">暂无符合条件的用户</td></tr>';
        } else {
            tbody.innerHTML = pageItems.map(function (u) {
                const ps = getUserPeriodStats(u, period);
                const canReclaim = (u.pendingRebate || 0) > 0;
                const reclaimHtml = canReclaim
                    ? '<button type="button" onclick="InviteRebateAdmin.openReclaimModal(\'' + u.uid + '\')" class="text-red-600 font-bold hover:underline">回收待结算</button>'
                    : '<span class="text-slate-300">—</span>';
                const actionHtml = '<div class="flex flex-col items-end gap-1">' +
                    '<button type="button" onclick="InviteRebateAdmin.openRebateDetail(\'' + u.uid + '\')" class="text-blue-600 font-bold hover:underline">返佣明细</button>' +
                    reclaimHtml +
                    '</div>';
                return '<tr class="hover:bg-slate-50 border-b">' +
                    '<td class="px-4 py-3 whitespace-nowrap">' + chip(u.uid, 'uid') + '</td>' +
                    '<td class="px-3 py-3 whitespace-nowrap">' + formatWalletEmail(u) + '</td>' +
                    '<td class="px-3 py-3 font-bold text-slate-700">' + levelLabel(u.level) + '</td>' +
                    '<td class="px-3 py-3 font-bold text-blue-600">' + u.rebateRatio + '%</td>' +
                    '<td class="px-3 py-3 text-right font-bold">' + fmtNum(u.inviteCount) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold">' + fmtNum(u.activeFriends) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold tabular-nums">' + fmtCompactUsdc(ps.directVol) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold tabular-nums">' + fmtUsdc(ps.directFee) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold text-green-700 tabular-nums">' + fmtUsdc(ps.rebated) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold text-amber-700 tabular-nums">' + fmtUsdc(u.pendingRebate) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold text-red-700 tabular-nums">' + fmtUsdc(u.reclaimedRebate) + '</td>' +
                    '<td class="px-3 py-3 text-right font-bold text-orange-700 tabular-nums">' + fmtUsdc(u.pendingReclaimRebate) + '</td>' +
                    '<td class="px-3 py-3 whitespace-nowrap">' + settlementStatusBadge(u.settlementStatus) + '</td>' +
                    '<td class="px-4 py-3 whitespace-nowrap text-right">' + actionHtml + '</td></tr>';
            }).join('');
        }

        if (window.AdminPagination) {
            AdminPagination.mount('invite-rebate-pagination', total, listPage, 'invite-rebate-list', 10);
        }
        renderOverview();
    }

    function setStatsPeriod(period) {
        listStatsPeriod = period || 'ALL';
        renderUserList();
    }

    function applyFilters() {
        listPage = 1;
        listFilters.q = (document.getElementById('invite-filter-q') || {}).value || '';
        listFilters.level = (document.getElementById('invite-filter-level') || {}).value || '';
        listFilters.status = (document.getElementById('invite-filter-status') || {}).value || '';
        renderUserList();
    }

    function resetFilters() {
        ['invite-filter-q', 'invite-filter-level', 'invite-filter-status'].forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        listFilters = { q: '', level: '', status: '' };
        listPage = 1;
        renderUserList();
    }

    function openReclaimModal(uid) {
        const user = getUser(uid);
        if (!user || !(user.pendingRebate > 0)) return;
        reclaimState.uid = uid;
        const setText = function (id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        setText('reclaim-modal-uid', user.uid);
        setText('reclaim-modal-pending-total', fmtMoney(user.pendingRebate));
        const amountEl = document.getElementById('reclaim-modal-amount');
        const reasonEl = document.getElementById('reclaim-modal-reason');
        if (amountEl) {
            amountEl.value = '';
            amountEl.max = user.pendingRebate;
            amountEl.placeholder = '最多 ' + fmtMoney(user.pendingRebate);
        }
        if (reasonEl) reasonEl.value = '';
        const modal = document.getElementById('reclaim-pending-modal');
        if (modal) modal.classList.remove('hidden');
    }

    function closeReclaimModal() {
        reclaimState.uid = null;
        const modal = document.getElementById('reclaim-pending-modal');
        if (modal) modal.classList.add('hidden');
    }

    function setMainView(mode) {
        var listEl = document.getElementById('page-invite-rebate');
        var detailEl = document.getElementById('page-invite-rebate-detail');
        var backBtn = document.getElementById('invite-detail-back');
        var titleEl = document.getElementById('page-title');
        if (mode === 'detail') {
            if (listEl) listEl.classList.add('hidden');
            if (detailEl) detailEl.classList.remove('hidden');
            if (backBtn) backBtn.classList.remove('hidden');
            if (titleEl) titleEl.textContent = '返佣明细';
        } else {
            if (listEl) listEl.classList.remove('hidden');
            if (detailEl) detailEl.classList.add('hidden');
            if (backBtn) backBtn.classList.add('hidden');
            if (titleEl) titleEl.textContent = '邀请返佣管理';
        }
    }

    function getInviteesForInviter(inviterUid) {
        return INVITEE_DEMO_ROWS.filter(function (r) { return r.inviterUid === inviterUid; });
    }

    const INVITEE_DETAIL_COLS = 7;

    function tradeFlowIconSvg() {
        return '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/></svg>';
    }

    function tradeFlowOpenButton(inviteeUid) {
        return '<button type="button" class="trade-flow-icon-btn" onclick="InviteRebateAdmin.openTradeFlowModal(\'' + inviteeUid + '\')" title="查看交易返佣流水" aria-label="查看交易返佣流水">' +
            tradeFlowIconSvg() +
            '</button>';
    }

    function buildInviteeDetailRowHtml(r) {
        var pending = r.pendingRebateUsdc != null ? r.pendingRebateUsdc : 0;
        var cells = [
            '<td class="px-4 py-3 whitespace-nowrap" data-col="uid">' + chip(r.uid, 'uid') + '</td>',
            '<td class="px-3 py-3 whitespace-nowrap text-slate-600 font-mono text-[11px]" data-col="registered">' + r.registeredAt + '</td>',
            '<td class="px-3 py-3 text-right font-bold tabular-nums" data-col="cum-vol">' + fmtUsdc(r.cumVolUsdc) + '</td>',
            '<td class="px-3 py-3 text-right font-bold tabular-nums" data-col="vol-30d">' + fmtUsdc(r.vol30dUsdc) + '</td>',
            '<td class="px-3 py-3 text-right font-bold text-green-700 tabular-nums" data-col="rebated">' + fmtUsdc(r.rebatedUsdc) + '</td>',
            '<td class="px-3 py-3 text-right font-bold text-amber-700 tabular-nums" data-col="pending">' + fmtUsdc(pending) + '</td>',
            '<td class="px-4 py-3 text-right whitespace-nowrap" data-col="trade-flow">' + tradeFlowOpenButton(r.uid) + '</td>'
        ];
        if (cells.length !== INVITEE_DETAIL_COLS) {
            console.warn('Invitee detail column count mismatch', cells.length);
        }
        return '<tr class="hover:bg-slate-50 border-b">' + cells.join('') + '</tr>';
    }

    function mountDetailPagination(containerId, total, page, handlerId) {
        if (window.AdminPagination) {
            AdminPagination.mount(containerId, total, page, handlerId, DETAIL_TABLE_PAGE_SIZE);
        }
    }

    function readDetailPageFromQuery() {
        var params = new URLSearchParams(location.search);
        var invitePage = parseInt(params.get('invitePage'), 10);
        var reclaimPage = parseInt(params.get('reclaimPage'), 10);
        if (!isNaN(invitePage) && invitePage > 0) detailInviteePage = invitePage;
        if (!isNaN(reclaimPage) && reclaimPage > 0) detailReclaimPage = reclaimPage;
    }

    function renderRebateDetailInvitees() {
        var rows = getInviteesForInviter(detailInviterUid);
        var q = (detailFilters.uid || '').trim();
        if (q) {
            rows = rows.filter(function (r) { return String(r.uid).indexOf(q) >= 0; });
        }
        var sliced = window.AdminPagination
            ? AdminPagination.slice(rows, detailInviteePage, DETAIL_TABLE_PAGE_SIZE)
            : { items: rows, page: 1, total: rows.length, pageSize: DETAIL_TABLE_PAGE_SIZE };
        detailInviteePage = sliced.page;
        var tbody = document.getElementById('invite-detail-list-body');
        if (!tbody) return;
        if (!sliced.total) {
            tbody.innerHTML = '<tr><td colspan="' + INVITEE_DETAIL_COLS + '" class="px-4 py-12 text-center text-slate-400 font-bold">暂无直邀好友数据</td></tr>';
        } else {
            tbody.innerHTML = sliced.items.map(buildInviteeDetailRowHtml).join('');
        }
        mountDetailPagination('invite-detail-invitee-pagination', sliced.total, detailInviteePage, 'invite-detail-invitees');
    }

    function renderRebateDetail() {
        var inviterLabel = document.querySelector('#invite-detail-inviter span');
        if (inviterLabel) {
            inviterLabel.textContent = detailInviterUid || '—';
        }
        renderRebateDetailInvitees();
        renderPendingReclaimRecords();
    }

    function getReclaimRecordsForInviter(inviterUid) {
        if (!inviterUid) return [];
        return PENDING_RECLAIM_RECORDS.filter(function (r) { return r.inviterUid === inviterUid; });
    }

    function renderPendingReclaimRecords() {
        var tbody = document.getElementById('invite-detail-reclaim-body');
        if (!tbody) return;
        var records = getReclaimRecordsForInviter(detailInviterUid);
        var sorted = records.slice().sort(function (a, b) {
            return String(b.date).localeCompare(String(a.date));
        });
        var sliced = window.AdminPagination
            ? AdminPagination.slice(sorted, detailReclaimPage, DETAIL_TABLE_PAGE_SIZE)
            : { items: sorted, page: 1, total: sorted.length, pageSize: DETAIL_TABLE_PAGE_SIZE };
        detailReclaimPage = sliced.page;
        if (!sliced.total) {
            tbody.innerHTML = '<tr><td colspan="3" class="px-5 py-10 text-center text-slate-400 font-bold text-sm">暂无待结算回收记录</td></tr>';
        } else {
            tbody.innerHTML = sliced.items.map(function (r) {
                return '<tr class="hover:bg-slate-50/80">' +
                    '<td class="px-5 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">' + r.date + '</td>' +
                    '<td class="px-4 py-3 text-right font-bold text-red-700 tabular-nums whitespace-nowrap">' + fmtUsdc(r.amountUsdc) + '</td>' +
                    '<td class="px-5 py-3 text-slate-600 text-[13px] leading-relaxed">' + escapeHtml(r.reason) + '</td>' +
                    '</tr>';
            }).join('');
        }
        mountDetailPagination('invite-detail-reclaim-pagination', sliced.total, detailReclaimPage, 'invite-detail-reclaim');
    }

    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function openRebateDetail(inviterUid) {
        detailInviterUid = inviterUid;
        detailInviteePage = 1;
        detailReclaimPage = 1;
        detailFilters.uid = '';
        var filterEl = document.getElementById('invite-detail-filter-uid');
        if (filterEl) filterEl.value = '';
        location.hash = 'rebate-detail=' + inviterUid;
        setMainView('detail');
        renderRebateDetail();
    }

    function showRebateDetail(inviterUid) {
        if (detailInviterUid !== inviterUid) {
            detailInviteePage = 1;
            detailReclaimPage = 1;
        }
        detailInviterUid = inviterUid;
        readDetailPageFromQuery();
        setMainView('detail');
        renderRebateDetail();
    }

    function showListView() {
        detailInviterUid = null;
        closeTradeFlowModal();
        setMainView('list');
    }

    function backToList() {
        location.hash = '';
        showListView();
    }

    function applyDetailFilters() {
        detailFilters.uid = (document.getElementById('invite-detail-filter-uid') || {}).value || '';
        detailInviteePage = 1;
        renderRebateDetail();
    }

    function getInvitee(uid) {
        return INVITEE_DEMO_ROWS.find(function (r) { return r.uid === uid; });
    }

    function openTradeFlowModal(inviteeUid) {
        var invitee = getInvitee(inviteeUid);
        if (!invitee) return;
        var sub = document.getElementById('invite-trade-flow-subtitle');
        if (sub) sub.textContent = '好友 UID ' + invitee.uid;
        var tbody = document.getElementById('invite-trade-flow-tbody');
        if (tbody) {
            tbody.innerHTML = (invitee.trades || []).map(function (t) {
                return '<tr class="hover:bg-slate-50">' +
                    '<td class="px-3 py-2.5 font-mono text-[11px] text-slate-600">' + t.time + '</td>' +
                    '<td class="px-3 py-2.5 text-right font-bold tabular-nums">' + fmtUsdc(t.amountUsdc) + '</td>' +
                    '<td class="px-3 py-2.5 text-right font-bold tabular-nums">' + fmtUsdc(t.feeUsdc) + '</td>' +
                    '<td class="px-3 py-2.5 text-right font-bold text-blue-600">' + t.ratioPct + '%</td>' +
                    '<td class="px-3 py-2.5 text-right font-bold text-green-700 tabular-nums">' + fmtUsdc(t.rebateUsdc) + '</td>' +
                    '</tr>';
            }).join('');
        }
        var modal = document.getElementById('invite-trade-flow-modal');
        if (modal) modal.classList.remove('hidden');
    }

    function closeTradeFlowModal() {
        var modal = document.getElementById('invite-trade-flow-modal');
        if (modal) modal.classList.add('hidden');
    }

    function submitReclaim() {
        const user = getUser(reclaimState.uid);
        if (!user) return;
        const amountEl = document.getElementById('reclaim-modal-amount');
        const reasonEl = document.getElementById('reclaim-modal-reason');
        const amount = parseFloat((amountEl && amountEl.value) || '');
        const reason = ((reasonEl && reasonEl.value) || '').trim();
        if (!amount || isNaN(amount) || amount <= 0) {
            alert('请填写有效的回收待结算金额');
            return;
        }
        if (amount > user.pendingRebate + 0.001) {
            alert('回收金额不可超过累计待返佣金额');
            return;
        }
        if (!reason) {
            alert('请填写回收原因（将写入站内信）');
            return;
        }
        user.pendingRebate = Math.max(0, +(user.pendingRebate - amount).toFixed(2));
        closeReclaimModal();
        renderUserList();
        alert('回收指令已提交，将于次日 0:00（UTC+8）执行；执行后将向用户发送站内信通知。');
    }

    window.InviteRebateAdmin = {
        renderOverview: renderOverview,
        renderUserList: renderUserList,
        setStatsPeriod: setStatsPeriod,
        applyFilters: applyFilters,
        resetFilters: resetFilters,
        openReclaimModal: openReclaimModal,
        closeReclaimModal: closeReclaimModal,
        submitReclaim: submitReclaim,
        getUser: getUser,
        openRebateDetail: openRebateDetail,
        showRebateDetail: showRebateDetail,
        showListView: showListView,
        backToList: backToList,
        applyDetailFilters: applyDetailFilters,
        openTradeFlowModal: openTradeFlowModal,
        closeTradeFlowModal: closeTradeFlowModal
    };

    document.addEventListener('DOMContentLoaded', function () {
        if (window.AdminPagination) {
            AdminPagination.register('invite-rebate-list', function (p) {
                listPage = p;
                renderUserList();
            });
            AdminPagination.register('invite-detail-invitees', function (p) {
                detailInviteePage = p;
                renderRebateDetailInvitees();
            });
            AdminPagination.register('invite-detail-reclaim', function (p) {
                detailReclaimPage = p;
                renderPendingReclaimRecords();
            });
        }
        renderUserList();
        var tradeModal = document.getElementById('invite-trade-flow-modal');
        if (tradeModal) {
            tradeModal.addEventListener('click', function (e) {
                if (e.target.id === 'invite-trade-flow-modal') closeTradeFlowModal();
            });
        }
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeTradeFlowModal();
        });
    });
})();
