/* ==========================================================================
   GeoAtlas — Thanh điều hướng Học sinh dùng chung (student-nav.js)
   Tự động render Topbar, Mobile Drawer, kiểm tra đăng nhập (Auth Guard),
   dropdown "Khác", Hồ sơ cá nhân, Thông báo, Hướng dẫn sử dụng & Đăng xuất.
   ========================================================================== */

(function () {
  'use strict';

  const PAGE_BY_KEY = {
    dashboard: 'student-dashboard.html',
    map: 'student-map.html',
    layers: 'student-layers.html',
    quiz: 'student-quiz.html',
    submission: 'student-submission.html',
    grades: 'student-grades.html'
  };

  function buildStudentShellHtml(activeKey, profile) {
    const esc = window.GeoUI ? window.GeoUI.escapeHtml : function (s) { return String(s || ''); };
    const name = esc(profile.name || 'Học sinh');
    const email = esc(profile.email || 'hocsinh@geoatlas.edu.vn');
    const className = esc(profile.className || '12A3');
    const mssv = esc(profile.mssv || '2551271177');
    const initial = esc((profile.name || 'H').trim().charAt(0).toUpperCase());
    const currentHref = PAGE_BY_KEY[activeKey] || 'student-dashboard.html';
    const isMoreActive = activeKey === 'layers' || activeKey === 'quiz';

    function navAttr(key) {
      return activeKey === key ? ' active" aria-current="page' : '';
    }
    function mobCls(key) {
      return activeKey === key ? ' active' : '';
    }

    return '' +
      '<header class="stu-topbar" id="stu-topbar">' +
        '<div class="stu-topbar__inner">' +
          '<div class="stu-topbar__left">' +
            '<a class="brand" href="index.html">' +
              '<span class="brand-mark" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                  '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/>' +
                  '<path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/>' +
                  '<path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>' +
                '</svg>' +
              '</span>' +
              '<span>GeoAtlas</span>' +
            '</a>' +

            '<nav aria-label="Điều hướng học sinh">' +
              '<ul class="stu-nav">' +
                '<li><a class="stu-nav__link' + navAttr('dashboard') + '" data-nav-key="curriculum" href="student-dashboard.html">Giáo trình</a></li>' +
                '<li><a class="stu-nav__link' + navAttr('map') + '" href="student-map.html">Bản đồ</a></li>' +
                '<li><a class="stu-nav__link' + navAttr('submission') + '" href="student-submission.html">Bài tập</a></li>' +
                '<li><a class="stu-nav__link' + navAttr('grades') + '" href="student-grades.html">Điểm</a></li>' +
                '<li class="stu-dropdown">' +
                  '<button type="button" class="stu-nav__btn' + (isMoreActive ? ' active' : '') + '" data-dropdown-toggle="stu-more-menu" aria-expanded="false" aria-haspopup="true">' +
                    '<span>Khác</span>' +
                    '<span class="stu-badge-dot hidden" data-stu-unread aria-label="Thông báo chưa đọc"></span>' +
                    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
                  '</button>' +
                  '<div id="stu-more-menu" class="stu-dropdown__menu" role="menu">' +
                    '<a class="stu-dropdown__item' + navAttr('layers') + '" role="menuitem" href="student-layers.html"><span class="stu-dropdown__item-left">Lớp chồng thông tin</span></a>' +
                    '<a class="stu-dropdown__item' + navAttr('quiz') + '" role="menuitem" href="student-quiz.html"><span class="stu-dropdown__item-left">Quiz ôn tập</span></a>' +
                    '<a class="stu-dropdown__item" role="menuitem" href="student-quiz.html?mode=exam"><span class="stu-dropdown__item-left">Thi trắc nghiệm</span></a>' +
                    '<div class="stu-dropdown__divider"></div>' +
                    '<button type="button" class="stu-dropdown__item" role="menuitem" data-stu-modal="notifications">' +
                      '<span class="stu-dropdown__item-left">Thông báo</span>' +
                      '<span class="stu-badge-dot hidden" data-stu-unread></span>' +
                    '</button>' +
                    '<a class="stu-dropdown__item" role="menuitem" href="student-dashboard.html"><span class="stu-dropdown__item-left">Lớp của tôi</span></a>' +
                    '<button type="button" class="stu-dropdown__item" role="menuitem" data-stu-modal="guide"><span class="stu-dropdown__item-left">Hướng dẫn sử dụng</span></button>' +
                  '</div>' +
                '</li>' +
              '</ul>' +
            '</nav>' +
          '</div>' +

          '<div class="stu-topbar__right">' +
            '<span class="stu-role-pill">Học sinh</span>' +
            '<div class="stu-dropdown">' +
              '<button type="button" class="stu-avatar-btn" data-dropdown-toggle="stu-account-menu" aria-expanded="false" aria-haspopup="true" aria-label="Tài khoản học sinh">' +
                '<span class="stu-avatar-circle" data-stu-initial aria-hidden="true">' + initial + '</span>' +
                '<span class="stu-avatar-name" data-stu-name>' + name + '</span>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
              '</button>' +
              '<div id="stu-account-menu" class="stu-dropdown__menu stu-dropdown__menu--right" role="menu">' +
                '<div class="stu-account-head">' +
                  '<p class="stu-account-head__name" data-stu-name>' + name + '</p>' +
                  '<p class="stu-account-head__meta" data-stu-email>' + email + '</p>' +
                  '<p class="stu-account-head__meta" data-stu-class>Lớp ' + className + ' · MSSV ' + mssv + '</p>' +
                '</div>' +
                '<button type="button" class="stu-dropdown__item" role="menuitem" data-stu-modal="profile">Hồ sơ cá nhân</button>' +
                '<div class="stu-dropdown__divider"></div>' +
                '<div class="stu-role-switch-wrap">' +
                  '<label for="role-switcher-select">Chuyển không gian</label>' +
                  '<select id="role-switcher-select" class="form-control">' +
                    '<option value="' + currentHref + '" selected>Học sinh (' + className + ')</option>' +
                    '<option value="index.html">Trang chủ (Khách)</option>' +
                  '</select>' +
                '</div>' +
                '<div class="stu-dropdown__divider"></div>' +
                '<button type="button" class="stu-dropdown__item" role="menuitem" data-stu-logout="true" style="color:var(--color-danger);">Đăng xuất</button>' +
              '</div>' +
            '</div>' +

            '<button type="button" id="menu-toggle" class="menu-toggle" aria-expanded="false" aria-controls="stu-mobile-drawer" aria-label="Mở menu">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
                '<path d="M4 6h16M4 12h16M4 18h16"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +

      '<div id="stu-drawer-backdrop" class="stu-drawer-backdrop" aria-hidden="true"></div>' +
      '<aside id="stu-mobile-drawer" class="stu-mobile-drawer" aria-label="Menu Học sinh di động">' +
        '<div class="stu-mobile-drawer__head">' +
          '<strong style="font-family:var(--ui-display); font-style:italic;">Không gian Học sinh</strong>' +
          '<button type="button" id="stu-drawer-close" class="stu-mobile-drawer__close" aria-label="Đóng menu">×</button>' +
        '</div>' +
        '<a class="stu-dropdown__item' + mobCls('dashboard') + '" href="student-dashboard.html">Giáo trình &amp; Học tập</a>' +
        '<a class="stu-dropdown__item' + mobCls('map') + '" href="student-map.html">Bản đồ tương tác</a>' +
        '<a class="stu-dropdown__item' + mobCls('layers') + '" href="student-layers.html">Lớp chồng thông tin</a>' +
        '<a class="stu-dropdown__item' + mobCls('quiz') + '" href="student-quiz.html">Quiz ôn tập</a>' +
        '<a class="stu-dropdown__item' + mobCls('submission') + '" href="student-submission.html">Bài tập</a>' +
        '<a class="stu-dropdown__item' + mobCls('grades') + '" href="student-grades.html">Điểm quá trình</a>' +
        '<div class="stu-dropdown__divider"></div>' +
        '<button type="button" class="stu-dropdown__item" data-stu-modal="notifications">Thông báo</button>' +
        '<button type="button" class="stu-dropdown__item" data-stu-modal="profile">Hồ sơ cá nhân</button>' +
        '<button type="button" class="stu-dropdown__item" data-stu-modal="guide">Hướng dẫn sử dụng</button>' +
        '<button type="button" class="stu-dropdown__item" data-stu-logout="true" style="color:var(--color-danger);">Đăng xuất</button>' +
      '</aside>';
  }

  function getAuthenticatedUser() {
    try {
      const raw = localStorage.getItem('geoatlas_current_user');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) return parsed;
      }
    } catch (e) {}
    return null;
  }

  function initStudentNav() {
    const mountEl = document.getElementById('stu-nav-mount');
    let header = document.getElementById('stu-topbar');
    if (!mountEl && !header) return;

    // Bắt buộc đăng nhập thực sự (có phiên trong geoatlas_current_user) mới được vào không gian Học sinh
    const currentUser = getAuthenticatedUser();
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

    // Tự động render Topbar + Mobile Drawer nếu trang dùng mount dùng chung
    if (mountEl) {
      const activeKey = mountEl.getAttribute('data-active-nav') || 'dashboard';
      mountEl.insertAdjacentHTML('afterend', buildStudentShellHtml(activeKey, profile));
      mountEl.remove();
      header = document.getElementById('stu-topbar');
    }
    if (!header) return;

    const notifications = (store && Array.isArray(store.notifications)) ? store.notifications : [];
    const unreadCount = notifications.filter(function (n) { return !n.read; }).length;

    // Cập nhật thông tin người dùng (hỗ trợ cả trang render động và HTML tĩnh)
    header.querySelectorAll('[data-stu-name]').forEach(function (el) { el.textContent = profile.name; });
    header.querySelectorAll('[data-stu-email]').forEach(function (el) { el.textContent = profile.email; });
    header.querySelectorAll('[data-stu-class]').forEach(function (el) {
      el.textContent = 'Lớp ' + (profile.className || '12A3') + ' · MSSV ' + (profile.mssv || '2551271177');
    });
    const initial = profile.name ? profile.name.trim().charAt(0).toUpperCase() : 'H';
    header.querySelectorAll('[data-stu-initial]').forEach(function (el) { el.textContent = initial; });

    // Gắn sự kiện Đăng xuất & Chuyển không gian
    document.querySelectorAll('[data-stu-logout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.GeoAuth) window.GeoAuth.logout('register.html?tab=login');
        else window.location.href = 'register.html?tab=login';
      });
    });

    const roleSelect = document.getElementById('role-switcher-select');
    if (roleSelect && !roleSelect.dataset.bound) {
      roleSelect.dataset.bound = '1';
      roleSelect.addEventListener('change', function (e) {
        if (e.target.value) window.location.href = e.target.value;
      });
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
      if (!e.target.closest('.stu-dropdown')) closeAllDropdowns();
    });

    // Mobile drawer + backdrop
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
    if (mobileClose) mobileClose.addEventListener('click', function () { setMobileDrawer(false); });
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', function () { setMobileDrawer(false); });

    // Modal Thông báo, Hồ sơ cá nhân, Hướng dẫn sử dụng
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

    function closeModal() { modalEl.classList.add('hidden'); }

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
              '<li><strong>Học tập &amp; Bản đồ:</strong> Nhấp vào từng vùng trên bản đồ Việt Nam hoặc bật chế độ Trực quan 34 tỉnh/thành (2025) để xem ảnh vệ tinh, địa hình và lưu địa danh yêu thích.</li>' +
              '<li><strong>Lớp chồng thông tin:</strong> Chọn từng lớp chuyên đề (Dân cư, Khí hậu, Địa hình, Kinh tế), tra cứu bảng 7 vùng và so sánh 2 vùng bằng biểu đồ.</li>' +
              '<li><strong>Quiz ôn tập:</strong> Chọn chủ đề/vùng, trả lời câu hỏi kèm bản đồ hoặc hình ảnh minh họa, xem giải thích ngay và ôn lại các câu sai.</li>' +
              '<li><strong>Bài tập &amp; Điểm:</strong> Theo dõi hạn nộp bài theo 3 chương và xem điểm quá trình (30% chuyên cần + 70% Quiz).</li>' +
            '</ol>';
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initStudentNav);
})();
