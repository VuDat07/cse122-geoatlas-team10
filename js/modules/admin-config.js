/* ==========================================================================
   GeoAtlas — Logic Cấu hình hệ thống (UI-V2) — Đạt (SV3)
   ========================================================================== */

(function () {
  'use strict';

  function showBanner(msg, type) {
    const el = document.getElementById('config-banner');
    if (!el) return;
    el.textContent = msg;
    el.className = 'stu-form-banner ' + (type === 'error' ? 'stu-form-banner--error' : 'stu-form-banner--success');
  }

  function switchTab(tabName) {
    document.querySelectorAll('.stu-tab-btn').forEach(function (btn) {
      const isMatch = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });
    ['regions', 'layers', 'general'].forEach(function (name) {
      const panel = document.getElementById('tab-' + name);
      if (panel) panel.classList.toggle('hidden', name !== tabName);
    });
  }

  function renderRegions() {
    const store = window.AdminStore.getStore();
    const norm = window.AdminStore.normalizeVi;
    const keyword = norm(document.getElementById('region-search').value || '');
    const statusFilter = document.getElementById('region-status-filter').value;

    const filtered = (store.regions || []).filter(function (r) {
      const matchStatus = statusFilter === 'ALL' || (r.status || 'Active') === statusFilter;
      const matchKeyword = !keyword || norm(r.name + ' ' + r.code + ' ' + (r.desc || '')).includes(keyword);
      return matchStatus && matchKeyword;
    });

    const emptyEl = document.getElementById('regions-empty');
    const wrapEl = document.getElementById('regions-table-wrap');
    emptyEl.classList.toggle('hidden', filtered.length > 0);
    wrapEl.classList.toggle('hidden', filtered.length === 0);
    if (filtered.length === 0) return;

    document.getElementById('regions-tbody').innerHTML = filtered.map(function (r) {
      const isArchived = r.status === 'Archived';
      const badge = isArchived
        ? '<span class="stu-badge stu-badge--info">Đã lưu trữ</span>'
        : '<span class="stu-badge stu-badge--success">Hoạt động</span>';
      const archiveLabel = isArchived ? 'Khôi phục' : 'Lưu trữ';

      return (
        '<tr>' +
        '<td><strong>' + window.GeoUI.escapeHtml(r.name) + '</strong></td>' +
        '<td><code>' + window.GeoUI.escapeHtml(r.code) + '</code></td>' +
        '<td style="max-width:340px;">' + window.GeoUI.escapeHtml(r.desc || '—') + '</td>' +
        '<td>' + badge + '</td>' +
        '<td>' +
        '<div class="table-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-region-action="edit" data-id="' + r.id + '">Sửa</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-region-action="archive" data-id="' + r.id + '">' + archiveLabel + '</button>' +
        '</div>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderLayers() {
    const store = window.AdminStore.getStore();
    const layers = store.mapLayers || [];
    const emptyEl = document.getElementById('layers-empty');
    const wrapEl = document.getElementById('layers-table-wrap');

    emptyEl.classList.toggle('hidden', layers.length > 0);
    wrapEl.classList.toggle('hidden', layers.length === 0);
    if (layers.length === 0) return;

    document.getElementById('layers-tbody').innerHTML = layers.map(function (l) {
      const isEnabled = l.enabled !== false;
      const badge = isEnabled
        ? '<span class="stu-badge stu-badge--success">Đang bật</span>'
        : '<span class="stu-badge stu-badge--info">Tạm tắt</span>';
      const toggleLabel = isEnabled ? 'Tắt lớp' : 'Bật lớp';

      return (
        '<tr>' +
        '<td><strong>' + window.GeoUI.escapeHtml(l.name) + '</strong></td>' +
        '<td><code>' + window.GeoUI.escapeHtml(l.code) + '</code></td>' +
        '<td><span class="color-swatch" style="background:' + window.GeoUI.escapeHtml(l.color) + ';"></span><code>' + window.GeoUI.escapeHtml(l.color) + '</code></td>' +
        '<td style="max-width:300px;">' + window.GeoUI.escapeHtml(l.summary || '—') + '</td>' +
        '<td>' + badge + '</td>' +
        '<td>' +
        '<div class="table-actions">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-layer-action="edit" data-id="' + l.id + '">Sửa</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-layer-action="toggle" data-id="' + l.id + '">' + toggleLabel + '</button>' +
        '</div>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderGeneralConfig() {
    const store = window.AdminStore.getStore();
    const cfg = store.systemConfig || {};
    document.getElementById('cfg-site-name').value = cfg.siteName || 'GeoAtlas — Bản đồ Địa lý THPT';
    document.getElementById('cfg-academic-year').value = cfg.academicYear || '2026–2027';
    document.getElementById('cfg-max-upload').value = cfg.maxUploadMb || 10;
    document.getElementById('cfg-allow-register').checked = cfg.allowSelfRegister !== false;
    document.getElementById('cfg-require-approval').checked = Boolean(cfg.requireTeacherApproval);
    document.getElementById('cfg-maintenance').checked = Boolean(cfg.maintenanceMode);
  }

  function clearError(id) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.remove('is-invalid');
    if (err) err.textContent = '';
  }

  function setError(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.add('is-invalid');
    if (err) err.textContent = msg;
  }

  function openRegionModal(region) {
    ['region-name', 'region-code'].forEach(clearError);
    const title = document.getElementById('region-modal-title');
    if (region) {
      title.textContent = 'Cập nhật vùng địa lí';
      document.getElementById('region-id').value = String(region.id);
      document.getElementById('region-name').value = region.name;
      document.getElementById('region-code').value = region.code;
      document.getElementById('region-status').value = region.status || 'Active';
      document.getElementById('region-desc').value = region.desc || '';
    } else {
      title.textContent = 'Thêm vùng địa lí mới';
      document.getElementById('region-id').value = '';
      document.getElementById('region-name').value = '';
      document.getElementById('region-code').value = '';
      document.getElementById('region-status').value = 'Active';
      document.getElementById('region-desc').value = '';
    }
    document.getElementById('region-modal-backdrop').classList.remove('hidden');
    document.getElementById('region-name').focus();
  }

  function closeRegionModal() {
    document.getElementById('region-modal-backdrop').classList.add('hidden');
  }

  function openLayerModal(layer) {
    ['layer-name', 'layer-code'].forEach(clearError);
    const title = document.getElementById('layer-modal-title');
    if (layer) {
      title.textContent = 'Cập nhật lớp bản đồ';
      document.getElementById('layer-id').value = String(layer.id);
      document.getElementById('layer-name').value = layer.name;
      document.getElementById('layer-code').value = layer.code;
      document.getElementById('layer-color').value = layer.color || '#15803d';
      document.getElementById('layer-summary').value = layer.summary || '';
      document.getElementById('layer-enabled').checked = layer.enabled !== false;
    } else {
      title.textContent = 'Thêm lớp bản đồ mới';
      document.getElementById('layer-id').value = '';
      document.getElementById('layer-name').value = '';
      document.getElementById('layer-code').value = '';
      document.getElementById('layer-color').value = '#15803d';
      document.getElementById('layer-summary').value = '';
      document.getElementById('layer-enabled').checked = true;
    }
    document.getElementById('layer-modal-backdrop').classList.remove('hidden');
    document.getElementById('layer-name').focus();
  }

  function closeLayerModal() {
    document.getElementById('layer-modal-backdrop').classList.add('hidden');
  }

  function handleRegionSubmit(e) {
    e.preventDefault();
    ['region-name', 'region-code'].forEach(clearError);

    const editingId = document.getElementById('region-id').value.trim();
    const name = document.getElementById('region-name').value.trim();
    const code = document.getElementById('region-code').value.trim().toLowerCase();
    const status = document.getElementById('region-status').value;
    const desc = document.getElementById('region-desc').value.trim();

    let valid = true;
    if (!name) { setError('region-name', 'Vui lòng nhập tên vùng địa lí.'); valid = false; }
    if (!code || !/^[a-z0-9-]+$/.test(code)) {
      setError('region-code', 'Mã vùng chỉ gồm chữ thường, số và dấu gạch ngang (-).');
      valid = false;
    }
    if (!valid) return;

    const store = window.AdminStore.getStore();
    if (editingId) {
      const idx = store.regions.findIndex(function (r) { return String(r.id) === editingId; });
      if (idx !== -1) {
        store.regions[idx] = Object.assign({}, store.regions[idx], { name: name, code: code, status: status, desc: desc });
      }
      window.AdminStore.saveStore(store);
      window.AdminStore.logActivity('Quản trị viên', 'Cập nhật vùng địa lí ' + name, code, 'info');
      showBanner('Đã cập nhật vùng "' + name + '".', 'success');
      window.GeoUI.showToast('Đã cập nhật vùng ' + name + '.', 'success');
    } else {
      const nextId = store.regions.reduce(function (m, r) { return Math.max(m, Number(r.id) || 0); }, 0) + 1;
      store.regions.push({ id: nextId, name: name, code: code, status: status, desc: desc });
      window.AdminStore.saveStore(store);
      window.AdminStore.logActivity('Quản trị viên', 'Thêm vùng địa lí mới ' + name, code, 'success');
      showBanner('Đã thêm vùng "' + name + '".', 'success');
      window.GeoUI.showToast('Đã thêm vùng ' + name + '.', 'success');
    }

    closeRegionModal();
    renderRegions();
  }

  function handleLayerSubmit(e) {
    e.preventDefault();
    ['layer-name', 'layer-code'].forEach(clearError);

    const editingId = document.getElementById('layer-id').value.trim();
    const name = document.getElementById('layer-name').value.trim();
    const code = document.getElementById('layer-code').value.trim().toLowerCase();
    const color = document.getElementById('layer-color').value;
    const summary = document.getElementById('layer-summary').value.trim();
    const enabled = document.getElementById('layer-enabled').checked;

    let valid = true;
    if (!name) { setError('layer-name', 'Vui lòng nhập tên lớp bản đồ.'); valid = false; }
    if (!code || !/^[a-z0-9-]+$/.test(code)) {
      setError('layer-code', 'Mã lớp chỉ gồm chữ thường, số và dấu gạch ngang (-).');
      valid = false;
    }
    if (!valid) return;

    const store = window.AdminStore.getStore();
    if (editingId) {
      const idx = store.mapLayers.findIndex(function (l) { return String(l.id) === editingId; });
      if (idx !== -1) {
        store.mapLayers[idx] = Object.assign({}, store.mapLayers[idx], {
          name: name, code: code, color: color, summary: summary, enabled: enabled
        });
      }
      window.AdminStore.saveStore(store);
      window.AdminStore.logActivity('Quản trị viên', 'Cập nhật lớp bản đồ ' + name, code, 'info');
      showBanner('Đã cập nhật lớp "' + name + '".', 'success');
      window.GeoUI.showToast('Đã cập nhật lớp ' + name + '.', 'success');
    } else {
      const nextId = store.mapLayers.reduce(function (m, l) { return Math.max(m, Number(l.id) || 0); }, 0) + 1;
      store.mapLayers.push({ id: nextId, name: name, code: code, color: color, summary: summary, enabled: enabled });
      window.AdminStore.saveStore(store);
      window.AdminStore.logActivity('Quản trị viên', 'Thêm lớp bản đồ mới ' + name, code, 'success');
      showBanner('Đã thêm lớp "' + name + '".', 'success');
      window.GeoUI.showToast('Đã thêm lớp bản đồ ' + name + '.', 'success');
    }

    closeLayerModal();
    renderLayers();
  }

  function handleGeneralSubmit(e) {
    e.preventDefault();
    ['cfg-site-name', 'cfg-academic-year', 'cfg-max-upload'].forEach(clearError);

    const siteName = document.getElementById('cfg-site-name').value.trim();
    const academicYear = document.getElementById('cfg-academic-year').value.trim();
    const maxUploadMb = Number(document.getElementById('cfg-max-upload').value);

    let valid = true;
    if (!siteName) { setError('cfg-site-name', 'Tên hệ thống không được để trống.'); valid = false; }
    if (!academicYear) { setError('cfg-academic-year', 'Vui lòng nhập năm học.'); valid = false; }
    if (!Number.isFinite(maxUploadMb) || maxUploadMb < 1 || maxUploadMb > 100) {
      setError('cfg-max-upload', 'Dung lượng tối đa phải từ 1 đến 100 MB.');
      valid = false;
    }
    if (!valid) {
      window.GeoUI.showToast('Vui lòng kiểm tra lại thông số cấu hình.', 'error');
      return;
    }

    const saveBtn = document.getElementById('btn-save-config');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Đang lưu...';

    setTimeout(function () {
      const store = window.AdminStore.getStore();
      store.systemConfig = {
        siteName: siteName,
        academicYear: academicYear,
        maxUploadMb: maxUploadMb,
        allowSelfRegister: document.getElementById('cfg-allow-register').checked,
        requireTeacherApproval: document.getElementById('cfg-require-approval').checked,
        maintenanceMode: document.getElementById('cfg-maintenance').checked
      };
      window.AdminStore.saveStore(store);
      window.AdminStore.logActivity('Quản trị viên', 'Lưu tham số vận hành hệ thống', academicYear, 'success');

      saveBtn.disabled = false;
      saveBtn.textContent = 'Lưu cấu hình hệ thống';
      showBanner('Đã lưu cấu hình hệ thống.', 'success');
      window.GeoUI.showToast('Đã lưu cấu hình hệ thống.', 'success');
    }, 200);
  }

  function handleSendNotif(e) {
    e.preventDefault();
    clearError('notif-title-input');
    const title = document.getElementById('notif-title-input').value.trim();
    if (!title || title.length < 5) {
      setError('notif-title-input', 'Vui lòng nhập nội dung thông báo (tối thiểu 5 ký tự).');
      return;
    }
    const store = window.AdminStore.getStore();
    const nextId = (store.notifications || []).reduce(function (m, n) { return Math.max(m, Number(n.id) || 0); }, 0) + 1;
    const newNotif = {
      id: nextId,
      title: title,
      date: new Date().toISOString().slice(0, 10),
      read: false
    };
    store.notifications.unshift(newNotif);
    window.AdminStore.saveStore(store);
    window.AdminStore.pushResource('notifications', 'POST', null, newNotif);
    window.AdminStore.logActivity('Quản trị viên', 'Phát thông báo toàn hệ thống', title, 'info');
    if (window.AdminNav) window.AdminNav.updateNotificationBadges();

    document.getElementById('notif-title-input').value = '';
    showBanner('Đã gửi thông báo tới người dùng.', 'success');
    window.GeoUI.showToast('Đã gửi thông báo.', 'success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderRegions();
    renderLayers();
    renderGeneralConfig();

    ['region-name', 'region-code', 'layer-name', 'layer-code', 'cfg-site-name', 'cfg-academic-year', 'cfg-max-upload', 'notif-title-input'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { clearError(id); });
    });

    document.querySelectorAll('.stu-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { switchTab(btn.getAttribute('data-tab')); });
    });

    document.getElementById('region-search').addEventListener('input', renderRegions);
    document.getElementById('region-status-filter').addEventListener('change', renderRegions);
    document.getElementById('btn-add-region').addEventListener('click', function () { openRegionModal(null); });
    document.getElementById('btn-empty-region').addEventListener('click', function () { openRegionModal(null); });
    document.getElementById('btn-close-region-modal').addEventListener('click', closeRegionModal);
    document.getElementById('btn-cancel-region-modal').addEventListener('click', closeRegionModal);
    document.getElementById('region-modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'region-modal-backdrop') closeRegionModal();
    });
    document.getElementById('region-form').addEventListener('submit', handleRegionSubmit);

    document.getElementById('regions-tbody').addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-region-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-region-action');
      const id = Number(btn.getAttribute('data-id'));
      const store = window.AdminStore.getStore();
      const region = store.regions.find(function (r) { return Number(r.id) === id; });
      if (!region) return;

      if (action === 'edit') {
        openRegionModal(region);
      } else if (action === 'archive') {
        region.status = region.status === 'Archived' ? 'Active' : 'Archived';
        window.AdminStore.saveStore(store);
        const verb = region.status === 'Archived' ? 'Lưu trữ vùng' : 'Khôi phục vùng';
        window.AdminStore.logActivity('Quản trị viên', verb + ' ' + region.name, region.code, 'info');
        showBanner(verb + ' "' + region.name + '".', 'success');
        window.GeoUI.showToast(verb + ' ' + region.name + '.', 'success');
        renderRegions();
      }
    });

    document.getElementById('btn-add-layer').addEventListener('click', function () { openLayerModal(null); });
    document.getElementById('btn-close-layer-modal').addEventListener('click', closeLayerModal);
    document.getElementById('btn-cancel-layer-modal').addEventListener('click', closeLayerModal);
    document.getElementById('layer-modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'layer-modal-backdrop') closeLayerModal();
    });
    document.getElementById('layer-form').addEventListener('submit', handleLayerSubmit);

    document.getElementById('layers-tbody').addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-layer-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-layer-action');
      const id = Number(btn.getAttribute('data-id'));
      const store = window.AdminStore.getStore();
      const layer = store.mapLayers.find(function (l) { return Number(l.id) === id; });
      if (!layer) return;

      if (action === 'edit') {
        openLayerModal(layer);
      } else if (action === 'toggle') {
        layer.enabled = layer.enabled === false;
        window.AdminStore.saveStore(store);
        const verb = layer.enabled ? 'Bật lớp bản đồ' : 'Tắt lớp bản đồ';
        window.AdminStore.logActivity('Quản trị viên', verb + ' ' + layer.name, layer.code, 'info');
        showBanner(verb + ' "' + layer.name + '".', 'success');
        window.GeoUI.showToast(verb + ' ' + layer.name + '.', 'success');
        renderLayers();
      }
    });

    document.getElementById('system-config-form').addEventListener('submit', handleGeneralSubmit);
    document.getElementById('send-notif-form').addEventListener('submit', handleSendNotif);

    document.getElementById('btn-reset-seed').addEventListener('click', function () {
      window.AdminStore.resetStore();
      renderRegions();
      renderLayers();
      renderGeneralConfig();
      if (window.AdminNav) window.AdminNav.updateNotificationBadges();
      showBanner('Đã khôi phục dữ liệu cấu hình mặc định.', 'success');
      window.GeoUI.showToast('Đã khôi phục dữ liệu cấu hình mặc định.', 'success');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeRegionModal();
        closeLayerModal();
      }
    });
  });
})();
