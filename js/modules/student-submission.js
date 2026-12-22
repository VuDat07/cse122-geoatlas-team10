/* ==========================================================================
   GeoAtlas — Dashboard Học sinh & Nộp bài tập (TASK-07)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  function initDashboard() {
    const kpiRegions = document.getElementById('kpi-regions');
    if (!kpiRegions) return;

    const store = window.GeoStore.getStore();
    const pendingCount = store.assignments.filter(function (a) { return a.status === 'Pending'; }).length;

    kpiRegions.textContent = store.regions.length + ' vùng';
    document.getElementById('kpi-quizzes').textContent = store.quizResults.length + ' lượt';
    document.getElementById('kpi-pending').textContent = pendingCount + ' bài';

    if (store.quizResults.length > 0) {
      const last = store.quizResults[store.quizResults.length - 1];
      document.getElementById('kpi-last-score').textContent = last.score + ' / ' + last.total;
    }

    const regContainer = document.getElementById('dash-regions-list');
    regContainer.innerHTML = '';
    store.regions.forEach(function (r) {
      const item = document.createElement('div');
      item.style.padding = '0.65rem 0';
      item.style.borderBottom = '1px solid var(--color-border)';

      const title = document.createElement('strong');
      title.textContent = r.name;
      const p = document.createElement('p');
      p.style.margin = '0.25rem 0 0';
      p.style.color = 'var(--color-muted)';
      p.style.fontSize = '0.875rem';
      p.textContent = r.desc;

      item.appendChild(title);
      item.appendChild(p);
      regContainer.appendChild(item);
    });

    const assignContainer = document.getElementById('dash-assignments-list');
    assignContainer.innerHTML = '';
    store.assignments.forEach(function (a) {
      const item = document.createElement('div');
      item.style.padding = '0.65rem 0';
      item.style.borderBottom = '1px solid var(--color-border)';
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';
      item.style.gap = '0.5rem';

      const left = document.createElement('div');
      const t = document.createElement('strong');
      t.textContent = a.title;
      const d = document.createElement('div');
      d.style.fontSize = '0.8125rem';
      d.style.color = 'var(--color-muted)';
      d.textContent = 'Hạn nộp: ' + a.dueDate;
      left.appendChild(t);
      left.appendChild(d);

      const badge = document.createElement('span');
      badge.className = 'badge ' + (a.status === 'Completed' ? 'badge-success' : 'badge-pending');
      badge.textContent = a.status === 'Completed' ? 'Đã nộp' : 'Chờ nộp';

      item.appendChild(left);
      item.appendChild(badge);
      assignContainer.appendChild(item);
    });
  }

  function initSubmissionPage() {
    const container = document.getElementById('assignments-container');
    if (!container) return;

    const statusSelect = document.getElementById('sub-filter-status');
    const searchInput = document.getElementById('sub-search');
    const form = document.getElementById('submission-form');
    const assignIdInput = document.getElementById('sub-assign-id');
    const selectedLabel = document.getElementById('selected-assign-label');
    const contentInput = document.getElementById('sub-content');
    const errContent = document.getElementById('err-sub-content');
    const submitBtn = document.getElementById('sub-submit-btn');

    function renderList() {
      const store = window.GeoStore.getStore();
      const statusFilter = statusSelect.value;
      const keyword = searchInput.value.trim().toLowerCase();

      const filtered = store.assignments.filter(function (a) {
        const matchStatus = statusFilter === 'all' || a.status === statusFilter;
        const matchKey = !keyword || a.title.toLowerCase().includes(keyword);
        return matchStatus && matchKey;
      });

      container.innerHTML = '';

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'state-box';
        const p = document.createElement('p');
        p.textContent = 'Không có bài tập nào khớp bộ lọc.';
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'btn btn-secondary';
        reset.textContent = 'Xóa bộ lọc';
        reset.addEventListener('click', function () {
          statusSelect.value = 'all';
          searchInput.value = '';
          renderList();
        });
        empty.appendChild(p);
        empty.appendChild(reset);
        container.appendChild(empty);
        return;
      }

      filtered.forEach(function (a) {
        const card = document.createElement('article');
        card.className = 'card';
        card.style.marginBottom = '1rem';

        const header = document.createElement('div');
        header.style.display = 'flex';
        header.style.justifyContent = 'space-between';
        header.style.alignItems = 'center';
        header.style.gap = '0.5rem';

        const title = document.createElement('h2');
        title.style.fontSize = '1.05rem';
        title.style.margin = '0';
        title.textContent = a.title;

        const badge = document.createElement('span');
        badge.className = 'badge ' + (a.status === 'Completed' ? 'badge-success' : 'badge-pending');
        badge.textContent = a.status === 'Completed' ? 'Completed' : 'Pending';

        header.appendChild(title);
        header.appendChild(badge);
        card.appendChild(header);

        const meta = document.createElement('p');
        meta.style.color = 'var(--color-muted)';
        meta.style.fontSize = '0.875rem';
        meta.style.margin = '0.4rem 0';
        meta.textContent = 'Hạn nộp: ' + a.dueDate + (a.score !== null ? ' · Điểm: ' + a.score : '');
        card.appendChild(meta);

        if (a.feedback) {
          const fb = document.createElement('p');
          fb.style.fontSize = '0.875rem';
          fb.style.color = 'var(--color-primary)';
          fb.textContent = 'Phản hồi GV: ' + a.feedback;
          card.appendChild(fb);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary';
        btn.dataset.selectId = String(a.id);
        btn.textContent = a.status === 'Completed' ? 'Nộp lại / Cập nhật bài' : 'Làm & nộp bài này';
        card.appendChild(btn);

        container.appendChild(card);
      });
    }

    container.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-select-id]');
      if (!btn) return;
      const store = window.GeoStore.getStore();
      const target = store.assignments.find(function (a) { return String(a.id) === btn.dataset.selectId; });
      if (!target) return;

      assignIdInput.value = String(target.id);
      selectedLabel.textContent = 'Đang chọn: ' + target.title;
      submitBtn.disabled = false;
      contentInput.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = contentInput.value.trim();
      if (val.length < 20) {
        contentInput.classList.add('is-invalid');
        errContent.textContent = 'Nội dung bài làm phải có ít nhất 20 ký tự.';
        return;
      }
      contentInput.classList.remove('is-invalid');
      errContent.textContent = '';

      const store = window.GeoStore.getStore();
      const idx = store.assignments.findIndex(function (a) { return String(a.id) === assignIdInput.value; });
      if (idx !== -1) {
        store.assignments[idx].status = 'Completed';
        store.assignments[idx].feedback = 'Đã nộp bài trực tuyến (' + val.length + ' ký tự) — chờ giáo viên chấm.';
        window.GeoStore.saveStore(store);
      }

      contentInput.value = '';
      submitBtn.disabled = true;
      selectedLabel.textContent = 'Đã nộp thành công! Chọn bài khác nếu muốn.';
      window.GeoUI.showToast('Đã nộp bài tập thành công!', 'success');
      renderList();
    });

    statusSelect.addEventListener('change', renderList);
    searchInput.addEventListener('input', renderList);
    renderList();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDashboard();
    initSubmissionPage();
  });
})();
