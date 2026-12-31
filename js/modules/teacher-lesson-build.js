/* ==========================================================================
   GeoAtlas — Teacher Lesson Builder (teacher-lesson-build.js)
   Soạn, chỉnh sửa, xóa bài giảng gắn vùng, địa danh & lớp bản đồ trên Leaflet.
   ========================================================================== */

(function () {
  'use strict';

  const CHAPTER_LABELS = {
    ch1: 'Chương 1: Địa lí tự nhiên (Bài 1 – 6)',
    ch2: 'Chương 2: Địa lí dân cư (Bài 7 – 10)',
    ch3: 'Chương 3: Địa lí các vùng KT – XH (Bài 11 – 21)'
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

  async function initLessonBuild() {
    const listEl = document.getElementById('tea-lessons-container');
    if (!listEl) return;

    const teacher = window.TeacherNav ? window.TeacherNav.requireTeacherAuth() : null;
    if (!teacher) return;

    let store = await window.GeoStore.loadInitialData(false);
    if (window.TeacherNav) window.TeacherNav.updateApiStatusBadge('tea-api-status');

    const allMeta = window.GeoStore.getAllRegionsMeta ? window.GeoStore.getAllRegionsMeta() : [];
    const filterRegion = document.getElementById('lesson-filter-region');
    const searchInput = document.getElementById('lesson-search');
    const formEl = document.getElementById('lesson-form');
    const regionSelect = document.getElementById('lesson-region');
    const chapterSelect = document.getElementById('lesson-chapter');
    const placesChecksEl = document.getElementById('lesson-places-checks');
    const layersChecksEl = document.getElementById('lesson-layers-checks');
    const mapCanvas = document.getElementById('teacher-lesson-map');

    let editingId = null;
    let vnMap = null;

    function getRegionName(code) {
      const found = (store.regions || []).find(function (r) { return r.code === code; });
      if (found) return found.name;
      const meta = allMeta.find(function (m) { return m.code === code; });
      return meta ? meta.name : (code || 'Toàn quốc');
    }

    function populateSelects() {
      filterRegion.innerHTML = '<option value="all">Tất cả các vùng</option>';
      regionSelect.innerHTML = '<option value="">-- Chọn vùng địa lí --</option>';

      allMeta.forEach(function (m) {
        const o1 = document.createElement('option');
        o1.value = m.code;
        o1.textContent = m.name;
        filterRegion.appendChild(o1);

        const o2 = document.createElement('option');
        o2.value = m.code;
        o2.textContent = m.name;
        regionSelect.appendChild(o2);
      });
    }

    function renderCheckboxes(selectedPlaces, selectedLayers) {
      const pSet = {};
      (selectedPlaces || []).forEach(function (name) { pSet[name] = true; });
      const lSet = {};
      (selectedLayers || []).forEach(function (code) { lSet[code] = true; });

      placesChecksEl.innerHTML = '';
      (store.places || []).forEach(function (p) {
        const lbl = document.createElement('label');
        lbl.className = 'tea-check-pill';
        lbl.innerHTML =
          '<input type="checkbox" name="lesson-place" value="' + window.GeoUI.escapeHtml(p.name) + '"' + (pSet[p.name] ? ' checked' : '') + '>' +
          '<span>' + window.GeoUI.escapeHtml(p.name) + '</span>';
        placesChecksEl.appendChild(lbl);
      });

      layersChecksEl.innerHTML = '';
      (store.mapLayers || []).forEach(function (l) {
        const lbl = document.createElement('label');
        lbl.className = 'tea-check-pill';
        lbl.innerHTML =
          '<input type="checkbox" name="lesson-layer" value="' + window.GeoUI.escapeHtml(l.code) + '"' + (lSet[l.code] ? ' checked' : '') + '>' +
          '<span class="tea-color-swatch" style="background:' + window.GeoUI.escapeHtml(l.color || '#15803d') + ';"></span>' +
          '<span>' + window.GeoUI.escapeHtml(l.name) + '</span>';
        layersChecksEl.appendChild(lbl);
      });
    }

    function getCheckedValues(name) {
      return Array.prototype.slice.call(formEl.querySelectorAll('input[name="' + name + '"]:checked'))
        .map(function (cb) { return cb.value; });
    }

    function syncMapPreview() {
      if (!vnMap) return;
      const regCode = regionSelect.value;
      const checkedPlaces = getCheckedValues('lesson-place');
      if (regCode) {
        vnMap.selectRegion(regCode, { zoom: true, notify: false });
      } else {
        vnMap.resetView();
      }
      const matched = (store.places || []).filter(function (p) {
        if (checkedPlaces.length > 0) return checkedPlaces.indexOf(p.name) !== -1;
        return !regCode || p.regionCode === regCode;
      });
      vnMap.setPlaces(matched);
    }

    function updateKpis() {
      const lessons = store.lessons || [];
      const pub = lessons.filter(function (l) { return l.completed !== false; }).length;
      const draft = lessons.length - pub;
      document.getElementById('kpi-lesson-total').textContent = lessons.length + ' bài';
      document.getElementById('kpi-lesson-pub').textContent = pub + ' bài';
      document.getElementById('kpi-lesson-draft').textContent = draft + ' bài';
      document.getElementById('kpi-lesson-places').textContent = (store.places || []).length + ' địa danh';
    }

    function renderLessonsList() {
      const regFilter = filterRegion.value;
      const kw = normalizeText(searchInput.value);
      const filtered = (store.lessons || []).filter(function (ls) {
        const matchReg = regFilter === 'all' || ls.regionCode === regFilter;
        const matchKw = !kw ||
          normalizeText(ls.title).includes(kw) ||
          normalizeText(ls.summary).includes(kw) ||
          normalizeText(getRegionName(ls.regionCode)).includes(kw);
        return matchReg && matchKw;
      });

      document.getElementById('lesson-count-label').textContent = String(filtered.length);
      listEl.innerHTML = '';

      if (filtered.length === 0) {
        listEl.innerHTML =
          '<div class="state-box" style="padding:20px;">' +
            '<p style="margin:0; color:var(--color-muted);">Không tìm thấy bài giảng phù hợp.</p>' +
          '</div>';
        return;
      }

      filtered.forEach(function (ls) {
        const isSel = editingId !== null && String(editingId) === String(ls.id);
        const isPub = ls.completed !== false;
        const placeNames = Array.isArray(ls.places) && ls.places.length > 0 ? ls.places.join(', ') : 'Chưa gắn địa danh';
        const card = document.createElement('div');
        card.className = 'tea-item-card' + (isSel ? ' is-selected' : '');
        card.innerHTML =
          '<div class="tea-item-card__head">' +
            '<div>' +
              '<h3 class="tea-item-card__title">' + window.GeoUI.escapeHtml(ls.title) + '</h3>' +
              '<p class="tea-mono" style="margin:2px 0 0;">' + window.GeoUI.escapeHtml(CHAPTER_LABELS[normalizeChapterId(ls.chapterId)]) + ' · Vùng: ' + window.GeoUI.escapeHtml(getRegionName(ls.regionCode)) + '</p>' +
            '</div>' +
            '<span class="stu-badge ' + (isPub ? 'stu-badge--success' : 'stu-badge--pending') + '">' +
              (isPub ? 'Đã xuất bản' : 'Bản nháp') +
            '</span>' +
          '</div>' +
          '<p class="tea-item-card__meta">' + window.GeoUI.escapeHtml(ls.summary || '') + '</p>' +
          '<p class="tea-mono" style="margin:6px 0 0;">Địa danh: ' + window.GeoUI.escapeHtml(placeNames) + '</p>' +
          '<div class="tea-item-card__foot">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-edit-lesson="' + ls.id + '">Chỉnh sửa</button>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-del-lesson="' + ls.id + '">Xóa</button>' +
          '</div>';
        listEl.appendChild(card);
      });
    }

    function clearErrors() {
      ['err-lesson-title', 'err-lesson-region', 'err-lesson-summary'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    function loadLessonIntoEditor(lesson) {
      clearErrors();
      editingId = lesson ? lesson.id : null;
      document.getElementById('lesson-id').value = lesson ? String(lesson.id) : '';
      document.getElementById('lesson-title').value = lesson ? (lesson.title || '') : '';
      if (chapterSelect) chapterSelect.value = lesson ? normalizeChapterId(lesson.chapterId) : 'ch3';
      regionSelect.value = lesson ? (lesson.regionCode || '') : '';
      document.getElementById('lesson-summary').value = lesson ? (lesson.summary || '') : '';
      document.getElementById('lesson-published').checked = lesson ? (lesson.completed !== false) : true;
      document.getElementById('lesson-editor-heading').textContent = lesson ? 'Chỉnh sửa bài giảng' : 'Soạn bài giảng mới';
      renderCheckboxes(lesson ? lesson.places : [], lesson ? lesson.layers : []);
      renderLessonsList();
      syncMapPreview();
    }

    formEl.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearErrors();

      const idRaw = document.getElementById('lesson-id').value.trim();
      const title = document.getElementById('lesson-title').value.trim();
      const chapterId = chapterSelect ? normalizeChapterId(chapterSelect.value) : 'ch3';
      const regionCode = regionSelect.value.trim();
      const summary = document.getElementById('lesson-summary').value.trim();
      const places = getCheckedValues('lesson-place');
      const layers = getCheckedValues('lesson-layer');
      const published = document.getElementById('lesson-published').checked;

      let valid = true;
      if (title.length < 4) {
        document.getElementById('err-lesson-title').textContent = 'Tiêu đề bài giảng tối thiểu 4 ký tự.';
        valid = false;
      }
      if (!regionCode) {
        document.getElementById('err-lesson-region').textContent = 'Vui lòng chọn vùng địa lí.';
        valid = false;
      }
      if (summary.length < 12) {
        document.getElementById('err-lesson-summary').textContent = 'Nội dung tóm tắt tối thiểu 12 ký tự.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      store.lessons = store.lessons || [];

      if (idRaw) {
        const idx = store.lessons.findIndex(function (l) { return String(l.id) === idRaw; });
        if (idx !== -1) {
          const updated = Object.assign({}, store.lessons[idx], {
            title: title,
            chapterId: chapterId,
            regionCode: regionCode,
            summary: summary,
            places: places,
            layers: layers,
            completed: published
          });
          store.lessons[idx] = updated;
          window.GeoStore.saveStore(store);
          await window.GeoStore.syncToApi('lessons', 'PATCH', updated, updated.id);
          editingId = updated.id;
          window.GeoUI.showToast('Đã cập nhật bài giảng "' + title + '".', 'success');
        }
      } else {
        const newLesson = {
          id: Date.now(),
          chapterId: chapterId,
          regionCode: regionCode,
          title: title,
          summary: summary,
          places: places,
          layers: layers,
          completed: published
        };
        store.lessons.push(newLesson);
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('lessons', 'POST', newLesson);
        editingId = newLesson.id;
        document.getElementById('lesson-id').value = String(newLesson.id);
        window.GeoUI.showToast('Đã lưu bài giảng mới "' + title + '".', 'success');
      }

      updateKpis();
      renderLessonsList();
      syncMapPreview();
    });

    listEl.addEventListener('click', async function (e) {
      const editBtn = e.target.closest('[data-edit-lesson]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-edit-lesson');
        const found = (store.lessons || []).find(function (l) { return String(l.id) === id; });
        if (found) loadLessonIntoEditor(found);
        return;
      }
      const delBtn = e.target.closest('[data-del-lesson]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-del-lesson');
        const found = (store.lessons || []).find(function (l) { return String(l.id) === id; });
        if (!found) return;
        store = window.GeoStore.getStore();
        store.lessons = (store.lessons || []).filter(function (l) { return String(l.id) !== id; });
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('lessons', 'DELETE', null, found.id);
        if (String(editingId) === id) loadLessonIntoEditor(null);
        updateKpis();
        renderLessonsList();
        window.GeoUI.showToast('Đã xóa bài giảng "' + found.title + '".', 'success');
      }
    });

    document.getElementById('btn-new-lesson').addEventListener('click', function () {
      loadLessonIntoEditor(null);
      document.getElementById('lesson-title').focus();
    });
    document.getElementById('btn-clear-editor').addEventListener('click', function () {
      loadLessonIntoEditor(null);
      document.getElementById('lesson-title').focus();
    });
    document.getElementById('btn-reset-lesson').addEventListener('click', function () {
      const current = editingId ? (store.lessons || []).find(function (l) { return String(l.id) === String(editingId); }) : null;
      loadLessonIntoEditor(current || null);
    });

    regionSelect.addEventListener('change', syncMapPreview);
    placesChecksEl.addEventListener('change', syncMapPreview);
    filterRegion.addEventListener('change', renderLessonsList);
    searchInput.addEventListener('input', renderLessonsList);
    document.getElementById('btn-lesson-filter-reset').addEventListener('click', function () {
      filterRegion.value = 'all';
      searchInput.value = '';
      renderLessonsList();
    });

    populateSelects();
    updateKpis();

    vnMap = window.VNMap.create(mapCanvas, {
      allowProvinceToggle: false,
      showToolbar: true,
      showLegend: false,
      showSource: false,
      showKeyboardBar: false
    });

    try {
      await vnMap.load(false);
    } catch (e) {}

    if (store.lessons && store.lessons.length > 0) {
      loadLessonIntoEditor(store.lessons[0]);
    } else {
      loadLessonIntoEditor(null);
    }
  }

  document.addEventListener('DOMContentLoaded', initLessonBuild);
})();
