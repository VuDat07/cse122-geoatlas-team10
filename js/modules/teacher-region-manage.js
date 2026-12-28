/* ==========================================================================
   GeoAtlas — Teacher Region & Place Management (teacher-region-manage.js)
   CRUD Vùng địa lí & Địa danh kết hợp bản đồ Leaflet (window.VNMap.create).
   ========================================================================== */

(function () {
  'use strict';

  function normalizeText(val) {
    return String(val === null || val === undefined ? '' : val)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .trim();
  }

  async function initRegionManage() {
    const mapCanvas = document.getElementById('teacher-region-map');
    if (!mapCanvas) return;

    const teacher = window.TeacherNav ? window.TeacherNav.requireTeacherAuth() : null;
    if (!teacher) return;

    let store = await window.GeoStore.loadInitialData(false);
    if (window.TeacherNav) window.TeacherNav.updateApiStatusBadge('tea-api-status');

    const allMeta = window.GeoStore.getAllRegionsMeta ? window.GeoStore.getAllRegionsMeta() : [];
    const filterSelect = document.getElementById('reg-filter-select');
    const searchInput = document.getElementById('reg-search-input');
    const resetBtn = document.getElementById('btn-reg-reset');

    const placesListEl = document.getElementById('places-list');
    const regionsListEl = document.getElementById('regions-list');
    const placeFormWrap = document.getElementById('place-form-wrap');
    const regionFormWrap = document.getElementById('region-form-wrap');
    const placeForm = document.getElementById('place-form');
    const regionForm = document.getElementById('region-form');
    const placeRegionSelect = document.getElementById('place-region');

    let selectedRegionCode = 'all';
    let selectedPlaceId = null;
    let activeTab = 'places';
    let vnMap = null;

    // Populate region filter & place region dropdown
    function populateRegionSelects() {
      const regions = store.regions || [];
      const seen = {};
      const combined = [];

      allMeta.forEach(function (m) {
        seen[m.code] = true;
        combined.push({ code: m.code, name: m.name });
      });
      regions.forEach(function (r) {
        if (r.code && !seen[r.code]) {
          seen[r.code] = true;
          combined.push({ code: r.code, name: r.name });
        }
      });

      const curFilter = filterSelect.value || 'all';
      filterSelect.innerHTML = '<option value="all">Tất cả 7 vùng (Toàn quốc)</option>';
      combined.forEach(function (item) {
        const opt = document.createElement('option');
        opt.value = item.code;
        opt.textContent = item.name;
        filterSelect.appendChild(opt);
      });
      filterSelect.value = curFilter;

      const curPlaceReg = placeRegionSelect.value || '';
      placeRegionSelect.innerHTML = '<option value="">-- Chọn vùng địa lí --</option>';
      combined.forEach(function (item) {
        const opt = document.createElement('option');
        opt.value = item.code;
        opt.textContent = item.name;
        placeRegionSelect.appendChild(opt);
      });
      if (curPlaceReg) placeRegionSelect.value = curPlaceReg;
    }

    function getRegionName(code) {
      const found = (store.regions || []).find(function (r) { return r.code === code; });
      if (found) return found.name;
      const meta = allMeta.find(function (m) { return m.code === code; });
      return meta ? meta.name : (code || 'Chưa phân vùng');
    }

    function switchTab(tabName) {
      activeTab = tabName;
      document.querySelectorAll('[data-reg-tab]').forEach(function (btn) {
        const isAct = btn.getAttribute('data-reg-tab') === tabName;
        btn.classList.toggle('is-active', isAct);
        btn.setAttribute('aria-selected', String(isAct));
      });
      document.getElementById('panel-places').classList.toggle('hidden', tabName !== 'places');
      document.getElementById('panel-regions').classList.toggle('hidden', tabName !== 'regions');
    }

    document.querySelectorAll('[data-reg-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-reg-tab'));
      });
    });

    function updateKpis() {
      const regions = store.regions || [];
      const places = store.places || [];
      document.getElementById('kpi-reg-count').textContent = regions.length + ' vùng';
      document.getElementById('kpi-place-count').textContent = places.length + ' địa danh';
      document.getElementById('tab-region-count').textContent = String(regions.length);
      document.getElementById('tab-place-count').textContent = String(places.length);
      document.getElementById('kpi-selected-label').textContent =
        selectedRegionCode === 'all' ? 'Toàn quốc' : getRegionName(selectedRegionCode);
    }

    function getFilteredPlaces() {
      const kw = normalizeText(searchInput.value);
      return (store.places || []).filter(function (p) {
        const matchReg = selectedRegionCode === 'all' || p.regionCode === selectedRegionCode;
        const matchKw = !kw ||
          normalizeText(p.name).includes(kw) ||
          normalizeText(getRegionName(p.regionCode)).includes(kw) ||
          normalizeText(p.economy).includes(kw) ||
          normalizeText(p.terrain).includes(kw);
        return matchReg && matchKw;
      });
    }

    function renderPlacesList() {
      const filtered = getFilteredPlaces();
      placesListEl.innerHTML = '';

      if (vnMap) {
        vnMap.setPlaces(filtered, {
          selectedId: selectedPlaceId,
          onSelect: function (place) {
            selectedPlaceId = place.id;
            renderPlacesList();
          }
        });
        vnMap.setEmptyState(filtered.length === 0, 'Không có địa danh nào khớp bộ lọc hiện tại.', function () {
          selectedRegionCode = 'all';
          filterSelect.value = 'all';
          searchInput.value = '';
          if (vnMap) vnMap.resetView();
          renderAll();
        });
      }

      if (filtered.length === 0) {
        placesListEl.innerHTML =
          '<div class="state-box" style="padding:20px;">' +
            '<p style="margin:0 0 10px; color:var(--color-muted);">Không tìm thấy địa danh phù hợp.</p>' +
            '<button type="button" class="btn btn-outline btn-sm" id="btn-empty-add-place">+ Thêm địa danh</button>' +
          '</div>';
        const emptyBtn = document.getElementById('btn-empty-add-place');
        if (emptyBtn) emptyBtn.addEventListener('click', function () { openPlaceForm(null); });
        return;
      }

      filtered.forEach(function (p) {
        const card = document.createElement('div');
        card.className = 'tea-item-card' + (String(selectedPlaceId) === String(p.id) ? ' is-selected' : '');
        card.innerHTML =
          '<div class="tea-item-card__head">' +
            '<div>' +
              '<h3 class="tea-item-card__title">' + window.GeoUI.escapeHtml(p.name) + '</h3>' +
              '<p class="tea-mono" style="margin:2px 0 0;">' + window.GeoUI.escapeHtml(getRegionName(p.regionCode)) + ' · ' + window.GeoUI.escapeHtml(p.lat) + ', ' + window.GeoUI.escapeHtml(p.lng) + '</p>' +
            '</div>' +
            '<span class="stu-badge stu-badge--success">Ghim bản đồ</span>' +
          '</div>' +
          '<p class="tea-item-card__meta">' +
            '<strong>Địa hình:</strong> ' + window.GeoUI.escapeHtml(p.terrain || 'Chưa cập nhật') + '<br>' +
            '<strong>Kinh tế:</strong> ' + window.GeoUI.escapeHtml(p.economy || 'Chưa cập nhật') +
          '</p>' +
          '<div class="tea-item-card__foot">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-focus-place="' + p.id + '">Xem trên bản đồ</button>' +
            '<div class="tea-actions-row">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-place="' + p.id + '">Sửa</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-del-place="' + p.id + '">Xóa</button>' +
            '</div>' +
          '</div>';
        placesListEl.appendChild(card);
      });
    }

    function renderRegionsList() {
      const kw = normalizeText(searchInput.value);
      const regions = (store.regions || []).filter(function (r) {
        const matchReg = selectedRegionCode === 'all' || r.code === selectedRegionCode;
        const matchKw = !kw || normalizeText(r.name).includes(kw) || normalizeText(r.desc).includes(kw);
        return matchReg && matchKw;
      });

      regionsListEl.innerHTML = '';
      if (regions.length === 0) {
        regionsListEl.innerHTML =
          '<div class="state-box" style="padding:20px;">' +
            '<p style="margin:0; color:var(--color-muted);">Chưa có vùng địa lí phù hợp bộ lọc.</p>' +
          '</div>';
        return;
      }

      regions.forEach(function (r) {
        const pCount = (store.places || []).filter(function (p) { return p.regionCode === r.code; }).length;
        const card = document.createElement('div');
        card.className = 'tea-item-card' + (selectedRegionCode === r.code ? ' is-selected' : '');
        card.innerHTML =
          '<div class="tea-item-card__head">' +
            '<div>' +
              '<h3 class="tea-item-card__title">' + window.GeoUI.escapeHtml(r.name) + '</h3>' +
              '<p class="tea-mono" style="margin:2px 0 0;">Mã: ' + window.GeoUI.escapeHtml(r.code) + ' · ' + pCount + ' địa danh</p>' +
            '</div>' +
          '</div>' +
          '<p class="tea-item-card__meta">' + window.GeoUI.escapeHtml(r.desc || 'Chưa có mô tả.') + '</p>' +
          '<div class="tea-item-card__foot">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-zoom-region="' + window.GeoUI.escapeHtml(r.code) + '">Phóng tới vùng</button>' +
            '<div class="tea-actions-row">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-region="' + r.id + '">Sửa</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-del-region="' + r.id + '">Xóa</button>' +
            '</div>' +
          '</div>';
        regionsListEl.appendChild(card);
      });
    }

    function renderAll() {
      populateRegionSelects();
      updateKpis();
      renderPlacesList();
      renderRegionsList();
    }

    // Place CRUD form
    function clearPlaceErrors() {
      ['err-place-name', 'err-place-region', 'err-place-lat', 'err-place-lng'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    function openPlaceForm(place) {
      switchTab('places');
      clearPlaceErrors();
      document.getElementById('place-id').value = place ? String(place.id) : '';
      document.getElementById('place-name').value = place ? (place.name || '') : '';
      document.getElementById('place-region').value = place ? (place.regionCode || '') : (selectedRegionCode !== 'all' ? selectedRegionCode : '');
      document.getElementById('place-lat').value = place ? (place.lat || '') : '';
      document.getElementById('place-lng').value = place ? (place.lng || '') : '';
      document.getElementById('place-climate').value = place ? (place.climate || '') : '';
      document.getElementById('place-terrain').value = place ? (place.terrain || '') : '';
      document.getElementById('place-economy').value = place ? (place.economy || '') : '';
      document.getElementById('place-form-heading').textContent = place ? 'Chỉnh sửa địa danh' : 'Thêm địa danh mới';
      placeFormWrap.classList.remove('hidden');
      document.getElementById('place-name').focus();
    }

    placeForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearPlaceErrors();

      const idRaw = document.getElementById('place-id').value.trim();
      const name = document.getElementById('place-name').value.trim();
      const regionCode = document.getElementById('place-region').value.trim();
      const lat = document.getElementById('place-lat').value.trim();
      const lng = document.getElementById('place-lng').value.trim();
      const climate = document.getElementById('place-climate').value.trim();
      const terrain = document.getElementById('place-terrain').value.trim();
      const economy = document.getElementById('place-economy').value.trim();

      let valid = true;
      if (name.length < 2) {
        document.getElementById('err-place-name').textContent = 'Vui lòng nhập tên địa danh (ít nhất 2 ký tự).';
        valid = false;
      }
      if (!regionCode) {
        document.getElementById('err-place-region').textContent = 'Vui lòng chọn vùng địa lí.';
        valid = false;
      }
      const parsedLat = window.VNMap.parseCoord(lat, 'S');
      if (parsedLat === null || parsedLat < 7 || parsedLat > 24) {
        document.getElementById('err-place-lat').textContent = 'Vĩ độ Việt Nam hợp lệ từ 7°N đến 24°N.';
        valid = false;
      }
      const parsedLng = window.VNMap.parseCoord(lng, 'W');
      if (parsedLng === null || parsedLng < 102 || parsedLng > 118) {
        document.getElementById('err-place-lng').textContent = 'Kinh độ Việt Nam hợp lệ từ 102°E đến 118°E.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      const matchedRegion = (store.regions || []).find(function (r) { return r.code === regionCode; });
      const regionId = matchedRegion ? matchedRegion.id : 1;

      if (idRaw) {
        const idx = (store.places || []).findIndex(function (p) { return String(p.id) === idRaw; });
        if (idx !== -1) {
          const updated = Object.assign({}, store.places[idx], {
            name: name,
            regionId: regionId,
            regionCode: regionCode,
            lat: lat,
            lng: lng,
            climate: climate || 'Chưa cập nhật',
            terrain: terrain || 'Chưa cập nhật',
            economy: economy || 'Chưa cập nhật'
          });
          store.places[idx] = updated;
          window.GeoStore.saveStore(store);
          await window.GeoStore.syncToApi('places', 'PATCH', updated, updated.id);
          selectedPlaceId = updated.id;
          window.GeoUI.showToast('Đã cập nhật địa danh "' + name + '".', 'success');
        }
      } else {
        const newPlace = {
          id: Date.now(),
          regionId: regionId,
          regionCode: regionCode,
          name: name,
          lat: lat,
          lng: lng,
          climate: climate || 'Chưa cập nhật',
          terrain: terrain || 'Chưa cập nhật',
          economy: economy || 'Chưa cập nhật',
          lessonTitle: 'Chuyên đề vùng ' + getRegionName(regionCode)
        };
        store.places = store.places || [];
        store.places.push(newPlace);
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('places', 'POST', newPlace);
        selectedPlaceId = newPlace.id;
        window.GeoUI.showToast('Đã thêm địa danh "' + name + '" lên bản đồ.', 'success');
      }

      placeFormWrap.classList.add('hidden');
      renderAll();
    });

    // Region CRUD form
    function clearRegionErrors() {
      ['err-region-name', 'err-region-code', 'err-region-desc'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    function openRegionForm(region) {
      switchTab('regions');
      clearRegionErrors();
      document.getElementById('region-id').value = region ? String(region.id) : '';
      document.getElementById('region-name').value = region ? (region.name || '') : '';
      document.getElementById('region-code').value = region ? (region.code || '') : '';
      document.getElementById('region-desc').value = region ? (region.desc || '') : '';
      document.getElementById('region-form-heading').textContent = region ? 'Chỉnh sửa vùng địa lí' : 'Thêm vùng địa lí mới';
      regionFormWrap.classList.remove('hidden');
      document.getElementById('region-name').focus();
    }

    regionForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearRegionErrors();

      const idRaw = document.getElementById('region-id').value.trim();
      const name = document.getElementById('region-name').value.trim();
      const code = document.getElementById('region-code').value.trim();
      const desc = document.getElementById('region-desc').value.trim();

      let valid = true;
      if (name.length < 2) {
        document.getElementById('err-region-name').textContent = 'Vui lòng nhập tên vùng địa lí.';
        valid = false;
      }
      if (!code) {
        document.getElementById('err-region-code').textContent = 'Vui lòng chọn mã vùng.';
        valid = false;
      }
      if (desc.length < 10) {
        document.getElementById('err-region-desc').textContent = 'Mô tả tối thiểu 10 ký tự.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      if (idRaw) {
        const idx = (store.regions || []).findIndex(function (r) { return String(r.id) === idRaw; });
        if (idx !== -1) {
          const updated = Object.assign({}, store.regions[idx], { name: name, code: code, desc: desc });
          store.regions[idx] = updated;
          window.GeoStore.saveStore(store);
          await window.GeoStore.syncToApi('regions', 'PATCH', updated, updated.id);
          window.GeoUI.showToast('Đã cập nhật vùng "' + name + '".', 'success');
        }
      } else {
        const newRegion = { id: Date.now(), name: name, code: code, desc: desc };
        store.regions = store.regions || [];
        store.regions.push(newRegion);
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('regions', 'POST', newRegion);
        window.GeoUI.showToast('Đã thêm vùng "' + name + '".', 'success');
      }

      regionFormWrap.classList.add('hidden');
      renderAll();
    });

    // Event delegation for list actions
    placesListEl.addEventListener('click', async function (e) {
      const focusBtn = e.target.closest('[data-focus-place]');
      if (focusBtn) {
        const pid = focusBtn.getAttribute('data-focus-place');
        const place = (store.places || []).find(function (p) { return String(p.id) === pid; });
        if (place && vnMap) {
          selectedPlaceId = place.id;
          vnMap.setSelectedPlaceId(place.id);
          const lat = window.VNMap.parseCoord(place.lat, 'S');
          const lng = window.VNMap.parseCoord(place.lng, 'W');
          const map = vnMap.getMap();
          if (map && lat !== null && lng !== null) {
            map.flyTo([lat, lng], 8, { duration: 0.5 });
          }
          renderPlacesList();
        }
        return;
      }

      const editBtn = e.target.closest('[data-edit-place]');
      if (editBtn) {
        const pid = editBtn.getAttribute('data-edit-place');
        const place = (store.places || []).find(function (p) { return String(p.id) === pid; });
        if (place) openPlaceForm(place);
        return;
      }

      const delBtn = e.target.closest('[data-del-place]');
      if (delBtn) {
        const pid = delBtn.getAttribute('data-del-place');
        const place = (store.places || []).find(function (p) { return String(p.id) === pid; });
        if (!place) return;
        store = window.GeoStore.getStore();
        store.places = (store.places || []).filter(function (p) { return String(p.id) !== pid; });
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('places', 'DELETE', null, place.id);
        if (String(selectedPlaceId) === pid) selectedPlaceId = null;
        window.GeoUI.showToast('Đã xóa địa danh "' + place.name + '".', 'success');
        renderAll();
      }
    });

    regionsListEl.addEventListener('click', async function (e) {
      const zoomBtn = e.target.closest('[data-zoom-region]');
      if (zoomBtn) {
        const code = zoomBtn.getAttribute('data-zoom-region');
        selectedRegionCode = code;
        filterSelect.value = code;
        if (vnMap) vnMap.selectRegion(code, { zoom: true, notify: false });
        renderAll();
        return;
      }

      const editBtn = e.target.closest('[data-edit-region]');
      if (editBtn) {
        const rid = editBtn.getAttribute('data-edit-region');
        const region = (store.regions || []).find(function (r) { return String(r.id) === rid; });
        if (region) openRegionForm(region);
        return;
      }

      const delBtn = e.target.closest('[data-del-region]');
      if (delBtn) {
        const rid = delBtn.getAttribute('data-del-region');
        const region = (store.regions || []).find(function (r) { return String(r.id) === rid; });
        if (!region) return;
        store = window.GeoStore.getStore();
        store.regions = (store.regions || []).filter(function (r) { return String(r.id) !== rid; });
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('regions', 'DELETE', null, region.id);
        window.GeoUI.showToast('Đã xóa vùng "' + region.name + '".', 'success');
        renderAll();
      }
    });

    // Buttons & filters
    document.getElementById('btn-new-place').addEventListener('click', function () { openPlaceForm(null); });
    document.getElementById('btn-new-region').addEventListener('click', function () { openRegionForm(null); });
    document.getElementById('btn-cancel-place').addEventListener('click', function () { placeFormWrap.classList.add('hidden'); });
    document.getElementById('btn-cancel-region').addEventListener('click', function () { regionFormWrap.classList.add('hidden'); });
    document.getElementById('btn-reset-place-form').addEventListener('click', function () { placeForm.reset(); clearPlaceErrors(); });
    document.getElementById('btn-reset-region-form').addEventListener('click', function () { regionForm.reset(); clearRegionErrors(); });

    filterSelect.addEventListener('change', function () {
      selectedRegionCode = filterSelect.value || 'all';
      if (vnMap) {
        if (selectedRegionCode === 'all') vnMap.resetView();
        else vnMap.selectRegion(selectedRegionCode, { zoom: true, notify: false });
      }
      renderAll();
    });

    searchInput.addEventListener('input', function () {
      renderPlacesList();
      renderRegionsList();
    });

    resetBtn.addEventListener('click', function () {
      selectedRegionCode = 'all';
      selectedPlaceId = null;
      filterSelect.value = 'all';
      searchInput.value = '';
      if (vnMap) vnMap.resetView();
      renderAll();
    });

    // Initialize Leaflet VNMap
    vnMap = window.VNMap.create(mapCanvas, {
      allowProvinceToggle: true,
      showToolbar: true,
      showLegend: true,
      showSource: true,
      showKeyboardBar: true,
      onRegionSelect: function (props) {
        selectedRegionCode = props ? props.code : 'all';
        filterSelect.value = selectedRegionCode;
        renderAll();
      },
      onPlaceSelect: function (place) {
        selectedPlaceId = place.id;
        switchTab('places');
        renderPlacesList();
      }
    });

    try {
      await vnMap.load(false);
    } catch (e) {
      // VNMap handles its own error UI
    }

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', initRegionManage);
})();
