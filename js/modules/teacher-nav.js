/* ==========================================================================
   GeoAtlas — Thanh điều hướng & Kiểm tra quyền Giáo viên (teacher-nav.js)
   Đồng bộ 100% bố cục .stu-topbar, dropdown, mobile drawer và modal ui-v2.
   ========================================================================== */

(function () {
  'use strict';

  function requireTeacherAuth() {
    if (!window.GeoAuth || typeof window.GeoAuth.getCurrentUser !== 'function') {
      window.location.href = 'register.html?tab=login';
      return null;
    }

    let rawStored = null;
    try {
      rawStored = localStorage.getItem('geoatlas_current_user');
    } catch (e) {}

    const user = window.GeoAuth.getCurrentUser();
    if (!rawStored || !user || user.role !== 'teacher') {
      window.location.href = 'register.html?tab=login';
      return null;
    }
    return user;
  }

  function initTeacherNav() {
    const teacher = requireTeacherAuth();
    if (!teacher) return;

    const header = document.getElementById('stu-topbar');
    if (!header) return;

    const store = window.GeoStore ? window.GeoStore.getStore() : null;
    const notifications = (store && Array.isArray(store.notifications)) ? store.notifications : [];
    const unreadCount = notifications.filter(function (n) { return !n.read; }).length;

    // Populate teacher identity across topbar & account dropdown
    document.querySelectorAll('[data-tea-name]').forEach(function (el) {
      el.textContent = teacher.name || 'Giáo viên Địa lí';
    });
    document.querySelectorAll('[data-tea-email]').forEach(function (el) {
      el.textContent = teacher.email || 'giaovien@geoatlas.edu.vn';
    });
    document.querySelectorAll('[data-tea-class]').forEach(function (el) {
      el.textContent = 'Phụ trách lớp ' + (teacher.className || '12A3') + ' · Mã GV ' + (teacher.mssv || 'GV001');
    });
    const initial = teacher.name ? teacher.name.trim().charAt(0).toUpperCase() : 'G';
    document.querySelectorAll('[data-tea-initial]').forEach(function (el) {
      el.textContent = initial;
    });

    // Wire logout buttons
    document.querySelectorAll('[data-tea-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.GeoAuth) {
          window.GeoAuth.logout('register.html?tab=login');
        } else {
          window.location.href = 'register.html?tab=login';
        }
      });
    });

    function updateUnreadBadges(count) {
      document.querySelectorAll('[data-tea-unread]').forEach(function (badge) {
        if (count > 0) {
          badge.textContent = String(count);
          badge.classList.remove('hidden');
        } else {
          badge.classList.add('hidden');
        }
      });
    }
    updateUnreadBadges(unreadCount);

    // Dropdown toggles
    const dropdownTriggers = Array.prototype.slice.call(header.querySelectorAll('[data-dropdown-toggle]'));

    function closeAllDropdowns() {
      dropdownTriggers.forEach(function (btn) {
        const panelId = btn.getAttribute('data-dropdown-toggle');
        const panel = document.getElementById(panelId);
        btn.setAttribute('aria-expanded', 'false');
        if (panel) panel.classList.remove('is-open');
      });
    }

    dropdownTriggers.forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const panelId = btn.getAttribute('data-dropdown-toggle');
        const panel = document.getElementById(panelId);
        if (!panel) return;
        const willOpen = !panel.classList.contains('is-open');
        closeAllDropdowns();
        if (willOpen) {
          panel.classList.add('is-open');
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
    const mobileToggle = document.getElementById('menu-toggle');
    const mobileDrawer = document.getElementById('stu-mobile-drawer');
    const mobileClose = document.getElementById('stu-drawer-close');
    const mobileBackdrop = document.getElementById('stu-drawer-backdrop');

    function setMobileDrawer(open) {
      if (!mobileDrawer) return;
      mobileDrawer.classList.toggle('is-open', open);
      if (mobileBackdrop) mobileBackdrop.classList.toggle('is-open', open);
      if (mobileToggle) mobileToggle.setAttribute('aria-expanded', String(open));
      if (open && mobileClose) mobileClose.focus();
      if (!open && mobileToggle) mobileToggle.focus();
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        setMobileDrawer(!mobileDrawer.classList.contains('is-open'));
      });
    }
    if (mobileClose) {
      mobileClose.addEventListener('click', function () { setMobileDrawer(false); });
    }
    if (mobileBackdrop) {
      mobileBackdrop.addEventListener('click', function () { setMobileDrawer(false); });
    }

    // Shared Info Modal (Profile / Notifications / Guide)
    let modalEl = document.getElementById('tea-info-modal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'tea-info-modal';
      modalEl.className = 'stu-modal hidden';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.setAttribute('aria-labelledby', 'tea-modal-title');
      modalEl.innerHTML =
        '<div class="stu-modal__backdrop" data-modal-close></div>' +
        '<div class="stu-modal__panel">' +
          '<div class="stu-modal__head">' +
            '<h2 id="tea-modal-title" class="stu-modal__title"></h2>' +
            '<button type="button" class="stu-modal__close" data-modal-close aria-label="Đóng hộp thoại">×</button>' +
          '</div>' +
          '<div id="tea-modal-body" class="stu-modal__body"></div>' +
        '</div>';
      document.body.appendChild(modalEl);
    }

    const modalTitle = document.getElementById('tea-modal-title');
    const modalBody = document.getElementById('tea-modal-body');

    function closeModal() {
      modalEl.classList.add('hidden');
    }

    function openModal(title, renderFn) {
      closeAllDropdowns();
      if (mobileDrawer && mobileDrawer.classList.contains('is-open')) setMobileDrawer(false);
      modalTitle.textContent = title;
      modalBody.innerHTML = '';
      renderFn(modalBody);
      modalEl.classList.remove('hidden');
      const closeBtn = modalEl.querySelector('.stu-modal__close');
      if (closeBtn) closeBtn.focus();
    }

    modalEl.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-modal-close')) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        if (!modalEl.classList.contains('hidden')) closeModal();
        if (mobileDrawer && mobileDrawer.classList.contains('is-open')) setMobileDrawer(false);
      }
    });

    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('[data-tea-modal]');
      if (!trigger) return;
      e.preventDefault();
      const kind = trigger.getAttribute('data-tea-modal');

      if (kind === 'notifications') {
        openModal('Thông báo giảng dạy', function (body) {
          const cur = window.GeoStore.getStore();
          const list = cur.notifications || [];
          if (list.length === 0) {
            body.innerHTML = '<p style="color:var(--color-muted);">Chưa có thông báo mới.</p>';
            return;
          }
          list.forEach(function (n) {
            const row = document.createElement('div');
            row.className = 'stu-notif-row';
            row.innerHTML =
              '<p class="stu-notif-row__title">' + window.GeoUI.escapeHtml(n.title) + '</p>' +
              '<p class="stu-notif-row__meta">Ngày ' + window.GeoUI.escapeHtml(n.date) + ' · ' + (n.read ? 'Đã đọc' : 'Mới') + '</p>';
            body.appendChild(row);
            n.read = true;
          });
          window.GeoStore.saveStore(cur);
          updateUnreadBadges(0);
        });
      } else if (kind === 'profile') {
        openModal('Hồ sơ Giáo viên', function (body) {
          const cur = window.GeoStore.getStore();
          const dl = document.createElement('dl');
          dl.className = 'stu-profile-dl';
          [
            ['Họ và tên', teacher.name || 'Giáo viên Địa lí'],
            ['Mã giáo viên', teacher.mssv || 'GV001'],
            ['Email', teacher.email || 'giaovien@geoatlas.edu.vn'],
            ['Lớp phụ trách', teacher.className || '12A3'],
            ['Vai trò', 'Giáo viên Địa lí THPT'],
            ['Học liệu hiện có', (cur.regions || []).length + ' vùng · ' + (cur.lessons || []).length + ' bài giảng'],
            ['Bài tập đang quản lý', (cur.assignments || []).length + ' bài tập']
          ].forEach(function (pair) {
            const dt = document.createElement('dt');
            dt.textContent = pair[0];
            const dd = document.createElement('dd');
            dd.textContent = pair[1];
            dl.appendChild(dt);
            dl.appendChild(dd);
          });
          body.appendChild(dl);
        });
      } else if (kind === 'guide') {
        openModal('Hướng dẫn không gian Giáo viên', function (body) {
          body.innerHTML =
            '<ol class="stu-guide-list">' +
              '<li><strong>Tổng quan:</strong> Theo dõi danh sách học sinh, kết quả Quiz, bài tập sắp đến hạn và tình trạng đồng bộ Mock API.</li>' +
              '<li><strong>Vùng &amp; Địa danh:</strong> Thêm, sửa, xóa vùng địa lí và địa danh gắn tọa độ trực tiếp trên bản đồ Leaflet.</li>' +
              '<li><strong>Lớp bản đồ:</strong> Định nghĩa các lớp chuyên đề (Khí hậu, Địa hình, Dân cư, Kinh tế), tùy chỉnh màu sắc và xem trước Choropleth.</li>' +
              '<li><strong>Bài giảng:</strong> Soạn nội dung bài giảng gắn vùng, địa danh tiêu biểu và lớp bản đồ liên quan.</li>' +
              '<li><strong>Bài tập &amp; Chấm điểm:</strong> Giao bài tập mới theo chương, xem bài nộp của học sinh, chấm điểm và gửi phản hồi tức thì.</li>' +
            '</ol>';
        });
      }
    });
  }

  function updateApiStatusBadge(elId) {
    const el = document.getElementById(elId || 'tea-api-status');
    if (!el || !window.GeoStore) return;
    const online = window.GeoStore.isMockApiOnline();
    el.className = 'tea-api-pill ' + (online ? 'is-online' : 'is-local');
    el.innerHTML =
      '<span class="tea-api-pill__dot" aria-hidden="true"></span>' +
      '<span>' + (online ? 'Mock API :3000 đang kết nối' : 'Lưu cục bộ (LocalStorage)') + '</span>';
  }

  window.TeacherNav = {
    requireTeacherAuth: requireTeacherAuth,
    updateApiStatusBadge: updateApiStatusBadge
  };

  document.addEventListener('DOMContentLoaded', initTeacherNav);
})();
