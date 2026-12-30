/**
 * Web · API Key 管理页逻辑
 */
(function () {
    const STORAGE_KEYS = 'forx_web_api_keys_v1';
    const MAX_KEYS = 50;
    const API_DOC_HREF = '做市商/rest-api.md';
    const LAYOUT = {
        createdRow:
            'display:flex;flex-direction:row;flex-wrap:nowrap;align-items:flex-start;justify-content:space-between;width:100%;gap:12px',
        datetimeCol:
            'margin-left:auto;text-align:right;font-weight:700;color:#111827;line-height:1.4;flex-shrink:0',
        modalActions:
            'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;width:100%',
        modalBtn: 'width:100%;min-width:0;box-sizing:border-box'
    };

    const DEFAULT_AUTHORIZED_IPS = {
        k1: ['203.0.113.45', '198.51.100.12', '192.0.2.88'],
        k2: ['47.52.118.33', '8.8.8.8']
    };

    const DEFAULT_KEYS = [
        {
            id: 'k1',
            label: '量化策略 A',
            apiKey: 'ds232ds2dsadwq2',
            secret: 'kdaswecgw29323d',
            createdAt: '2026-10-27 11:34:34',
            authorizedIps: DEFAULT_AUTHORIZED_IPS.k1.slice(),
            ipWhitelistEnabled: true,
            usage: 'API 交易',
            permissionsText: '读取、交易'
        },
        {
            id: 'k2',
            label: '行情同步',
            apiKey: 'fx_market_8f2a91bc',
            secret: 'sk_live_x9m2p4q7n1w8',
            createdAt: '2026-10-26 09:00:00',
            authorizedIps: DEFAULT_AUTHORIZED_IPS.k2.slice(),
            ipWhitelistEnabled: true,
            usage: '行情与账户数据',
            permissionsText: '读取'
        }
    ];

    let keys = [];
    let revealedIds = {};
    let detailId = null;
    let editId = null;
    let pendingDeleteId = null;
    let pendingCreate = null;
    /** @type {{ label: string, enabled: boolean, ips: string[] } | null} */
    let editSnapshot = null;
    let ipEditMode = 'view';

    function loadKeys() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* ignore */ }
        return null;
    }

    function saveKeys() {
        localStorage.setItem(STORAGE_KEYS, JSON.stringify(keys));
    }

    function randomId() {
        return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    function randomCredential(prefix, len) {
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
        let s = prefix;
        for (let i = s.length; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
        return s;
    }

    function formatCreatedDisplay(isoLike) {
        if (!isoLike) return '—';
        const m = isoLike.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/);
        if (m) return m[1] + '年' + parseInt(m[2], 10) + '月' + parseInt(m[3], 10) + '日 ' + m[4];
        return isoLike;
    }

    function formatCreatedRowHtml(isoLike) {
        const rowStyle = ' class="api-created-row text-[10px]" style="' + LAYOUT.createdRow + '"';
        const colOpen =
            '<div class="api-created-datetime-col" style="' + LAYOUT.datetimeCol + '">';
        if (!isoLike) {
            return '<div' + rowStyle + '><span class="text-gray-400">创建日期</span><span>—</span></div>';
        }
        const m = isoLike.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}:\d{2}:\d{2})/);
        if (!m) {
            return (
                '<div' + rowStyle + '><span class="text-gray-400 shrink-0">创建日期</span>' +
                colOpen + '<div>' + isoLike + '</div></div></div>'
            );
        }
        const display = formatCreatedDisplay(isoLike);
        return (
            '<div' + rowStyle + '>' +
            '<span class="text-gray-400 shrink-0">创建日期</span>' +
            colOpen +
            '<div class="api-created-datetime" style="white-space:nowrap;font-variant-numeric:tabular-nums">' +
            display +
            '</div></div></div>'
        );
    }

    function nowCreatedAt() {
        const d = new Date();
        const p = function (n) { return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    }

    function defaultIpsForKeyId(id) {
        const d = DEFAULT_AUTHORIZED_IPS[id];
        return d ? d.slice() : [];
    }

    function ensureAuthorizedIps(key) {
        if (!key) return [];
        if (!Array.isArray(key.authorizedIps)) {
            key.authorizedIps = defaultIpsForKeyId(key.id);
        }
        return key.authorizedIps;
    }

    function ensureIpWhitelistEnabled(key) {
        if (!key) return false;
        ensureAuthorizedIps(key);
        if (typeof key.ipWhitelistEnabled !== 'boolean') {
            key.ipWhitelistEnabled = key.authorizedIps.length > 0;
        }
        return key.ipWhitelistEnabled;
    }

    function normalizeKeysIps(list) {
        list.forEach(function (k) {
            ensureAuthorizedIps(k);
            ensureIpWhitelistEnabled(k);
        });
        return list;
    }

    function parseAuthorizedIpInput(text) {
        return String(text || '')
            .split(/\r?\n/)
            .flatMap(function (line) { return line.split(/[,\s]+/); })
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
    }

    const IP_TOGGLE_TRACK =
        'w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[\'\'] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600';

    function ipWhitelistToggleHtml(checked, opts) {
        opts = opts || {};
        const dis = opts.disabled ? ' disabled' : '';
        const idAttr = opts.id ? ' id="' + opts.id + '"' : '';
        const dataAttr = opts.dataAttr ? ' ' + opts.dataAttr : '';
        const labelExtra = opts.disabled ? ' pointer-events-none' : ' cursor-pointer';
        return (
            '<label class="relative inline-flex items-center shrink-0' + labelExtra + '">' +
            '<input type="checkbox" class="sr-only peer"' + idAttr + dataAttr + (checked ? ' checked' : '') + dis + ' />' +
            '<div class="' + IP_TOGGLE_TRACK + '"></div>' +
            '</label>'
        );
    }

    function isPlausibleIp(ip) {
        if (/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
            return ip.split('.').every(function (oct) {
                const n = parseInt(oct, 10);
                return n >= 0 && n <= 255;
            });
        }
        return /^[0-9a-fA-F:.]+$/.test(ip) && ip.includes(':');
    }

    function buildAuthorizedIpListHtml(ips, emptyMessage) {
        if (ips.length) {
            return '<ul class="space-y-1.5">' + ips.map(function (ip) {
                return '<li class="font-mono text-[11px] font-bold text-gray-800 bg-gray-50 border border-gray-100 rounded px-2.5 py-1.5">' + ip + '</li>';
            }).join('') + '</ul>';
        }
        return '<p class="text-[11px] text-gray-400">' + emptyMessage + '</p>';
    }

    function ipWhitelistStatusBadgeHtml(enabled) {
        if (enabled) {
            return '<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-2 py-0.5 leading-none">已开启</span>';
        }
        return '<span class="text-[10px] font-bold text-gray-500 bg-gray-100 border border-gray-200 rounded px-2 py-0.5 leading-none">未开启</span>';
    }

    function buildIpWhitelistStatusSummaryHtml(key) {
        const enabled = ensureIpWhitelistEnabled(key);
        const ips = ensureAuthorizedIps(key);
        const listHtml = buildAuthorizedIpListHtml(ips, '未添加 IP 地址（启用白名单后需配置）。');
        const bodyHidden = enabled ? '' : ' hidden';
        return (
            '<div class="border border-gray-100 rounded-sm p-3 bg-white space-y-3">' +
            '<span class="text-[11px] font-black text-gray-900 block">安全设置</span>' +
            '<div class="flex items-start justify-between gap-3">' +
            '<div class="min-w-0">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
            '<span class="text-[12px] font-bold text-gray-900">IP 白名单</span>' +
            '<span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 leading-none">推荐</span>' +
            '</div>' +
            '<p class="text-[10px] text-gray-500 mt-1 leading-relaxed">仅允许可信 IP 地址访问</p>' +
            '</div>' +
            ipWhitelistStatusBadgeHtml(enabled) +
            '</div>' +
            '<div data-ip-whitelist-detail-body class="space-y-2' + bodyHidden + '">' +
            '<p class="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-sm px-3 py-2 font-bold leading-relaxed">未知 IP 访问将被拦截，API Key 安全有保障</p>' +
            listHtml +
            '</div>' +
            '</div>'
        );
    }

    function buildReadonlyMetaFieldsHtml(key) {
        const rows = [];
        if (key.usage) {
            rows.push(
                '<div class="flex items-start justify-between gap-2 text-[11px]">' +
                '<span class="text-gray-400 shrink-0">用途</span>' +
                '<span class="font-bold text-gray-900 text-right">' + key.usage + '</span></div>'
            );
        }
        if (key.permissionsText) {
            rows.push(
                '<div class="flex items-start justify-between gap-2 text-[11px]">' +
                '<span class="text-gray-400 shrink-0">权限</span>' +
                '<span class="font-bold text-gray-900 text-right">' + key.permissionsText + '</span></div>'
            );
        }
        if (!rows.length) return '';
        return (
            '<div class="border border-gray-100 rounded-sm p-3 bg-gray-50/50 space-y-2">' +
            rows.join('') +
            '</div>'
        );
    }

    function ipsEqual(a, b) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    }

    function showApiToast(msg) {
        let el = document.getElementById('api-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'api-toast';
            el.className =
                'fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-semibold px-4 py-2 rounded-full opacity-0 pointer-events-none transition-opacity z-[300]';
            document.body.appendChild(el);
        }
        el.textContent = msg;
        el.classList.remove('opacity-0');
        clearTimeout(showApiToast._timer);
        showApiToast._timer = setTimeout(function () { el.classList.add('opacity-0'); }, 1800);
    }

    function renderEditIpList(ips) {
        const el = document.getElementById('api-edit-ip-view-list');
        if (!el) return;
        el.innerHTML = buildAuthorizedIpListHtml(ips, '未添加 IP 地址（点击编辑添加）。');
    }

    function syncEditIpPanels() {
        const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
        const viewPanel = document.getElementById('api-edit-ip-whitelist-view-panel');
        const editPanel = document.getElementById('api-edit-ip-whitelist-edit-panel');
        const enabled = !!(toggle && toggle.checked);
        if (!enabled) {
            viewPanel?.classList.add('hidden');
            editPanel?.classList.add('hidden');
            ipEditMode = 'view';
            return;
        }
        if (ipEditMode === 'edit') {
            viewPanel?.classList.add('hidden');
            editPanel?.classList.remove('hidden');
            return;
        }
        viewPanel?.classList.remove('hidden');
        editPanel?.classList.add('hidden');
    }

    function dedupeIps(parsed) {
        const deduped = [];
        const seen = new Set();
        parsed.forEach(function (ip) {
            if (seen.has(ip)) return;
            seen.add(ip);
            deduped.push(ip);
        });
        return deduped;
    }

    function enterIpEditMode(ips) {
        ipEditMode = 'edit';
        const textarea = document.getElementById('api-edit-ip-textarea');
        if (textarea) textarea.value = (ips || []).join('\n');
        syncEditIpPanels();
    }

    function exitIpEditModeToView() {
        if (!editSnapshot) return;
        ipEditMode = 'view';
        renderEditIpList(editSnapshot.ips);
        const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
        if (toggle) toggle.checked = editSnapshot.enabled;
        const textarea = document.getElementById('api-edit-ip-textarea');
        if (textarea) textarea.value = editSnapshot.ips.join('\n');
        syncEditIpPanels();
    }

    function syncEditFormFromKey(key) {
        if (!key) return;
        const enabled = ensureIpWhitelistEnabled(key);
        const ips = ensureAuthorizedIps(key).slice();
        editSnapshot = { label: key.label, enabled: enabled, ips: ips };
        ipEditMode = enabled && ips.length > 0 ? 'view' : (enabled ? 'edit' : 'view');
        const labelInput = document.getElementById('api-edit-field-label');
        const subtitle = document.getElementById('api-edit-key-subtitle');
        const metaEl = document.getElementById('api-edit-readonly-meta');
        const infoEl = document.getElementById('api-edit-api-info-readonly');
        if (labelInput) labelInput.value = key.label;
        if (subtitle) subtitle.textContent = key.label;
        if (metaEl) {
            const metaHtml = buildReadonlyMetaFieldsHtml(key);
            metaEl.innerHTML = metaHtml;
            metaEl.classList.toggle('hidden', !metaHtml);
        }
        if (infoEl) {
            infoEl.innerHTML = buildApiInfoBlockHtml(key, { revealed: false, showReveal: false });
        }
        const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
        const textarea = document.getElementById('api-edit-ip-textarea');
        if (toggle) toggle.checked = enabled;
        if (textarea) textarea.value = ips.join('\n');
        renderEditIpList(ips);
        syncEditIpPanels();
    }

    function validatePassphrase(pw) {
        if (!pw || pw.length < 8 || pw.length > 32) return false;
        if (!/[a-z]/.test(pw)) return false;
        if (!/[A-Z]/.test(pw)) return false;
        if (!/[0-9]/.test(pw)) return false;
        if (!/[^A-Za-z0-9]/.test(pw)) return false;
        return true;
    }

    function copyText(text) {
        if (!text) return;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
        } catch (e) { /* ignore */ }
    }

    function copyIconBtn(text) {
        const esc = String(text).replace(/'/g, "\\'");
        return '<button type="button" class="copy-icon-btn" onclick="WebApiKeys.copy(\'' + esc + '\')" title="复制" aria-label="复制">' +
            '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg></button>';
    }

    function setView(view) {
        const listShell = document.getElementById('api-shell-list');
        const createShell = document.getElementById('api-shell-create');
        const editShell = document.getElementById('api-shell-edit');
        if (listShell) listShell.classList.toggle('hidden', view !== 'list');
        if (createShell) createShell.classList.toggle('hidden', view !== 'create');
        if (editShell) editShell.classList.toggle('hidden', view !== 'edit');
        if (view === 'create') {
            try { history.replaceState(null, '', '#create'); } catch (e) { /* ignore */ }
        } else if (view === 'edit') {
            try { history.replaceState(null, '', '#edit'); } catch (e) { /* ignore */ }
        } else if (location.hash === '#create' || location.hash === '#edit') {
            try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
        }
        if (view !== 'edit') {
            editId = null;
            editSnapshot = null;
            ipEditMode = 'view';
        }
    }

    function renderList() {
        const emptyEl = document.getElementById('api-empty-state');
        const tableWrap = document.getElementById('api-table-wrap');
        const countEl = document.getElementById('api-key-count');
        const tbody = document.getElementById('api-key-tbody');
        const createBtn = document.getElementById('api-btn-create-top');
        const n = keys.length;

        if (countEl) countEl.textContent = n + '/' + MAX_KEYS + ' 个 API Key';
        if (createBtn) createBtn.disabled = n >= MAX_KEYS;

        if (!n) {
            emptyEl?.classList.remove('hidden');
            tableWrap?.classList.add('hidden');
            return;
        }
        emptyEl?.classList.add('hidden');
        tableWrap?.classList.remove('hidden');
        if (!tbody) return;
        tbody.innerHTML = keys
            .slice()
            .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); })
            .map(function (k) {
                return '<tr class="border-b border-gray-50 hover:bg-gray-50/80">' +
                    '<td class="px-4 py-3 font-bold text-gray-900">' + k.label + '</td>' +
                    '<td class="px-4 py-3 text-gray-500 whitespace-nowrap">' + formatCreatedDisplay(k.createdAt) + '</td>' +
                    '<td class="px-4 py-3 text-right space-x-3 whitespace-nowrap">' +
                    '<button type="button" class="text-blue-600 font-bold hover:underline" data-api-detail="' + k.id + '">详情</button>' +
                    '<button type="button" class="text-red-500 font-bold hover:underline" data-api-delete="' + k.id + '">删除</button>' +
                    '</td></tr>';
            })
            .join('');
        tbody.querySelectorAll('[data-api-detail]').forEach(function (btn) {
            btn.addEventListener('click', function () { openDetail(btn.getAttribute('data-api-detail')); });
        });
        tbody.querySelectorAll('[data-api-delete]').forEach(function (btn) {
            btn.addEventListener('click', function () { openDeleteConfirm(btn.getAttribute('data-api-delete')); });
        });
    }

    function openCreate() {
        if (keys.length >= MAX_KEYS) return;
        document.getElementById('api-field-label').value = '';
        document.getElementById('api-field-passphrase').value = '';
        document.getElementById('api-passphrase-error').classList.add('hidden');
        setView('create');
    }

    function submitCreate() {
        const label = (document.getElementById('api-field-label').value || '').trim();
        const pw = document.getElementById('api-field-passphrase').value || '';
        const err = document.getElementById('api-passphrase-error');
        if (!label) {
            alert('请填写备注名');
            return;
        }
        if (!validatePassphrase(pw)) {
            err.classList.remove('hidden');
            return;
        }
        err.classList.add('hidden');
        pendingCreate = {
            label: label,
            passphrase: pw,
            apiKey: randomCredential('fk_', 16),
            secret: randomCredential('sk_', 24),
            createdAt: nowCreatedAt()
        };
        window.WebTotpGate.require('创建 API Key', function () {
            const item = {
                id: randomId(),
                label: pendingCreate.label,
                apiKey: pendingCreate.apiKey,
                secret: pendingCreate.secret,
                createdAt: pendingCreate.createdAt,
                authorizedIps: [],
                ipWhitelistEnabled: false
            };
            keys.unshift(item);
            saveKeys();
            pendingCreate = null;
            setView('list');
            renderList();
            openSuccessModal(item);
        });
    }

    function credentialBlock(key, revealed) {
        const mask = '***********';
        return {
            apiKey: revealed ? key.apiKey : mask,
            secret: revealed ? key.secret : mask,
            revealed: revealed
        };
    }

    function modalBtn(classes, label, dataName, disabled) {
        const dis = disabled ? ' disabled' : '';
        return (
            '<button type="button" class="' + classes + '" style="' + LAYOUT.modalBtn + '" ' + dataName + '=""' + dis + '>' +
            label +
            '</button>'
        );
    }

    function buildApiInfoBlockHtml(key, opts) {
        opts = opts || {};
        const revealed = !!opts.revealed;
        const cred = credentialBlock(key, revealed);
        const revealLink = opts.showReveal
            ? '<div class="text-right pt-1"><button type="button" class="text-[11px] font-bold text-blue-600 hover:underline" data-reveal-cred>查看凭证</button></div>'
            : '';
        return (
            '<div class="border border-gray-100 rounded-sm p-3 bg-white space-y-3">' +
            '<span class="text-[11px] font-black text-gray-900 block">API 信息</span>' +
            '<div class="space-y-2 text-[11px]">' +
            '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-gray-400 shrink-0">API Key</span>' +
            '<div class="flex items-center gap-1 min-w-0 font-mono font-bold text-gray-900 truncate">' +
            cred.apiKey +
            (revealed ? copyIconBtn(key.apiKey) : '') +
            '</div></div>' +
            '<div class="flex items-center justify-between gap-2">' +
            '<span class="text-gray-400 shrink-0">密钥</span>' +
            '<div class="flex items-center gap-1 min-w-0 font-mono font-bold text-gray-900 truncate">' +
            cred.secret +
            (revealed ? copyIconBtn(key.secret) : '') +
            '</div></div>' +
            revealLink +
            formatCreatedRowHtml(key.createdAt) +
            '</div></div>'
        );
    }

    function buildCredentialModalHtml(key, opts) {
        opts = opts || {};
        const revealed = !!opts.revealed;
        let footer = '';
        if (opts.mode === 'success') {
            footer =
                '<div class="pt-1">' +
                modalBtn('api-modal-btn api-modal-btn-primary', '一键复制', 'data-copy-all') +
                '</div>';
        } else if (opts.showDetailActions) {
            footer =
                '<div class="api-modal-actions" style="' + LAYOUT.modalActions + '">' +
                modalBtn('api-modal-btn api-modal-btn-danger', '删除', 'data-detail-delete') +
                modalBtn('api-modal-btn api-modal-btn-edit', '编辑', 'data-detail-edit') +
                '</div>';
        }
        return (
            '<div class="space-y-4">' +
            '<p class="text-[11px] text-amber-800 bg-amber-50 border border-amber-100 rounded-sm px-3 py-2 font-bold">切勿向任何人透露您的 API 凭证。</p>' +
            buildApiInfoBlockHtml(key, { revealed: revealed, showReveal: opts.showDetailActions && !revealed }) +
            (opts.showDetailActions ? buildIpWhitelistStatusSummaryHtml(key) : '') +
            footer +
            '</div>'
        );
    }

    function openModal(id, title, bodyHtml) {
        const modal = document.getElementById(id);
        if (!modal) return;
        const titleEl = modal.querySelector('[data-modal-title]');
        if (titleEl) titleEl.textContent = title;
        const bodyEl = modal.querySelector('[data-modal-body]');
        if (bodyEl) bodyEl.innerHTML = bodyHtml;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    function openSuccessModal(key) {
        openModal('api-modal-success', key.label, buildCredentialModalHtml(key, { revealed: true, mode: 'success' }));
        const body = document.querySelector('#api-modal-success [data-modal-body]');
        body.querySelector('[data-copy-all]')?.addEventListener('click', function () {
            copyText('API Key: ' + key.apiKey + '\n密钥: ' + key.secret);
        });
    }

    function openDetail(id) {
        const key = keys.find(function (k) { return k.id === id; });
        if (!key) return;
        detailId = id;
        const revealed = !!revealedIds[id];
        openModal('api-modal-detail', key.label, buildCredentialModalHtml(key, { revealed: revealed, showDetailActions: true }));
        wireDetailModal(key);
    }

    function wireDetailModal(key) {
        const body = document.querySelector('#api-modal-detail [data-modal-body]');
        if (!body) return;
        body.querySelector('[data-reveal-cred]')?.addEventListener('click', function () {
            window.WebTotpGate.require('查看 API 凭证', function () {
                revealedIds[key.id] = true;
                openDetail(key.id);
            });
        });
        body.querySelector('[data-detail-delete]')?.addEventListener('click', function () {
            closeModal('api-modal-detail');
            openDeleteConfirm(key.id);
        });
        body.querySelector('[data-detail-edit]')?.addEventListener('click', function () {
            closeModal('api-modal-detail');
            openEdit(key.id);
        });
    }

    function openEdit(id) {
        const key = keys.find(function (k) { return k.id === id; });
        if (!key) return;
        editId = id;
        syncEditFormFromKey(key);
        setView('edit');
    }

    function collectEditIpNextState(key) {
        const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
        const enabled = !!(toggle && toggle.checked);
        let nextIps = ensureAuthorizedIps(key).slice();
        if (enabled) {
            const textarea = document.getElementById('api-edit-ip-textarea');
            const parsed = parseAuthorizedIpInput(textarea ? textarea.value : '');
            const bad = parsed.filter(function (ip) { return !isPlausibleIp(ip); });
            if (bad.length) {
                return { error: '以下 IP 格式无效，请修正后重试：\n' + bad.join('\n') };
            }
            if (parsed.length > 20) {
                return { error: '最多可输入 20 个 IP 地址，请删除多余项后重试。' };
            }
            nextIps = dedupeIps(parsed);
        }
        return { enabled: enabled, ips: nextIps };
    }

    function submitEditSave() {
        if (!editId || !editSnapshot) return;
        const key = keys.find(function (k) { return k.id === editId; });
        if (!key) return;
        const label = (document.getElementById('api-edit-field-label')?.value || '').trim();
        if (!label) {
            alert('请填写备注名');
            return;
        }
        const collected = collectEditIpNextState(key);
        if (collected.error) {
            alert(collected.error);
            return;
        }
        const labelChanged = label !== editSnapshot.label;
        const ipChanged =
            collected.enabled !== editSnapshot.enabled ||
            (collected.enabled && !ipsEqual(collected.ips, editSnapshot.ips)) ||
            (!collected.enabled && editSnapshot.enabled);
        if (!labelChanged && !ipChanged) {
            showApiToast('无修改');
            return;
        }
        window.WebTotpGate.require('修改 API Key', function () {
            key.label = label;
            key.ipWhitelistEnabled = collected.enabled;
            if (collected.enabled) key.authorizedIps = collected.ips;
            saveKeys();
            setView('list');
            renderList();
            showApiToast('已保存');
        });
    }

    function onEditIpToggleChange() {
        const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
        const enabled = !!(toggle && toggle.checked);
        if (!enabled) {
            ipEditMode = 'view';
            syncEditIpPanels();
            return;
        }
        const ips = editSnapshot ? editSnapshot.ips : [];
        if (ips.length > 0 && ipEditMode !== 'edit') {
            ipEditMode = 'view';
            renderEditIpList(ips);
        } else if (!ips.length) {
            enterIpEditMode([]);
        }
        syncEditIpPanels();
    }

    function openDeleteConfirm(id) {
        const key = keys.find(function (k) { return k.id === id; });
        if (!key) return;
        pendingDeleteId = id;
        const modal = document.getElementById('api-modal-delete');
        if (!modal) return;
        const bodyEl = modal.querySelector('[data-modal-body]');
        if (bodyEl) {
            bodyEl.innerHTML =
                '<p class="text-[13px] font-black text-gray-900 text-center leading-relaxed">要删除 <span class="text-blue-600">' + key.label + '</span> API Key 吗？</p>' +
                '<p class="text-[11px] text-gray-500 text-center mt-2">API Key 删除后将不可恢复</p>';
        }
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function confirmDelete() {
        if (!pendingDeleteId) return;
        const id = pendingDeleteId;
        window.WebTotpGate.require('删除 API Key', function () {
            keys = keys.filter(function (k) { return k.id !== id; });
            delete revealedIds[id];
            saveKeys();
            pendingDeleteId = null;
            closeModal('api-modal-delete');
            closeModal('api-modal-detail');
            renderList();
        });
    }

    function initDemoToolbar() {
        const bar = document.getElementById('api-demo-bar');
        if (!bar) return;
        bar.querySelectorAll('[data-demo-keys]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const mode = btn.getAttribute('data-demo-keys');
                if (mode === 'empty') {
                    keys = [];
                } else {
                    keys = DEFAULT_KEYS.map(function (k) {
                    return Object.assign({}, k, {
                        authorizedIps: (k.authorizedIps || []).slice(),
                        ipWhitelistEnabled: !!k.ipWhitelistEnabled
                    });
                });
                }
                normalizeKeysIps(keys);
                saveKeys();
                revealedIds = {};
                setView('list');
                renderList();
            });
        });
        bar.querySelectorAll('[data-demo-mfa]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const bound = btn.getAttribute('data-demo-mfa') === 'bound';
                window.WebTotpGate.setBound(bound);
                if (typeof window.onWebTotpBoundChange === 'function') window.onWebTotpBoundChange();
            });
        });
    }

    function bindUi() {
        document.getElementById('api-btn-create-empty')?.addEventListener('click', openCreate);
        document.getElementById('api-btn-create-top')?.addEventListener('click', openCreate);
        document.getElementById('api-btn-back')?.addEventListener('click', function () { setView('list'); });
        document.getElementById('api-btn-back-edit')?.addEventListener('click', function () { setView('list'); });
        document.getElementById('api-btn-submit-create')?.addEventListener('click', submitCreate);
        document.getElementById('api-btn-submit-edit')?.addEventListener('click', submitEditSave);
        document.querySelectorAll('[data-modal-close]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const target = btn.getAttribute('data-modal-close');
                if (target === 'api-modal-delete') pendingDeleteId = null;
                closeModal(target);
            });
        });
        document.getElementById('api-edit-ip-start-edit')?.addEventListener('click', function () {
            const toggle = document.getElementById('api-edit-ip-whitelist-toggle');
            const textarea = document.getElementById('api-edit-ip-textarea');
            let ips = editSnapshot ? editSnapshot.ips.slice() : [];
            if (textarea && textarea.value.trim()) {
                ips = dedupeIps(parseAuthorizedIpInput(textarea.value));
            }
            if (!toggle?.checked) {
                if (toggle) toggle.checked = true;
                onEditIpToggleChange();
            }
            enterIpEditMode(ips);
        });
        document.getElementById('api-edit-ip-whitelist-toggle')?.addEventListener('change', onEditIpToggleChange);
        document.getElementById('api-delete-confirm')?.addEventListener('click', confirmDelete);
        document.getElementById('api-delete-cancel')?.addEventListener('click', function () {
            pendingDeleteId = null;
            closeModal('api-modal-delete');
        });
    }

    function initFromQuery() {
        const q = new URLSearchParams(location.search).get('demo');
        const stored = loadKeys();
        if (stored) {
            keys = stored;
        } else if (q === 'empty') {
            keys = [];
        } else {
            keys = DEFAULT_KEYS.map(function (k) {
                return Object.assign({}, k, {
                    authorizedIps: (k.authorizedIps || []).slice(),
                    ipWhitelistEnabled: !!k.ipWhitelistEnabled
                });
            });
        }
        normalizeKeysIps(keys);
        saveKeys();
    }

    window.WebApiKeys = {
        copy: copyText,
        init: function () {
            initFromQuery();
            bindUi();
            initDemoToolbar();
            if (location.hash === '#create') {
                setView('create');
            } else if (location.hash === '#edit') {
                setView('list');
            } else {
                setView('list');
            }
            renderList();
        },
        API_DOC_HREF: API_DOC_HREF
    };

    document.addEventListener('DOMContentLoaded', function () {
        if (document.getElementById('api-page-root')) window.WebApiKeys.init();
    });

    window.addEventListener('hashchange', function () {
        if (!document.getElementById('api-page-root')) return;
        if (location.hash === '#create') setView('create');
        else if (location.hash === '#edit') setView('list');
        else setView('list');
    });
})();
