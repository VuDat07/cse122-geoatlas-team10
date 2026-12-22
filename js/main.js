/* ==========================================================================
   GeoAtlas — Điều hướng chung, Role Switcher, Accessibility & Helpers
   Phụ trách Trục chéo 1: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' is-' + type : '');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 3200);
  }

  function initNavigation() {
    const toggleBtn = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu') || document.getElementById('sidebar-menu');

    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener('click', function () {
        const isOpen = navMenu.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // Phím Esc đóng drawer/menu trên di động (A11y)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navMenu && navMenu.classList.contains('is-open')) {
        navMenu.classList.remove('is-open');
        if (toggleBtn) {
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.focus();
        }
      }
    });

    // Role Switcher phục vụ demo chuyển vai trò nhanh
    const roleSelect = document.getElementById('role-switcher-select');
    if (roleSelect) {
      roleSelect.addEventListener('change', function (e) {
        const target = e.target.value;
        if (target) {
          window.location.href = target;
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initNavigation);

  window.GeoUI = {
    escapeHtml: escapeHtml,
    showToast: showToast
  };
})();
