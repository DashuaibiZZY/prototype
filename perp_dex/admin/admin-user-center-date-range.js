/**
 * 用户中心详情 · 历史筛选日期范围（flatpickr range，点击按钮弹出连续区间选择）
 */
(function () {
    var PLACEHOLDER = {
        utc8: '开始日期 (UTC+8) → 结束日期 (UTC+8)',
        utc: '开始日期 (UTC) → 结束日期 (UTC)'
    };

    function formatLabel(tz, start, end) {
        var suffix = tz === 'utc' ? ' (UTC)' : ' (UTC+8)';
        return start + suffix + ' → ' + end + suffix;
    }

    function resetButtonLabel(btn) {
        var tz = btn.getAttribute('data-date-tz') || 'utc8';
        var label = btn.querySelector('.uc-date-range-label');
        if (label) {
            label.textContent = PLACEHOLDER[tz] || PLACEHOLDER.utc8;
            label.classList.add('text-slate-400');
            label.classList.remove('text-slate-700');
        }
    }

    function destroyPickers(root) {
        var scope = root || document;
        scope.querySelectorAll('.uc-hist-date-range[data-uc-fp]').forEach(function (btn) {
            if (btn._ucFlatpickr) {
                btn._ucFlatpickr.destroy();
                btn._ucFlatpickr = null;
            }
            btn.removeAttribute('data-uc-fp');
        });
    }

    function mount(root) {
        if (typeof flatpickr === 'undefined') return;
        var scope = root || document.getElementById('tabPanel') || document;

        scope.querySelectorAll('.uc-hist-date-range').forEach(function (btn) {
            if (btn.getAttribute('data-uc-fp')) return;

            var wrap = btn.closest('.uc-date-range-wrap');
            if (!wrap) return;

            var tz = btn.getAttribute('data-date-tz') || 'utc8';
            var input = wrap.querySelector('.uc-date-range-input');
            if (!input) return;

            var fp = flatpickr(input, {
                mode: 'range',
                dateFormat: 'Y-m-d',
                clickOpens: false,
                allowInput: false,
                locale: flatpickr.l10ns && flatpickr.l10ns.zh ? flatpickr.l10ns.zh : undefined,
                onChange: function (selected) {
                    var label = btn.querySelector('.uc-date-range-label');
                    if (!label) return;
                    if (selected.length === 2) {
                        var a = fp.formatDate(selected[0], 'Y-m-d');
                        var b = fp.formatDate(selected[1], 'Y-m-d');
                        label.textContent = formatLabel(tz, a, b);
                        label.classList.remove('text-slate-400');
                        label.classList.add('text-slate-700');
                    } else if (selected.length === 0) {
                        resetButtonLabel(btn);
                    }
                }
            });

            btn._ucFlatpickr = fp;
            btn.setAttribute('data-uc-fp', '1');
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                fp.open();
            });
        });
    }

    function bindFilterResets(root) {
        var scope = root || document.getElementById('tabPanel');
        if (!scope) return;
        scope.querySelectorAll('[data-uc-filter-reset]').forEach(function (resetBtn) {
            if (resetBtn.getAttribute('data-uc-reset-bound')) return;
            resetBtn.setAttribute('data-uc-reset-bound', '1');
            resetBtn.addEventListener('click', function () {
                scope.querySelectorAll('.uc-hist-date-range').forEach(function (btn) {
                    if (btn._ucFlatpickr) {
                        btn._ucFlatpickr.clear();
                    }
                    resetButtonLabel(btn);
                });
            });
        });
    }

    window.AdminUserCenterDateRange = {
        mount: function (root) {
            mount(root);
            bindFilterResets(root);
        },
        destroyIn: destroyPickers
    };
})();