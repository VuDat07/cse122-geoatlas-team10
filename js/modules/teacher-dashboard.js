/* ==========================================================================
   GeoAtlas — Teacher Dashboard (teacher-dashboard.js)
   Nối dữ liệu thật từ GeoAuth (loadUsers) & GeoStore (loadInitialData).
   ========================================================================== */

(function () {
  'use strict';

  function normalizeText(value) {
    return String(value === null || value === undefined ? '' : value)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .trim();
  }

  function formatScore(val) {
    if (val === null || val === undefined || !isFinite(Number(val))) return '--';
    return Number(val).toFixed(1).replace('.', ',') + ' / 10';
  }

  async function initTeacherDashboard() {
    const kpiStudents = document.getElementById('kpi-students');
    if (!kpiStudents) return;

    const teacher = window.TeacherNav ? window.TeacherNav.requireTeacherAuth() : null;
    if (!teacher) return;

    const eyebrow = document.getElementById('tea-dash-eyebrow');
    if (eyebrow) {
      eyebrow.textContent = 'Không gian Giáo viên · Lớp ' + (teacher.className || '12A3') + ' · Tổng quan';
    }

    let store = null;
    let users = [];
    try {
      const results = await Promise.all([
        window.GeoStore.loadInitialData(false),
        window.GeoAuth.loadUsers()
      ]);
      store = results[0];
      users = results[1] || [];
    } catch (err) {
      if (window.GeoUI) window.GeoUI.showToast('Không thể tải dữ liệu lớp học.', 'error');
      return;
    }

    if (window.TeacherNav) {
      window.TeacherNav.updateApiStatusBadge('tea-api-status');
    }

    const students = users.filter(function (u) { return u.role === 'student'; });
    const regions = store.regions || [];
    const places = store.places || [];
    const lessons = store.lessons || [];
    const mapLayers = store.mapLayers || [];
    const assignments = store.assignments || [];
    const submissions = store.submissions || [];
    const quizResults = store.quizResults || [];

    const ungradedSubs = submissions.filter(function (s) {
      return s.score === null || s.score === undefined;
    }).length;
    const pendingAssigns = assignments.filter(function (a) {
      return a.status !== 'Completed' || a.score === null || a.score === undefined;
    }).length;
    const pendingGradeCount = Math.max(ungradedSubs, pendingAssigns);

    // KPI strip
    kpiStudents.textContent = students.length + ' HS';
    document.getElementById('kpi-regions-places').textContent = regions.length + ' vùng · ' + places.length + ' ĐD';
    document.getElementById('kpi-lessons-layers').textContent = lessons.length + ' bài · ' + mapLayers.length + ' lớp';
    document.getElementById('kpi-pending-grade').textContent = pendingGradeCount + ' bài';

    renderScoreChart(quizResults, assignments);
    renderStudentsTable(students, quizResults, submissions);
    renderAssignmentsSummary(assignments, submissions);
    renderLessonsSummary(lessons, regions);

    const searchInput = document.getElementById('tea-student-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        const kw = normalizeText(searchInput.value);
        const filtered = students.filter(function (s) {
          if (!kw) return true;
          return normalizeText(s.name).includes(kw) ||
            normalizeText(s.mssv).includes(kw) ||
            normalizeText(s.email).includes(kw) ||
            normalizeText(s.className).includes(kw);
        });
        renderStudentsTable(filtered, quizResults, submissions);
      });
    }
  }

  function renderScoreChart(quizResults, assignments) {
    const wrap = document.getElementById('tea-chart-wrap');
    const empty = document.getElementById('tea-chart-empty');
    const canvas = document.getElementById('tea-scores-chart');
    const summaryEl = document.getElementById('tea-chart-summary');
    if (!wrap || !empty || !canvas) return;

    const points = [];
    (quizResults || []).slice(-6).forEach(function (r, idx) {
      const s10 = Number(((r.score / Math.max(1, r.total)) * 10).toFixed(1));
      points.push({ label: 'Quiz #' + (idx + 1), score: s10, kind: 'quiz' });
    });
    (assignments || []).forEach(function (a) {
      if (a.score !== null && a.score !== undefined && isFinite(Number(a.score))) {
        const shortTitle = a.title.length > 22 ? a.title.slice(0, 22) + '…' : a.title;
        points.push({ label: shortTitle, score: Number(a.score), kind: 'assign' });
      }
    });

    if (points.length === 0) {
      wrap.classList.add('hidden');
      empty.classList.remove('hidden');
      if (summaryEl) summaryEl.textContent = '0 bản ghi điểm';
      return;
    }

    const avg = points.reduce(function (acc, p) { return acc + p.score; }, 0) / points.length;
    if (summaryEl) {
      summaryEl.textContent = points.length + ' bản ghi · TB ' + avg.toFixed(1).replace('.', ',') + ' / 10';
    }

    wrap.classList.remove('hidden');
    empty.classList.add('hidden');

    if (window.Chart) {
      new window.Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: points.map(function (p) { return p.label; }),
          datasets: [{
            label: 'Điểm (thang 10)',
            data: points.map(function (p) { return p.score; }),
            backgroundColor: points.map(function (p) {
              return p.kind === 'quiz' ? 'rgba(21, 128, 61, 0.82)' : 'rgba(5, 150, 105, 0.65)';
            }),
            borderColor: '#15803d',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true, max: 10 }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });
    }
  }

  function renderStudentsTable(students, quizResults, submissions) {
    const box = document.getElementById('tea-students-box');
    if (!box) return;

    if (!students || students.length === 0) {
      box.innerHTML =
        '<div class="state-box" style="padding:20px;">' +
          '<p style="margin:0; color:var(--color-muted);">Không tìm thấy học sinh phù hợp.</p>' +
        '</div>';
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'tea-table-wrap';
    const table = document.createElement('table');
    table.className = 'tea-table';
    table.innerHTML =
      '<thead>' +
        '<tr>' +
          '<th>Học sinh</th>' +
          '<th>MSSV</th>' +
          '<th>Lớp</th>' +
          '<th>Bài nộp</th>' +
          '<th>Trạng thái</th>' +
        '</tr>' +
      '</thead>' +
      '<tbody></tbody>';

    const tbody = table.querySelector('tbody');
    students.forEach(function (st) {
      const stSubs = (submissions || []).filter(function (s) {
        return String(s.studentId) === String(st.id) || (s.studentEmail && s.studentEmail === st.email);
      }).length;
      const isLocked = st.status === 'Locked';
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<td><strong>' + window.GeoUI.escapeHtml(st.name) + '</strong><br><span class="tea-mono">' + window.GeoUI.escapeHtml(st.email) + '</span></td>' +
        '<td class="tea-mono">' + window.GeoUI.escapeHtml(st.mssv || '--') + '</td>' +
        '<td>' + window.GeoUI.escapeHtml(st.className || '12A3') + '</td>' +
        '<td class="tea-mono">' + stSubs + ' bài</td>' +
        '<td><span class="stu-badge ' + (isLocked ? 'stu-badge--danger' : 'stu-badge--success') + '">' +
          (isLocked ? 'Đã khóa' : 'Đang học') +
        '</span></td>';
      tbody.appendChild(tr);
    });

    wrap.appendChild(table);
    box.innerHTML = '';
    box.appendChild(wrap);
  }

  function renderAssignmentsSummary(assignments, submissions) {
    const box = document.getElementById('tea-assignments-list');
    if (!box) return;
    box.innerHTML = '';

    if (!assignments || assignments.length === 0) {
      box.innerHTML = '<p style="color:var(--color-muted); margin:0;">Chưa có bài tập nào được giao.</p>';
      return;
    }

    assignments.slice(0, 5).forEach(function (a) {
      const subCount = (submissions || []).filter(function (s) {
        return String(s.assignmentId) === String(a.id);
      }).length;
      const isGraded = a.status === 'Completed' && a.score !== null && a.score !== undefined;

      const row = document.createElement('div');
      row.className = 'stu-list-row';
      row.innerHTML =
        '<div>' +
          '<a href="teacher-assignment.html" style="font-weight:600; color:var(--color-text);">' + window.GeoUI.escapeHtml(a.title) + '</a>' +
          '<div class="tea-mono" style="margin-top:4px;">Hạn: ' + window.GeoUI.escapeHtml(a.dueDate || '--') +
            ' · ' + subCount + ' bài nộp' +
            (isGraded ? ' · Điểm: ' + formatScore(a.score) : '') +
          '</div>' +
        '</div>' +
        '<span class="stu-badge ' + (isGraded ? 'stu-badge--success' : 'stu-badge--pending') + '">' +
          (isGraded ? 'Đã chấm' : 'Chờ chấm') +
        '</span>';
      box.appendChild(row);
    });
  }

  function renderLessonsSummary(lessons, regions) {
    const box = document.getElementById('tea-lessons-list');
    if (!box) return;
    box.innerHTML = '';

    if (!lessons || lessons.length === 0) {
      box.innerHTML = '<p style="color:var(--color-muted); margin:0;">Chưa có bài giảng nào.</p>';
      return;
    }

    const regionMap = {};
    (regions || []).forEach(function (r) { regionMap[r.code] = r.name; });

    lessons.slice(0, 5).forEach(function (ls) {
      const row = document.createElement('div');
      row.className = 'stu-list-row';
      const regionName = regionMap[ls.regionCode] || ls.regionCode || 'Toàn quốc';
      const placeCount = Array.isArray(ls.places) ? ls.places.length : 0;

      row.innerHTML =
        '<div>' +
          '<strong style="font-size:0.9375rem;">' + window.GeoUI.escapeHtml(ls.title) + '</strong>' +
          '<div class="tea-mono" style="margin-top:4px;">Vùng: ' + window.GeoUI.escapeHtml(regionName) + ' · ' + placeCount + ' địa danh</div>' +
        '</div>' +
        '<a class="ui-link" style="flex-shrink:0;" href="teacher-lesson-build.html">Chỉnh sửa →</a>';
      box.appendChild(row);
    });
  }

  document.addEventListener('DOMContentLoaded', initTeacherDashboard);
})();
