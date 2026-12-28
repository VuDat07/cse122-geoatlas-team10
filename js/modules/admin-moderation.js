/* ==========================================================================
   GeoAtlas — Logic Kiểm duyệt nội dung (admin-moderation.html) — Đạt (SV3)
   ========================================================================== */

(function () {
  'use strict';

  function typeLabel(type) {
    if (type === 'lesson') return 'Bài học';
    if (type === 'region') return 'Vùng địa lí';
    return 'Câu hỏi Quiz';
  }

  function statusBadge(status) {
    if (status === 'Approved') return '<span class="stu-badge stu-badge--success">Đã duyệt</span>';
    if (status === 'Rejected') return '<span class="stu-badge stu-badge--danger">Từ chối</span>';
    return '<span class="stu-badge stu-badge--pending">Chờ duyệt</span>';
  }

  function showBanner(msg, type) {
    const el = document.getElementById('mod-banner');
    el.textContent = msg;
    el.className = 'stu-form-banner ' + (type === 'error' ? 'stu-form-banner--error' : 'stu-form-banner--success');
  }

  function renderModeration() {
    const store = window.AdminStore.getStore();
    const items = store.moderationItems || [];

    document.getElementById('mod-stat-total').textContent = String(items.length);
    document.getElementById('mod-stat-pending').textContent = String(items.filter(function (i) { return i.status === 'Pending'; }).length);
    document.getElementById('mod-stat-approved').textContent = String(items.filter(function (i) { return i.status === 'Approved'; }).length);
    document.getElementById('mod-stat-rejected').textContent = String(items.filter(function (i) { return i.status === 'Rejected'; }).length);

    const norm = window.AdminStore.normalizeVi;
    const kw = norm(document.getElementById('mod-search').value || '');
    const typeFilter = document.getElementById('mod-type-filter').value;
    const statusFilter = document.getElementById('mod-status-filter').value;

    const filtered = items.filter(function (i) {
      const matchType = typeFilter === 'ALL' || i.type === typeFilter;
      const matchStatus = statusFilter === 'ALL' || i.status === statusFilter;
      const hay = norm(i.title + ' ' + i.regionName + ' ' + i.author);
      const matchKw = !kw || hay.includes(kw);
      return matchType && matchStatus && matchKw;
    });

    const emptyEl = document.getElementById('mod-empty');
    const tableSec = document.getElementById('mod-table-section');
    emptyEl.classList.toggle('hidden', filtered.length > 0);
    tableSec.classList.toggle('hidden', filtered.length === 0);
    if (filtered.length === 0) return;

    document.getElementById('mod-tbody').innerHTML = filtered.map(function (item) {
      const approveBtn = item.status !== 'Approved'
        ? '<button type="button" class="btn btn-primary btn-sm" data-mod-action="approve" data-id="' + item.id + '">Duyệt</button>'
        : '';
      const rejectBtn = item.status !== 'Rejected'
        ? '<button type="button" class="btn btn-danger btn-sm" data-mod-action="reject" data-id="' + item.id + '">Từ chối</button>'
        : '';

      return (
        '<tr>' +
        '<td><strong>' + window.GeoUI.escapeHtml(item.title) + '</strong></td>' +
        '<td><span class="stu-badge stu-badge--info">' + window.GeoUI.escapeHtml(typeLabel(item.type)) + '</span></td>' +
        '<td>' + window.GeoUI.escapeHtml(item.regionName) + '</td>' +
        '<td>' + window.GeoUI.escapeHtml(item.author) + '</td>' +
        '<td>' + statusBadge(item.status) + '</td>' +
        '<td style="white-space:nowrap; font-family:var(--ui-mono); font-size:0.78rem; color:var(--color-muted);">' + window.GeoUI.escapeHtml(item.updatedAt) + '</td>' +
        '<td>' +
        '<div class="table-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-mod-action="detail" data-id="' + item.id + '">Xem</button>' +
        approveBtn +
        rejectBtn +
        '</div>' +
        '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function closeDetailModal() {
    document.getElementById('mod-detail-modal').classList.add('hidden');
  }

  function closeRejectModal() {
    document.getElementById('mod-reject-modal').classList.add('hidden');
  }

  function resetFilters() {
    document.getElementById('mod-search').value = '';
    document.getElementById('mod-type-filter').value = 'ALL';
    document.getElementById('mod-status-filter').value = 'ALL';
    renderModeration();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderModeration();

    document.getElementById('mod-search').addEventListener('input', renderModeration);
    document.getElementById('mod-type-filter').addEventListener('change', renderModeration);
    document.getElementById('mod-status-filter').addEventListener('change', renderModeration);
    document.getElementById('btn-reset-mod').addEventListener('click', resetFilters);
    document.getElementById('btn-empty-mod-reset').addEventListener('click', resetFilters);

    document.getElementById('mod-tbody').addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-mod-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-mod-action');
      const id = Number(btn.getAttribute('data-id'));
      const store = window.AdminStore.getStore();
      const item = store.moderationItems.find(function (m) { return Number(m.id) === id; });
      if (!item) return;

      if (action === 'detail') {
        const reasonHtml = item.rejectReason
          ? '<p style="margin-top:10px; color:var(--color-danger);"><strong>Lý do từ chối:</strong> ' + window.GeoUI.escapeHtml(item.rejectReason) + '</p>'
          : '';
        document.getElementById('mod-detail-body').innerHTML =
          '<p class="ui-eyebrow">' + window.GeoUI.escapeHtml(typeLabel(item.type)) + ' · ' + window.GeoUI.escapeHtml(item.regionName) + '</p>' +
          '<h3 style="margin-bottom:8px;">' + window.GeoUI.escapeHtml(item.title) + '</h3>' +
          '<p style="margin-bottom:8px;"><strong>Tác giả:</strong> ' + window.GeoUI.escapeHtml(item.author) + '</p>' +
          '<p style="margin-bottom:8px;"><strong>Tóm tắt nội dung:</strong> ' + window.GeoUI.escapeHtml(item.summary) + '</p>' +
          '<p style="margin-bottom:0;"><strong>Trạng thái:</strong> ' + statusBadge(item.status) + '</p>' +
          reasonHtml;
        document.getElementById('mod-detail-modal').classList.remove('hidden');
        return;
      }

      if (action === 'approve') {
        item.status = 'Approved';
        item.rejectReason = '';
        item.updatedAt = new Date().toISOString().slice(0, 10);
        window.AdminStore.saveStore(store);
        window.AdminStore.logActivity('Quản trị viên', 'Duyệt công khai học liệu', item.title, 'success');
        showBanner('Đã duyệt công khai "' + item.title + '".', 'success');
        window.GeoUI.showToast('Đã duyệt học liệu.', 'success');
        renderModeration();
        return;
      }

      if (action === 'reject') {
        document.getElementById('mod-reject-id').value = String(item.id);
        document.getElementById('mod-reject-item-name').textContent = item.title;
        const reasonEl = document.getElementById('mod-reject-reason');
        reasonEl.value = '';
        reasonEl.classList.remove('is-invalid');
        document.getElementById('err-mod-reject-reason').textContent = '';
        document.getElementById('mod-reject-modal').classList.remove('hidden');
        reasonEl.focus();
      }
    });

    document.getElementById('mod-reject-reason').addEventListener('input', function () {
      this.classList.remove('is-invalid');
      document.getElementById('err-mod-reject-reason').textContent = '';
    });

    document.getElementById('mod-reject-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const id = Number(document.getElementById('mod-reject-id').value);
      const reasonEl = document.getElementById('mod-reject-reason');
      const reason = reasonEl.value.trim();

      if (!reason || reason.length < 5) {
        reasonEl.classList.add('is-invalid');
        document.getElementById('err-mod-reject-reason').textContent = 'Vui lòng nhập lý do từ chối (tối thiểu 5 ký tự).';
        return;
      }

      const store = window.AdminStore.getStore();
      const item = store.moderationItems.find(function (m) { return Number(m.id) === id; });
      if (item) {
        item.status = 'Rejected';
        item.rejectReason = reason;
        item.updatedAt = new Date().toISOString().slice(0, 10);
        window.AdminStore.saveStore(store);
        window.AdminStore.logActivity('Quản trị viên', 'Từ chối học liệu: ' + reason, item.title, 'danger');
        showBanner('Đã từ chối học liệu "' + item.title + '".', 'error');
        window.GeoUI.showToast('Đã từ chối học liệu.', 'success');
      }
      closeRejectModal();
      renderModeration();
    });

    document.querySelectorAll('.js-close-mod-modal').forEach(function (b) { b.addEventListener('click', closeDetailModal); });
    document.querySelectorAll('.js-close-reject-modal').forEach(function (b) { b.addEventListener('click', closeRejectModal); });
    document.getElementById('mod-detail-modal').addEventListener('click', function (e) { if (e.target.id === 'mod-detail-modal') closeDetailModal(); });
    document.getElementById('mod-reject-modal').addEventListener('click', function (e) { if (e.target.id === 'mod-reject-modal') closeRejectModal(); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeDetailModal();
        closeRejectModal();
      }
    });
  });
})();
