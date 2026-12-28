/* ==========================================================================
   GeoAtlas — Logic Dashboard Quản trị viên (UI-V2) — Đạt (SV3)
   ========================================================================== */

(function () {
  'use strict';

  function setViewState(state, errorMessage) {
    document.getElementById('dash-loading').classList.toggle('hidden', state !== 'loading');
    document.getElementById('dash-error').classList.toggle('hidden', state !== 'error');
    document.getElementById('dash-content').classList.toggle('hidden', state !== 'normal');

    const errMsgEl = document.getElementById('dash-error-msg');
    if (state === 'error' && errMsgEl && errorMessage) {
      errMsgEl.textContent = errorMessage;
    }
  }

  function renderRoleBars(users) {
    const container = document.getElementById('dash-role-bars');
    if (!container) return;

    const total = users.length;
    if (total === 0) {
      container.innerHTML =
        '<div class="state-box">' +
        '<p style="margin-bottom:10px;">Chưa có tài khoản nào trong hệ thống.</p>' +
        '<a class="btn btn-primary btn-sm" href="admin-user-management.html">Thêm tài khoản đầu tiên</a>' +
        '</div>';
      return;
    }

    const students = users.filter(function (u) { return u.role === 'student'; }).length;
    const teachers = users.filter(function (u) { return u.role === 'teacher'; }).length;
    const admins = users.filter(function (u) { return u.role === 'admin'; }).length;
    const active = users.filter(function (u) { return u.status === 'Active'; }).length;

    const rows = [
      { label: 'Học sinh', count: students, color: '#15803d' },
      { label: 'Giáo viên', count: teachers, color: '#059669' },
      { label: 'Quản trị viên', count: admins, color: '#d97706' },
      { label: 'Đang hoạt động (Active)', count: active, color: '#16a34a' }
    ];

    container.innerHTML = rows.map(function (item) {
      const pct = Math.round((item.count / total) * 100);
      return (
        '<div class="stat-bar-row">' +
        '  <div class="stat-bar-meta">' +
        '    <span><span class="legend-dot" style="background:' + item.color + ';" aria-hidden="true"></span><strong>' + window.GeoUI.escapeHtml(item.label) + '</strong></span>' +
        '    <span style="font-family:var(--ui-mono); font-size:0.78rem; color:var(--color-muted);">' + item.count + ' / ' + total + ' (' + pct + '%)</span>' +
        '  </div>' +
        '  <div class="progress-track" style="border-radius:0;" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + window.GeoUI.escapeHtml(item.label) + '">' +
        '    <div class="progress-fill" style="width:' + pct + '%; background:' + item.color + '; border-radius:0;"></div>' +
        '  </div>' +
        '</div>'
      );
    }).join('');
  }

  function levelBadge(level) {
    if (level === 'success') return '<span class="stu-badge stu-badge--success">Thành công</span>';
    if (level === 'warning') return '<span class="stu-badge stu-badge--pending">Chờ xử lý</span>';
    if (level === 'danger') return '<span class="stu-badge stu-badge--danger">Quan trọng</span>';
    return '<span class="stu-badge stu-badge--info">Hệ thống</span>';
  }

  function renderLogs(logs) {
    const container = document.getElementById('dash-logs-container');
    if (!container) return;

    if (!logs || logs.length === 0) {
      container.innerHTML =
        '<div class="state-box">' +
        '<p style="margin:0; color:var(--color-muted);">Nhật ký hoạt động đang trống.</p>' +
        '</div>';
      return;
    }

    const rowsHtml = logs.slice(0, 10).map(function (log) {
      return (
        '<tr>' +
        '<td style="white-space:nowrap; font-family:var(--ui-mono); font-size:0.78rem; color:var(--color-muted);">' + window.GeoUI.escapeHtml(log.time) + '</td>' +
        '<td><strong>' + window.GeoUI.escapeHtml(log.actor) + '</strong></td>' +
        '<td>' + window.GeoUI.escapeHtml(log.action) + '</td>' +
        '<td><code>' + window.GeoUI.escapeHtml(log.target) + '</code></td>' +
        '<td>' + levelBadge(log.level) + '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="table-wrap">' +
      '<table class="data-table">' +
      '<thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Đối tượng</th><th>Mức độ</th></tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +
      '</div>';
  }

  function renderDashboard() {
    const store = window.AdminStore.getStore();
    const stats = window.AdminStore.getContentStats();
    const users = store.users || [];

    const pendingUsers = users.filter(function (u) { return u.status === 'Pending'; }).length;
    const teachersCount = users.filter(function (u) { return u.role === 'teacher'; }).length;
    const studentsCount = users.filter(function (u) { return u.role === 'student'; }).length;
    const activeCount = users.filter(function (u) { return u.status === 'Active'; }).length;

    document.getElementById('kpi-total-users').textContent = String(users.length);
    document.getElementById('kpi-pending-users').textContent = pendingUsers + ' chờ duyệt';
    document.getElementById('kpi-teacher-student').textContent = teachersCount + ' / ' + studentsCount;
    document.getElementById('kpi-active-sub').textContent = activeCount + ' đang hoạt động';
    document.getElementById('kpi-pending-mod').textContent = stats.pendingModerationCount + ' mục';
    document.getElementById('kpi-regions-sub').textContent = stats.regionsCount + ' vùng · ' + stats.layersCount + ' lớp';

    const modeEl = document.getElementById('kpi-system-mode');
    if (store.systemConfig && store.systemConfig.maintenanceMode) {
      modeEl.textContent = 'Bảo trì';
      modeEl.style.color = 'var(--color-warning)';
    } else {
      modeEl.textContent = 'Hoạt động';
      modeEl.style.color = 'var(--color-primary)';
    }
    document.getElementById('kpi-academic-year').textContent =
      'Năm học ' + ((store.systemConfig && store.systemConfig.academicYear) || '2026–2027');

    const modBadge = document.getElementById('quick-mod-badge');
    if (modBadge) {
      modBadge.textContent = stats.pendingModerationCount + ' chờ duyệt';
    }

    renderRoleBars(users);
    renderLogs(store.activityLogs || []);
  }

  function loadWithDelay(simulateError) {
    setViewState('loading');
    setTimeout(function () {
      if (simulateError) {
        setViewState('error', 'Không thể kết nối Mock API tại http://localhost:3000 (mô phỏng lỗi tải).');
        window.GeoUI.showToast('Lỗi tải dữ liệu Dashboard Admin.', 'error');
        return;
      }
      renderDashboard();
      setViewState('normal');
    }, 220);
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadWithDelay(false);

    document.getElementById('btn-reload-dash').addEventListener('click', function () {
      loadWithDelay(false);
      window.GeoUI.showToast('Đã làm mới số liệu hệ thống.', 'success');
    });

    document.getElementById('btn-sim-error').addEventListener('click', function () {
      loadWithDelay(true);
    });

    document.getElementById('btn-retry-dash').addEventListener('click', function () {
      loadWithDelay(false);
    });

    const clearModal = document.getElementById('clear-logs-modal-backdrop');
    function openClearLogsModal() {
      clearModal.classList.remove('hidden');
      document.getElementById('btn-confirm-clear-logs').focus();
    }
    function closeClearLogsModal() {
      clearModal.classList.add('hidden');
    }

    document.getElementById('btn-clear-logs').addEventListener('click', openClearLogsModal);
    document.getElementById('btn-close-clear-logs').addEventListener('click', closeClearLogsModal);
    document.getElementById('btn-cancel-clear-logs').addEventListener('click', closeClearLogsModal);
    clearModal.addEventListener('click', function (e) {
      if (e.target === clearModal) closeClearLogsModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !clearModal.classList.contains('hidden')) {
        closeClearLogsModal();
      }
    });

    document.getElementById('btn-confirm-clear-logs').addEventListener('click', function () {
      const store = window.AdminStore.getStore();
      store.activityLogs = [];
      window.AdminStore.saveStore(store);
      renderLogs([]);
      closeClearLogsModal();
      window.GeoUI.showToast('Đã xóa nhật ký hoạt động.', 'success');
    });
  });
})();
