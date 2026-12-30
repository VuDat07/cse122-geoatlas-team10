/* ==========================================================================
   GeoAtlas — Thanh điều hướng Học sinh (ui-v2 editorial + bố cục KTZSmartLMS)
   Hỗ trợ menu ngang, dropdown "Khác", Hồ sơ cá nhân, Thông báo, Hướng dẫn sử dụng,
   Role Switcher và menu di động có nút đóng + backdrop.
   ========================================================================== */

(function () {
  'use strict';

  function initStudentNav() {
    const header = document.getElementById('stu-topbar');
    if (!header) return;

    // Bắt buộc đăng nhập trước khi vào không gian Học sinh
    const currentUser = window.GeoAuth ? window.GeoAuth.getCurrentUser() : null;
    if (!currentUser) {
      window.location.replace('register.html?tab=login');
      return;
    }
    if (currentUser.role && currentUser.role !== 'student') {
      const target = window.GeoAuth && window.GeoAuth.getDefaultRedirect
        ? window.GeoAuth.getDefaultRedirect(currentUser.role)
        : 'register.html?tab=login';
      window.location.replace(target);
      return;
    }

    const store = window.GeoStore ? window.GeoStore.getStore() : null;
    const profile = currentUser;
    const notifications = (store && Array.isArray(store.notifications)) ? store.notifications : [];
    const unreadCount = notifications.filter(function (n) { return !n.read; }).length;

    // Update user name / initials / unread badge
    const nameEls = header.querySelectorAll('[data-stu-name]');
    nameEls.forEach(function (el) { el.textContent = profile.name; });

    const emailEls = header.querySelectorAll('[data-stu-email]');
    emailEls.forEach(function (el) { el.textContent = profile.email; });

    const classEls = header.querySelectorAll('[data-stu-class]');
    classEls.forEach(function (el) { el.textContent = 'Lớp ' + (profile.className || '12A3') + ' · MSSV ' + (profile.mssv || '2551271177'); });

    const avatarEls = header.querySelectorAll('[data-stu-initial]');
    const initial = profile.name ? profile.name.trim().charAt(0).toUpperCase() : 'L';
    avatarEls.forEach(function (el) { el.textContent = initial; });

    // Inject "Đăng xuất" button in account dropdown & mobile drawer
    const accountMenu = document.getElementById('stu-account-menu');
    if (accountMenu && !accountMenu.querySelector('[data-stu-logout]')) {
      const div = document.createElement('div');
      div.className = 'stu-dropdown__divider';
      const logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'stu-dropdown__item';
      logoutBtn.setAttribute('role', 'menuitem');
      logoutBtn.setAttribute('data-stu-logout', 'true');
      logoutBtn.style.color = 'var(--color-danger)';
      logoutBtn.textContent = 'Đăng xuất';
      logoutBtn.addEventListener('click', function () {
        if (window.GeoAuth) window.GeoAuth.logout('register.html?tab=login');
        else window.location.href = 'register.html?tab=login';
      });
      accountMenu.appendChild(div);
      accountMenu.appendChild(logoutBtn);
    }

    const mobileDrawerEl = document.getElementById('stu-mobile-drawer');
    if (mobileDrawerEl && !mobileDrawerEl.querySelector('[data-stu-logout]')) {
      const mLogout = document.createElement('button');
      mLogout.type = 'button';
      mLogout.className = 'stu-dropdown__item';
      mLogout.setAttribute('data-stu-logout', 'true');
      mLogout.style.color = 'var(--color-danger)';
      mLogout.textContent = 'Đăng xuất';
      mLogout.addEventListener('click', function () {
        if (window.GeoAuth) window.GeoAuth.logout('register.html?tab=login');
        else window.location.href = 'register.html?tab=login';
      });
      mobileDrawerEl.appendChild(mLogout);
    }

    function updateUnreadBadges(count) {
      document.querySelectorAll('[data-stu-unread]').forEach(function (badge) {
        if (count > 0) {
          badge.textContent = String(count);
          badge.classList.remove('hidden');
        } else {
          badge.classList.add('hidden');
        }
      });
    }
    updateUnreadBadges(unreadCount);

    // Sync active state between Giáo trình & Điểm on student-dashboard.html
    function syncDashboardHashNav() {
      const currLink = header.querySelector('[data-nav-key="curriculum"]');
      const gradesLink = header.querySelector('[data-nav-key="grades"]');
      if (!currLink || !gradesLink) return;
      const isGrades = window.location.hash === '#diem-qua-trinh';
      currLink.classList.toggle('active', !isGrades);
      gradesLink.classList.toggle('active', isGrades);
      if (isGrades) {
        currLink.removeAttribute('aria-current');
        gradesLink.setAttribute('aria-current', 'page');
      } else {
        gradesLink.removeAttribute('aria-current');
        currLink.setAttribute('aria-current', 'page');
      }
    }
    syncDashboardHashNav();
    window.addEventListener('hashchange', syncDashboardHashNav);

    // Dropdown toggles ("Khác" & "Tài khoản")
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

    // Mobile drawer with backdrop + close button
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

    // Lightweight modal helper for Thông báo, Hồ sơ cá nhân, Hướng dẫn sử dụng
    let modalEl = document.getElementById('stu-info-modal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'stu-info-modal';
      modalEl.className = 'stu-modal hidden';
      modalEl.setAttribute('role', 'dialog');
      modalEl.setAttribute('aria-modal', 'true');
      modalEl.setAttribute('aria-labelledby', 'stu-modal-title');
      modalEl.innerHTML =
        '<div class="stu-modal__backdrop" data-modal-close></div>' +
        '<div class="stu-modal__panel">' +
          '<div class="stu-modal__head">' +
            '<h2 id="stu-modal-title" class="stu-modal__title"></h2>' +
            '<button type="button" class="stu-modal__close" data-modal-close aria-label="Đóng hộp thoại">×</button>' +
          '</div>' +
          '<div id="stu-modal-body" class="stu-modal__body"></div>' +
        '</div>';
      document.body.appendChild(modalEl);
    }

    const modalTitle = document.getElementById('stu-modal-title');
    const modalBody = document.getElementById('stu-modal-body');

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

    // Wire action triggers
    document.addEventListener('click', function (e) {
      const trigger = e.target.closest('[data-stu-modal]');
      if (!trigger) return;
      e.preventDefault();
      const kind = trigger.getAttribute('data-stu-modal');

      if (kind === 'notifications') {
        openModal('Thông báo lớp học', function (body) {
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
        openModal('Hồ sơ cá nhân', function (body) {
          const cur = window.GeoStore.getStore();
          const p = (window.GeoAuth && window.GeoAuth.getCurrentUser()) || cur.profile;
          const dl = document.createElement('dl');
          dl.className = 'stu-profile-dl';
          [
            ['Họ và tên', p.name],
            ['Mã sinh viên / học sinh', p.mssv || '2551271177'],
            ['Email', p.email],
            ['Lớp', p.className || '12A3'],
            ['Vai trò', 'Học sinh (THPT)'],
            ['Địa danh đã lưu', (cur.favorites || []).length + ' địa danh'],
            ['Ghi chú AI đã lưu', (cur.notes || []).length + ' ghi chú']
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
        openModal('Hướng dẫn sử dụng GeoAtlas', function (body) {
          body.innerHTML =
            '<ol class="stu-guide-list">' +
              '<li><strong>Học tập &amp; Bản đồ:</strong> Nhấp vào từng vùng trên bản đồ Việt Nam hoặc chọn từ thanh vùng để phóng to, bật ranh giới 34 tỉnh/thành (2025) và lưu địa danh yêu thích.</li>' +
              '<li><strong>Lớp chồng thông tin:</strong> Chọn từng lớp chuyên đề (Dân cư, Khí hậu, Địa hình, Kinh tế), điều chỉnh độ mờ và bật chế độ so sánh 2 vùng bằng biểu đồ.</li>' +
              '<li><strong>Quiz ôn tập:</strong> Chọn chủ đề/vùng, trả lời câu hỏi kèm bản đồ hoặc hình ảnh minh họa, xem giải thích ngay và ôn lại các câu sai.</li>' +
              '<li><strong>Bài tập &amp; Điểm:</strong> Theo dõi hạn nộp bài, nộp bài có xác nhận trước khi gửi và xem lịch sử điểm trên bảng điểm quá trình.</li>' +
            '</ol>';
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initStudentNav);
})();
