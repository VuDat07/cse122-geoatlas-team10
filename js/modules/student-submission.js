/* ==========================================================================
   GeoAtlas — Dashboard Học sinh & Bài tập theo chương (Vũ Đức Lợi - 2551271177)
   Hỗ trợ danh sách bài tập xếp theo 4 chương SGK Địa lí 12 (gồm Quiz & Tự luận),
   kiểm tra hợp lệ URL, hộp thoại xác nhận trước khi nộp và đồng bộ Mock API.
   ========================================================================== */

(function () {
  'use strict';

  const CHAPTER_GROUPS = [
    {
      id: 'ch1',
      title: 'Chương 1: Địa lí tự nhiên (Bài 1 – 6)',
      quizItems: [
        { id: 'quiz-ch1', kind: 'quiz', topic: 'bien-dao', title: 'Quiz Chương 1: Vị trí địa lí, phạm vi lãnh thổ & Biển Đông', dueDate: '2026-12-30', quizHref: 'student-quiz.html' }
      ]
    },
    {
      id: 'ch2',
      title: 'Chương 2: Địa lí dân cư (Bài 7 – 10)',
      quizItems: [
        { id: 'quiz-ch2', kind: 'quiz', topic: 'dbsh', title: 'Quiz Chương 2: Dân số, mật độ & đô thị hoá Việt Nam', dueDate: '2026-12-30', quizHref: 'student-quiz.html' }
      ]
    },
    {
      id: 'ch3',
      title: 'Chương 3: Địa lí các ngành kinh tế (Bài 11 – 23)',
      quizItems: [
        { id: 'quiz-ch3', kind: 'quiz', topic: 'dbscl', title: 'Quiz Chương 3: Nông nghiệp, công nghiệp & dịch vụ', dueDate: '2026-12-31', quizHref: 'student-quiz.html' }
      ]
    },
    {
      id: 'ch4',
      title: 'Chương 4: Địa lí các vùng kinh tế – xã hội (Bài 24 – 34)',
      quizItems: [
        { id: 'quiz-ch4', kind: 'quiz', topic: 'all', title: 'Quiz tổng hợp Chương 4: Các vùng địa lí & Hoàng Sa – Trường Sa', dueDate: '2026-12-31', quizHref: 'student-quiz.html' }
      ]
    }
  ];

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

  function getDeadlineMeta(dueDateStr, status, score) {
    if (status === 'Completed') {
      return {
        label: score !== null && score !== undefined ? 'Đã chấm' : 'Đã nộp',
        cls: 'stu-badge--success'
      };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDateStr + 'T00:00:00');
    if (isNaN(due.getTime())) {
      return { label: 'Chờ nộp', cls: 'stu-badge--pending' };
    }
    const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
    if (diffDays < 0) return { label: 'Quá hạn', cls: 'stu-badge--danger' };
    if (diffDays <= 3) return { label: 'Sắp hết hạn', cls: 'stu-badge--pending' };
    return { label: 'Chờ nộp', cls: 'stu-badge--pending' };
  }

  function formatScore10(score) {
    if (score === null || score === undefined || !isFinite(Number(score))) return '--';
    return Number(score).toFixed(1).replace('.', ',') + ' / 10';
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
        const labels = recentResults.map(function (r, idx) { return 'Lượt ' + (idx + 1); });
        const pcts = recentResults.map(function (r) { return Math.round((r.score / Math.max(1, r.total)) * 100); });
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
            scales: { y: { beginAtZero: true, max: 100 } },
            plugins: { legend: { display: false } }
          }
        });
      }
    }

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

    const assignContainer = document.getElementById('dash-assignments-list');
    if (assignContainer) {
      assignContainer.innerHTML = '';
      if (!store.assignments || store.assignments.length === 0) {
        assignContainer.innerHTML = '<p style="color:var(--color-muted);">Chưa có bài tập được giao.</p>';
      } else {
        store.assignments.forEach(function (a) {
          const meta = getDeadlineMeta(a.dueDate, a.status, a.score);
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
          d.textContent = 'Hạn nộp: ' + a.dueDate + (a.score !== null ? ' · Điểm: ' + formatScore10(a.score) : '');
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
    const collapsedChapters = {};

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

    function getBestQuizScore(results, topic) {
      const matched = (results || []).filter(function (r) {
        return topic === 'all' ? true : (r.topic === topic || r.topic === 'all');
      });
      if (matched.length === 0) return null;
      let best = 0;
      matched.forEach(function (r) {
        const s10 = (r.score / Math.max(1, r.total)) * 10;
        if (s10 > best) best = s10;
      });
      return { score10: best, attempts: matched.length };
    }

    function renderList() {
      const store = window.GeoStore.getStore();
      const statusFilter = statusSelect.value;
      const keyword = normalizeText(searchInput.value);
      const quizResults = store.quizResults || [];

      // Map existing essay assignments into Chapter 4 (or matching chapter)
      const essayItems = (store.assignments || []).map(function (a) {
        return Object.assign({}, a, {
          kind: 'essay',
          chapterId: a.chapterId || 'ch4'
        });
      });

      const allCombined = [];
      CHAPTER_GROUPS.forEach(function (ch) {
        ch.quizItems.forEach(function (q) {
          const best = getBestQuizScore(quizResults, q.topic);
          allCombined.push(Object.assign({}, q, {
            chapterId: ch.id,
            status: best ? 'Completed' : 'Pending',
            score: best ? best.score10 : null,
            attempts: best ? best.attempts : 0
          }));
        });
      });
      essayItems.forEach(function (e) { allCombined.push(e); });

      const doneTotal = allCombined.filter(function (x) { return x.status === 'Completed'; }).length;

      container.innerHTML = '';

      // Course header row matching KTZSmartLMS layout
      const courseHead = document.createElement('div');
      courseHead.className = 'stu-course-head';
      courseHead.innerHTML =
        '<h2 class="stu-course-head__title">Địa lí 12 — Lớp 12A3 (SGK Kết nối tri thức)</h2>' +
        '<span class="stu-course-head__count">Đã hoàn thành ' + doneTotal + ' / ' + allCombined.length + ' bài</span>';
      container.appendChild(courseHead);

      let totalVisible = 0;

      CHAPTER_GROUPS.forEach(function (ch) {
        const itemsInChapter = allCombined.filter(function (item) {
          if (item.chapterId !== ch.id) return false;
          const matchStatus = statusFilter === 'all' || item.status === statusFilter;
          const matchKey = !keyword || normalizeText(item.title).includes(keyword) || normalizeText(ch.title).includes(keyword);
          return matchStatus && matchKey;
        });

        if (itemsInChapter.length === 0) return;
        totalVisible += itemsInChapter.length;

        const group = document.createElement('section');
        group.className = 'stu-ch-group' + (collapsedChapters[ch.id] ? ' is-collapsed' : '');

        const headBtn = document.createElement('button');
        headBtn.type = 'button';
        headBtn.className = 'stu-ch-group__head';
        headBtn.setAttribute('aria-expanded', String(!collapsedChapters[ch.id]));
        headBtn.innerHTML =
          '<span class="stu-ch-group__head-left">' +
            '<span aria-hidden="true">' + (collapsedChapters[ch.id] ? '▸' : '▾') + '</span>' +
            '<span>' + window.GeoUI.escapeHtml(ch.title) + '</span>' +
          '</span>' +
          '<span class="stu-ch-group__meta">' + itemsInChapter.length + ' bài</span>';
        headBtn.addEventListener('click', function () {
          collapsedChapters[ch.id] = !collapsedChapters[ch.id];
          renderList();
        });
        group.appendChild(headBtn);

        const listEl = document.createElement('div');
        listEl.className = 'stu-ch-group__list';

        itemsInChapter.forEach(function (item) {
          const meta = getDeadlineMeta(item.dueDate, item.status, item.score);
          const row = document.createElement('div');
          row.className = 'stu-assign-row' + (item.kind === 'essay' && String(item.id) === String(selectedId) ? ' is-selected' : '');

          const left = document.createElement('div');
          left.className = 'stu-assign-row__left';

          const icon = document.createElement('span');
          icon.className = 'stu-assign-row__icon';
          icon.setAttribute('aria-hidden', 'true');
          icon.textContent = item.kind === 'quiz' ? 'QZ' : 'TL';

          const info = document.createElement('div');
          const title = document.createElement('p');
          title.className = 'stu-assign-row__title';
          title.textContent = item.title;

          const sub = document.createElement('p');
          sub.className = 'stu-assign-row__sub';
          const attemptText = item.kind === 'quiz'
            ? (item.attempts > 0 ? item.attempts + ' lượt làm' : 'Chưa làm')
            : (item.submittedContent ? 'Đã nộp trực tuyến' : 'Chưa nộp');
          sub.textContent = 'Hạn: ' + item.dueDate + ' · ' + attemptText + (item.feedback ? ' · Phản hồi GV: ' + item.feedback : '');

          info.appendChild(title);
          info.appendChild(sub);
          left.appendChild(icon);
          left.appendChild(info);

          const right = document.createElement('div');
          right.className = 'stu-assign-row__right';

          const scoreEl = document.createElement('span');
          scoreEl.className = 'stu-assign-row__score';
          scoreEl.textContent = formatScore10(item.score);

          const badge = document.createElement('span');
          badge.className = 'stu-badge ' + meta.cls;
          badge.textContent = meta.label;

          right.appendChild(scoreEl);
          right.appendChild(badge);

          if (item.kind === 'quiz') {
            const link = document.createElement('a');
            link.className = 'stu-assign-row__action';
            link.href = item.quizHref;
            link.textContent = item.status === 'Completed' ? 'Làm lại Quiz →' : 'Làm Quiz →';
            right.appendChild(link);
          } else {
            const actBtn = document.createElement('button');
            actBtn.type = 'button';
            actBtn.className = 'stu-assign-row__action';
            actBtn.dataset.selectId = String(item.id);
            actBtn.textContent = item.status === 'Completed' ? 'Xem / Nộp lại →' : 'Nộp bài →';
            right.appendChild(actBtn);
          }

          row.appendChild(left);
          row.appendChild(right);
          listEl.appendChild(row);
        });

        group.appendChild(listEl);
        container.appendChild(group);
      });

      if (totalVisible === 0) {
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
      }
    }

    container.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-select-id]');
      if (!btn) return;
      const store = window.GeoStore.getStore();
      const target = store.assignments.find(function (a) { return String(a.id) === btn.dataset.selectId; });
      if (!target) return;

      selectedId = String(target.id);
      assignIdInput.value = selectedId;
      selectedLabel.textContent = 'Đang chọn (Tự luận): ' + target.title;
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
        showBanner('error', 'Vui lòng chọn một bài tập tự luận bên trái trước khi nộp.');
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
