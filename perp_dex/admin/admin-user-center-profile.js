/**
 * 用户中心详情 · 基础信息 / 资产信息 / 交易信息（摘要区，tabs 之上）
 */
(function () {
    var USER_TYPE_LABELS = {
        retail: '普通用户',
        mm_internal: '内部做市商',
        mm_external: '外部做市商',
        mm: '外部做市商'
    };

    var ASSET_COLUMNS = [
        { key: 'coin', label: '币种', align: 'left' },
        { key: 'ownTotalAsset', label: '自有总资产', align: 'right' },
        { key: 'ownTradingEquity', label: '自有交易权益', align: 'right' },
        { key: 'upnl', label: '未实现盈亏', align: 'right' },
        { key: 'maintMargin', label: '维持保证金', align: 'right' },
        { key: 'marginRatio', label: '账户保证金率', align: 'right' },
        { key: 'fundingBal', label: '资金账户余额', align: 'right' },
        { key: 'tradingBal', label: '交易账户余额', align: 'right' },
        { key: 'trialBal', label: '体验金余额', align: 'right' },
        { key: 'cumDeposit', label: '累计充值', align: 'right' },
        { key: 'cumWithdraw', label: '累计提现', align: 'right' },
        { key: 'cumAirdrop', label: '累计空投', align: 'right' }
    ];

    function userTypeText(t) {
        return USER_TYPE_LABELS[t] || USER_TYPE_LABELS.retail;
    }

    function userTypeDisplay(p) {
        var text = userTypeText(p.userType);
        if ((p.userType === 'mm_internal' || p.userType === 'mm_external') && p.teamTag) {
            text += ' · ' + p.teamTag;
        }
        return text;
    }

    function uidDisplayValue(uid) {
        return window.AdminCopyChip ? AdminCopyChip.uid(uid) : uid;
    }

    function walletDisplayValue(address) {
        if (!address) return '—';
        return window.AdminCopyChip ? AdminCopyChip.wallet(address) : address;
    }

    function privyWalletIdDisplay(id) {
        var v = id ? String(id).trim() : '';
        if (!v) return '—';
        return window.AdminCopyChip
            ? AdminCopyChip.render(v, { type: 'uid', display: v })
            : '<span class="font-mono text-[11px]">' + v + '</span>';
    }

    function inviteRoleDisplay(p) {
        if (p.inviteRole) return p.inviteRole;
        var lvl = Number(p.inviteLevel);
        if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 10) {
            return 'L' + lvl + ' 代理';
        }
        return '直客';
    }

    function inviterUidDisplay(p) {
        if (!p.inviterUid) return '—';
        return uidDisplayValue(p.inviterUid);
    }

    function deviceListField(profile) {
        var n = (profile.devices || []).length;
        if (!n) {
            return '<span class="text-slate-400">—</span>';
        }
        return '<button type="button" class="text-blue-600 font-bold hover:underline" onclick="openDeviceModal()">查看列表 (' + n + ')</button>';
    }

    function renderDetailGrid(containerId, fields) {
        var el = document.getElementById(containerId);
        if (!el) return;
        el.innerHTML = fields
            .map(function (f) {
                return (
                    '<div><p class="detail-label">' +
                    f.label +
                    '</p><div class="detail-value">' +
                    f.value +
                    '</div></div>'
                );
            })
            .join('');
    }

    function metricOrDash(profile, key) {
        return profile[key] != null && profile[key] !== '' ? profile[key] : '—';
    }

    function feePairDisplay(taker, maker) {
        if (!taker && !maker) return '—';
        return 'Taker ' + (taker || '—') + ' / Maker ' + (maker || '—');
    }

    function vipFeeDisplay(p) {
        return feePairDisplay(p.vipTaker, p.vipMaker);
    }

    function customFeeDisplay(p) {
        return feePairDisplay(p.customTaker, p.customMaker);
    }

    function chainWalletRows(profile) {
        var chains = [
            { key: 'ethereum', label: 'ethereum 钱包' },
            { key: 'solana', label: 'solana 钱包' }
        ];
        var wallets = profile.wallets || {};
        return chains
            .map(function (chain) {
                var row = wallets[chain.key] || {};
                var addr = row.address || '';
                var privy = row.privyWalletId || '';
                return (
                    '<div class="chain-wallet-row">' +
                    '<div class="chain-wallet-row-label">' +
                    chain.label +
                    '</div>' +
                    '<div class="chain-wallet-row-value">' +
                    walletDisplayValue(addr) +
                    '</div>' +
                    '<div class="chain-wallet-row-label">Privy Wallet ID</div>' +
                    '<div class="chain-wallet-row-value">' +
                    privyWalletIdDisplay(privy) +
                    '</div>' +
                    '</div>'
                );
            })
            .join('');
    }

    function assetCellValue(row, key) {
        if (key === 'coin') return row.coin || '—';
        var v = row[key];
        return v != null && v !== '' ? v : '—';
    }

    function renderAssetTable(profile) {
        var body = document.getElementById('assetInfoTableBody');
        if (!body) return;
        var rows = profile.assetRows || [];
        if (!rows.length) {
            body.innerHTML =
                '<tr><td colspan="' +
                ASSET_COLUMNS.length +
                '" class="px-3 py-10 text-center text-slate-400 text-sm">暂无资产记录</td></tr>';
            return;
        }
        body.innerHTML = rows
            .map(function (row) {
                return (
                    '<tr class="border-t border-slate-50">' +
                    ASSET_COLUMNS.map(function (col) {
                        var align = col.align === 'right' ? ' text-right font-mono tabular-nums' : '';
                        return (
                            '<td class="px-3 py-2.5 text-[12px] text-slate-800' +
                            align +
                            '">' +
                            assetCellValue(row, col.key) +
                            '</td>'
                        );
                    }).join('') +
                    '</tr>'
                );
            })
            .join('');
    }

    function renderBasicInfo(profile) {
        renderDetailGrid('basicInfoGrid', [
            { label: 'UID', value: uidDisplayValue(profile.uid) },
            { label: '用户类型', value: userTypeDisplay(profile) },
            { label: '邮箱', value: profile.email || '—' },
            { label: '邀请关系身份', value: inviteRoleDisplay(profile) },
            { label: '邀请上级 UID', value: inviterUidDisplay(profile) },
            { label: '最新登录时间', value: profile.lastLogin || '—' },
            { label: '登录 IP', value: profile.loginIp || '—' },
            { label: '登录设备', value: deviceListField(profile) },
            { label: '钱包地址', value: walletDisplayValue(profile.wallet) },
            { label: 'Privy Wallet ID', value: privyWalletIdDisplay(profile.privyWalletId) }
        ]);

        var chainEl = document.getElementById('walletChainRows');
        if (chainEl) chainEl.innerHTML = chainWalletRows(profile);
    }

    function renderTradeInfo(profile) {
        renderDetailGrid('tradeInfoGrid', [
            { label: '累计交易量', value: metricOrDash(profile, 'cumVolume') },
            { label: '过去 14 天交易量', value: metricOrDash(profile, 'vol14d') },
            { label: 'VIP 等级', value: metricOrDash(profile, 'vip') },
            { label: 'VIP 费率', value: vipFeeDisplay(profile) },
            { label: '自定义费率', value: customFeeDisplay(profile) },
            { label: '自定义费率有效期', value: metricOrDash(profile, 'customFeeExpiry') }
        ]);
    }

    function renderProfileSummary(profile) {
        if (!profile) return;
        renderBasicInfo(profile);
        renderAssetTable(profile);
        renderTradeInfo(profile);
    }

    function mountAssetTableHead() {
        var head = document.getElementById('assetInfoTableHead');
        if (!head || head.dataset.mounted) return;
        head.innerHTML =
            '<tr>' +
            ASSET_COLUMNS.map(function (col) {
                var align = col.align === 'right' ? ' text-right' : '';
                return (
                    '<th class="px-3 py-2 font-bold text-slate-500 whitespace-nowrap' +
                    align +
                    '">' +
                    col.label +
                    '</th>'
                );
            }).join('') +
            '</tr>';
        head.dataset.mounted = '1';
    }

    window.AdminUserCenterProfile = {
        ASSET_COLUMNS: ASSET_COLUMNS,
        mountAssetTableHead: mountAssetTableHead,
        render: renderProfileSummary
    };
})();