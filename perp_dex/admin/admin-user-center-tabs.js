/**
 * 用户中心详情 · 交易数据区（筛选 + 表头与 Web 合约交易页对齐，无 mock 行、无代客操作列）
 */
(function () {
    function emptyBody(colspan, message) {
        const text = message || '暂无数据（后台只读查询，接口接入后展示）';
        return '<tr><td colspan="' + colspan + '" class="px-6 py-16 text-center text-slate-400 text-sm">' + text + '</td></tr>';
    }

    function filterBar(fieldsHtml) {
        if (!fieldsHtml) return '';
        return (
            '<div class="px-4 py-3 border-b border-slate-100 flex flex-wrap items-end gap-3 bg-slate-50/80">' +
            fieldsHtml +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">重置</button>' +
            '</div>'
        );
    }

    function sel(label, options, extraClass, disabled) {
        const opts = options
            .map(function (o) {
                return '<option>' + o + '</option>';
            })
            .join('');
        const cls =
            'border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white min-w-[120px]' +
            (extraClass ? ' ' + extraClass : '');
        const dis = disabled ? ' disabled' : '';
        return (
            '<div><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">' +
            label +
            '</label><select class="' +
            cls +
            '"' +
            dis +
            '>' +
            opts +
            '</select></div>'
        );
    }

    function periodBtns() {
        return (
            '<div class="flex items-center gap-1">' +
            '<span class="text-[10px] font-bold text-slate-500 uppercase mr-1">时间</span>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold bg-slate-900 text-white">近1日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近7日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近30日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近90日</button>' +
            '<span class="text-slate-300 mx-1">|</span>' +
            '<input type="date" class="border border-slate-200 rounded px-2 py-1 text-xs" />' +
            '<span class="text-slate-300">—</span>' +
            '<input type="date" class="border border-slate-200 rounded px-2 py-1 text-xs" />' +
            '</div>'
        );
    }

    var HIST_CALENDAR_SVG =
        '<svg class="w-3.5 h-3.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
        '<rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke-width="2"/>' +
        '<line x1="16" y1="2" x2="16" y2="6" stroke-width="2"/>' +
        '<line x1="8" y1="2" x2="8" y2="6" stroke-width="2"/>' +
        '<line x1="3" y1="10" x2="21" y2="10" stroke-width="2"/>' +
        '</svg>';

    function histQuickRangePills() {
        return (
            '<div class="flex items-center gap-1 flex-wrap">' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold bg-slate-900 text-white">近 1 日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近 7 日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近 30 日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近 90 日</button>' +
            '</div>'
        );
    }

    function histDateRangeField() {
        return histDateRangeFieldInner('utc8', '开始日期 (UTC+8)', '结束日期 (UTC+8)');
    }

    function histDateRangeFieldUtc() {
        return histDateRangeFieldInner('utc', '开始日期 (UTC)', '结束日期 (UTC)');
    }

    function histDatePickerField(tz, role, labelText) {
        return (
            '<div class="uc-date-field relative">' +
            '<label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">' +
            labelText +
            '</label>' +
            '<button type="button" class="uc-hist-date-picker flex items-center justify-between gap-2 border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white min-w-[168px] hover:border-slate-300 cursor-pointer" data-date-tz="' +
            tz +
            '" data-date-role="' +
            role +
            '">' +
            '<span class="uc-date-picker-label truncate text-left text-slate-400">' +
            labelText +
            '</span>' +
            HIST_CALENDAR_SVG +
            '</button>' +
            '<input type="text" class="uc-date-picker-input absolute opacity-0 w-0 h-0 pointer-events-none" tabindex="-1" aria-hidden="true" /></div>'
        );
    }

    function histDateRangeFieldInner(tz, startLabel, endLabel) {
        return (
            '<div class="uc-date-range-wrap flex flex-wrap items-end gap-3">' +
            histDatePickerField(tz, 'start', startLabel) +
            histDatePickerField(tz, 'end', endLabel) +
            '</div>'
        );
    }

    function histOrderStatusSel(sub) {
        var opts =
            sub === 'tpsl'
                ? ['状态', '全部', '已完成', '已取消']
                : ['状态', '全部', '全部成交', '部分成交', '已取消'];
        return sel('状态', opts);
    }

    function histOrderFilterBar(sub) {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            histQuickRangePills() +
            '<button type="button" data-uc-filter-reset class="self-start px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50">重置</button>' +
            '</div>' +
            histDateRangeField() +
            contractPlaceholderSel() +
            histOrderStatusSel(sub) +
            textInput('委托 ID', '委托 ID') +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '</div>' +
            '</div>'
        );
    }

    function currencyPlaceholderSel() {
        return sel('币种', ['币种', 'USDC', 'USDT'], 'min-w-[100px]');
    }

    function histTradeFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            histQuickRangePills() +
            '</div>' +
            histDateRangeField() +
            contractPlaceholderSel() +
            currencyPlaceholderSel() +
            sel('账单主类型', ['账单主类型'].concat(TRADE_BILL_MAIN_TYPES)) +
            sel('账单子类型', ['账单子类型'], 'opacity-50 cursor-not-allowed', true) +
            '</div>' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3 mt-3">' +
            textInput('委托 ID', '委托 ID') +
            textInput('持仓 ID', '持仓 ID') +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function histFundFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            histQuickRangePills() +
            '</div>' +
            histDateRangeFieldUtc() +
            currencyPlaceholderSel() +
            sel('账单主类型', ['账单主类型'].concat(FUND_BILL_MAIN_TYPES)) +
            sel('账单子类型', ['账单子类型'], 'opacity-50 cursor-not-allowed', true) +
            '</div>' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3 mt-3">' +
            textInput('委托 ID', '委托 ID') +
            textInput('持仓 ID', '持仓 ID') +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function trialFundFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            histQuickRangePills() +
            '</div>' +
            histDateRangeField() +
            sel('类型', ['类型', '激活', '费用抵扣', '亏损抵扣', '回收'], 'min-w-[100px]') +
            textInput('卡券 ID', '卡券 ID') +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function fundingFeeQuickRangePills() {
        return (
            '<div class="flex items-center gap-1 flex-wrap">' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold bg-slate-900 text-white">近1日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近7日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近30日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近90日</button>' +
            '</div>'
        );
    }

    function fundingFeeFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            fundingFeeQuickRangePills() +
            '</div>' +
            histDateRangeFieldUtc() +
            contractPlaceholderSel() +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function marginModePlaceholderSel() {
        return sel('保证金模式', ['保证金模式', '全部', '逐仓', '全仓'], 'min-w-[100px]');
    }

    function posModePlaceholderSel() {
        return sel('仓位模式', ['仓位模式', '全部', '全仓', '逐仓'], 'min-w-[100px]');
    }

    function posSidePlaceholderSel() {
        return sel('持仓方向', ['持仓方向', '全部', '多', '空'], 'min-w-[100px]');
    }

    function histPosStatusSel() {
        return sel('状态', ['状态', '全部', '全部平仓', '部分平仓'], 'min-w-[100px]');
    }

    function histHistPosFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            histQuickRangePills() +
            '</div>' +
            histDateRangeField() +
            contractPlaceholderSel() +
            marginModePlaceholderSel() +
            posModePlaceholderSel() +
            posSidePlaceholderSel() +
            '</div>' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3 mt-3">' +
            histPosStatusSel() +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function dwQuickRangePills() {
        return (
            '<div class="flex items-center gap-1 flex-wrap">' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold bg-slate-900 text-white">近 7 日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">近 30 日</button>' +
            '<button type="button" class="px-2 py-1 rounded text-xs font-bold text-slate-500 hover:bg-slate-100">全部</button>' +
            '</div>'
        );
    }

    function networkPlaceholderSel() {
        return sel('网络', ['网络', '全部'], 'min-w-[100px]');
    }

    function dwStatusSel() {
        return sel('状态', ['状态', '全部'], 'min-w-[100px]');
    }

    function dwDepositWithdrawFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            dwQuickRangePills() +
            '</div>' +
            histDateRangeFieldUtc() +
            currencyPlaceholderSel() +
            networkPlaceholderSel() +
            dwStatusSel() +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    function dwTransferFilterBar() {
        return (
            '<div class="px-4 py-3 border-b border-slate-100 bg-slate-50/80">' +
            '<div class="flex flex-wrap items-end gap-x-3 gap-y-3">' +
            '<div class="flex flex-col gap-2 shrink-0">' +
            dwQuickRangePills() +
            '</div>' +
            histDateRangeFieldUtc() +
            currencyPlaceholderSel() +
            dwStatusSel() +
            '<p class="hidden lg:block flex-1 min-w-[8px]" aria-hidden="true"></p>' +
            '<button type="button" class="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shrink-0">查询</button>' +
            '<button type="button" data-uc-filter-reset class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 shrink-0">重置</button>' +
            '</div>' +
            '</div>'
        );
    }

    const CONTRACT_OPTIONS = [
        'BTCUSDC',
        'BNBUSDC',
        'ETHUSDC',
        'SOLUSDC',
        'PEPEUSDC',
        'BTCUSDT',
        'BNBUSDT',
        'ETHUSDT',
        'SOLUSDT'
    ];

    function contractSel() {
        return sel('合约', ['全部'].concat(CONTRACT_OPTIONS));
    }

    function contractPlaceholderSel() {
        return sel('合约', ['合约'].concat(CONTRACT_OPTIONS));
    }

    function textInput(label, placeholder) {
        return (
            '<div><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">' +
            label +
            '</label><input type="text" placeholder="' +
            placeholder +
            '" class="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white min-w-[140px] outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400" /></div>'
        );
    }

    function curOrderFilterBar() {
        return (
            contractPlaceholderSel() +
            sel('状态', ['状态', '全部', '待成交', '部分成交', '已成交', '已撤销', '已过期']) +
            textInput('委托 ID', '委托 ID')
        );
    }

    function posFilterBar() {
        return contractPlaceholderSel();
    }

    function tableHead(cells, emptyMessage) {
        const ths = cells
            .map(function (c) {
                return '<th class="px-4 py-3 whitespace-nowrap">' + c + '</th>';
            })
            .join('');
        return (
            '<div class="overflow-x-auto"><table class="w-full text-left text-xs"><thead class="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase">' +
            '<tr>' +
            ths +
            '</tr></thead><tbody>' +
            emptyBody(cells.length, emptyMessage) +
            '</tbody></table></div>'
        );
    }

    /** 当前持仓（后台只读；无平仓/分享/一键平仓列） */
    const POS_HEADERS = [
        '合约',
        '持仓方向',
        '保证金模式',
        '持仓数量',
        '开仓均价',
        '标记价格',
        '未实现盈亏',
        'ROE',
        '盈亏平衡价',
        '预估强平价',
        '保证金率',
        '维持保证金',
        '保证金',
        '止盈 / 止损',
        '持仓 ID',
        '仓位模式',
        '杠杆',
        '平仓盈亏',
        '状态',
        '开仓时间'
    ];

    const CUR_ORDER_BASE = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '委托类型',
        '委托价',
        '成交均价',
        '成交数量',
        '止盈 / 止损',
        '订单状态',
        '持仓 ID'
    ];

    const CUR_ORDER_ADV = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '生效类型',
        '委托价',
        '成交均价',
        '成交数量',
        '止盈 / 止损',
        '订单状态',
        '持仓 ID'
    ];

    const CUR_ORDER_TPSL = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '触发价格',
        '委托价',
        '订单状态',
        '来源订单',
        '触发订单',
        '持仓 ID'
    ];

    const HIST_ORDER_BASE = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '委托类型',
        '委托价',
        '成交均价',
        '成交数量',
        '止盈 / 止损',
        '订单状态',
        '持仓 ID',
        '手续费',
        '已实现盈亏',
        '结束时间',
        '流水详情'
    ];

    const HIST_ORDER_ADV = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '生效类型',
        '委托价',
        '成交均价',
        '成交数量',
        '止盈 / 止损',
        '订单状态',
        '持仓 ID',
        '手续费',
        '已实现盈亏',
        '结束时间',
        '流水详情'
    ];

    const HIST_ORDER_TPSL = [
        '委托 ID',
        '合约',
        '委托时间',
        '方向',
        '委托数量',
        '触发价格',
        '委托价',
        '订单状态',
        '来源订单',
        '触发订单',
        '持仓 ID'
    ];

    const HIST_TRADE_HEADERS = [
        '账单 ID',
        '时间',
        '账单主类型',
        '账单子类型',
        '挂单 / 吃单',
        '币种',
        '合约',
        '持仓方向',
        '保证金模式',
        '数量',
        '手续费',
        '成交价',
        '收益',
        '仓位余额变动',
        '仓位余额',
        '账户余额变动',
        '账户余额',
        '持仓 ID',
        '委托 ID'
    ];

    const TRIAL_FUND_HEADERS = [
        '账单 ID',
        '时间',
        '卡券 ID',
        '类型',
        '金额变动',
        '变动后余额',
        '持仓 ID',
        '委托 ID'
    ];

    const HIST_POS_HEADERS = [
        '持仓 ID',
        '合约',
        '持仓方向',
        '保证金模式',
        '仓位模式',
        '杠杆',
        '开仓均价',
        '平仓均价',
        '最大持仓量',
        '已平仓量',
        '已实现盈亏 (ROE)',
        '平仓盈亏',
        '手续费',
        '资金费用',
        '状态',
        '开仓时间',
        '平仓时间',
        '关联订单',
        '流水详情'
    ];

    const ASSET_LOG_HEADERS = [
        '账单 ID',
        '时间',
        '币种',
        '账单主类型',
        '账单子类型',
        '数量',
        '账户余额变动',
        '账户余额',
        '委托 ID'
    ];

    const FUNDING_FEE_HEADERS = ['账单 ID', '时间', '合约', '资金费用'];

    const DW_DEPOSIT_HEADERS = [
        '账单 ID',
        '币种',
        '网络',
        '金额',
        '状态',
        '时间',
        '更新时间',
        '交易哈希',
        '交易 ID'
    ];

    const DW_WITHDRAW_HEADERS = [
        '账单 ID',
        '币种',
        '网络',
        '金额',
        '手续费',
        '状态',
        '时间',
        '更新时间',
        '交易哈希',
        '交易 ID'
    ];

    const DW_TRANSFER_HEADERS = ['账单 ID', '划转方向', '币种', '金额', '状态', '时间', '委托 ID'];

    const TRADE_BILL_MAIN_TYPES = ['划转', '交易', '保证金划转', '阶梯减仓', '资金费'];
    const FUND_BILL_MAIN_TYPES = ['充值', '提币', '转入', '转出', '空投奖励', '返佣'];

    function histOrderHeaders(sub) {
        if (sub === 'adv') return HIST_ORDER_ADV;
        if (sub === 'tpsl') return HIST_ORDER_TPSL;
        return HIST_ORDER_BASE;
    }

    function curOrderHeaders(sub) {
        if (sub === 'adv') return CUR_ORDER_ADV;
        if (sub === 'tpsl') return CUR_ORDER_TPSL;
        return CUR_ORDER_BASE;
    }

    const EMPTY_RECORD = '暂无记录';

    const panels = {
        pos: function () {
            return filterBar(posFilterBar()) + tableHead(POS_HEADERS, EMPTY_RECORD);
        },
        order: function (sub) {
            return filterBar(curOrderFilterBar()) + tableHead(curOrderHeaders(sub), EMPTY_RECORD);
        },
        strategy: function () {
            var bar =
                window.AdminUserCenterStrategy &&
                AdminUserCenterStrategy.filterBarHtml({
                    contractPlaceholderSel: contractPlaceholderSel,
                    histDateRangeField: histDateRangeField,
                    histQuickRangePills: histQuickRangePills
                });
            if (!bar) bar = contractPlaceholderSel();
            var headers =
                window.AdminUserCenterStrategy && AdminUserCenterStrategy.HEADERS
                    ? AdminUserCenterStrategy.HEADERS
                    : ['策略 ID', '策略名称'];
            return filterBar(bar) + tableHead(headers, EMPTY_RECORD);
        },
        'hist-order': function (sub) {
            var key = sub || 'base';
            return histOrderFilterBar(key) + tableHead(histOrderHeaders(key), EMPTY_RECORD);
        },
        'hist-trade': function () {
            return histTradeFilterBar() + tableHead(HIST_TRADE_HEADERS, EMPTY_RECORD);
        },
        'hist-trial-fund': function () {
            return trialFundFilterBar() + tableHead(TRIAL_FUND_HEADERS, EMPTY_RECORD);
        },
        'hist-pos': function () {
            return histHistPosFilterBar() + tableHead(HIST_POS_HEADERS, EMPTY_RECORD);
        },
        'asset-log': function () {
            return histFundFilterBar() + tableHead(ASSET_LOG_HEADERS, EMPTY_RECORD);
        },
        'funding-fee': function () {
            return fundingFeeFilterBar() + tableHead(FUNDING_FEE_HEADERS, EMPTY_RECORD);
        },
        dw: function (sub) {
            if (sub === 'withdraw') {
                return dwDepositWithdrawFilterBar() + tableHead(DW_WITHDRAW_HEADERS, EMPTY_RECORD);
            }
            if (sub === 'transfer') {
                return dwTransferFilterBar() + tableHead(DW_TRANSFER_HEADERS, EMPTY_RECORD);
            }
            return dwDepositWithdrawFilterBar() + tableHead(DW_DEPOSIT_HEADERS, EMPTY_RECORD);
        }
    };

    window.AdminUserCenterTabs = {
        renderPanel: function (tabId, subTab, dwSub) {
            if (tabId === 'pos') return panels.pos();
            if (tabId === 'order') return panels.order(subTab || 'base');
            if (tabId === 'strategy') return panels.strategy();
            if (tabId === 'hist-order') return panels['hist-order'](subTab || 'base');
            if (tabId === 'hist-trade') return panels['hist-trade']();
            if (tabId === 'hist-trial-fund') return panels['hist-trial-fund']();
            if (tabId === 'hist-pos') return panels['hist-pos']();
            if (tabId === 'asset-log') return panels['asset-log']();
            if (tabId === 'funding-fee') return panels['funding-fee']();
            if (tabId === 'dw') return panels.dw(dwSub || 'deposit');
            return '';
        },
        mainTabs: [
            { id: 'pos', label: '当前持仓' },
            { id: 'order', label: '当前委托' },
            { id: 'strategy', label: '策略' },
            { id: 'hist-order', label: '历史委托' },
            { id: 'hist-trade', label: '交易账单' },
            { id: 'hist-trial-fund', label: '体验金账单' },
            { id: 'hist-pos', label: '历史持仓' },
            { id: 'asset-log', label: '资金账单' },
            { id: 'funding-fee', label: '资金费用' },
            { id: 'dw', label: '充提记录' }
        ],
        dwSubTabs: [
            { id: 'deposit', label: '充值' },
            { id: 'withdraw', label: '提现' },
            { id: 'transfer', label: '划转' }
        ],
        orderSubTabs: [
            { id: 'base', label: '限价 / 市价' },
            { id: 'tpsl', label: '止盈止损' },
            { id: 'adv', label: '高级限价' }
        ]
    };
})();
