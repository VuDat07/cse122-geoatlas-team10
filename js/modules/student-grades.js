/* ==========================================================================
   GeoAtlas — Bảng điểm quá trình Học sinh (pages/student-grades.html)
   Tính điểm minh bạch từ dữ liệu thật trong GeoStore (Quiz, Bài tập, Giáo trình).
   Không bịa điểm: mục nào chưa có dữ liệu hiển thị "Chưa có dữ liệu" / "--".
   ========================================================================== */

(function () {
  'use strict';

  function fmt2(n) {
    if (n === null || n === undefined || !isFinite(Number(n))) return '--';
    return Number(n).toFixed(2);
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const tbody = document.getElementById('gradebook-tbody');
    if (!tbody) return;

    const overallEl = document.getElementById('grade-overall-value');
    const noteEl = document.getElementById('gradebook-status-note');
    const chartWrap = document.getElementById('grade-chart-wrap');
    const chartEmpty = document.getElementById('grade-chart-empty');
    const chartCanvas = document.getElementById('grade-quiz-chart');

    const store = await window.GeoStore.loadInitialData(false);
    const curUser = window.GeoAuth ? window.GeoAuth.getCurrentUser() : (store.profile || { id: 1, name: 'Vũ Đức Lợi', mssv: '2551271177', className: '12A3' });
    const quizResults = (store.quizResults || []).filter(function (r) {
      return r.userId ? String(r.userId) === String(curUser.id) : String(curUser.id) === '1';
    });
    const lessons = store.lessons || [];

    const courseEl = document.querySelector('.stu-gradebook__course');
    if (courseEl) {
      courseEl.textContent = 'Lớp ' + (curUser.className || '12A3') + ' — Địa lí 12 (GeoAtlas)';
      if (courseEl.nextElementSibling) {
        courseEl.nextElementSibling.textContent = 'Học sinh: ' + curUser.name + (curUser.mssv ? ' · MSSV ' + curUser.mssv : '');
      }
    }

    // 1. Chuyên cần — Học giáo trình (30%)
    const completedLessons = lessons.filter(function (l) { return l.completed; });
    const lessonScore = lessons.length > 0 ? (completedLessons.length / lessons.length) * 10 : null;

    // 2. Quiz ôn tập Địa lí (70%): trung bình quy thang 10 các lượt đã làm
    let quizScore = null;
    if (quizResults.length > 0) {
      const sumQ = quizResults.reduce(function (acc, r) {
        return acc + (r.score / Math.max(1, r.total)) * 10;
      }, 0);
      quizScore = sumQ / quizResults.length;
    }

    // Tổng kết theo trọng số 30% Chuyên cần + 70% Quiz
    const parts = [
      { score: lessonScore, w: 0.3 },
      { score: quizScore, w: 0.7 }
    ];
    const weightedSum = parts.reduce(function (acc, p) {
      return acc + (p.score !== null ? p.score * p.w : 0);
    }, 0);
    const activeWeight = parts.reduce(function (acc, p) {
      return acc + (p.score !== null ? p.w : 0);
    }, 0);

    if (overallEl) {
      if (activeWeight > 0) {
        const currentScore = weightedSum / activeWeight;
        overallEl.innerHTML = fmt2(currentScore) + ' <span style="font-size:1rem; color:var(--color-muted);">/ 10</span>';
      } else {
        overallEl.innerHTML = '-- <span style="font-size:1rem; color:var(--color-muted);">/ 10</span>';
      }
    }

    if (noteEl) {
      noteEl.textContent =
        'Tổng hợp thực tế: ' + completedLessons.length + '/' + lessons.length + ' chuyên đề đã học · ' +
        quizResults.length + ' lượt làm Quiz.';
    }

    const components = [
      {
        id: 'comp-lessons',
        title: 'Chuyên cần — Học giáo trình',
        desc: 'Tính theo tỉ lệ chuyên đề đã hoàn thành trong không gian Giáo trình.',
        weight: '30%',
        countLabel: completedLessons.length + ' / ' + lessons.length + ' chuyên đề',
        score: lessonScore,
        details: lessons.map(function (l) {
          return l.title + ' — ' + (l.completed ? 'Đã hoàn thành' : 'Chưa hoàn thành');
        })
      },
      {
        id: 'comp-quiz',
        title: 'Quiz ôn tập Địa lí',
        desc: 'Trung bình điểm quy thang 10 của tất cả các lượt làm Quiz đã lưu.',
        weight: '70%',
        countLabel: quizResults.length + ' lượt',
        score: quizScore,
        details: quizResults.length > 0
          ? quizResults.map(function (r, idx) {
              const s10 = ((r.score / Math.max(1, r.total)) * 10).toFixed(2);
              return 'Lượt ' + (idx + 1) + ': ' + r.score + '/' + r.total + ' câu (' + s10 + '/10)';
            })
          : ['Chưa có dữ liệu — hãy làm ít nhất 1 lượt Quiz tại trang Quiz ôn tập.']
      }
    ];

    tbody.innerHTML = '';
    components.forEach(function (comp) {
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      const title = document.createElement('p');
      title.className = 'stu-grade-comp__title';
      title.textContent = comp.title;

      const desc = document.createElement('p');
      desc.className = 'stu-grade-comp__desc';
      desc.textContent = comp.desc;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'stu-grade-expand';
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.textContent = '▸ Xem chi tiết cách tính (' + comp.details.length + ' mục)';

      const detailDiv = document.createElement('div');
      detailDiv.className = 'stu-grade-detail hidden';
      const ul = document.createElement('ul');
      comp.details.forEach(function (line) {
        const li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      });
      detailDiv.appendChild(ul);

      toggleBtn.addEventListener('click', function () {
        const open = detailDiv.classList.toggle('hidden') === false;
        toggleBtn.setAttribute('aria-expanded', String(open));
        toggleBtn.textContent = (open ? '▾ Ẩn chi tiết (' : '▸ Xem chi tiết cách tính (') + comp.details.length + ' mục)';
      });

      tdName.appendChild(title);
      tdName.appendChild(desc);
      tdName.appendChild(toggleBtn);
      tdName.appendChild(detailDiv);

      const tdWeight = document.createElement('td');
      tdWeight.className = 'is-center';
      tdWeight.textContent = comp.weight;

      const tdCount = document.createElement('td');
      tdCount.className = 'is-center';
      tdCount.style.whiteSpace = 'pre-line';
      tdCount.textContent = comp.countLabel;

      const tdScore = document.createElement('td');
      tdScore.className = 'is-right';
      const scSpan = document.createElement('span');
      scSpan.className = 'stu-grade-score';
      scSpan.textContent = comp.score !== null ? fmt2(comp.score) : 'Chưa có';
      tdScore.appendChild(scSpan);

      tr.appendChild(tdName);
      tr.appendChild(tdWeight);
      tr.appendChild(tdCount);
      tr.appendChild(tdScore);
      tbody.appendChild(tr);
    });

    // Progress chart (Chart.js)
    if (chartWrap && chartEmpty && chartCanvas) {
      if (quizResults.length === 0) {
        chartWrap.classList.add('hidden');
        chartEmpty.classList.remove('hidden');
      } else if (window.Chart) {
        chartWrap.classList.remove('hidden');
        chartEmpty.classList.add('hidden');
        const labels = quizResults.slice(-10).map(function (r, i) { return 'Lượt ' + (i + 1); });
        const vals = quizResults.slice(-10).map(function (r) { return Number(((r.score / Math.max(1, r.total)) * 10).toFixed(2)); });
        new window.Chart(chartCanvas.getContext('2d'), {
          type: 'line',
          data: {
            labels: labels,
            datasets: [{
              label: 'Điểm Quiz (thang 10)',
              data: vals,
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
            scales: { y: { beginAtZero: true, max: 10 } },
            plugins: { legend: { display: false } }
          }
        });
      }
    }
  });
})();
