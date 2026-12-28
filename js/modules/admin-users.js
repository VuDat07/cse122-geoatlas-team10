/* ==========================================================================
   GeoAtlas — Logic Quản lý người dùng (UI-V2) — Đạt (SV3)
   Tìm kiếm không dấu, lọc, CRUD, xác nhận Khóa/Xóa, Xuất CSV, Phân trang
   ========================================================================== */

(function () {
  'use strict';

  let pendingAction = null;
  let currentPage = 1;
  const PAGE_SIZE = 6;
  const selectedIds = new Set();

  function roleLabel(role) {
    if (role === 'admin') return 'Quản trị viên';
    if (role === 'teacher') return 'Giáo viên';
    return 'Học sinh';
  }

  function statusBadge(status) {
    if (status === 'Active') return '<span class="stu-badge stu-badge--success">Hoạt động</span>';
    if (status === 'Pending') return '<span class="stu-badge stu-badge--pending">Chờ duyệt</span>';
    return '<span class="stu-badge stu-badge--danger">Bị khóa</span>';
  }

  function showBanner(msg, type) {
    const el = document.getElementById('users-banner');
    if (!el) return;
    el.textContent = msg;
    el.className = 'stu-form-banner ' + (type === 'error' ? 'stu-form-banner--error' : 'stu-form-banner--success');
  }

  function setListState(state) {
    document.getElementById('users-loading').classList.toggle('hidden', state !== 'loading');
    document.getElementById('users-empty').classList.toggle('hidden', state !== 'empty');
    document.getElementById('users-table-section').classList.toggle('hidden', state !== 'normal');
  }

  function updateStatStrip(users) {
    document.getElementById('stat-users-total').textContent = String(users.length);
    document.getElementById('stat-users-active').textContent = String(users.filter(function (u) { return u.status === 'Active'; }).length);
    document.getElementById('stat-users-pending').textContent = String(users.filter(function (u) { return u.status === 'Pending'; }).length);
    document.getElementById('stat-users-locked').textContent = String(users.filter(function (u) { return u.status === 'Locked'; }).length);
  }

  function getFilteredUsers(users) {
    const norm = window.AdminStore.normalizeVi;
    const keyword = norm(document.getElementById('filter-search').value || '');
    const roleFilter = document.getElementById('filter-role').value;
    const statusFilter = document.getElementById('filter-status').value;

    return users.filter(function (u) {
      const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchStatus = statusFilter === 'ALL' || u.status === statusFilter;
      const haystack = norm(u.name + ' ' + u.email + ' ' + (u.className || ''));
      const matchKeyword = !keyword || haystack.includes(keyword);
      return matchRole && matchStatus && matchKeyword;
    });
  }

  function updateBulkBar() {
    const bar = document.getElementById('bulk-action-bar');
    const countEl = document.getElementById('bulk-selected-count');
    if (!bar || !countEl) return;
    if (selectedIds.size === 0) {
      bar.classList.add('hidden');
    } else {
      bar.classList.remove('hidden');
      countEl.textContent = 'Đã chọn ' + selectedIds.size + ' tài khoản';
    }
  }

  function renderUsersTable() {
    const store = window.AdminStore.getStore();
    const allUsers = store.users || [];
    updateStatStrip(allUsers);

    const filtered = getFilteredUsers(allUsers);
    document.getElementById('users-summary').textContent =
      'Hiển thị ' + filtered.length + ' / ' + allUsers.length + ' tài khoản.';

    if (filtered.length === 0) {
      selectedIds.clear();
      updateBulkBar();
      setListState('empty');
      return;
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const startIdx = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = pageItems.map(function (u) {
      const lockLabel = u.status === 'Locked' ? 'Mở khóa' : 'Khóa';
      const approveBtn = u.status === 'Pending'
        ? '<button type="button" class="btn btn-primary btn-sm" data-action="approve" data-id="' + u.id + '">Duyệt</button>'
        : '';
      const checkedAttr = selectedIds.has(u.id) ? ' checked' : '';

      return (
        '<tr>' +
        '<td><input type="checkbox" class="user-row-check" data-id="' + u.id + '" aria-label="Chọn ' + window.GeoUI.escapeHtml(u.name) + '"' + checkedAttr + '></td>' +
        '<td><strong>' + window.GeoUI.escapeHtml(u.name) + '</strong></td>' +
        '<td style="font-family:var(--ui-mono); font-size:0.8rem;">' + window.GeoUI.escapeHtml(u.email) + '</td>' +
        '<td>' + window.GeoUI.escapeHtml(roleLabel(u.role)) + '</td>' +
        '<td>' + window.GeoUI.escapeHtml(u.className || '—') + '</td>' +
        '<td>' + statusBadge(u.status) + '</td>' +
        '<td style="white-space:nowrap; font-family:var(--ui-mono); font-size:0.78rem; color:var(--color-muted);">' + window.GeoUI.escapeHtml(u.createdAt || '—') + '</td>' +
        '<td>' +
        '<div class="table-actions">' +
        approveBtn +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="' + u.id + '">Sửa</button>' +
        '<button type="button" class="btn btn-outline btn-sm" data-action="toggle-lock" data-id="' + u.id + '">' + lockLabel + '</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="' + u.id + '">Xóa</button>' +
        '</div>' +
        '</td>' +
        '</tr>'
      );
    }).join('');

    const selectAllEl = document.getElementById('select-all-users');
    if (selectAllEl) {
      selectAllEl.checked = pageItems.length > 0 && pageItems.every(function (u) { return selectedIds.has(u.id); });
    }

    document.getElementById('users-pagination-info').textContent =
      'Hiển thị ' + (startIdx + 1) + '–' + (startIdx + pageItems.length) + ' trong tổng số ' + filtered.length + ' tài khoản';
    document.getElementById('page-indicator').textContent = 'Trang ' + currentPage + ' / ' + totalPages;
    document.getElementById('btn-prev-page').disabled = currentPage <= 1;
    document.getElementById('btn-next-page').disabled = currentPage >= totalPages;

    updateBulkBar();
    setListState('normal');
  }

  function clearFieldError(id) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.remove('is-invalid');
    if (err) err.textContent = '';
  }

  function setFieldError(id, msg) {
    const input = document.getElementById(id);
    const err = document.getElementById('err-' + id);
    if (input) input.classList.add('is-invalid');
    if (err) err.textContent = msg;
  }

  function openUserModal(user) {
    ['user-name', 'user-email', 'user-class'].forEach(clearFieldError);
    const titleEl = document.getElementById('user-modal-title');
    if (user) {
      titleEl.textContent = 'Cập nhật tài khoản';
      document.getElementById('user-id').value = String(user.id);
      document.getElementById('user-name').value = user.name;
      document.getElementById('user-email').value = user.email;
      document.getElementById('user-role').value = user.role;
      document.getElementById('user-status').value = user.status;
      document.getElementById('user-class').value = user.className || '';
    } else {
      titleEl.textContent = 'Thêm tài khoản mới';
      document.getElementById('user-id').value = '';
      document.getElementById('user-name').value = '';
      document.getElementById('user-email').value = '';
      document.getElementById('user-role').value = 'student';
      document.getElementById('user-status').value = 'Active';
      document.getElementById('user-class').value = '';
    }
    document.getElementById('user-modal-backdrop').classList.remove('hidden');
    document.getElementById('user-name').focus();
  }

  function closeUserModal() {
    document.getElementById('user-modal-backdrop').classList.add('hidden');
  }

  function openConfirmModal(title, desc, btnLabel, btnClass, onConfirm) {
    pendingAction = onConfirm;
    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-desc').textContent = desc;
    const okBtn = document.getElementById('btn-ok-confirm');
    okBtn.textContent = btnLabel;
    okBtn.className = 'btn ' + btnClass;
    document.getElementById('confirm-modal-backdrop').classList.remove('hidden');
    okBtn.focus();
  }

  function closeConfirmModal() {
    pendingAction = null;
    document.getElementById('confirm-modal-backdrop').classList.add('hidden');
  }

  function validateUserForm(editingId, name, email, className) {
    ['user-name', 'user-email', 'user-class'].forEach(clearFieldError);
    let isValid = true;

    if (!name || name.length < 2) {
      setFieldError('user-name', 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setFieldError('user-email', 'Email không đúng định dạng (ví dụ: ten@geoatlas.edu.vn).');
      isValid = false;
    } else {
      const store = window.AdminStore.getStore();
      const dup = store.users.some(function (u) {
        return u.email.toLowerCase() === email.toLowerCase() && String(u.id) !== String(editingId || '');
      });
      if (dup) {
        setFieldError('user-email', 'Email này đã tồn tại trong hệ thống.');
        isValid = false;
      }
    }

    if (!className) {
      setFieldError('user-class', 'Vui lòng nhập lớp hoặc đơn vị công tác.');
      isValid = false;
    }

    return isValid;
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const editingId = document.getElementById('user-id').value.trim();
    const name = document.getElementById('user-name').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const role = document.getElementById('user-role').value;
    const status = document.getElementById('user-status').value;
    const className = document.getElementById('user-class').value.trim();

    if (!validateUserForm(editingId, name, email, className)) {
      window.GeoUI.showToast('Vui lòng kiểm tra lại các trường báo đỏ.', 'error');
      return;
    }

    const submitBtn = document.getElementById('btn-submit-user');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Đang lưu...';

    setTimeout(function () {
      const store = window.AdminStore.getStore();
      if (editingId) {
        const idx = store.users.findIndex(function (u) { return String(u.id) === editingId; });
        if (idx !== -1) {
          store.users[idx] = Object.assign({}, store.users[idx], {
            name: name,
            email: email,
            role: role,
            status: status,
            className: className
          });
          window.AdminStore.saveStore(store);
          window.AdminStore.pushResource('users', 'PUT', store.users[idx].id, store.users[idx]);
          window.AdminStore.logActivity('Quản trị viên', 'Cập nhật tài khoản ' + name, email, 'info');
          showBanner('Đã cập nhật thông tin tài khoản "' + name + '".', 'success');
          window.GeoUI.showToast('Đã cập nhật tài khoản thành công.', 'success');
        }
      } else {
        const nextId = store.users.reduce(function (m, u) { return Math.max(m, Number(u.id) || 0); }, 0) + 1;
        const newUser = {
          id: nextId,
          name: name,
          email: email,
          role: role,
          className: className,
          status: status,
          createdAt: new Date().toISOString().slice(0, 10)
        };
        store.users.unshift(newUser);
        window.AdminStore.saveStore(store);
        window.AdminStore.pushResource('users', 'POST', null, newUser);
        window.AdminStore.logActivity('Quản trị viên', 'Tạo tài khoản mới (' + roleLabel(role) + ')', email, 'success');
        showBanner('Đã thêm tài khoản mới "' + name + '".', 'success');
        window.GeoUI.showToast('Đã tạo tài khoản mới thành công.', 'success');
      }

      submitBtn.disabled = false;
      submitBtn.textContent = 'Lưu tài khoản';
      closeUserModal();
      renderUsersTable();
    }, 200);
  }

  function handleTableClick(e) {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-action');
    const id = Number(btn.getAttribute('data-id'));
    const store = window.AdminStore.getStore();
    const user = store.users.find(function (u) { return Number(u.id) === id; });
    if (!user) return;

    if (action === 'edit') {
      openUserModal(user);
      return;
    }

    if (action === 'approve') {
      user.status = 'Active';
      window.AdminStore.saveStore(store);
      if (window.GeoAuth && typeof window.GeoAuth.setUserStatus === 'function') {
        window.GeoAuth.setUserStatus(user.id, 'Active');
      }
      window.AdminStore.pushResource('users', 'PATCH', user.id, { status: 'Active' });
      window.AdminStore.logActivity('Quản trị viên', 'Phê duyệt tài khoản', user.email, 'success');
      showBanner('Đã phê duyệt tài khoản "' + user.name + '".', 'success');
      window.GeoUI.showToast('Đã duyệt tài khoản ' + user.name + '.', 'success');
      renderUsersTable();
      return;
    }

    const activeAdmins = store.users.filter(function (u) {
      return u.role === 'admin' && u.status === 'Active';
    });

    if (action === 'toggle-lock') {
      if (user.role === 'admin' && user.status === 'Active' && activeAdmins.length <= 1) {
        showBanner('Không thể khóa quản trị viên hoạt động cuối cùng.', 'error');
        window.GeoUI.showToast('Không thể khóa quản trị viên cuối cùng.', 'error');
        return;
      }

      const willLock = user.status !== 'Locked';
      openConfirmModal(
        willLock ? 'Xác nhận khóa tài khoản' : 'Xác nhận mở khóa tài khoản',
        willLock
          ? 'Bạn có chắc muốn khóa tài khoản "' + user.name + '" (' + user.email + ')? Người dùng sẽ không thể đăng nhập.'
          : 'Bạn có chắc muốn kích hoạt lại tài khoản "' + user.name + '"?',
        willLock ? 'Khóa tài khoản' : 'Mở khóa',
        willLock ? 'btn-danger' : 'btn-primary',
        function () {
          const fresh = window.AdminStore.getStore();
          const target = fresh.users.find(function (u) { return Number(u.id) === id; });
          if (!target) return;
          target.status = willLock ? 'Locked' : 'Active';
          window.AdminStore.saveStore(fresh);
          if (window.GeoAuth && typeof window.GeoAuth.setUserStatus === 'function') {
            window.GeoAuth.setUserStatus(target.id, target.status);
          }
          window.AdminStore.pushResource('users', 'PATCH', target.id, { status: target.status });
          const verb = willLock ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
          window.AdminStore.logActivity('Quản trị viên', verb, target.email, willLock ? 'danger' : 'success');
          showBanner(verb + ' "' + target.name + '" thành công.', 'success');
          window.GeoUI.showToast(verb + ' thành công.', 'success');
          renderUsersTable();
        }
      );
      return;
    }

    if (action === 'delete') {
      if (user.role === 'admin' && user.status === 'Active' && activeAdmins.length <= 1) {
        showBanner('Không thể xóa quản trị viên hoạt động cuối cùng.', 'error');
        window.GeoUI.showToast('Không thể xóa quản trị viên cuối cùng.', 'error');
        return;
      }

      openConfirmModal(
        'Xác nhận xóa tài khoản',
        'Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản "' + user.name + '" (' + user.email + ')?',
        'Xóa vĩnh viễn',
        'btn-danger',
        function () {
          const fresh = window.AdminStore.getStore();
          fresh.users = fresh.users.filter(function (u) { return Number(u.id) !== id; });
          window.AdminStore.saveStore(fresh);
          window.AdminStore.pushResource('users', 'DELETE', id, null);
          window.AdminStore.logActivity('Quản trị viên', 'Xóa tài khoản ' + user.name, user.email, 'danger');
          showBanner('Đã xóa tài khoản "' + user.name + '".', 'success');
          window.GeoUI.showToast('Đã xóa tài khoản.', 'success');
          renderUsersTable();
        }
      );
    }
  }

  function exportFilteredCsv() {
    const store = window.AdminStore.getStore();
    const filtered = getFilteredUsers(store.users || []);
    if (filtered.length === 0) {
      window.GeoUI.showToast('Không có dữ liệu để xuất CSV.', 'error');
      return;
    }
    const csvEscape = function (val) { return '"' + String(val || '').replace(/"/g, '""') + '"'; };
    const header = ['ID', 'Họ và tên', 'Email', 'Vai trò', 'Lớp / Đơn vị', 'Trạng thái', 'Ngày tạo'];
    const lines = [header.map(csvEscape).join(',')].concat(
      filtered.map(function (u) {
        return [u.id, u.name, u.email, roleLabel(u.role), u.className || '', u.status, u.createdAt || ''].map(csvEscape).join(',');
      })
    );
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'geoatlas-users.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    window.GeoUI.showToast('Đã xuất ' + filtered.length + ' tài khoản ra tệp CSV.', 'success');
  }

  function resetFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-role').value = 'ALL';
    document.getElementById('filter-status').value = 'ALL';
    currentPage = 1;
    renderUsersTable();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get('status');
    if (statusParam && ['Active', 'Pending', 'Locked'].includes(statusParam)) {
      document.getElementById('filter-status').value = statusParam;
    }

    setListState('loading');
    setTimeout(renderUsersTable, 180);

    ['user-name', 'user-email', 'user-class'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () { clearFieldError(id); });
    });

    document.getElementById('filter-search').addEventListener('input', function () { currentPage = 1; renderUsersTable(); });
    document.getElementById('filter-role').addEventListener('change', function () { currentPage = 1; renderUsersTable(); });
    document.getElementById('filter-status').addEventListener('change', function () { currentPage = 1; renderUsersTable(); });
    document.getElementById('btn-reset-filters').addEventListener('click', resetFilters);
    document.getElementById('btn-empty-reset').addEventListener('click', resetFilters);
    document.getElementById('btn-export-csv').addEventListener('click', exportFilteredCsv);

    document.getElementById('btn-prev-page').addEventListener('click', function () {
      if (currentPage > 1) { currentPage -= 1; renderUsersTable(); }
    });
    document.getElementById('btn-next-page').addEventListener('click', function () {
      currentPage += 1;
      renderUsersTable();
    });

    document.getElementById('select-all-users').addEventListener('change', function (e) {
      const checked = e.target.checked;
      document.querySelectorAll('.user-row-check').forEach(function (cb) {
        const id = Number(cb.getAttribute('data-id'));
        cb.checked = checked;
        if (checked) selectedIds.add(id);
        else selectedIds.delete(id);
      });
      updateBulkBar();
    });

    document.getElementById('users-tbody').addEventListener('change', function (e) {
      if (!e.target.classList.contains('user-row-check')) return;
      const id = Number(e.target.getAttribute('data-id'));
      if (e.target.checked) selectedIds.add(id);
      else selectedIds.delete(id);
      updateBulkBar();
    });

    document.getElementById('btn-bulk-clear').addEventListener('click', function () {
      selectedIds.clear();
      renderUsersTable();
    });

    document.getElementById('btn-bulk-approve').addEventListener('click', function () {
      const store = window.AdminStore.getStore();
      let updated = 0;
      store.users.forEach(function (u) {
        if (selectedIds.has(Number(u.id)) && u.status !== 'Active') {
          u.status = 'Active';
          if (window.GeoAuth && typeof window.GeoAuth.setUserStatus === 'function') {
            window.GeoAuth.setUserStatus(u.id, 'Active');
          }
          updated += 1;
        }
      });
      if (updated > 0) {
        window.AdminStore.saveStore(store);
        window.AdminStore.logActivity('Quản trị viên', 'Duyệt hàng loạt ' + updated + ' tài khoản', 'users', 'success');
        showBanner('Đã duyệt ' + updated + ' tài khoản.', 'success');
        window.GeoUI.showToast('Đã duyệt ' + updated + ' tài khoản.', 'success');
      }
      selectedIds.clear();
      renderUsersTable();
    });

    document.getElementById('btn-bulk-lock').addEventListener('click', function () {
      openConfirmModal(
        'Xác nhận khóa hàng loạt',
        'Bạn có chắc muốn khóa các tài khoản đã chọn? (Quản trị viên hoạt động cuối cùng sẽ được giữ lại.)',
        'Khóa đã chọn',
        'btn-danger',
        function () {
          const store = window.AdminStore.getStore();
          const activeAdmins = store.users.filter(function (u) { return u.role === 'admin' && u.status === 'Active'; });
          let locked = 0;
          store.users.forEach(function (u) {
            if (!selectedIds.has(Number(u.id)) || u.status === 'Locked') return;
            if (u.role === 'admin' && activeAdmins.length <= 1) return;
            u.status = 'Locked';
            if (window.GeoAuth && typeof window.GeoAuth.setUserStatus === 'function') {
              window.GeoAuth.setUserStatus(u.id, 'Locked');
            }
            locked += 1;
          });
          if (locked > 0) {
            window.AdminStore.saveStore(store);
            window.AdminStore.logActivity('Quản trị viên', 'Khóa hàng loạt ' + locked + ' tài khoản', 'users', 'danger');
            showBanner('Đã khóa ' + locked + ' tài khoản.', 'success');
            window.GeoUI.showToast('Đã khóa ' + locked + ' tài khoản.', 'success');
          }
          selectedIds.clear();
          renderUsersTable();
        }
      );
    });

    document.getElementById('btn-add-user').addEventListener('click', function () { openUserModal(null); });
    document.getElementById('btn-close-user-modal').addEventListener('click', closeUserModal);
    document.getElementById('btn-cancel-user-modal').addEventListener('click', closeUserModal);
    document.getElementById('user-modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'user-modal-backdrop') closeUserModal();
    });
    document.getElementById('user-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('users-tbody').addEventListener('click', handleTableClick);

    document.getElementById('btn-close-confirm-modal').addEventListener('click', closeConfirmModal);
    document.getElementById('btn-cancel-confirm').addEventListener('click', closeConfirmModal);
    document.getElementById('confirm-modal-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'confirm-modal-backdrop') closeConfirmModal();
    });
    document.getElementById('btn-ok-confirm').addEventListener('click', function () {
      const fn = pendingAction;
      closeConfirmModal();
      if (typeof fn === 'function') fn();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeUserModal();
        closeConfirmModal();
      }
    });
  });
})();
