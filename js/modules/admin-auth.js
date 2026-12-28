/* ==========================================================================
   GeoAtlas — Đăng nhập & Quên mật khẩu (SV3 - Đạt)
   Hỗ trợ đăng nhập vào Admin (và kiểm tra tài khoản từ AdminStore)
   ========================================================================== */

(function () {
  'use strict';

  function setError(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.add('is-invalid');
    if (err) err.textContent = msg;
  }

  function clearError(id) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.remove('is-invalid');
    if (err) err.textContent = '';
  }

  function showBanner(elId, msg, isError) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = msg;
    el.className = 'stu-form-banner ' + (isError ? 'stu-form-banner--error' : 'stu-form-banner--success');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      ['login-email', 'login-password'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.addEventListener('input', function () { clearError(id); });
      });

      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        ['login-email', 'login-password'].forEach(clearError);

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        let valid = true;
        if (!email || !emailRegex.test(email)) {
          setError('login-email', 'Vui lòng nhập email hợp lệ (ví dụ: dat.admin@geoatlas.edu.vn).');
          valid = false;
        }
        if (!password || password.length < 6) {
          setError('login-password', 'Mật khẩu phải có ít nhất 6 ký tự.');
          valid = false;
        }
        if (!valid) {
          showBanner('login-banner', 'Vui lòng kiểm tra lại thông tin đăng nhập.', true);
          return;
        }

        const btn = document.getElementById('btn-login-submit');
        btn.disabled = true;
        btn.textContent = 'Đang xác thực...';

        setTimeout(function () {
          const store = window.AdminStore ? window.AdminStore.getStore() : { users: [] };
          const found = (store.users || []).find(function (u) {
            return u.email.toLowerCase() === email.toLowerCase();
          });

          if (found && found.status === 'Locked') {
            btn.disabled = false;
            btn.textContent = 'Đăng nhập';
            showBanner('login-banner', 'Tài khoản này đang bị khóa. Vui lòng liên hệ Quản trị viên.', true);
            return;
          }

          if (found && found.status === 'Pending') {
            btn.disabled = false;
            btn.textContent = 'Đăng nhập';
            showBanner('login-banner', 'Tài khoản đang chờ Quản trị viên phê duyệt.', true);
            return;
          }

          if (found && found.role !== 'admin') {
            window.location.href = '403.html';
            return;
          }

          showBanner('login-banner', 'Đăng nhập Quản trị viên thành công! Đang chuyển hướng...', false);
          if (window.GeoUI) window.GeoUI.showToast('Đăng nhập thành công.', 'success');
          setTimeout(function () {
            window.location.href = 'admin-dashboard.html';
          }, 350);
        }, 250);
      });
    }

    const forgotForm = document.getElementById('forgot-form');
    if (forgotForm) {
      const emailInput = document.getElementById('forgot-email');
      if (emailInput) emailInput.addEventListener('input', function () { clearError('forgot-email'); });

      forgotForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearError('forgot-email');
        const email = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email || !emailRegex.test(email)) {
          setError('forgot-email', 'Vui lòng nhập email đã đăng ký.');
          showBanner('forgot-banner', 'Email không hợp lệ.', true);
          return;
        }

        const btn = document.getElementById('btn-forgot-submit');
        btn.disabled = true;
        btn.textContent = 'Đang gửi...';

        setTimeout(function () {
          btn.disabled = false;
          btn.textContent = 'Gửi yêu cầu khôi phục';
          showBanner(
            'forgot-banner',
            'Đã gửi hướng dẫn đặt lại mật khẩu tới ' + email + ' (mô phỏng).',
            false
          );
          if (window.GeoUI) window.GeoUI.showToast('Đã gửi yêu cầu khôi phục mật khẩu.', 'success');
        }, 250);
      });
    }
  });
})();
