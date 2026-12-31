/* ==========================================================================
   GeoAtlas — Teacher Assignment & Grading (teacher-assignment.js)
   Giao bài tập mới, xem bài nộp học sinh, chấm điểm & đồng bộ qua GeoStore.
   ========================================================================== */

(function () {
  'use strict';

  const CHAPTER_GROUPS = [
    { id: 'ch1', title: 'Chương 1: Địa lí tự nhiên (Bài 1 – 6)' },
    { id: 'ch2', title: 'Chương 2: Địa lí dân cư (Bài 7 – 10)' },
    { id: 'ch3', title: 'Chương 3: Địa lí các vùng kinh tế – xã hội (Bài 11 – 21)' }
  ];

  const CHAPTER_LABELS = {
    ch1: 'Chương 1: Địa lí tự nhiên (Bài 1 – 6)',
    ch2: 'Chương 2: Địa lí dân cư (Bài 7 – 10)',
    ch3: 'Chương 3: Địa lí các vùng kinh tế – xã hội (Bài 11 – 21)'
  };

  function normalizeChapterId(rawId) {
    if (rawId === 'ch1' || rawId === 'ch2' || rawId === 'ch3') return rawId;
    return 'ch3';
  }

  function normalizeText(val) {
    return String(val === null || val === undefined ? '' : val)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .trim();
  }

  function formatScore(score) {
    if (score === null || score === undefined || !isFinite(Number(score))) return '--';
    return Number(score).toFixed(1).replace('.', ',') + ' / 10';
  }

  async function initTeacherAssignment() {
    const listEl = document.getElementById('tea-assign-list');
    if (!listEl) return;

    const teacher = window.TeacherNav ? window.TeacherNav.requireTeacherAuth() : null;
    if (!teacher) return;

    let store = await window.GeoStore.loadInitialData(false);
    if (window.TeacherNav) window.TeacherNav.updateApiStatusBadge('tea-api-status');

    const statusFilter = document.getElementById('assign-filter-status');
    const searchInput = document.getElementById('assign-search');
    const gradeForm = document.getElementById('grade-form');
    const assignForm = document.getElementById('assign-form');

    let selectedId = (store.assignments && store.assignments[0]) ? store.assignments[0].id : null;
    const collapsedChapters = {};

    function switchTab(tabName) {
      document.querySelectorAll('[data-assign-tab]').forEach(function (btn) {
        const isAct = btn.getAttribute('data-assign-tab') === tabName;
        btn.classList.toggle('is-active', isAct);
        btn.setAttribute('aria-selected', String(isAct));
      });
      document.getElementById('panel-grade').classList.toggle('hidden', tabName !== 'grade');
      document.getElementById('panel-create').classList.toggle('hidden', tabName !== 'create');
    }

    document.querySelectorAll('[data-assign-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-assign-tab'));
      });
    });

    function updateKpis() {
      const assigns = store.assignments || [];
      const graded = assigns.filter(function (a) {
        return a.status === 'Completed' && a.score !== null && a.score !== undefined && isFinite(Number(a.score));
      });
      const pending = assigns.length - graded.length;
      const avg = graded.length > 0
        ? (graded.reduce(function (acc, a) { return acc + Number(a.score); }, 0) / graded.length).toFixed(1).replace('.', ',') + ' / 10'
        : '--';

      document.getElementById('kpi-assign-total').textContent = assigns.length + ' bài';
      document.getElementById('kpi-assign-pending').textContent = pending + ' bài';
      document.getElementById('kpi-assign-graded').textContent = graded.length + ' bài';
      document.getElementById('kpi-assign-avg').textContent = avg;
    }

    function renderList() {
      const st = statusFilter.value;
      const kw = normalizeText(searchInput.value);
      const subs = store.submissions || [];

      const filtered = (store.assignments || []).filter(function (a) {
        const isGraded = a.status === 'Completed' && a.score !== null && a.score !== undefined;
        const matchSt = st === 'all' || (st === 'Completed' ? isGraded : !isGraded);
        const matchKw = !kw || normalizeText(a.title).includes(kw) || normalizeText(a.feedback).includes(kw);
        return matchSt && matchKw;
      });

      document.getElementById('assign-count-label').textContent = String(filtered.length);
      listEl.innerHTML = '';

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="state-box" style="padding:20px;">' +
            '<p style="margin:0; color:var(--color-muted);">Không có bài tập nào khớp bộ lọc.</p>' +
          '</div>';
        return;
      }

      CHAPTER_GROUPS.forEach(function (ch) {
        const itemsInChapter = filtered.filter(function (a) {
          return normalizeChapterId(a.chapterId) === ch.id;
        });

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

        const bodyList = document.createElement('div');
        bodyList.className = 'stu-ch-group__list';

        if (itemsInChapter.length === 0) {
          bodyList.innerHTML = '<div style="padding:12px 16px; font-size:0.8125rem; color:var(--color-muted);">Chưa có bài tập tự luận trong chương này.</div>';
        } else {
          itemsInChapter.forEach(function (a) {
            const isSel = selectedId !== null && String(selectedId) === String(a.id);
            const isGraded = a.status === 'Completed' && a.score !== null && a.score !== undefined;
            const matchedSubs = subs.filter(function (s) { return String(s.assignmentId) === String(a.id); });

            const card = document.createElement('div');
            card.className = 'tea-item-card' + (isSel ? ' is-selected' : '');
            card.style.borderLeft = isSel ? '3px solid var(--color-primary)' : '0';
            card.style.borderRight = '0';
            card.style.borderTop = '0';
            card.innerHTML =
              '<div class="tea-item-card__head">' +
                '<div>' +
                  '<h3 class="tea-item-card__title">' + window.GeoUI.escapeHtml(a.title) + '</h3>' +
                  '<p class="tea-mono" style="margin:2px 0 0;">Hạn: ' + window.GeoUI.escapeHtml(a.dueDate || '--') + ' · ' + matchedSubs.length + ' lượt nộp</p>' +
                '</div>' +
                '<span class="stu-badge ' + (isGraded ? 'stu-badge--success' : 'stu-badge--pending') + '">' +
                  (isGraded ? ('Đã chấm · ' + formatScore(a.score)) : 'Chờ chấm') +
                '</span>' +
              '</div>' +
              (a.feedback ? ('<p class="tea-item-card__meta"><strong>Phản hồi:</strong> ' + window.GeoUI.escapeHtml(a.feedback) + '</p>') : '') +
              '<div class="tea-item-card__foot">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-grade-assign="' + a.id + '">Chấm điểm</button>' +
                '<div class="tea-actions-row">' +
                  '<button type="button" class="btn btn-outline btn-sm" data-edit-assign="' + a.id + '">Sửa đề</button>' +
                  '<button type="button" class="btn btn-danger-outline btn-sm" data-del-assign="' + a.id + '">Xóa</button>' +
                '</div>' +
              '</div>';
            bodyList.appendChild(card);
          });
        }

        group.appendChild(bodyList);
        listEl.appendChild(group);
      });
    }

    function renderGradePanel() {
      const emptyEl = document.getElementById('grade-empty');
      const wsEl = document.getElementById('grade-workspace');
      const found = (store.assignments || []).find(function (a) { return String(a.id) === String(selectedId); });

      if (!found) {
        emptyEl.classList.remove('hidden');
        wsEl.classList.add('hidden');
        return;
      }

      emptyEl.classList.add('hidden');
      wsEl.classList.remove('hidden');

      document.getElementById('grade-assign-id').value = String(found.id);
      document.getElementById('grade-assign-title').textContent = found.title;
      document.getElementById('grade-assign-meta').textContent =
        CHAPTER_LABELS[normalizeChapterId(found.chapterId)] + ' · Hạn nộp: ' + (found.dueDate || '--');
      document.getElementById('grade-score').value = (found.score !== null && found.score !== undefined) ? String(found.score) : '';
      document.getElementById('grade-status').value = found.status === 'Completed' ? 'Completed' : 'Pending';
      document.getElementById('grade-feedback').value = found.feedback || '';

      const subsBox = document.getElementById('grade-submissions-box');
      const matchedSubs = (store.submissions || []).filter(function (s) { return String(s.assignmentId) === String(found.id); });

      if (matchedSubs.length === 0) {
        subsBox.innerHTML =
          '<div class="stu-submitted-preview">' +
            '<strong>Bài nộp học sinh:</strong> Chưa có bài nộp trực tuyến mới cho đề này (bạn vẫn có thể nhập điểm chấm trực tiếp trên lớp).' +
          '</div>';
      } else {
        subsBox.innerHTML = '';
        matchedSubs.forEach(function (s) {
          const block = document.createElement('div');
          block.className = 'stu-submitted-preview';
          const linkHtml = s.link
            ? ('<div style="margin-top:6px;"><a class="ui-link" href="' + window.GeoUI.escapeHtml(s.link) + '" target="_blank" rel="noopener">Mở liên kết đính kèm →</a></div>')
            : '';
          block.innerHTML =
            '<div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">' +
              '<strong>' + window.GeoUI.escapeHtml(s.studentName || 'Học sinh 12A3') + '</strong>' +
              '<span class="tea-mono">' + window.GeoUI.escapeHtml(s.submittedAt || 'Đã nộp') + '</span>' +
            '</div>' +
            '<p style="margin:0; white-space:pre-wrap;">' + window.GeoUI.escapeHtml(s.content || '') + '</p>' +
            linkHtml;
          subsBox.appendChild(block);
        });
      }
    }

    function clearGradeErrors() {
      ['err-grade-score', 'err-grade-feedback'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    gradeForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearGradeErrors();

      const idRaw = document.getElementById('grade-assign-id').value.trim();
      const scoreRaw = document.getElementById('grade-score').value.trim();
      const status = document.getElementById('grade-status').value;
      const feedback = document.getElementById('grade-feedback').value.trim();
      const scoreNum = parseFloat(scoreRaw);

      let valid = true;
      if (scoreRaw === '' || !isFinite(scoreNum) || scoreNum < 0 || scoreNum > 10) {
        document.getElementById('err-grade-score').textContent = 'Nhập điểm hợp lệ từ 0 đến 10.';
        valid = false;
      }
      if (feedback.length < 6) {
        document.getElementById('err-grade-feedback').textContent = 'Nhập nhận xét tối thiểu 6 ký tự.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      const idx = (store.assignments || []).findIndex(function (a) { return String(a.id) === idRaw; });
      if (idx === -1) return;

      const updated = Object.assign({}, store.assignments[idx], {
        status: status,
        score: Number(scoreNum.toFixed(1)),
        feedback: feedback
      });
      store.assignments[idx] = updated;

      // Also update matching submissions if present
      (store.submissions || []).forEach(function (s) {
        if (String(s.assignmentId) === idRaw) {
          s.score = updated.score;
          s.feedback = updated.feedback;
          s.status = updated.status;
        }
      });

      const notif = {
        id: Date.now(),
        title: 'Giáo viên đã chấm bài "' + updated.title + '" — Điểm: ' + formatScore(updated.score),
        date: new Date().toISOString().slice(0, 10),
        read: false
      };
      store.notifications = store.notifications || [];
      store.notifications.unshift(notif);

      window.GeoStore.saveStore(store);
      await window.GeoStore.syncToApi('assignments', 'PATCH', updated, updated.id);
      await window.GeoStore.syncToApi('notifications', 'POST', notif);

      window.GeoUI.showToast('Đã lưu điểm ' + formatScore(updated.score) + ' và gửi phản hồi.', 'success');
      updateKpis();
      renderList();
      renderGradePanel();
    });

    function clearAssignErrors() {
      ['err-assign-title', 'err-assign-due'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    function openAssignEditor(assign) {
      clearAssignErrors();
      switchTab('create');
      document.getElementById('assign-id').value = assign ? String(assign.id) : '';
      document.getElementById('assign-title').value = assign ? (assign.title || '') : '';
      document.getElementById('assign-chapter').value = assign ? normalizeChapterId(assign.chapterId) : 'ch3';
      document.getElementById('assign-due').value = assign ? (assign.dueDate || '2026-12-31') : '2026-12-31';
      document.getElementById('assign-desc').value = assign ? (assign.description || '') : '';
      document.getElementById('assign-form-heading').textContent = assign ? 'Chỉnh sửa đề bài tập' : 'Giao bài tập mới cho lớp';
      document.getElementById('assign-title').focus();
    }

    assignForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearAssignErrors();

      const idRaw = document.getElementById('assign-id').value.trim();
      const title = document.getElementById('assign-title').value.trim();
      const chapterId = normalizeChapterId(document.getElementById('assign-chapter').value);
      const dueDate = document.getElementById('assign-due').value.trim();
      const description = document.getElementById('assign-desc').value.trim();

      let valid = true;
      if (title.length < 4) {
        document.getElementById('err-assign-title').textContent = 'Tiêu đề bài tập tối thiểu 4 ký tự.';
        valid = false;
      }
      if (!dueDate) {
        document.getElementById('err-assign-due').textContent = 'Vui lòng chọn hạn nộp bài.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      store.assignments = store.assignments || [];

      if (idRaw) {
        const idx = store.assignments.findIndex(function (a) { return String(a.id) === idRaw; });
        if (idx !== -1) {
          const updated = Object.assign({}, store.assignments[idx], {
            title: title,
            chapterId: chapterId,
            dueDate: dueDate,
            description: description
          });
          store.assignments[idx] = updated;
          selectedId = updated.id;
          window.GeoStore.saveStore(store);
          await window.GeoStore.syncToApi('assignments', 'PATCH', updated, updated.id);
          window.GeoUI.showToast('Đã cập nhật đề bài "' + title + '".', 'success');
        }
      } else {
        const newAssign = {
          id: Date.now(),
          title: title,
          chapterId: chapterId,
          dueDate: dueDate,
          description: description,
          status: 'Pending',
          score: null,
          feedback: ''
        };
        store.assignments.unshift(newAssign);
        selectedId = newAssign.id;

        const notif = {
          id: Date.now() + 1,
          title: 'Bài tập mới: ' + title + ' (Hạn nộp: ' + dueDate + ')',
          date: new Date().toISOString().slice(0, 10),
          read: false
        };
        store.notifications = store.notifications || [];
        store.notifications.unshift(notif);

        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('assignments', 'POST', newAssign);
        await window.GeoStore.syncToApi('notifications', 'POST', notif);
        window.GeoUI.showToast('Đã giao bài tập mới "' + title + '".', 'success');
      }

      assignForm.reset();
      document.getElementById('assign-id').value = '';
      switchTab('grade');
      updateKpis();
      renderList();
      renderGradePanel();
    });

    listEl.addEventListener('click', async function (e) {
      const gradeBtn = e.target.closest('[data-grade-assign]');
      if (gradeBtn) {
        selectedId = gradeBtn.getAttribute('data-grade-assign');
        switchTab('grade');
        renderList();
        renderGradePanel();
        return;
      }

      const editBtn = e.target.closest('[data-edit-assign]');
      if (editBtn) {
        const aid = editBtn.getAttribute('data-edit-assign');
        const found = (store.assignments || []).find(function (a) { return String(a.id) === aid; });
        if (found) openAssignEditor(found);
        return;
      }

      const delBtn = e.target.closest('[data-del-assign]');
      if (delBtn) {
        const aid = delBtn.getAttribute('data-del-assign');
        const found = (store.assignments || []).find(function (a) { return String(a.id) === aid; });
        if (!found) return;
        store = window.GeoStore.getStore();
        store.assignments = (store.assignments || []).filter(function (a) { return String(a.id) !== aid; });
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('assignments', 'DELETE', null, found.id);
        if (String(selectedId) === aid) {
          selectedId = store.assignments[0] ? store.assignments[0].id : null;
        }
        window.GeoUI.showToast('Đã xóa bài tập "' + found.title + '".', 'success');
        updateKpis();
        renderList();
        renderGradePanel();
      }
    });

    document.getElementById('btn-new-assign').addEventListener('click', function () {
      openAssignEditor(null);
    });
    document.getElementById('btn-reset-assign-form').addEventListener('click', function () {
      assignForm.reset();
      clearAssignErrors();
    });
    statusFilter.addEventListener('change', renderList);
    searchInput.addEventListener('input', renderList);
    document.getElementById('btn-assign-reset').addEventListener('click', function () {
      statusFilter.value = 'all';
      searchInput.value = '';
      renderList();
    });

    updateKpis();
    renderList();
    renderGradePanel();
  }

  document.addEventListener('DOMContentLoaded', initTeacherAssignment);
})();
