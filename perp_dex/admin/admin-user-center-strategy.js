/**
 * 用户中心详情 · 策略 Tab（列语义对齐 Web 合约交易 · 策略，只读无操作列）
 */
(function () {
    var STRATEGY_HEADERS = [
        '策略 ID',
        '策略名称',
        '委托总量',
        '单笔委托量',
        '平均成交价格',
        '成交额',
        '吃单价优于盘口',
        '吃单限制价',
        '时间间隔',
        '策略状态',
        '运行时长'
    ];

    function strategyStatusSel() {
        return (
            '<div><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">策略状态</label>' +
            '<select class="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white min-w-[120px]">' +
            '<option value="running" selected>正在运行</option>' +
            '<option value="stopped">已停止</option>' +
            '</select></div>'
        );
    }

    function strategyDirectionSel() {
        return (
            '<div><label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">方向</label>' +
            '<select class="border border-slate-200 rounded-lg px-2 py-1.5 text-xs bg-white min-w-[120px]">' +
            '<option>方向</option>' +
            '<option>全部</option>' +
            '<option>买入开多</option>' +
            '<option>卖出开空</option>' +
            '<option>卖出平多</option>' +
            '<option>买入平空</option>' +
            '</select></div>'
        );
    }

    window.AdminUserCenterStrategy = {
        HEADERS: STRATEGY_HEADERS,
        filterBarHtml: function (helpers) {
            var contractSel = helpers.contractPlaceholderSel;
            var dateUtc8 = helpers.histDateRangeField;
            var quickPills = helpers.histQuickRangePills;
            return (
                contractSel() +
                strategyStatusSel() +
                strategyDirectionSel() +
                dateUtc8() +
                quickPills()
            );
        }
    };
})();