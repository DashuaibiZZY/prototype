/**
 * 用户中心详情 · 历史筛选日期（flatpickr 单选，开始 / 结束各一字段）
 */
(function () {
    function placeholderFor(btn) {
        var role = btn.getAttribute('data-date-role') || 'start';
        var tz = btn.getAttribute('data-date-tz') || 'utc8';
        var suffix = tz === 'utc' ? ' (UTC)' : ' (UTC+8)';
        return (role === 'end' ? '结束日期' : '开始日期') + suffix;
    }

    function resetButtonLabel(btn) {
        var label = btn.querySelector('.uc-date-picker-label');
        if (label) {
            label.textContent = placeholderFor(btn);
            label.classList.add('text-slate-400');
            label.classList.remove('text-slate-700');
        }
    }

    function clearPickersInScope(scope) {
        scope.querySelectorAll('.uc-hist-date-picker').forEach(function (btn) {
            if (btn._ucFlatpickr) {
                btn._ucFlatpickr.clear();
            }
            resetButtonLabel(btn);
        });
    }

    function destroyPickers(root) {
        var scope = root || document;
        scope.querySelectorAll('.uc-hist-date-picker[data-uc-fp]').forEach(function (btn) {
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

        scope.querySelectorAll('.uc-hist-date-picker').forEach(function (btn) {
            if (btn.getAttribute('data-uc-fp')) return;

            var field = btn.closest('.uc-date-field');
            if (!field) return;

            var input = field.querySelector('.uc-date-picker-input');
            if (!input) return;

            var fp = flatpickr(input, {
                mode: 'single',
                dateFormat: 'Y-m-d',
                clickOpens: false,
                allowInput: false,
                locale: flatpickr.l10ns && flatpickr.l10ns.zh ? flatpickr.l10ns.zh : undefined,
                onChange: function (selected) {
                    var label = btn.querySelector('.uc-date-picker-label');
                    if (!label) return;
                    if (selected.length === 1) {
                        label.textContent = fp.formatDate(selected[0], 'Y-m-d');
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
                clearPickersInScope(scope);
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