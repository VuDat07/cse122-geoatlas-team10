/* ==========================================================================
   GeoAtlas — Module Giáo trình Địa lí 12 (SGK Kết nối tri thức, tái bản 2026)
   Đọc dữ liệu từ assets/data/curriculum.json & assets/data/regions-sgk12.json.
   Flow: Chọn chương (1–4) -> Danh sách bài -> Khung đọc bài học.
   Giữ nguyên toàn bộ logic Dashboard, Quiz, Bản đồ, Auth hiện có.
   ========================================================================== */

(function () {
  'use strict';

  const CURRICULUM_URL = '../assets/data/curriculum.json';
  const REGIONS_SGK_URL = '../assets/data/regions-sgk12.json';

  function formatVi(n) {
    if (n === null || n === undefined || !isFinite(Number(n))) return 'Chưa có dữ liệu';
    return Number(n).toLocaleString('vi-VN');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const root = document.getElementById('sgk-curriculum-root');
    if (!root) return;

    const chapterTabsEl = document.getElementById('sgk-chapter-tabs');
    const lessonListEl = document.getElementById('sgk-lesson-list');
    const readerEl = document.getElementById('sgk-lesson-reader');
    const stateEl = document.getElementById('sgk-curriculum-state');
    const workspaceEl = document.getElementById('sgk-curriculum-workspace');

    let curriculum = null;
    let regionsById = {};
    let regionsSource = '';
    let activeChapterId = 'ch3';
    let activeLessonNumber = 11;

    function showLoading() {
      if (workspaceEl) workspaceEl.classList.add('hidden');
      if (stateEl) {
        stateEl.innerHTML =
          '<div class="stu-panel">' +
            '<div class="skeleton" style="width:45%;"></div>' +
            '<div class="skeleton" style="width:85%;"></div>' +
            '<div class="skeleton" style="width:70%;"></div>' +
          '</div>';
      }
    }

    function showError(msg) {
      if (workspaceEl) workspaceEl.classList.add('hidden');
      if (!stateEl) return;
      stateEl.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'state-box is-error';
      const p = document.createElement('p');
      p.textContent = msg || 'Không tải được dữ liệu giáo trình.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = 'Thử lại';
      btn.addEventListener('click', function () { loadCurriculum(false); });
      box.appendChild(p);
      box.appendChild(btn);
      stateEl.appendChild(box);
    }

    function showEmpty(msg) {
      if (workspaceEl) workspaceEl.classList.add('hidden');
      if (!stateEl) return;
      stateEl.innerHTML = '<div class="state-box"><p>' + window.GeoUI.escapeHtml(msg || 'Chưa có bài học nào trong giáo trình.') + '</p></div>';
    }

    function getActiveChapter() {
      if (!curriculum || !Array.isArray(curriculum.chapters)) return null;
      return curriculum.chapters.find(function (c) { return c.id === activeChapterId; }) || curriculum.chapters[0];
    }

    function renderChapterTabs() {
      if (!chapterTabsEl || !curriculum) return;
      chapterTabsEl.innerHTML = '';
      const buttons = [];

      curriculum.chapters.forEach(function (ch, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sgk-ch-tab' + (ch.id === activeChapterId ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(ch.id === activeChapterId));
        btn.dataset.chapterId = ch.id;

        const num = document.createElement('span');
        num.className = 'sgk-ch-tab__num';
        num.textContent = 'Chương ' + ch.number + ' · ' + ch.lessonRange;

        const title = document.createElement('span');
        title.className = 'sgk-ch-tab__title';
        title.textContent = ch.title;

        btn.appendChild(num);
        btn.appendChild(title);

        btn.addEventListener('click', function () {
          selectChapter(ch.id);
        });

        btn.addEventListener('keydown', function (e) {
          let nextIdx = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % buttons.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + buttons.length) % buttons.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = buttons.length - 1;
          if (nextIdx !== null) {
            e.preventDefault();
            buttons[nextIdx].focus();
            selectChapter(curriculum.chapters[nextIdx].id);
          }
        });

        chapterTabsEl.appendChild(btn);
        buttons.push(btn);
      });
    }

    function selectChapter(chId) {
      activeChapterId = chId;
      const ch = getActiveChapter();
      if (ch && ch.lessons && ch.lessons.length > 0) {
        const hasCur = ch.lessons.some(function (l) { return l.number === activeLessonNumber; });
        if (!hasCur) activeLessonNumber = ch.lessons[0].number;
      }
      renderChapterTabs();
      renderLessonList();
      renderLessonReader();
    }

    function renderLessonList() {
      if (!lessonListEl) return;
      const ch = getActiveChapter();
      lessonListEl.innerHTML = '';

      if (!ch || !Array.isArray(ch.lessons) || ch.lessons.length === 0) {
        lessonListEl.innerHTML = '<p style="color:var(--color-muted); font-size:0.875rem;">Chưa có bài học trong chương này.</p>';
        return;
      }

      ch.lessons.forEach(function (lesson) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sgk-lesson-btn' + (lesson.number === activeLessonNumber ? ' is-active' : '');
        btn.setAttribute('aria-current', lesson.number === activeLessonNumber ? 'true' : 'false');

        const top = document.createElement('div');
        top.className = 'sgk-lesson-btn__top';

        const code = document.createElement('span');
        code.className = 'sgk-lesson-btn__num';
        code.textContent = 'Bài ' + lesson.number + ' · tr.' + lesson.page;
        top.appendChild(code);

        if (lesson.type === 'practice') {
          const tag = document.createElement('span');
          tag.className = 'stu-badge stu-badge--pending';
          tag.textContent = 'Thực hành';
          top.appendChild(tag);
        } else if (lesson.status !== 'ready') {
          const tag = document.createElement('span');
          tag.className = 'stu-badge';
          tag.textContent = 'Sắp cập nhật';
          top.appendChild(tag);
        }

        const title = document.createElement('span');
        title.className = 'sgk-lesson-btn__title';
        title.textContent = lesson.title;

        btn.appendChild(top);
        btn.appendChild(title);

        btn.addEventListener('click', function () {
          activeLessonNumber = lesson.number;
          renderLessonList();
          renderLessonReader();
        });

        lessonListEl.appendChild(btn);
      });
    }

    function buildRegionStatsBlock(regionId, mapRegionCode) {
      const r = regionsById[regionId];
      if (!r) return null;

      const wrap = document.createElement('section');
      wrap.className = 'sgk-region-box';
      wrap.setAttribute('aria-label', 'Số liệu vùng ' + r.name);

      const head = document.createElement('div');
      head.className = 'sgk-region-box__head';

      const left = document.createElement('div');
      left.innerHTML =
        '<p class="ui-eyebrow" style="margin:0 0 4px;">Dữ liệu 6 vùng · 34 tỉnh (2024)</p>' +
        '<h4 style="margin:0; font-family:var(--ui-display); font-style:italic; font-size:1.125rem;">' + window.GeoUI.escapeHtml(r.name) + '</h4>';

      const mapBtn = document.createElement('a');
      mapBtn.className = 'btn btn-primary';
      mapBtn.href = 'student-map.html' + (mapRegionCode ? '?region=' + encodeURIComponent(mapRegionCode) : '');
      mapBtn.textContent = 'Xem trên bản đồ →';

      head.appendChild(left);
      head.appendChild(mapBtn);
      wrap.appendChild(head);

      const dl = document.createElement('dl');
      dl.className = 'sgk-stats-dl';

      const areaVal = r.area_note ? (r.area_note + ' (' + formatVi(r.area_km2) + ' km²)') : (formatVi(r.area_km2) + ' km²');
      const popVal = r.population_note ? (r.population_note + ' (' + formatVi(r.population_million) + ' triệu người)') : (formatVi(r.population_million) + ' triệu người');

      [
        ['Diện tích (2024)', areaVal],
        ['Dân số (2024)', popVal + ' (' + formatVi(r.population_share_pct) + '% cả nước)'],
        ['Tỉ lệ tăng dân số (2024)', formatVi(r.growth_pct) + '%'],
        ['Mật độ dân số (2024)', formatVi(r.density) + ' người/km²'],
        ['Tỉ lệ dân thành thị (2024)', formatVi(r.urban_pct) + '%'],
        ['Các tỉnh/thành (' + (r.provinces ? r.provinces.length : 0) + ')', (r.provinces || []).join(', ') || 'Chưa có dữ liệu'],
        ['Đặc điểm nổi bật', r.note || 'Chưa có dữ liệu']
      ].forEach(function (pair) {
        const dt = document.createElement('dt');
        dt.textContent = pair[0];
        const dd = document.createElement('dd');
        dd.textContent = pair[1];
        dl.appendChild(dt);
        dl.appendChild(dd);
      });

      wrap.appendChild(dl);

      if (regionsSource) {
        const src = document.createElement('p');
        src.className = 'vn-map-source';
        src.style.marginTop = '8px';
        src.textContent = 'Nguồn số liệu vùng: ' + regionsSource + '.';
        wrap.appendChild(src);
      }

      return wrap;
    }

    function renderLessonReader() {
      if (!readerEl) return;
      const ch = getActiveChapter();
      if (!ch) return;
      const lessons = ch.lessons || [];
      const idx = lessons.findIndex(function (l) { return l.number === activeLessonNumber; });
      const lesson = idx !== -1 ? lessons[idx] : lessons[0];
      if (!lesson) return;

      readerEl.innerHTML = '';

      const metaBar = document.createElement('div');
      metaBar.className = 'sgk-reader__meta';
      metaBar.innerHTML =
        '<span class="ui-eyebrow" style="margin:0;">Chương ' + ch.number + ' · Bài ' + lesson.number + '</span>' +
        (lesson.type === 'practice' ? '<span class="stu-badge stu-badge--pending">Thực hành</span>' : '<span class="stu-badge stu-badge--success">Lí thuyết</span>');
      readerEl.appendChild(metaBar);

      const h3 = document.createElement('h3');
      h3.className = 'sgk-reader__title';
      h3.textContent = 'Bài ' + lesson.number + ': ' + lesson.title;
      readerEl.appendChild(h3);

      const srcTop = document.createElement('p');
      srcTop.className = 'sgk-reader__source';
      srcTop.textContent = lesson.source || ('Nguồn: SGK Địa lí 12, tr.' + lesson.page);
      readerEl.appendChild(srcTop);

      if (lesson.status !== 'ready') {
        const pendingBox = document.createElement('div');
        pendingBox.className = 'state-box';
        pendingBox.style.textAlign = 'left';
        pendingBox.style.marginTop = '16px';
        pendingBox.innerHTML =
          '<p style="margin:0 0 8px; font-weight:600; color:var(--color-text);">Nội dung tóm tắt Chương ' + ch.number + ' đang được biên soạn.</p>' +
          '<p style="margin:0; font-size:0.875rem; color:var(--color-muted);">Hiện tại <strong>Chương 3 (Bài 11 – 21: Địa lí các vùng kinh tế - xã hội &amp; Biển Đông)</strong> đã hoàn thiện đầy đủ theo SGK Địa lí 12 (tái bản 2026). Bạn có thể chuyển sang Chương 3 để đọc ngay.</p>';
        readerEl.appendChild(pendingBox);
      } else {
        if (lesson.photo) {
          const fig = document.createElement('figure');
          fig.className = 'sgk-reader__figure';
          const img = document.createElement('img');
          img.src = lesson.photo;
          img.alt = lesson.photoAlt || lesson.title;
          img.loading = 'lazy';
          img.decoding = 'async';
          const cap = document.createElement('figcaption');
          cap.textContent = lesson.photoAlt || lesson.title;
          fig.appendChild(img);
          fig.appendChild(cap);
          readerEl.appendChild(fig);
        }

        if (lesson.regionId) {
          const regBlock = buildRegionStatsBlock(lesson.regionId, lesson.mapRegionCode);
          if (regBlock) readerEl.appendChild(regBlock);
        }

        if (Array.isArray(lesson.objectives) && lesson.objectives.length > 0) {
          const secObj = document.createElement('section');
          secObj.className = 'sgk-reader__section';
          const h4 = document.createElement('h4');
          h4.textContent = 'Mục tiêu bài học';
          const ul = document.createElement('ul');
          lesson.objectives.forEach(function (o) {
            const li = document.createElement('li');
            li.textContent = o;
            ul.appendChild(li);
          });
          secObj.appendChild(h4);
          secObj.appendChild(ul);
          readerEl.appendChild(secObj);
        }

        if (lesson.type === 'practice' && lesson.task) {
          const secTask = document.createElement('section');
          secTask.className = 'sgk-reader__section';
          const h4 = document.createElement('h4');
          h4.textContent = 'Nhiệm vụ thực hành';
          const p = document.createElement('p');
          p.textContent = lesson.task;
          secTask.appendChild(h4);
          secTask.appendChild(p);
          readerEl.appendChild(secTask);
        }

        if (Array.isArray(lesson.mainPoints) && lesson.mainPoints.length > 0) {
          const secMain = document.createElement('section');
          secMain.className = 'sgk-reader__section';
          const h4 = document.createElement('h4');
          h4.textContent = 'Nội dung chính';
          const ul = document.createElement('ul');
          lesson.mainPoints.forEach(function (pt) {
            const li = document.createElement('li');
            li.textContent = pt;
            ul.appendChild(li);
          });
          secMain.appendChild(h4);
          secMain.appendChild(ul);
          readerEl.appendChild(secMain);
        }

        if (Array.isArray(lesson.keywords) && lesson.keywords.length > 0) {
          const secKw = document.createElement('section');
          secKw.className = 'sgk-reader__section';
          const h4 = document.createElement('h4');
          h4.textContent = 'Từ khóa trọng tâm';
          const kwList = document.createElement('ul');
          kwList.className = 'chips';
          lesson.keywords.forEach(function (kw) {
            const li = document.createElement('li');
            li.className = 'chip';
            li.textContent = kw;
            kwList.appendChild(li);
          });
          secKw.appendChild(h4);
          secKw.appendChild(kwList);
          readerEl.appendChild(secKw);
        }
      }

      // Previous / Next lesson navigation within chapter
      const navRow = document.createElement('div');
      navRow.className = 'sgk-reader__nav';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn-outline';
      prevBtn.disabled = idx <= 0;
      prevBtn.textContent = idx > 0 ? '← Bài ' + lessons[idx - 1].number : '← Bài trước';
      if (idx > 0) {
        prevBtn.addEventListener('click', function () {
          activeLessonNumber = lessons[idx - 1].number;
          renderLessonList();
          renderLessonReader();
        });
      }

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-secondary';
      nextBtn.disabled = idx < 0 || idx >= lessons.length - 1;
      nextBtn.textContent = (idx >= 0 && idx < lessons.length - 1) ? 'Bài ' + lessons[idx + 1].number + ' →' : 'Bài tiếp theo →';
      if (idx >= 0 && idx < lessons.length - 1) {
        nextBtn.addEventListener('click', function () {
          activeLessonNumber = lessons[idx + 1].number;
          renderLessonList();
          renderLessonReader();
        });
      }

      const quizLink = document.createElement('a');
      quizLink.className = 'btn btn-primary';
      quizLink.href = 'student-quiz.html?chapter=' + encodeURIComponent(ch.id);
      quizLink.textContent = 'Làm Quiz Chương ' + ch.number + ' →';

      navRow.appendChild(prevBtn);
      navRow.appendChild(quizLink);
      navRow.appendChild(nextBtn);
      readerEl.appendChild(navRow);
    }

    async function loadCurriculum(simulateError) {
      showLoading();
      try {
        if (simulateError) {
          throw new Error('Không tải được giáo trình Địa lí 12 (mô phỏng lỗi mạng).');
        }
        const [curRes, regRes] = await Promise.all([
          fetch(CURRICULUM_URL),
          fetch(REGIONS_SGK_URL)
        ]);
        if (!curRes.ok) throw new Error('Không tải được curriculum.json (HTTP ' + curRes.status + ').');
        if (!regRes.ok) throw new Error('Không tải được regions-sgk12.json (HTTP ' + regRes.status + ').');

        curriculum = await curRes.json();
        const regData = await regRes.json();
        regionsSource = regData.source || '';
        regionsById = {};
        (regData.regions || []).forEach(function (r) { regionsById[r.id] = r; });

        if (!curriculum || !Array.isArray(curriculum.chapters) || curriculum.chapters.length === 0) {
          showEmpty('Chưa có chương bài học nào trong giáo trình.');
          return;
        }

        // Hỗ trợ mở thẳng đúng Chương & Bài khi điều hướng từ trang Quiz
        const urlParams = new URLSearchParams(window.location.search);
        const qChapter = urlParams.get('chapter');
        const qLesson = parseInt(urlParams.get('lesson'), 10);
        if (qChapter && curriculum.chapters.some(function (c) { return c.id === qChapter; })) {
          activeChapterId = qChapter;
          const targetCh = curriculum.chapters.find(function (c) { return c.id === qChapter; });
          if (qLesson && targetCh && (targetCh.lessons || []).some(function (l) { return l.number === qLesson; })) {
            activeLessonNumber = qLesson;
          } else if (targetCh && targetCh.lessons && targetCh.lessons.length > 0) {
            activeLessonNumber = targetCh.lessons[0].number;
          }
        }

        if (stateEl) stateEl.innerHTML = '';
        if (workspaceEl) workspaceEl.classList.remove('hidden');

        renderChapterTabs();
        renderLessonList();
        renderLessonReader();
      } catch (err) {
        showError(err.message);
      }
    }

    window.GeoCurriculum = {
      reload: function () { loadCurriculum(false); },
      simulateError: function () { loadCurriculum(true); }
    };

    loadCurriculum(false);
  });
})();
