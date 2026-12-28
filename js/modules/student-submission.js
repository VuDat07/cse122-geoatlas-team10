/* ==========================================================================
   GeoAtlas — Dashboard Học sinh & Nộp bài tập (Vũ Đức Lợi - 2551271177)
   Hỗ trợ biểu đồ điểm Quiz (Chart.js), trạng thái hạn nộp, kiểm tra hợp lệ URL,
   hộp thoại xác nhận trước khi nộp và đồng bộ Mock API (fallback LocalStorage).
   ========================================================================== */

(function () {
  'use strict';

  function normalizeText(value) {
    return String(value === null || value === undefined ? '' : value)
      .normalize('NFC')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getDeadlineMeta(dueDateStr, status) {
    if (status === 'Completed') {
      return { label: 'Đã nộp', cls: 'stu-badge--success' };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr + 'T00:00:00');
    if (isNaN(due.getTime())) {
      return { label: 'Chờ nộp', cls: 'stu-badge--pending' };
    }
    const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
    if (diffDays < 0) {
      return { label: 'Quá hạn', cls: 'stu-badge--danger' };
    }
    if (diffDays <= 3) {
      return { label: 'Sắp hết hạn', cls: 'stu-badge--pending' };
    }
    return { label: 'Chờ nộp', cls: 'stu-badge--pending' };
  }

  async function initDashboard() {
    const kpiRegions = document.getElementById('kpi-regions');
    if (!kpiRegions) return;

    const store = await window.GeoStore.loadInitialData(false);
    const allRegions = window.GeoStore.getAllRegionsMeta ? window.GeoStore.getAllRegionsMeta() : store.regions;
    const pendingCount = (store.assignments || []).filter(function (a) { return a.status === 'Pending'; }).length;

    kpiRegions.textContent = allRegions.length + ' vùng';
    document.getElementById('kpi-quizzes').textContent = (store.quizResults || []).length + ' lượt';
    document.getElementById('kpi-pending').textContent = pendingCount + ' bài';

    if (store.quizResults && store.quizResults.length > 0) {
      const last = store.quizResults[store.quizResults.length - 1];
      document.getElementById('kpi-last-score').textContent = last.score + ' / ' + last.total;
    }

    // Recent Quiz Scores Chart (Chart.js)
    const chartWrap = document.getElementById('dash-quiz-chart-wrap');
    const chartEmpty = document.getElementById('dash-quiz-chart-empty');
    const chartCanvas = document.getElementById('dash-quiz-chart');
    const recentResults = (store.quizResults || []).slice(-8);

    if (chartWrap && chartEmpty && chartCanvas) {
      if (recentResults.length === 0) {
        chartWrap.classList.add('hidden');
        chartEmpty.classList.remove('hidden');
      } else if (window.Chart) {
        chartWrap.classList.remove('hidden');
        chartEmpty.classList.add('hidden');
        const labels = recentResults.map(function (r, idx) {
          return 'Lượt ' + (idx + 1);
        });
        const pcts = recentResults.map(function (r) {
          return Math.round((r.score / Math.max(1, r.total)) * 100);
        });
        new window.Chart(chartCanvas.getContext('2d'), {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{
              label: 'Tỉ lệ đúng (%)',
              data: pcts,
              borderColor: '#15803d',
              backgroundColor: 'rgba(21, 128, 61, 0.12)',
              fill: true,
              tension: 0.25,
              pointRadius: 4,
              pointBackgroundColor: '#15803d'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: { beginAtZero: true, max: 100 }
            },
            plugins: {
              legend: { display: false }
            }
          }
        });
      }
    }

    // Regions / Lessons list with quick links
    const regContainer = document.getElementById('dash-regions-list');
    if (regContainer) {
      regContainer.innerHTML = '';
      const lessons = store.lessons && store.lessons.length > 0 ? store.lessons : store.regions;
      if (!lessons || lessons.length === 0) {
        regContainer.innerHTML = '<p style="color:var(--color-muted);">Chưa có bài học nào.</p>';
      } else {
        lessons.forEach(function (item) {
          const row = document.createElement('div');
          row.className = 'stu-list-row';
          const left = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = item.title || item.name;
          const desc = document.createElement('p');
          desc.style.margin = '4px 0 0';
          desc.style.fontSize = '0.875rem';
          desc.style.color = 'var(--color-muted)';
          desc.textContent = item.summary || item.desc || 'Chưa có dữ liệu';
          left.appendChild(title);
          left.appendChild(desc);

          const link = document.createElement('a');
          link.className = 'ui-link';
          link.style.flexShrink = '0';
          link.href = 'student-map.html';
          link.textContent = 'Xem bản đồ →';

          row.appendChild(left);
          row.appendChild(link);
          regContainer.appendChild(row);
        });
      }
    }

    // Assignments list with deadline status & link
    const assignContainer = document.getElementById('dash-assignments-list');
    if (assignContainer) {
      assignContainer.innerHTML = '';
      if (!store.assignments || store.assignments.length === 0) {
        assignContainer.innerHTML = '<p style="color:var(--color-muted);">Chưa có bài tập được giao.</p>';
      } else {
        store.assignments.forEach(function (a) {
          const meta = getDeadlineMeta(a.dueDate, a.status);
          const row = document.createElement('div');
          row.className = 'stu-list-row';

          const left = document.createElement('div');
          const t = document.createElement('a');
          t.href = 'student-submission.html';
          t.style.fontWeight = '600';
          t.style.color = 'var(--color-text)';
          t.textContent = a.title;

          const d = document.createElement('div');
          d.style.fontSize = '0.8125rem';
          d.style.color = 'var(--color-muted)';
          d.style.marginTop = '4px';
          d.textContent = 'Hạn nộp: ' + a.dueDate + (a.score !== null ? ' · Điểm: ' + a.score : '');
          left.appendChild(t);
          left.appendChild(d);

          const badge = document.createElement('span');
          badge.className = 'stu-badge ' + meta.cls;
          badge.textContent = meta.label;

          row.appendChild(left);
          row.appendChild(badge);
          assignContainer.appendChild(row);
        });
      }
    }

    // Saved favorites & AI notes snapshot
    const savedBox = document.getElementById('dash-saved-summary');
    if (savedBox) {
      const favCount = (store.favorites || []).length;
      const noteCount = (store.notes || []).length;
      savedBox.innerHTML =
        '<p style="margin:0 0 8px;">Bạn đang lưu <strong>' + favCount + ' địa danh yêu thích</strong> và <strong>' + noteCount + ' ghi chú AI</strong>.</p>' +
        '<a class="ui-link" href="student-map.html">Quản lí trên Bản đồ tương tác →</a>';
    }
  }

  async function initSubmissionPage() {
    const container = document.getElementById('assignments-container');
    if (!container) return;

    await window.GeoStore.loadInitialData(false);

    const statusSelect = document.getElementById('sub-filter-status');
    const searchInput = document.getElementById('sub-search');
    const resetFilterBtn = document.getElementById('btn-sub-reset');
    const form = document.getElementById('submission-form');
    const assignIdInput = document.getElementById('sub-assign-id');
    const selectedLabel = document.getElementById('selected-assign-label');
    const bannerEl = document.getElementById('sub-form-banner');
    const contentInput = document.getElementById('sub-content');
    const charCountEl = document.getElementById('sub-char-count');
    const errContent = document.getElementById('err-sub-content');
    const linkInput = document.getElementById('sub-link');
    const errLink = document.getElementById('err-sub-link');
    const submitBtn = document.getElementById('sub-submit-btn');

    const confirmModal = document.getElementById('sub-confirm-modal');
    const confirmSummary = document.getElementById('sub-confirm-summary');
    const confirmOkBtn = document.getElementById('btn-sub-confirm-ok');

    let selectedId = null;
    let pendingPayload = null;

    function showBanner(type, message) {
      if (!bannerEl) return;
      bannerEl.className = 'stu-form-banner stu-form-banner--' + type;
      bannerEl.textContent = message;
      bannerEl.classList.remove('hidden');
    }

    function hideBanner() {
      if (bannerEl) bannerEl.classList.add('hidden');
    }

    function isValidOptionalUrl(raw) {
      if (!raw) return true;
      try {
        const parsed = new URL(raw);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch (e) {
        return false;
      }
    }

    function closeConfirm() {
      if (confirmModal) confirmModal.classList.add('hidden');
      pendingPayload = null;
    }

    function renderList() {
      const store = window.GeoStore.getStore();
      const statusFilter = statusSelect.value;
      const keyword = normalizeText(searchInput.value);

      const filtered = (store.assignments || []).filter(function (a) {
        const matchStatus = statusFilter === 'all' || a.status === statusFilter;
        const matchKey = !keyword || normalizeText(a.title).includes(keyword);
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
        const meta = getDeadlineMeta(a.dueDate, a.status);
        const card = document.createElement('article');
        card.className = 'stu-assign-card' + (String(a.id) === String(selectedId) ? ' is-selected' : '');

        const header = document.createElement('div');
        header.className = 'stu-assign-card__head';

        const title = document.createElement('h2');
        title.className = 'stu-assign-card__title';
        title.textContent = a.title;

        const badge = document.createElement('span');
        badge.className = 'stu-badge ' + meta.cls;
        badge.textContent = meta.label;

        header.appendChild(title);
        header.appendChild(badge);
        card.appendChild(header);

        const metaP = document.createElement('p');
        metaP.style.color = 'var(--color-muted)';
        metaP.style.fontSize = '0.875rem';
        metaP.style.margin = '0 0 10px';
        metaP.textContent = 'Hạn nộp: ' + a.dueDate + (a.score !== null ? ' · Điểm: ' + a.score + '/10' : '');
        card.appendChild(metaP);

        if (a.feedback) {
          const fb = document.createElement('p');
          fb.style.fontSize = '0.875rem';
          fb.style.color = 'var(--color-primary)';
          fb.style.margin = '0 0 10px';
          fb.textContent = 'Phản hồi giáo viên: ' + a.feedback;
          card.appendChild(fb);
        }

        if (a.submittedContent) {
          const prev = document.createElement('div');
          prev.className = 'stu-submitted-preview';
          prev.innerHTML =
            '<strong>Bài đã nộp gần nhất:</strong> ' + window.GeoUI.escapeHtml(a.submittedContent) +
            (a.submittedLink ? '<br><strong>Liên kết:</strong> <a href="' + window.GeoUI.escapeHtml(a.submittedLink) + '" target="_blank" rel="noopener noreferrer">' + window.GeoUI.escapeHtml(a.submittedLink) + '</a>' : '');
          card.appendChild(prev);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + (a.status === 'Completed' ? 'btn-outline' : 'btn-secondary');
        btn.style.marginTop = '12px';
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

      selectedId = String(target.id);
      assignIdInput.value = selectedId;
      selectedLabel.textContent = 'Đang chọn: ' + target.title;
      contentInput.value = target.submittedContent || '';
      linkInput.value = target.submittedLink || '';
      if (charCountEl) charCountEl.textContent = contentInput.value.trim().length + ' ký tự';
      submitBtn.disabled = false;
      hideBanner();
      renderList();
      contentInput.focus();
    });

    contentInput.addEventListener('input', function () {
      const len = contentInput.value.trim().length;
      if (charCountEl) charCountEl.textContent = len + ' ký tự';
      if (len >= 20) {
        contentInput.classList.remove('is-invalid');
        errContent.textContent = '';
      }
    });

    linkInput.addEventListener('input', function () {
      if (isValidOptionalUrl(linkInput.value.trim())) {
        linkInput.classList.remove('is-invalid');
        if (errLink) errLink.textContent = '';
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      hideBanner();

      if (!assignIdInput.value) {
        showBanner('error', 'Vui lòng chọn một bài tập bên trái trước khi nộp.');
        return;
      }

      const contentVal = contentInput.value.trim();
      const linkVal = linkInput.value.trim();
      let valid = true;

      if (contentVal.length < 20) {
        contentInput.classList.add('is-invalid');
        errContent.textContent = 'Nội dung bài làm phải có ít nhất 20 ký tự.';
        valid = false;
      } else {
        contentInput.classList.remove('is-invalid');
        errContent.textContent = '';
      }

      if (!isValidOptionalUrl(linkVal)) {
        linkInput.classList.add('is-invalid');
        if (errLink) errLink.textContent = 'Liên kết đính kèm phải bắt đầu bằng http:// hoặc https://.';
        valid = false;
      } else {
        linkInput.classList.remove('is-invalid');
        if (errLink) errLink.textContent = '';
      }

      if (!valid) {
        showBanner('error', 'Vui lòng kiểm tra lại các trường báo đỏ trước khi nộp bài.');
        return;
      }

      pendingPayload = {
        assignmentId: assignIdInput.value,
        content: contentVal,
        link: linkVal,
        submittedAt: new Date().toISOString()
      };

      if (confirmModal && confirmSummary) {
        confirmSummary.innerHTML =
          '<p style="margin:0 0 8px;"><strong>' + window.GeoUI.escapeHtml(selectedLabel.textContent) + '</strong></p>' +
          '<p style="margin:0 0 8px; color:var(--color-muted);">Độ dài nội dung: ' + contentVal.length + ' ký tự' +
          (linkVal ? ' · Có đính kèm liên kết' : '') + '.</p>' +
          '<p style="margin:0;">Bạn có chắc chắn muốn gửi bài làm này không?</p>';
        confirmModal.classList.remove('hidden');
        if (confirmOkBtn) confirmOkBtn.focus();
      }
    });

    if (confirmModal) {
      confirmModal.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-confirm-cancel')) closeConfirm();
      });
    }

    if (confirmOkBtn) {
      confirmOkBtn.addEventListener('click', function () {
        if (!pendingPayload) return;
        const store = window.GeoStore.getStore();
        const idx = store.assignments.findIndex(function (a) { return String(a.id) === String(pendingPayload.assignmentId); });
        if (idx !== -1) {
          store.assignments[idx].status = 'Completed';
          store.assignments[idx].submittedContent = pendingPayload.content;
          store.assignments[idx].submittedLink = pendingPayload.link;
          store.assignments[idx].submittedAt = pendingPayload.submittedAt;
        }
        store.submissions.push(Object.assign({ id: Date.now() }, pendingPayload));
        window.GeoStore.saveStore(store);
        window.GeoStore.syncToApi('submissions', 'POST', pendingPayload);

        closeConfirm();
        contentInput.value = '';
        linkInput.value = '';
        if (charCountEl) charCountEl.textContent = '0 ký tự';
        submitBtn.disabled = true;
        selectedId = null;
        assignIdInput.value = '';
        selectedLabel.textContent = 'Đã nộp thành công! Chọn bài khác nếu muốn.';
        showBanner('success', 'Đã nộp bài tập thành công và lưu vào hệ thống.');
        window.GeoUI.showToast('Đã nộp bài tập thành công!', 'success');
        renderList();
      });
    }

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', function () {
        statusSelect.value = 'all';
        searchInput.value = '';
        renderList();
      });
    }

    statusSelect.addEventListener('change', renderList);
    searchInput.addEventListener('input', renderList);
    renderList();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDashboard();
    initSubmissionPage();
  });
})();
