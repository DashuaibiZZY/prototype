(function (global) {
    'use strict';

    var STORAGE_MARKET_KEY = 'forx_admin_contract_quote_market';

    var INDEX_SOURCE_OPTIONS = ['binance', 'okx', 'bybit', 'hyperliquid'];
    var MAX_INDEX_SOURCES = 4;

    var TAG_PRICE_CALCULATE_TYPES = [
        { value: 1, label: '中位数价格' },
        { value: 2, label: '采用最新价' },
        { value: 3, label: '采用中间价合理价' },
        { value: 4, label: '采用资金费率溢价' }
    ];

    var TAG_OPTIONS = [
        { id: 'TradFi', zh_cn: 'TradFi', zh_tw: 'TradFi', en: 'TradFi', ja: 'TradFi', priority: 10 },
        { id: 'jack', zh_cn: '主流币', zh_tw: '主流幣', en: 'Major', ja: 'メジャー', priority: 20 },
        { id: 'tory', zh_cn: 'Tory 精选', zh_tw: 'Tory 精選', en: 'Tory Picks', ja: 'Tory 厳選', priority: 30 },
        { id: 'AI', zh_cn: 'AI', zh_tw: 'AI', en: 'AI', ja: 'AI', priority: 40 },
        { id: 'shawn', zh_cn: 'Shawn 关注', zh_tw: 'Shawn 關注', en: 'Shawn Watch', ja: 'Shawn 注目', priority: 50 }
    ];

    /** 原型版本号：列表角标可核对是否加载到最新脚本 */
    var MODULE_BUILD = '20261204-tag-modal-i18n';

    var CLEARING_MARKETS = ['USDC', 'USD1'];

    var STATUS_LABELS = {
        pending: '待启用',
        enabled: '启用',
        paused: '暂停',
        pre_deliver: '待交割',
        delivering: '交割中',
        disabled: '下线'
    };

    var STATUS_TRANSITIONS = {
        pending: [{ next: 'enabled', label: '上线启用' }],
        enabled: [{ next: 'paused', label: '暂停交易' }],
        paused: [
            { next: 'enabled', label: '恢复交易' },
            { next: 'pre_deliver', label: '进入交割准备' }
        ],
        pre_deliver: [{ next: 'delivering', label: '开始交割' }],
        disabled: [{ next: 'enabled', label: '重新上线' }]
    };

    /** 交割中：无列表操作，由系统完成交割后自动变为下线 */
    var NO_OPERATION_STATUSES = { delivering: true };
    var LIMIT_CONFIG_EDIT_HINT = '当前状态仅可修改限制配置 limit_config；<strong>最小步进 price_unit</strong> 不可修改。暂停、下线状态支持编辑全部字段。';
    var DELIVERING_LOCK_HINT = '交割中不可操作，系统交割完成后将自动变为「下线」。';

    var FULL_EDIT_STATUSES = { paused: true, disabled: true };
    var MAX_COIN_DESCRIPTION_LEN = 50;

    var LIMIT_CONFIG_EDITABLE_IDS = [
        'form-lc-market-max-deeps',
        'form-lc-price-range',
        'form-lc-circuit-rate',
        'form-lc-max-once',
        'form-lc-min-once',
        'form-lc-split-market',
        'form-lc-max-hold',
        'form-lc-max-book'
    ];

    var FORM_ACTIONS_ALLOWED_IN_EDIT = ['back-list', 'save-pair', 'close-save-confirm', 'confirm-save-pair'];

    /** CoinOverview 表（原型 mock）· Description 币种描述 */
    var COIN_OVERVIEW = {
        BTC: '比特币，首个去中心化加密货币',
        ETH: '以太坊，智能合约平台原生代币',
        SOL: 'Solana 公链原生代币，高性能 Layer1',
        BNB: 'BNB Chain 生态原生代币',
        XRP: 'Ripple 网络用于跨境支付的数字资产',
        DOGE: '基于 meme 文化的开源加密货币',
        USDT: '与美元 1:1 锚定的稳定币',
        NEW: ''
    };

    var pairsByMarket = {
        USDC: [
            (function () {
                var p = defaultPair('BTCUSDC', 'BTC');
                p.status = 'enabled';
                return p;
            })(),
            (function () {
                var p = defaultPair('ETHUSDC', 'ETH');
                p.status = 'paused';
                return p;
            })(),
            (function () {
                var p = defaultPair('SOLUSDC', 'SOL');
                p.front_hidden = true;
                p.status = 'disabled';
                p.allow_trade_start_time = '2026-10-01T08:00';
                return p;
            })(),
            (function () {
                var p = defaultPair('ARBUSDC', 'ARB');
                p.status = 'pending';
                return p;
            })(),
            (function () {
                var p = defaultPair('DOGEUSDC', 'DOGE');
                p.status = 'pre_deliver';
                return p;
            })(),
            (function () {
                var p = defaultPair('BNBUSDC', 'BNB');
                p.status = 'delivering';
                p.delivery_price = '612.40';
                return p;
            })()
        ],
        USD1: [
            (function () {
                var p = defaultPair('ETHUSD1', 'ETH', 'USD1');
                p.status = 'enabled';
                p.quote_sort = 3;
                p.sort = 3;
                return p;
            })()
        ]
    };

    var selectedMarket = '';
    var marketListFilter = 'all';
    var marketListPage = 1;
    var editingProduct = null;
    var tagModalOpen = false;
    var iconInputMode = 'url';
    var iconUploadDataUrl = '';
    var iconUploadFileName = '';
    var pendingStatusTransition = null;
    var pairListFilters = { name: '', status: 'all' };

    function escapeHtml(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function tagOptionId(tag) {
        return typeof tag === 'string' ? tag : (tag && tag.id) || '';
    }

    function tagOptionLabel(tag) {
        if (typeof tag === 'string') return tag;
        if (!tag) return '';
        return tag.zh_cn || tag.en || tag.id || '';
    }

    function sortedTagOptions() {
        return TAG_OPTIONS.slice().sort(function (a, b) {
            return (Number(a.priority) || 0) - (Number(b.priority) || 0);
        });
    }

    function defaultPair(productName, baseCoin, quoteMarket) {
        quoteMarket = quoteMarket || selectedMarket || 'USDC';
        return {
            product_name: productName,
            icon_url: 'https://static.example.com/icons/' + baseCoin.toLowerCase() + '.png',
            swap_value: '0.001',
            base_coin_name: baseCoin,
            coin_description: COIN_OVERVIEW[baseCoin] || '',
            coin_precision: 4,
            quote_precision: 2,
            price_precision: 1,
            maintenance_margin_rate: [
                { min_quantity: '0', max_quantity: '50', max_level: 50, maintenance_margin_rate: '0.004' },
                { min_quantity: '50', max_quantity: '200', max_level: 25, maintenance_margin_rate: '0.005' },
                { min_quantity: '200', max_quantity: '0', max_level: 10, maintenance_margin_rate: '0.01' }
            ],
            front_hidden: false,
            status: 'pending',
            quote_enable: true,
            quote_sort: 7,
            create_time: '2026-09-01 10:00:00',
            update_time: '2026-09-10 14:30:00',
            allow_trade_start_time: '2026-11-17T16:40',
            sort: 7,
            depth_level: 10,
            tags: ['TradFi', 'jack'],
            limit_config: {
                market_max_deeps: 5,
                price_unit: 1,
                price_range: '0.05',
                circuit_rate: '0.02',
                max_once_limit_cost: '100000',
                min_once_limit_cost: '1',
                split_market_cost: '20000',
                max_hold_amount: '1000',
                max_book_num: 200
            },
            funding_rate_config: {
                is_mm_admin: false,
                funds_rate_precision: 6,
                funds_rate_max: '0.0075',
                funds_rate_min: '-0.0075',
                funds_rate_interests: '0.0001',
                funds_interval_hour: 8,
                funds_init_ts: 1750000000
            },
            account_config: {
                risk_account_min: '10000',
                risk_threshold: '0.8',
                risk_reserve_coverage_limit: '0.01'
            },
            index_config: {
                enable: true,
                source: [
                    { weight: 60, source_name: 'binance', sub_base_coin_name: baseCoin, sub_value_coin_name: 'USDT' },
                    { weight: 40, source_name: 'okx', sub_base_coin_name: baseCoin, sub_value_coin_name: 'USDT' }
                ]
            },
            tag_price_config: {
                is_mm_admin: false,
                basis_move_cycle: 20,
                tag_price_calculate_type: 1
            },
            fee_rate_config: {
                enable: true,
                taker_fee: '0.0005',
                maker_fee: '0.0002'
            }
        };
    }

    function isIconDataUrl(url) {
        return /^data:image\/(png|jpe?g);/i.test(url || '');
    }

    function syncIconInputModeFromDom() {
        var uploadRadio = document.getElementById('icon-radio-upload');
        iconInputMode = uploadRadio && uploadRadio.checked ? 'upload' : 'url';
    }

    function setIconInputMode(mode) {
        iconInputMode = mode === 'upload' ? 'upload' : 'url';
        var urlRadio = document.getElementById('icon-radio-url');
        var uploadRadio = document.getElementById('icon-radio-upload');
        if (urlRadio) urlRadio.checked = iconInputMode === 'url';
        if (uploadRadio) uploadRadio.checked = iconInputMode === 'upload';
    }

    function bindIconControls() {
        var urlRadio = document.getElementById('icon-radio-url');
        var uploadRadio = document.getElementById('icon-radio-upload');
        var fileInput = document.getElementById('form-icon-file');
        [urlRadio, uploadRadio].forEach(function (radio) {
            if (!radio || radio.dataset.bound) return;
            radio.dataset.bound = '1';
            radio.addEventListener('change', function () {
                syncIconInputModeFromDom();
            });
        });
        if (fileInput && !fileInput.dataset.bound) {
            fileInput.dataset.bound = '1';
            fileInput.addEventListener('change', function (e) {
                handleIconFileSelect(e.target.files && e.target.files[0]);
            });
        }
    }

    function getIconUrlValue(requireValue) {
        if (iconInputMode === 'upload') {
            if (iconUploadDataUrl) return iconUploadDataUrl;
            var existing = getField('form-icon-url').trim();
            if (isIconDataUrl(existing)) return existing;
            if (requireValue) return '';
            return existing;
        }
        return getField('form-icon-url').trim();
    }

    function resetIconUploadState() {
        iconUploadDataUrl = '';
        iconUploadFileName = '';
        var fileInput = document.getElementById('form-icon-file');
        var fileNameEl = document.getElementById('form-icon-file-name');
        if (fileInput) fileInput.value = '';
        if (fileNameEl) fileNameEl.textContent = '未选择文件';
    }

    function loadIconFields(iconUrl) {
        var url = iconUrl || '';
        resetIconUploadState();
        setField('form-icon-url', isIconDataUrl(url) ? '' : url);
        if (isIconDataUrl(url)) {
            iconUploadDataUrl = url;
            iconUploadFileName = '已保存图片';
            setIconInputMode('upload');
        } else {
            setIconInputMode('url');
        }
    }

    function handleIconFileSelect(file) {
        if (!file) return;
        var typeOk = file.type === 'image/png' || file.type === 'image/jpeg';
        var extOk = /\.(png|jpe?g)$/i.test(file.name || '');
        if (!typeOk && !extOk) {
            alert('仅支持 PNG、JPG 格式图片');
            resetIconUploadState();
            return;
        }
        var reader = new FileReader();
        reader.onload = function (ev) {
            iconUploadDataUrl = ev.target.result;
            iconUploadFileName = file.name;
            setField('form-icon-url', iconUploadDataUrl);
            var fileNameEl = document.getElementById('form-icon-file-name');
            if (fileNameEl) fileNameEl.textContent = file.name;
        };
        reader.readAsDataURL(file);
    }

    function openSaveConfirmModal() {
        var modal = document.getElementById('save-confirm-modal');
        var text = document.getElementById('save-confirm-text');
        if (!modal || !text) return;
        text.textContent = editingProduct
            ? '确认提交对交易对「' + editingProduct + '」的修改？提交后将更新配置。'
            : '确认提交新增交易对？提交后将写入当前市场配置。';
        modal.classList.remove('hidden');
    }

    function closeSaveConfirmModal() {
        var modal = document.getElementById('save-confirm-modal');
        if (modal) modal.classList.add('hidden');
    }

    function getStoredMarket() {
        try { return sessionStorage.getItem(STORAGE_MARKET_KEY) || ''; } catch (e) { return ''; }
    }

    function setStoredMarket(symbol) {
        try { sessionStorage.setItem(STORAGE_MARKET_KEY, symbol); } catch (e) { /* noop */ }
    }

    function isActiveClearingMarket(symbol) {
        var sym = String(symbol || '').trim().toUpperCase();
        if (!sym) return false;
        if (CLEARING_MARKETS.indexOf(sym) >= 0) return true;
        if (pairsByMarket[sym]) return true;
        return isContractMarketQuoteCoin(sym);
    }

    function resolveStoredMarket() {
        var stored = getStoredMarket();
        if (stored && isActiveClearingMarket(stored)) return stored;
        return '';
    }

    /** 保留内存中的 selectedMarket（详情跳转刚写入），仅在缺失时用 session 补齐 */
    function hydrateSelectedMarket() {
        if (selectedMarket && isActiveClearingMarket(selectedMarket)) return selectedMarket;
        var stored = resolveStoredMarket();
        if (stored) selectedMarket = stored;
        return selectedMarket;
    }

    function getPairs() {
        if (!selectedMarket) return [];
        if (!pairsByMarket[selectedMarket]) pairsByMarket[selectedMarket] = [];
        return pairsByMarket[selectedMarket];
    }

    function findPair(name) {
        return getPairs().filter(function (p) { return p.product_name === name; })[0] || null;
    }

    function showView(id) {
        ['view-market', 'view-list', 'view-form'].forEach(function (v) {
            var el = document.getElementById(v);
            if (el) el.classList.toggle('hidden', v !== id);
        });
    }

    function fmtBool(v) {
        return v ? '是' : '否';
    }

    function fmtStatus(s) {
        return STATUS_LABELS[s] || s || '—';
    }

    function getStatusPillClass(status) {
        var map = {
            pending: 'status-pending',
            enabled: 'status-enabled',
            paused: 'status-paused',
            pre_deliver: 'status-pre-deliver',
            delivering: 'status-delivering',
            disabled: 'status-disabled'
        };
        return map[status] || 'status-off';
    }

    function fmtStatusPill(status) {
        return '<span class="status-pill ' + getStatusPillClass(status) + '">' + fmtStatus(status) + '</span>';
    }

    function isFullEditAllowed(pair) {
        return !!(pair && FULL_EDIT_STATUSES[pair.status]);
    }

    function isNoOperationStatus(pair) {
        return !!(pair && NO_OPERATION_STATUSES[pair.status]);
    }

    function isDeliveringLocked() {
        if (!editingProduct) return false;
        return isNoOperationStatus(findPair(editingProduct));
    }

    function renderPairActionButtons(pair) {
        if (isNoOperationStatus(pair)) {
            return '<span class="text-[10px] text-slate-400 font-bold italic">等待交割完成</span>';
        }
        var transitions = STATUS_TRANSITIONS[pair.status] || [];
        var btns = transitions.map(function (t) {
            return '<button type="button" class="pair-action-btn pair-action-primary" data-action="pair-transition" data-name="' + pair.product_name + '" data-next="' + t.next + '" data-label="' + t.label + '">' + t.label + '</button>';
        }).join('');
        btns += '<button type="button" class="pair-action-btn pair-action-muted" data-action="edit-pair" data-name="' + pair.product_name + '">编辑</button>';
        return '<div class="flex flex-wrap justify-end gap-x-2 gap-y-1">' + btns + '</div>';
    }

    function fmtDateTime(v) {
        if (!v) return '—';
        return String(v).replace('T', ' ');
    }

    function getCoinConfigList() {
        if (global.ForxAdminCoinConfig && global.ForxAdminCoinConfig.getCoinConfigList) {
            return global.ForxAdminCoinConfig.getCoinConfigList();
        }
        return [{ symbol: 'USDC', name: 'USD Coin', status: 'enabled', contract_market_enabled: true }];
    }

    function isContractMarketQuoteCoin(symbol) {
        if (global.ForxAdminCoinConfig && global.ForxAdminCoinConfig.isContractMarketQuoteCoin) {
            return global.ForxAdminCoinConfig.isContractMarketQuoteCoin(symbol);
        }
        return String(symbol || '').toUpperCase() === 'USDC';
    }

    function deriveProductName(baseCoin, quoteMarket) {
        return String(baseCoin || '').trim().toUpperCase() + String(quoteMarket || '').trim().toUpperCase();
    }

    function ensureMarketBucket(symbol) {
        if (!pairsByMarket[symbol]) pairsByMarket[symbol] = [];
    }

    function countEnabledPairs(symbol) {
        return (pairsByMarket[symbol] || []).filter(function (p) { return p.status === 'enabled'; }).length;
    }

    function getMarketOverviewRows() {
        var markets = CLEARING_MARKETS.slice();
        Object.keys(pairsByMarket).forEach(function (k) {
            if (markets.indexOf(k) < 0) markets.push(k);
        });
        markets.sort();
        var filter = marketListFilter || 'all';
        return markets.filter(function (m) {
            return filter === 'all' || filter === m;
        }).map(function (m) {
            ensureMarketBucket(m);
            var pairs = pairsByMarket[m] || [];
            return {
                quote: m,
                total: pairs.length,
                enabled: countEnabledPairs(m)
            };
        });
    }

    function readMarketFilterFromDom() {
        var sel = document.getElementById('market-filter-quote');
        marketListFilter = sel ? sel.value : 'all';
    }

    function syncMarketFilterDom() {
        var sel = document.getElementById('market-filter-quote');
        if (sel) sel.value = marketListFilter || 'all';
    }

    function renderMarketOverview() {
        syncMarketFilterDom();
        var rows = getMarketOverviewRows();
        var hint = document.getElementById('market-overview-hint');
        var sliced = global.AdminPagination
            ? global.AdminPagination.slice(rows, marketListPage, 10)
            : { items: rows, page: 1, total: rows.length };
        marketListPage = sliced.page;
        if (hint) hint.textContent = '共 ' + rows.length + ' 条 · ' + MODULE_BUILD;
        var tbody = document.getElementById('market-overview-body');
        if (!tbody) return;
        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-12 text-center text-slate-400 font-bold">暂无交易市场</td></tr>';
        } else {
            tbody.innerHTML = sliced.items.map(function (row) {
                return '<tr class="hover:bg-slate-50/80">' +
                    '<td class="px-6 py-4 font-black text-slate-800">' + row.quote + '</td>' +
                    '<td class="px-6 py-4 text-center font-mono">' + row.total + '</td>' +
                    '<td class="px-6 py-4 text-center font-mono text-green-700 font-bold">' + row.enabled + '</td>' +
                    '<td class="px-6 py-4 text-right">' +
                    '<button type="button" class="pair-action-btn pair-action-primary" data-action="market-detail" data-quote="' + row.quote + '">详情</button>' +
                    '</td></tr>';
            }).join('');
        }
        if (global.AdminPagination) {
            global.AdminPagination.mount('market-overview-pagination', sliced.total, marketListPage, 'contract-market-overview');
        }
    }

    function queryMarketOverview() {
        readMarketFilterFromDom();
        marketListPage = 1;
        renderMarketOverview();
    }

    function openCreateMarketModal() {
        var modal = document.getElementById('create-market-modal');
        var sel = document.getElementById('market-create-quote');
        if (sel) sel.value = '';
        if (modal) modal.classList.remove('hidden');
    }

    function closeCreateMarketModal() {
        var modal = document.getElementById('create-market-modal');
        if (modal) modal.classList.add('hidden');
    }

    function confirmCreateMarket() {
        var sel = document.getElementById('market-create-quote');
        var quote = sel ? sel.value : '';
        if (!quote) {
            alert('请选择清算币种');
            return;
        }
        ensureMarketBucket(quote);
        if (CLEARING_MARKETS.indexOf(quote) < 0) CLEARING_MARKETS.push(quote);
        closeCreateMarketModal();
        marketListFilter = quote;
        marketListPage = 1;
        renderMarketOverview();
        alert('已创建清算市场「' + quote + '」（原型演示）');
    }

    function openMarketDetail(quote) {
        if (!quote) return;
        ensureMarketBucket(quote);
        selectedMarket = quote;
        setStoredMarket(selectedMarket);
        goList();
    }

    function syncQuoteUnitLabels() {
        var unit = selectedMarket || 'USDC';
        ['form-limit-unit-max', 'form-limit-unit-min', 'form-ac-unit-min'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.textContent = unit;
        });
    }

    function syncProductNameDisplay() {
        var el = document.getElementById('form-product-name');
        if (!el) return;
        var base = getField('form-base-coin').trim().toUpperCase();
        if (!base) {
            el.value = editingProduct || '';
            return;
        }
        el.value = editingProduct || deriveProductName(base, selectedMarket);
    }

    function getFilteredPairs() {
        var pairs = getPairs();
        var nameQ = (pairListFilters.name || '').trim().toLowerCase();
        var statusQ = pairListFilters.status || 'all';
        return pairs.filter(function (p) {
            if (nameQ && String(p.product_name || '').toLowerCase().indexOf(nameQ) === -1) return false;
            if (statusQ !== 'all' && p.status !== statusQ) return false;
            return true;
        });
    }

    function syncPairListFilterInputsFromState() {
        var nameEl = document.getElementById('pair-filter-name');
        var statusEl = document.getElementById('pair-filter-status');
        if (nameEl) nameEl.value = pairListFilters.name || '';
        if (statusEl) statusEl.value = pairListFilters.status || 'all';
    }

    function readPairListFiltersFromDom() {
        pairListFilters.name = (document.getElementById('pair-filter-name') && document.getElementById('pair-filter-name').value || '').trim();
        pairListFilters.status = document.getElementById('pair-filter-status') ? document.getElementById('pair-filter-status').value : 'all';
    }

    function applyPairListFilters() {
        readPairListFiltersFromDom();
        renderList();
    }

    function resetPairListFilters() {
        pairListFilters = { name: '', status: 'all' };
        syncPairListFilterInputsFromState();
        renderList();
    }

    function renderList() {
        var tbody = document.getElementById('pair-list-body');
        var hint = document.getElementById('pair-list-hint');
        var marketLabel = document.getElementById('current-market-label');
        if (marketLabel) marketLabel.textContent = selectedMarket;
        var allPairs = getPairs();
        var pairs = getFilteredPairs();
        if (hint) {
            var filtered = pairs.length !== allPairs.length;
            hint.textContent = filtered
                ? ('匹配 ' + pairs.length + ' / 共 ' + allPairs.length + ' 条 · 计价市场 ' + selectedMarket + ' · ' + MODULE_BUILD)
                : ('共 ' + allPairs.length + ' 条 · 计价市场 ' + selectedMarket + ' · ' + MODULE_BUILD);
        }
        if (!tbody) return;
        if (!allPairs.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-12 text-center text-slate-400 font-bold">暂无交易对，点击「+ 新增交易对」添加</td></tr>';
            return;
        }
        if (!pairs.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-12 text-center text-slate-400 font-bold">未找到匹配交易对</td></tr>';
            return;
        }
        tbody.innerHTML = pairs.map(function (p) {
            return '<tr class="hover:bg-slate-50/80">' +
                '<td class="px-6 py-4 font-black text-slate-800">' + p.product_name + '</td>' +
                '<td class="px-6 py-4 text-center">' + fmtBool(p.front_hidden) + '</td>' +
                '<td class="px-6 py-4 text-center">' + fmtStatusPill(p.status) + '</td>' +
                '<td class="px-6 py-4 text-slate-600">' + fmtDateTime(p.allow_trade_start_time) + '</td>' +
                '<td class="px-6 py-4 text-slate-500">' + fmtDateTime(p.create_time) + '</td>' +
                '<td class="px-6 py-4 text-slate-500">' + fmtDateTime(p.update_time) + '</td>' +
                '<td class="px-6 py-4 text-right">' + renderPairActionButtons(p) + '</td>' +
                '</tr>';
        }).join('');
    }

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function timestampToDatetimeLocal(ts) {
        if (!ts && ts !== 0) return '';
        var d = new Date(Number(ts) * 1000);
        if (isNaN(d.getTime())) return '';
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    }

    function datetimeLocalToTimestamp(val) {
        if (!val) return 0;
        var d = new Date(val);
        if (isNaN(d.getTime())) return 0;
        return Math.floor(d.getTime() / 1000);
    }

    function getNowDatetimeLocalMin() {
        return timestampToDatetimeLocal(Math.floor(Date.now() / 1000));
    }

    function isFutureDatetimeLocal(val) {
        return datetimeLocalToTimestamp(val) > Math.floor(Date.now() / 1000);
    }

    function transitionNeedsAllowTradeStart(fromStatus, nextStatus) {
        return nextStatus === 'enabled' && (fromStatus === 'pending' || fromStatus === 'disabled');
    }

    function transitionNeedsFundsInit(fromStatus, nextStatus) {
        return nextStatus === 'enabled' && fromStatus === 'pending';
    }

    function transitionNeedsDeliveryPrice(fromStatus, nextStatus) {
        return fromStatus === 'pre_deliver' && nextStatus === 'delivering';
    }

    function updateTimeDisplayFields(pair) {
        var allowEl = document.getElementById('form-allow-trade-start-display');
        var fundsEl = document.getElementById('form-funds-init-display');
        if (allowEl) allowEl.textContent = fmtDateTime(pair.allow_trade_start_time) || '—';
        if (fundsEl) {
            var ts = (pair.funding_rate_config || {}).funds_init_ts;
            fundsEl.textContent = ts ? fmtDateTime(timestampToDatetimeLocal(ts)) : '—';
        }
    }

    function resetStatusTransitionFields() {
        var fields = document.getElementById('status-transition-fields');
        var allowWrap = document.getElementById('status-allow-trade-start-wrap');
        var fundsWrap = document.getElementById('status-funds-init-wrap');
        var allowInput = document.getElementById('status-allow-trade-start');
        var fundsInput = document.getElementById('status-funds-init-ts');
        var deliveryWrap = document.getElementById('status-delivery-price-wrap');
        var deliveryInput = document.getElementById('status-delivery-price');
        if (fields) fields.classList.add('hidden');
        if (allowWrap) allowWrap.classList.add('hidden');
        if (fundsWrap) fundsWrap.classList.add('hidden');
        if (deliveryWrap) deliveryWrap.classList.add('hidden');
        if (allowInput) allowInput.value = '';
        if (fundsInput) fundsInput.value = '';
        if (deliveryInput) deliveryInput.value = '';
    }

    function parsePositiveDecimal(str) {
        var s = String(str || '').trim();
        if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
        var n = Number(s);
        if (!isFinite(n) || n <= 0) return null;
        return s;
    }

    function configureStatusTransitionFields(pair, fromStatus, nextStatus) {
        resetStatusTransitionFields();
        var showAllow = transitionNeedsAllowTradeStart(fromStatus, nextStatus);
        var showFunds = transitionNeedsFundsInit(fromStatus, nextStatus);
        var showDeliveryPrice = transitionNeedsDeliveryPrice(fromStatus, nextStatus);
        if (!showAllow && !showFunds && !showDeliveryPrice) return;

        var fields = document.getElementById('status-transition-fields');
        if (fields) fields.classList.remove('hidden');

        var minVal = getNowDatetimeLocalMin();
        if (showAllow) {
            var allowWrap = document.getElementById('status-allow-trade-start-wrap');
            var allowInput = document.getElementById('status-allow-trade-start');
            if (allowWrap) allowWrap.classList.remove('hidden');
            if (allowInput) {
                allowInput.min = minVal;
                allowInput.value = pair.allow_trade_start_time && isFutureDatetimeLocal(pair.allow_trade_start_time)
                    ? pair.allow_trade_start_time
                    : '';
            }
        }
        if (showFunds) {
            var fundsWrap = document.getElementById('status-funds-init-wrap');
            var fundsInput = document.getElementById('status-funds-init-ts');
            if (fundsWrap) fundsWrap.classList.remove('hidden');
            if (fundsInput) {
                fundsInput.min = minVal;
                var ts = (pair.funding_rate_config || {}).funds_init_ts;
                var local = ts ? timestampToDatetimeLocal(ts) : '';
                fundsInput.value = local && isFutureDatetimeLocal(local) ? local : '';
            }
        }
        if (showDeliveryPrice) {
            var deliveryWrap = document.getElementById('status-delivery-price-wrap');
            var deliveryInput = document.getElementById('status-delivery-price');
            if (deliveryWrap) deliveryWrap.classList.remove('hidden');
            if (deliveryInput) {
                deliveryInput.value = pair.delivery_price != null && pair.delivery_price !== '' ? String(pair.delivery_price) : '';
            }
        }
    }

    function isLimitConfigOnlyEdit() {
        if (!editingProduct) return false;
        var pair = findPair(editingProduct);
        return !!(pair && !isFullEditAllowed(pair));
    }

    function openStatusTransitionModal(productName, nextStatus, label) {
        var pair = findPair(productName);
        if (!pair) return;
        var allowed = (STATUS_TRANSITIONS[pair.status] || []).some(function (t) { return t.next === nextStatus; });
        if (!allowed) {
            alert('当前状态不支持该操作');
            return;
        }
        pendingStatusTransition = { name: productName, next: nextStatus, label: label, from: pair.status };
        var modal = document.getElementById('status-action-modal');
        var text = document.getElementById('status-action-text');
        if (text) {
            text.textContent = '确认对交易对「' + productName + '」执行「' + label + '」？状态将由「' + fmtStatus(pair.status) + '」变更为「' + fmtStatus(nextStatus) + '」。';
        }
        configureStatusTransitionFields(pair, pair.status, nextStatus);
        if (modal) modal.classList.remove('hidden');
    }

    function closeStatusTransitionModal() {
        pendingStatusTransition = null;
        resetStatusTransitionFields();
        var modal = document.getElementById('status-action-modal');
        if (modal) modal.classList.add('hidden');
    }

    function confirmStatusTransition() {
        if (!pendingStatusTransition) return;
        var pair = findPair(pendingStatusTransition.name);
        if (!pair) {
            closeStatusTransitionModal();
            return;
        }
        var fromStatus = pendingStatusTransition.from;
        var nextStatus = pendingStatusTransition.next;

        if (transitionNeedsAllowTradeStart(fromStatus, nextStatus)) {
            var allowVal = getField('status-allow-trade-start');
            if (!allowVal) {
                alert('请填写允许交易开始时间');
                return;
            }
            if (!isFutureDatetimeLocal(allowVal)) {
                alert('允许交易开始时间须晚于当前时间');
                return;
            }
            pair.allow_trade_start_time = allowVal;
        }
        if (transitionNeedsFundsInit(fromStatus, nextStatus)) {
            var fundsVal = getField('status-funds-init-ts');
            if (!fundsVal) {
                alert('请填写首次结算时间');
                return;
            }
            if (!isFutureDatetimeLocal(fundsVal)) {
                alert('首次结算时间须晚于当前时间');
                return;
            }
            if (!pair.funding_rate_config) pair.funding_rate_config = {};
            pair.funding_rate_config.funds_init_ts = datetimeLocalToTimestamp(fundsVal);
        }
        if (transitionNeedsDeliveryPrice(fromStatus, nextStatus)) {
            var deliveryVal = parsePositiveDecimal(getField('status-delivery-price'));
            if (!deliveryVal) {
                alert('请填写有效的交割价格（须为正数）');
                return;
            }
            pair.delivery_price = deliveryVal;
        }

        pair.status = nextStatus;
        pair.update_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
        closeStatusTransitionModal();
        alert('状态已更新为「' + fmtStatus(pair.status) + '」（原型演示）');
        renderList();
    }

    function updateCoinDescriptionCount() {
        var el = document.getElementById('form-coin-description');
        var counter = document.getElementById('form-coin-desc-count');
        if (!el || !counter) return;
        var len = (el.value || '').length;
        counter.textContent = len + '/' + MAX_COIN_DESCRIPTION_LEN;
        counter.className = 'text-[9px] font-bold ' + (len >= MAX_COIN_DESCRIPTION_LEN ? 'text-amber-600' : 'text-slate-400');
    }

    function syncCoinDescriptionFromOverview(symbol, force) {
        var el = document.getElementById('form-coin-description');
        if (!el) return;
        if (!force && el.dataset.userEdited === '1') return;
        var desc = COIN_OVERVIEW[symbol] || '';
        el.value = desc.slice(0, MAX_COIN_DESCRIPTION_LEN);
        el.dataset.userEdited = '0';
        updateCoinDescriptionCount();
    }

    function renderTagPriceCalcTypeSelect(selected) {
        var select = document.getElementById('form-tp-calc-type');
        if (!select) return;
        select.innerHTML = TAG_PRICE_CALCULATE_TYPES.map(function (t) {
            return '<option value="' + t.value + '">' + t.value + ' · ' + t.label + '</option>';
        }).join('');
        if (selected != null) select.value = String(selected);
    }

    function updateAddIndexButton(rows) {
        var btn = document.getElementById('btn-add-index');
        if (!btn) return;
        var count = (rows || []).length;
        var atMax = count >= MAX_INDEX_SOURCES;
        btn.disabled = atMax;
        btn.classList.toggle('opacity-40', atMax);
        btn.classList.toggle('cursor-not-allowed', atMax);
        btn.title = atMax ? '最多添加 ' + MAX_INDEX_SOURCES + ' 个指数源' : '';
    }

    function emptyPair() {
        var base = defaultPair('NEW' + (selectedMarket || 'USDC'), 'NEW', selectedMarket);
        base.create_time = '';
        base.update_time = '';
        base.allow_trade_start_time = '';
        base.sort = getPairs().length + 1;
        base.quote_sort = getPairs().length + 1;
        var fundsInitTs = Math.floor(Date.now() / 1000) + 86400;
        if (!base.funding_rate_config) base.funding_rate_config = {};
        base.funding_rate_config.funds_init_ts = fundsInitTs;
        return base;
    }

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function renderMarginRows(rows) {
        var tbody = document.getElementById('margin-tier-body');
        if (!tbody) return;
        tbody.innerHTML = (rows || []).map(function (row, idx) {
            return '<tr>' +
                '<td><input class="field-input" data-margin="min_quantity" data-idx="' + idx + '" value="' + row.min_quantity + '"></td>' +
                '<td><input class="field-input" data-margin="max_quantity" data-idx="' + idx + '" value="' + row.max_quantity + '" placeholder="0=无上限"></td>' +
                '<td><input class="field-input" data-margin="max_level" data-idx="' + idx + '" value="' + row.max_level + '"></td>' +
                '<td><input class="field-input" data-margin="maintenance_margin_rate" data-idx="' + idx + '" value="' + row.maintenance_margin_rate + '"></td>' +
                '<td class="text-right"><button type="button" class="text-red-500 font-bold" data-action="remove-margin" data-idx="' + idx + '">删除</button></td>' +
                '</tr>';
        }).join('');
    }

    function buildIndexSourceOptions(rows, idx) {
        var used = {};
        (rows || []).forEach(function (r, i) {
            if (i !== idx && r.source_name) used[r.source_name] = true;
        });
        var current = rows[idx] && rows[idx].source_name;
        return INDEX_SOURCE_OPTIONS.filter(function (s) {
            return !used[s] || s === current;
        }).map(function (s) {
            return '<option value="' + s + '"' + (current === s ? ' selected' : '') + '>' + s + '</option>';
        }).join('');
    }

    function renderIndexRows(rows) {
        var tbody = document.getElementById('index-source-body');
        var weightHint = document.getElementById('index-weight-hint');
        if (!tbody) return;
        rows = rows || [];
        var total = rows.reduce(function (s, r) { return s + (Number(r.weight) || 0); }, 0);
        if (weightHint) {
            weightHint.textContent = '权重合计 ' + total + '%' + (total === 100 ? '' : '（须等于 100%）');
            weightHint.className = 'text-[10px] font-bold ' + (total === 100 ? 'text-green-600' : 'text-red-500');
        }
        tbody.innerHTML = rows.map(function (row, idx) {
            return '<tr>' +
                '<td><input class="field-input w-20" type="number" data-index="weight" data-idx="' + idx + '" value="' + row.weight + '"></td>' +
                '<td><select class="field-input" data-index="source_name" data-idx="' + idx + '">' + buildIndexSourceOptions(rows, idx) + '</select></td>' +
                '<td><input class="field-input" data-index="sub_base_coin_name" data-idx="' + idx + '" value="' + row.sub_base_coin_name + '"></td>' +
                '<td><input class="field-input" data-index="sub_value_coin_name" data-idx="' + idx + '" value="' + row.sub_value_coin_name + '"></td>' +
                '<td class="text-right"><button type="button" class="text-red-500 font-bold" data-action="remove-index" data-idx="' + idx + '">删除</button></td>' +
                '</tr>';
        }).join('');
        updateAddIndexButton(rows);
    }

    function renderTagCheckboxes(selected) {
        var wrap = document.getElementById('tag-checkbox-wrap');
        if (!wrap) return;
        wrap.innerHTML = sortedTagOptions().map(function (tag) {
            var id = tagOptionId(tag);
            var checked = (selected || []).indexOf(id) >= 0 ? ' checked' : '';
            return '<label class="inline-flex items-center gap-1 mr-3 mb-2 font-bold text-slate-600"><input type="checkbox" data-tag="' + escapeHtml(id) + '"' + checked + '> ' + escapeHtml(tagOptionLabel(tag)) + '</label>';
        }).join('');
    }

    function applyFormEditRestrictions() {
        var root = document.getElementById('view-form');
        var hint = document.getElementById('limit-config-edit-hint');
        if (!root) return;

        var deliveringLocked = isDeliveringLocked();
        var restrictToLimitConfig = !deliveringLocked && isLimitConfigOnlyEdit();
        if (hint) {
            if (deliveringLocked) {
                hint.innerHTML = DELIVERING_LOCK_HINT;
                hint.classList.remove('hidden');
            } else {
                hint.innerHTML = LIMIT_CONFIG_EDIT_HINT;
                hint.classList.toggle('hidden', !restrictToLimitConfig);
            }
        }

        root.querySelectorAll('[data-form-section]').forEach(function (section) {
            var isLimit = section.id === 'section-limit-config';
            section.classList.toggle('form-section-readonly', (deliveringLocked || restrictToLimitConfig) && !isLimit);
            if (deliveringLocked) section.classList.add('form-section-readonly');
        });

        root.querySelectorAll('input[id], select[id], textarea[id]').forEach(function (el) {
            if (deliveringLocked) {
                el.disabled = true;
                return;
            }
            if (!restrictToLimitConfig) {
                el.disabled = false;
                return;
            }
            el.disabled = LIMIT_CONFIG_EDITABLE_IDS.indexOf(el.id) < 0;
        });

        if (restrictToLimitConfig) {
            var priceUnit = document.getElementById('form-lc-price-unit');
            if (priceUnit) priceUnit.disabled = true;
        }

        root.querySelectorAll('button[data-action]').forEach(function (btn) {
            if (deliveringLocked) {
                btn.disabled = btn.getAttribute('data-action') !== 'back-list';
                return;
            }
            if (!restrictToLimitConfig) {
                btn.disabled = false;
                return;
            }
            btn.disabled = FORM_ACTIONS_ALLOWED_IN_EDIT.indexOf(btn.getAttribute('data-action')) < 0;
        });

        var pickBtn = document.getElementById('btn-pick-icon-file');
        if (pickBtn) pickBtn.disabled = deliveringLocked || restrictToLimitConfig;

        ['icon-radio-url', 'icon-radio-upload'].forEach(function (id) {
            var radio = document.getElementById(id);
            if (radio) radio.disabled = deliveringLocked || restrictToLimitConfig;
        });

        root.querySelectorAll('#margin-tier-body input, #margin-tier-body button, #index-source-body input, #index-source-body select, #index-source-body button, #tag-checkbox-wrap input').forEach(function (el) {
            if (deliveringLocked || restrictToLimitConfig) el.disabled = true;
        });

        if (restrictToLimitConfig) updateAddIndexButton(readIndexFromDom());
    }

    function collectLimitConfigFromForm(existingLimitConfig) {
        var base = existingLimitConfig || {};
        return {
            market_max_deeps: Number(getField('form-lc-market-max-deeps')),
            price_unit: base.price_unit != null ? base.price_unit : Number(getField('form-lc-price-unit')),
            price_range: getField('form-lc-price-range').trim(),
            circuit_rate: getField('form-lc-circuit-rate').trim(),
            max_once_limit_cost: getField('form-lc-max-once').trim(),
            min_once_limit_cost: getField('form-lc-min-once').trim(),
            split_market_cost: getField('form-lc-split-market').trim(),
            max_hold_amount: getField('form-lc-max-hold').trim(),
            max_book_num: Number(getField('form-lc-max-book'))
        };
    }

    function setField(id, val) {
        var el = document.getElementById(id);
        if (!el) return;
        if (el.type === 'checkbox') el.checked = !!val;
        else el.value = val == null ? '' : val;
    }

    function getField(id) {
        var el = document.getElementById(id);
        if (!el) return '';
        if (el.type === 'checkbox') return el.checked;
        return el.value;
    }

    function loadForm(pair) {
        syncQuoteUnitLabels();
        loadIconFields(pair.icon_url);
        setField('form-swap-value', pair.swap_value);
        setField('form-base-coin', pair.base_coin_name);
        syncProductNameDisplay();
        var descEl = document.getElementById('form-coin-description');
        if (descEl) {
            descEl.value = (pair.coin_description || '').slice(0, MAX_COIN_DESCRIPTION_LEN);
            descEl.dataset.userEdited = pair.coin_description ? '1' : '0';
            if (!pair.coin_description) {
                syncCoinDescriptionFromOverview(getField('form-base-coin'), true);
            }
        }
        updateCoinDescriptionCount();
        setField('form-coin-precision', pair.coin_precision);
        setField('form-quote-precision', pair.quote_precision);
        setField('form-price-precision', pair.price_precision);
        setField('form-front-hidden', pair.front_hidden);
        setField('form-quote-enable', pair.quote_enable);
        setField('form-quote-sort', pair.quote_sort);
        updateTimeDisplayFields(pair);
        setField('form-sort', pair.sort);
        setField('form-depth-level', pair.depth_level);
        var lc = pair.limit_config || {};
        setField('form-lc-market-max-deeps', lc.market_max_deeps);
        setField('form-lc-price-unit', lc.price_unit);
        setField('form-lc-price-range', lc.price_range);
        setField('form-lc-circuit-rate', lc.circuit_rate);
        setField('form-lc-max-once', lc.max_once_limit_cost);
        setField('form-lc-min-once', lc.min_once_limit_cost);
        setField('form-lc-split-market', lc.split_market_cost);
        setField('form-lc-max-hold', lc.max_hold_amount);
        setField('form-lc-max-book', lc.max_book_num);

        var fc = pair.funding_rate_config || {};
        setField('form-fr-mm-admin', fc.is_mm_admin);
        setField('form-fr-precision', fc.funds_rate_precision);
        setField('form-fr-max', fc.funds_rate_max);
        setField('form-fr-min', fc.funds_rate_min);
        setField('form-fr-interests', fc.funds_rate_interests);
        setField('form-fr-interval', fc.funds_interval_hour);

        var ac = pair.account_config || {};
        setField('form-ac-risk-min', ac.risk_account_min);
        setField('form-ac-risk-threshold', ac.risk_threshold);
        setField('form-ac-coverage', ac.risk_reserve_coverage_limit);

        var ic = pair.index_config || { enable: true, source: [] };
        setField('form-ic-enable', ic.enable);
        renderIndexRows(ic.source || []);

        var tp = pair.tag_price_config || {};
        setField('form-tp-mm-admin', tp.is_mm_admin);
        setField('form-tp-basis-cycle', tp.basis_move_cycle);
        renderTagPriceCalcTypeSelect(tp.tag_price_calculate_type);

        var fee = pair.fee_rate_config || {};
        setField('form-fee-enable', fee.enable);
        setField('form-fee-taker', fee.taker_fee);
        setField('form-fee-maker', fee.maker_fee);

        renderMarginRows(pair.maintenance_margin_rate || []);
        renderTagCheckboxes(pair.tags || []);

        document.getElementById('form-page-title').textContent = editingProduct ? '编辑交易对 · ' + editingProduct : '新增交易对';
        document.getElementById('form-market-badge').textContent = '计价市场 · ' + selectedMarket + (editingProduct ? ' · 状态 ' + fmtStatus(pair.status) : '');
        applyFormEditRestrictions();
    }

    function readMarginFromDom() {
        var rows = [];
        document.querySelectorAll('#margin-tier-body tr').forEach(function (tr) {
            var idx = tr.querySelector('[data-margin]');
            if (!idx) return;
            var i = idx.getAttribute('data-idx');
            rows.push({
                min_quantity: tr.querySelector('[data-margin="min_quantity"]').value.trim(),
                max_quantity: tr.querySelector('[data-margin="max_quantity"]').value.trim(),
                max_level: Number(tr.querySelector('[data-margin="max_level"]').value),
                maintenance_margin_rate: tr.querySelector('[data-margin="maintenance_margin_rate"]').value.trim()
            });
        });
        return rows;
    }

    function readIndexFromDom() {
        var rows = [];
        document.querySelectorAll('#index-source-body tr').forEach(function (tr) {
            rows.push({
                weight: Number(tr.querySelector('[data-index="weight"]').value),
                source_name: tr.querySelector('[data-index="source_name"]').value,
                sub_base_coin_name: tr.querySelector('[data-index="sub_base_coin_name"]').value.trim(),
                sub_value_coin_name: tr.querySelector('[data-index="sub_value_coin_name"]').value.trim()
            });
        });
        return rows;
    }

    function readTagsFromDom() {
        var tags = [];
        document.querySelectorAll('#tag-checkbox-wrap input[data-tag]:checked').forEach(function (el) {
            tags.push(el.getAttribute('data-tag'));
        });
        return tags;
    }

    function collectForm() {
        syncIconInputModeFromDom();
        var sources = readIndexFromDom();
        if (sources.length > MAX_INDEX_SOURCES) {
            alert('指数源最多 ' + MAX_INDEX_SOURCES + ' 个');
            return null;
        }
        var sourceNames = sources.map(function (r) { return r.source_name; });
        var dupSource = sourceNames.filter(function (s, i) { return sourceNames.indexOf(s) !== i; })[0];
        if (dupSource) {
            alert('指数源 source_name 不可重复：' + dupSource);
            return null;
        }
        var weightSum = sources.reduce(function (s, r) { return s + (Number(r.weight) || 0); }, 0);
        if (getField('form-ic-enable') && weightSum !== 100) {
            alert('指数源权重合计须为 100%，当前为 ' + weightSum + '%');
            return null;
        }
        var existingPair = editingProduct ? findPair(editingProduct) : null;
        if (editingProduct && existingPair && isNoOperationStatus(existingPair)) {
            alert('交割中不可操作，请等待系统交割完成后自动变为「下线」。');
            return null;
        }
        if (editingProduct && existingPair && !isFullEditAllowed(existingPair)) {
            var updated = clone(existingPair);
            updated.update_time = new Date().toISOString().slice(0, 19).replace('T', ' ');
            updated.limit_config = collectLimitConfigFromForm(existingPair.limit_config || {});
            return updated;
        }

        var baseCoin = getField('form-base-coin').trim().toUpperCase();
        if (!baseCoin) {
            alert('请填写基础币种');
            return null;
        }
        if (baseCoin === selectedMarket) {
            alert('基础币种不能与计价资产 ' + selectedMarket + ' 相同');
            return null;
        }
        var name = editingProduct ? editingProduct : deriveProductName(baseCoin, selectedMarket);
        if (!editingProduct && findPair(name)) {
            alert('交易对 ' + name + ' 已存在');
            return null;
        }
        var coinDescription = getField('form-coin-description').trim();
        if (coinDescription.length > MAX_COIN_DESCRIPTION_LEN) {
            alert('币种描述最多 ' + MAX_COIN_DESCRIPTION_LEN + ' 字符');
            return null;
        }
        var preservedAllowTradeStart = editingProduct && existingPair ? existingPair.allow_trade_start_time : '';
        var preservedFundsInitTs = editingProduct && existingPair
            ? ((existingPair.funding_rate_config || {}).funds_init_ts || 0)
            : 0;
        return {
            product_name: name,
            icon_url: getIconUrlValue(true),
            swap_value: getField('form-swap-value').trim(),
            base_coin_name: baseCoin,
            coin_description: coinDescription,
            coin_precision: Number(getField('form-coin-precision')),
            quote_precision: Number(getField('form-quote-precision')),
            price_precision: Number(getField('form-price-precision')),
            maintenance_margin_rate: readMarginFromDom(),
            front_hidden: getField('form-front-hidden'),
            status: editingProduct && existingPair ? existingPair.status : 'pending',
            quote_enable: getField('form-quote-enable'),
            quote_sort: Number(getField('form-quote-sort')),
            create_time: editingProduct && existingPair ? existingPair.create_time : new Date().toISOString().slice(0, 19).replace('T', ' '),
            update_time: new Date().toISOString().slice(0, 19).replace('T', ' '),
            allow_trade_start_time: preservedAllowTradeStart,
            sort: Number(getField('form-sort')),
            depth_level: Number(getField('form-depth-level')),
            tags: readTagsFromDom(),
            limit_config: collectLimitConfigFromForm(),
            funding_rate_config: {
                is_mm_admin: getField('form-fr-mm-admin'),
                funds_rate_precision: Number(getField('form-fr-precision')),
                funds_rate_max: getField('form-fr-max').trim(),
                funds_rate_min: getField('form-fr-min').trim(),
                funds_rate_interests: getField('form-fr-interests').trim(),
                funds_interval_hour: Number(getField('form-fr-interval')),
                funds_init_ts: preservedFundsInitTs
            },
            account_config: {
                risk_account_min: getField('form-ac-risk-min').trim(),
                risk_threshold: getField('form-ac-risk-threshold').trim(),
                risk_reserve_coverage_limit: getField('form-ac-coverage').trim()
            },
            index_config: {
                enable: getField('form-ic-enable'),
                source: sources
            },
            tag_price_config: {
                is_mm_admin: getField('form-tp-mm-admin'),
                basis_move_cycle: Number(getField('form-tp-basis-cycle')),
                tag_price_calculate_type: Number(getField('form-tp-calc-type'))
            },
            fee_rate_config: {
                enable: getField('form-fee-enable'),
                taker_fee: getField('form-fee-taker').trim(),
                maker_fee: getField('form-fee-maker').trim()
            }
        };
    }

    function openForm(isNew, productName) {
        editingProduct = isNew ? null : productName;
        var pair = isNew ? emptyPair() : clone(findPair(productName));
        if (!pair && !isNew) return;
        if (!isNew && isNoOperationStatus(pair)) {
            alert('交割中不可操作，请等待系统交割完成后自动变为「下线」。');
            goList();
            return;
        }
        loadForm(pair);
        bindIconControls();
        showView('view-form');
        location.hash = isNew ? '#new' : '#edit=' + encodeURIComponent(productName);
    }

    function saveForm() {
        openSaveConfirmModal();
    }

    function confirmSavePair() {
        closeSaveConfirmModal();
        var data = collectForm();
        if (!data) return;
        var list = getPairs();
        if (editingProduct) {
            var idx = list.findIndex(function (p) { return p.product_name === editingProduct; });
            if (idx >= 0) list[idx] = data;
        } else {
            list.push(data);
        }
        alert('保存成功（原型演示）');
        goList();
    }

    function goList() {
        location.hash = '#list';
        applyRoute();
    }

    function goMarket() {
        location.hash = '#market';
        applyRoute();
    }

    function switchMarket() {
        selectedMarket = '';
        try { sessionStorage.removeItem(STORAGE_MARKET_KEY); } catch (e) { /* noop */ }
        goMarket();
    }

    function renderTagModalRows() {
        var list = document.getElementById('tag-modal-list');
        if (!list) return;
        list.innerHTML = TAG_OPTIONS.map(function (t, i) {
            return '<div class="border border-slate-100 rounded-md p-3 mb-3 bg-slate-50/50" data-tag-row="' + i + '">' +
                '<div class="flex justify-between items-center mb-2">' +
                '<span class="text-[10px] font-black text-slate-400 uppercase">标签 ' + (i + 1) + ' · KEY ' + escapeHtml(t.id) + '</span>' +
                '<button type="button" class="text-red-500 font-bold text-[10px]" data-action="delete-tag" data-idx="' + i + '">删除</button>' +
                '</div>' +
                '<div class="grid grid-cols-2 gap-2">' +
                '<div><label class="input-label">简体中文</label><input class="field-input" data-tag-field="zh_cn" data-idx="' + i + '" value="' + escapeHtml(t.zh_cn || '') + '" placeholder="列表/后台展示用"></div>' +
                '<div><label class="input-label">繁体中文</label><input class="field-input" data-tag-field="zh_tw" data-idx="' + i + '" value="' + escapeHtml(t.zh_tw || '') + '"></div>' +
                '<div><label class="input-label">英文</label><input class="field-input" data-tag-field="en" data-idx="' + i + '" value="' + escapeHtml(t.en || '') + '"></div>' +
                '<div><label class="input-label">日本语</label><input class="field-input" data-tag-field="ja" data-idx="' + i + '" value="' + escapeHtml(t.ja || '') + '"></div>' +
                '<div class="col-span-2 max-w-[10rem]"><label class="input-label">排序优先级</label><input class="field-input" type="number" step="1" data-tag-field="priority" data-idx="' + i + '" value="' + escapeHtml(String(t.priority != null ? t.priority : '')) + '"><p class="text-[9px] text-slate-400 mt-1">整数，越小越靠前（仅影响标签选项列表顺序）</p></div>' +
                '</div></div>';
        }).join('');
    }

    function readTagsFromModalDom() {
        return TAG_OPTIONS.map(function (prev, i) {
            function field(name) {
                var el = document.querySelector('[data-tag-field="' + name + '"][data-idx="' + i + '"]');
                return el ? el.value.trim() : '';
            }
            return {
                id: prev.id,
                zh_cn: field('zh_cn'),
                zh_tw: field('zh_tw'),
                en: field('en'),
                ja: field('ja'),
                priority: field('priority') === '' ? NaN : Number(field('priority'))
            };
        });
    }

    function openTagModal() {
        renderTagModalRows();
        var err = document.getElementById('tag-modal-error');
        if (err) {
            err.textContent = '';
            err.classList.add('hidden');
        }
        document.getElementById('tag-modal').classList.remove('hidden');
        tagModalOpen = true;
    }

    function closeTagModal() {
        document.getElementById('tag-modal').classList.add('hidden');
        tagModalOpen = false;
    }

    function showTagModalError(msg) {
        var err = document.getElementById('tag-modal-error');
        if (!err) {
            alert(msg);
            return;
        }
        err.textContent = msg;
        err.classList.remove('hidden');
    }

    function saveTagsFromModal() {
        var draft = readTagsFromModalDom();
        if (!draft.length) {
            showTagModalError('至少保留一个标签');
            return;
        }
        for (var i = 0; i < draft.length; i++) {
            var row = draft[i];
            if (!row.zh_cn) {
                showTagModalError('标签 ' + (i + 1) + '：请填写简体中文');
                return;
            }
            if (!Number.isFinite(row.priority) || !Number.isInteger(row.priority)) {
                showTagModalError('标签 ' + (i + 1) + '：排序优先级须为整数');
                return;
            }
        }
        TAG_OPTIONS = draft;
        closeTagModal();
        renderTagCheckboxes(readTagsFromDom());
    }

    function addTagInModal() {
        var n = TAG_OPTIONS.length + 1;
        var maxPri = TAG_OPTIONS.reduce(function (m, t) {
            return Math.max(m, Number(t.priority) || 0);
        }, 0);
        TAG_OPTIONS.push({
            id: 'tag_' + Date.now(),
            zh_cn: '',
            zh_tw: '',
            en: '',
            ja: '',
            priority: maxPri + 10 || n * 10
        });
        renderTagModalRows();
        var err = document.getElementById('tag-modal-error');
        if (err) {
            err.textContent = '';
            err.classList.add('hidden');
        }
    }

    function applyRoute() {
        var hash = (location.hash || '').replace('#', '');

        if (hash === 'market' || hash === '') {
            renderMarketOverview();
            showView('view-market');
            return;
        }

        hydrateSelectedMarket();

        if (hash.indexOf('edit=') === 0) {
            if (!selectedMarket) { goMarket(); return; }
            openForm(false, decodeURIComponent(hash.slice(5)));
            return;
        }

        if (hash === 'new') {
            if (!selectedMarket) { goMarket(); return; }
            openForm(true);
            return;
        }

        if (hash === 'list') {
            if (!selectedMarket) { goMarket(); return; }
            renderList();
            syncPairListFilterInputsFromState();
            showView('view-list');
            return;
        }

        renderMarketOverview();
        showView('view-market');
    }

    function bindEvents() {
        document.body.addEventListener('click', function (e) {
            var t = e.target.closest('[data-action]');
            if (!t) return;
            var action = t.getAttribute('data-action');
            if (action === 'market-query') queryMarketOverview();
            if (action === 'open-create-market') openCreateMarketModal();
            if (action === 'close-create-market') closeCreateMarketModal();
            if (action === 'confirm-create-market') confirmCreateMarket();
            if (action === 'market-detail') openMarketDetail(t.getAttribute('data-quote'));
            if (action === 'switch-market') switchMarket();
            if (action === 'add-pair') { location.hash = '#new'; applyRoute(); }
            if (action === 'filter-pair-list') applyPairListFilters();
            if (action === 'reset-pair-list-filter') resetPairListFilters();
            if (action === 'back-list') goList();
            if (action === 'save-pair') saveForm();
            if (action === 'close-save-confirm') closeSaveConfirmModal();
            if (action === 'confirm-save-pair') confirmSavePair();
            if (action === 'edit-pair') openForm(false, t.getAttribute('data-name'));
            if (action === 'pair-transition') openStatusTransitionModal(t.getAttribute('data-name'), t.getAttribute('data-next'), t.getAttribute('data-label'));
            if (action === 'close-status-transition') closeStatusTransitionModal();
            if (action === 'confirm-status-transition') confirmStatusTransition();
            if (action === 'add-margin') {
                if (isLimitConfigOnlyEdit()) return;
                var rows = readMarginFromDom();
                rows.push({ min_quantity: '0', max_quantity: '0', max_level: 10, maintenance_margin_rate: '0.01' });
                renderMarginRows(rows);
            }
            if (action === 'remove-margin') {
                if (isLimitConfigOnlyEdit()) return;
                var idx = Number(t.getAttribute('data-idx'));
                var mrows = readMarginFromDom();
                mrows.splice(idx, 1);
                renderMarginRows(mrows);
            }
            if (action === 'add-index') {
                if (isLimitConfigOnlyEdit()) return;
                var irows = readIndexFromDom();
                if (irows.length >= MAX_INDEX_SOURCES) {
                    alert('指数源最多 ' + MAX_INDEX_SOURCES + ' 个');
                    return;
                }
                var usedSources = {};
                irows.forEach(function (r) { usedSources[r.source_name] = true; });
                var nextSource = INDEX_SOURCE_OPTIONS.filter(function (s) { return !usedSources[s]; })[0];
                if (!nextSource) {
                    alert('已无可用指数源');
                    return;
                }
                irows.push({ weight: 0, source_name: nextSource, sub_base_coin_name: getField('form-base-coin') || 'BTC', sub_value_coin_name: 'USDT' });
                renderIndexRows(irows);
            }
            if (action === 'remove-index') {
                if (isLimitConfigOnlyEdit()) return;
                var iidx = Number(t.getAttribute('data-idx'));
                var ir = readIndexFromDom();
                ir.splice(iidx, 1);
                renderIndexRows(ir);
            }
            if (action === 'edit-tags') { if (!isLimitConfigOnlyEdit()) openTagModal(); }
            if (action === 'close-tag-modal') closeTagModal();
            if (action === 'save-tags') saveTagsFromModal();
            if (action === 'add-tag-row') addTagInModal();
            if (action === 'delete-tag') {
                var ti = Number(t.getAttribute('data-idx'));
                TAG_OPTIONS = readTagsFromModalDom();
                if (TAG_OPTIONS.length <= 1) {
                    showTagModalError('至少保留一个标签');
                    return;
                }
                TAG_OPTIONS.splice(ti, 1);
                renderTagModalRows();
            }
        });

        document.body.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter') return;
            if (!document.getElementById('view-list') || document.getElementById('view-list').classList.contains('hidden')) return;
            if (e.target.id === 'pair-filter-name') applyPairListFilters();
        });

        document.body.addEventListener('input', function (e) {
            if (e.target.matches('[data-index="weight"]')) {
                renderIndexRows(readIndexFromDom());
            }
            if (e.target.id === 'form-base-coin') {
                syncCoinDescriptionFromOverview(e.target.value.trim().toUpperCase(), false);
                syncProductNameDisplay();
            }
            if (e.target.id === 'form-coin-description') {
                e.target.dataset.userEdited = '1';
                if (e.target.value.length > MAX_COIN_DESCRIPTION_LEN) {
                    e.target.value = e.target.value.slice(0, MAX_COIN_DESCRIPTION_LEN);
                }
                updateCoinDescriptionCount();
            }
        });

        document.body.addEventListener('change', function (e) {
            if (e.target.matches('[data-index="source_name"]')) {
                renderIndexRows(readIndexFromDom());
            }
            if (e.target.id === 'form-base-coin') {
                syncCoinDescriptionFromOverview(e.target.value.trim().toUpperCase(), true);
                syncProductNameDisplay();
            }
        });
    }

    function init() {
        bindEvents();
        bindIconControls();
        if (global.AdminPagination) {
            global.AdminPagination.register('contract-market-overview', function (p) {
                marketListPage = p;
                renderMarketOverview();
            });
        }
        window.addEventListener('hashchange', applyRoute);
        if (!location.hash) location.hash = '#market';
        applyRoute();
    }

    global.initContractPairsAdmin = init;
})(window);
