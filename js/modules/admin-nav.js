/* ==========================================================================
   GeoAtlas — Thanh điều hướng ngang & Drawer Admin (UI-V2) — Đạt (SV3)
   ========================================================================== */

(function () {
  'use strict';

  function updateNotificationBadges() {
    if (!window.AdminStore) return;
    const store = window.AdminStore.getStore();
    const unread = (store.notifications || []).filter(function (n) { return !n.read; }).length;

    document.querySelectorAll('.js-admin-notif-count').forEach(function (el) {
      el.textContent = String(unread);
      el.classList.toggle('hidden', unread === 0);
    });
  }

  function ensureSharedModals() {
    if (document.getElementById('admin-notif-modal')) return;

    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<div id="admin-notif-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="admin-notif-title">' +
      '  <div class="modal stu-modal">' +
      '    <div class="modal-header">' +
      '      <h2 id="admin-notif-title">Thông báo quản trị</h2>' +
      '      <button type="button" class="modal-close js-close-shared-modal" aria-label="Đóng">×</button>' +
      '    </div>' +
      '    <div class="modal-body" id="admin-notif-body"></div>' +
      '    <div class="modal-footer">' +
      '      <button type="button" id="btn-mark-all-read" class="btn btn-secondary btn-sm">Đánh dấu đã đọc</button>' +
      '      <button type="button" class="btn btn-outline btn-sm js-close-shared-modal">Đóng</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div id="admin-profile-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="admin-profile-title">' +
      '  <div class="modal stu-modal" style="max-width:440px;">' +
      '    <div class="modal-header">' +
      '      <h2 id="admin-profile-title">Hồ sơ Quản trị viên</h2>' +
      '      <button type="button" class="modal-close js-close-shared-modal" aria-label="Đóng">×</button>' +
      '    </div>' +
      '    <div class="modal-body">' +
      '      <p class="ui-eyebrow">TÀI KHOẢN QUẢN TRỊ</p>' +
      '      <p style="margin-bottom:8px;"><strong>Họ tên:</strong> Vũ Thành Đạt</p>' +
      '      <p style="margin-bottom:8px;"><strong>Email:</strong> admin@geoatlas.edu.vn</p>' +
      '      <p style="margin-bottom:8px;"><strong>Vai trò:</strong> Quản trị viên hệ thống (SV3)</p>' +
      '      <p style="margin-bottom:0; color:var(--color-muted); font-size:0.875rem;">Quyền hạn: Quản lý tài khoản, kiểm duyệt học liệu và cấu hình danh mục GeoAtlas.</p>' +
      '    </div>' +
      '    <div class="modal-footer">' +
      '      <button type="button" class="btn btn-primary btn-sm js-close-shared-modal">Đóng</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(wrapper);
  }

  function renderNotificationsModal() {
    const body = document.getElementById('admin-notif-body');
    if (!body || !window.AdminStore) return;
    const store = window.AdminStore.getStore();
    const list = store.notifications || [];
    if (list.length === 0) {
      body.innerHTML = '<p style="color:var(--color-muted); margin:0;">Chưa có thông báo nào.</p>';
      return;
    }
    body.innerHTML = list.map(function (n) {
      const badge = n.read
        ? '<span class="stu-badge stu-badge--info">Đã đọc</span>'
        : '<span class="stu-badge stu-badge--pending">Mới</span>';
      return (
        '<div style="padding:10px 0; border-bottom:1px solid var(--color-border); display:flex; justify-content:space-between; gap:12px; align-items:flex-start;">' +
        '  <div>' +
        '    <div style="font-weight:' + (n.read ? '400' : '600') + ';">' + window.GeoUI.escapeHtml(n.title) + '</div>' +
        '    <div style="font-size:0.78rem; color:var(--color-muted); margin-top:2px;">' + window.GeoUI.escapeHtml(n.date) + '</div>' +
        '  </div>' +
        '  ' + badge +
        '</div>'
      );
    }).join('');
  }

  function closeAllDropdowns() {
    document.querySelectorAll('.stu-dropdown-menu').forEach(function (m) {
      m.classList.add('hidden');
    });
    document.querySelectorAll('[data-dropdown-toggle]').forEach(function (b) {
      b.setAttribute('aria-expanded', 'false');
    });
  }

  function initAdminNav() {
    ensureSharedModals();
    updateNotificationBadges();

    // Dropdown toggles (Khác & Tài khoản)
    document.querySelectorAll('[data-dropdown-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const targetId = btn.getAttribute('data-dropdown-toggle');
        const menu = document.getElementById(targetId);
        if (!menu) return;
        const willOpen = menu.classList.contains('hidden');
        closeAllDropdowns();
        if (willOpen) {
          menu.classList.remove('hidden');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.stu-dropdown')) {
        closeAllDropdowns();
      }
    });

    // Mobile drawer
    const drawer = document.getElementById('stu-mobile-drawer');
    const backdrop = document.getElementById('stu-drawer-backdrop');
    const toggleBtn = document.getElementById('menu-toggle');
    const closeDrawerBtn = document.getElementById('stu-drawer-close');

    function openDrawer() {
      if (!drawer || !backdrop) return;
      drawer.classList.remove('hidden');
      backdrop.classList.remove('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      if (!drawer || !backdrop) return;
      drawer.classList.add('hidden');
      backdrop.classList.add('hidden');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }

    if (toggleBtn) toggleBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // Role switcher (4 vai trò theo hướng dẫn)
    document.querySelectorAll('.js-role-switcher').forEach(function (sel) {
      sel.addEventListener('change', function (e) {
        const val = e.target.value;
        if (val) window.location.href = val;
      });
    });

    // Shared modal triggers (Thông báo / Hồ sơ)
    document.querySelectorAll('[data-open-modal="notifications"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeAllDropdowns();
        closeDrawer();
        renderNotificationsModal();
        document.getElementById('admin-notif-modal').classList.remove('hidden');
      });
    });

    document.querySelectorAll('[data-open-modal="profile"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeAllDropdowns();
        closeDrawer();
        document.getElementById('admin-profile-modal').classList.remove('hidden');
      });
    });

    document.querySelectorAll('.js-close-shared-modal').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById('admin-notif-modal').classList.add('hidden');
        document.getElementById('admin-profile-modal').classList.add('hidden');
      });
    });

    ['admin-notif-modal', 'admin-profile-modal'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', function (e) {
          if (e.target === el) el.classList.add('hidden');
        });
      }
    });

    const markAllBtn = document.getElementById('btn-mark-all-read');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        const store = window.AdminStore.getStore();
        (store.notifications || []).forEach(function (n) { n.read = true; });
        window.AdminStore.saveStore(store);
        renderNotificationsModal();
        updateNotificationBadges();
        window.GeoUI.showToast('Đã đánh dấu tất cả thông báo là đã đọc.', 'success');
      });
    }

    // Esc đóng dropdown, drawer, modal
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        closeDrawer();
        document.getElementById('admin-notif-modal').classList.add('hidden');
        document.getElementById('admin-profile-modal').classList.add('hidden');
      }
    });

    // Cập nhật trạng thái Mock API ở footer nếu có
    if (window.AdminStore && typeof window.AdminStore.syncFromMockApi === 'function') {
      window.AdminStore.syncFromMockApi().then(function (res) {
        const el = document.getElementById('footer-api-status');
        if (el) {
          el.textContent = res.apiOnline
            ? 'Mock API sẵn sàng tại localhost:3000'
            : 'Chế độ localStorage (offline)';
        }
      });
    }

    // Nút Đăng xuất (hỗ trợ GeoAuth khi hợp nhất với dev)
    document.querySelectorAll('.js-admin-logout').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.GeoAuth && typeof window.GeoAuth.logout === 'function') {
          window.GeoAuth.logout();
        } else {
          window.location.href = 'login.html';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initAdminNav);

  window.AdminNav = {
    updateNotificationBadges: updateNotificationBadges
  };
})();
