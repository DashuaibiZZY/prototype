(function (global) {
    'use strict';

    var BASE_LABEL = 'BTC';

    var FIELD_CONFIG = {
        'twap-interval-input': {
            type: 'interval',
            msgId: 'twap-interval-error',
            validate: function (raw) {
                var n = parseAmount(raw);
                if (!Number.isFinite(n) || n < 5 || n > 120) {
                    return '时间间隔的范围应为 5 ~ 120 秒';
                }
                return '';
            },
        },
        'twap-single-qty-input': {
            type: 'single',
            msgId: 'twap-single-qty-error',
            validate: function (raw) {
                var n = parseAmount(raw);
                if (!Number.isFinite(n) || n < 0.02 || n > 1000000) {
                    return '单笔数量的范围 0.02 ' + BASE_LABEL + ' ~ 1,000,000 ' + BASE_LABEL;
                }
                return '';
            },
        },
        'twap-total-qty-input': {
            type: 'total',
            msgId: 'twap-total-qty-error',
            validate: function (raw) {
                var n = parseAmount(raw);
                if (!Number.isFinite(n) || n < 0.02) {
                    return '委托总量应大于或等于 0.02 ' + BASE_LABEL;
                }
                return '';
            },
        },
    };

    function parseAmount(raw) {
        var s = String(raw == null ? '' : raw).trim().replace(/,/g, '');
        if (!s) return NaN;
        return parseFloat(s);
    }

    function getWrap(input) {
        if (!input) return null;
        return input.closest('.field-wrap') || input.closest('.input-box')?.parentElement || null;
    }

    function getMsgEl(input, cfg) {
        if (!input) return null;
        var byId = cfg && cfg.msgId ? document.getElementById(cfg.msgId) : null;
        if (byId) return byId;
        var wrap = getWrap(input);
        return wrap ? wrap.querySelector('.field-error-msg') : null;
    }

    function applyFieldValidation(input, opts) {
        if (!input || !input.id || !FIELD_CONFIG[input.id]) return true;
        var cfg = FIELD_CONFIG[input.id];
        var msg = cfg.validate(input.value);
        var wrap = getWrap(input);
        var box = input.closest('.input-box') || input.closest('.twap-web-field');
        var msgEl = getMsgEl(input, cfg);
        if (msg) {
            if (wrap) wrap.classList.add('field-error');
            if (box) box.classList.add('field-error');
            if (msgEl) {
                msgEl.textContent = msg;
                msgEl.classList.add('is-visible');
            }
            return false;
        }
        if (wrap) wrap.classList.remove('field-error');
        if (box) box.classList.remove('field-error');
        if (msgEl) {
            msgEl.textContent = '';
            msgEl.classList.remove('is-visible');
        }
        return true;
    }

    function validateAll(root) {
        var scope = root || document;
        var ok = true;
        Object.keys(FIELD_CONFIG).forEach(function (id) {
            var input = scope.querySelector ? scope.querySelector('#' + id) : document.getElementById(id);
            if (!input) return;
            if (!applyFieldValidation(input)) ok = false;
        });
        return ok;
    }

    function bindTwapValidation(root) {
        var scope = root || document;
        Object.keys(FIELD_CONFIG).forEach(function (id) {
            var input = scope.querySelector ? scope.querySelector('#' + id) : document.getElementById(id);
            if (!input || input.dataset.twapValidationBound) return;
            input.dataset.twapValidationBound = '1';
            input.addEventListener('blur', function () {
                applyFieldValidation(input);
            });
            input.addEventListener('input', function () {
                var wrap = getWrap(input);
                if (wrap && wrap.classList.contains('field-error')) {
                    applyFieldValidation(input);
                }
            });
        });
    }

    function fillDemoInvalidValues(root) {
        var scope = root || document;
        var interval = scope.querySelector ? scope.querySelector('#twap-interval-input') : null;
        var single = scope.querySelector ? scope.querySelector('#twap-single-qty-input') : null;
        var total = scope.querySelector ? scope.querySelector('#twap-total-qty-input') : null;
        if (interval) interval.value = '3';
        if (single) single.value = '0.01';
        if (total) total.value = '0.01';
        validateAll(scope);
    }

    global.ForxTwapValidation = {
        applyFieldValidation: applyFieldValidation,
        validateAll: validateAll,
        bindTwapValidation: bindTwapValidation,
        fillDemoInvalidValues: fillDemoInvalidValues,
    };
})(typeof window !== 'undefined' ? window : globalThis);