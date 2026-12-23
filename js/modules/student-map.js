/* ==========================================================================
   GeoAtlas — Bản đồ tương tác & AI-2 Tóm tắt vùng 6 bước (TASK-08)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  const REGION_MEDIA = {
    'tay-nguyen': {
      photo: '../assets/images/regions/cay-ca-phe-trong-tren-dat-do-bazan.jpg',
      photoAlt: 'Cây cà phê trồng trên đất đỏ bazan ở Tây Nguyên',
      photoPosition: '50% 55%',
      tone: 'var(--r-tn)'
    },
    'dbsh': {
      photo: '../assets/images/regions/dong-bang-bac-bo-1536x102420250313101227.jpg',
      photoAlt: 'Quang cảnh đồng bằng sông Hồng',
      photoPosition: '50% 42%',
      tone: 'var(--r-dbsh)'
    },
    'dbscl': {
      photo: '../assets/images/regions/canh-dong-lua-tom-1780029866771703231720.webp',
      photoAlt: 'Mô hình cánh đồng lúa tôm ở đồng bằng sông Cửu Long',
      photoPosition: '50% 48%',
      tone: 'var(--r-dbscl)'
    }
  };

  /* Cấu hình vị trí nhãn địa danh để tránh đè nhau (Hà Nội ở Tây, Hải Phòng ở Đông). */
  const LABEL_CONFIG = {
    'Hà Nội': { direction: 'left', offset: [-8, -2] },
    'Hải Phòng': { direction: 'right', offset: [8, 4] }
  };

  /* Chuẩn hóa tiếng Việt (NFC, bỏ dấu, đổi đ/Đ -> d) để tìm kiếm không phân biệt dấu. */
  function normalizeSearchText(value) {
    return String(value === null || value === undefined ? '' : value)
      .normalize('NFC')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Toạ độ trong db.json ở dạng chuỗi ("11.94°N", "108.44°E"). */
  function parseCoord(value, negativeHemisphere) {
    if (typeof value === 'number' && isFinite(value)) {
      return value;
    }
    const text = String(value === null || value === undefined ? '' : value).toUpperCase();
    const match = text.match(/-?\d+(?:[.,]\d+)?/);
    if (!match) {
      return null;
    }
    const num = parseFloat(match[0].replace(',', '.'));
    if (!isFinite(num)) {
      return null;
    }
    if (text.indexOf(negativeHemisphere) !== -1 || num < 0) {
      return -Math.abs(num);
    }
    return num;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const mapEl = document.getElementById('student-map-pins');
    if (!mapEl) return;

    const regionSelect = document.getElementById('map-region-filter');
    const searchInput = document.getElementById('map-search');
    const stateBox = document.getElementById('map-state-box');
    const workspace = document.getElementById('map-workspace');
    const detailBox = document.getElementById('student-place-detail');
    const errBtn = document.getElementById('btn-map-error');
    const mapNote = document.getElementById('student-map-note');

    const aiInput = document.getElementById('ai2-prompt-input');
    const aiRunBtn = document.getElementById('btn-ai2-run');
    const aiFailBtn = document.getElementById('btn-ai2-fail');
    const aiResultArea = document.getElementById('ai2-result-area');

    const MAP_DATA_URL = '../assets/data/vietnam.geojson';
    const mapStage = mapEl.closest('.map-stage');

    let storeData = null;
    let map = null;
    let markerLayer = null;
    let countryLayer = null;
    let selectedPlace = null;
    let selectedPlaceId = null;

    let emptyOverlay = mapStage ? mapStage.querySelector('.map-empty-state') : null;
    if (mapStage && !emptyOverlay) {
      emptyOverlay = document.createElement('div');
      emptyOverlay.className = 'map-empty-state hidden';
      emptyOverlay.setAttribute('role', 'status');
      emptyOverlay.setAttribute('aria-live', 'polite');

      const emptyMsg = document.createElement('p');
      emptyMsg.textContent = 'Không tìm thấy địa danh nào khớp bộ lọc.';

      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn btn-secondary';
      resetBtn.textContent = 'Xóa bộ lọc';
      resetBtn.addEventListener('click', function () {
        regionSelect.value = 'all';
        searchInput.value = '';
        renderPins();
      });

      emptyOverlay.appendChild(emptyMsg);
      emptyOverlay.appendChild(resetBtn);
      mapStage.appendChild(emptyOverlay);
    }

    function getRegionForPlace(place) {
      if (!storeData || !Array.isArray(storeData.regions)) return null;
      return storeData.regions.find(function (r) { return r.id === place.regionId; }) || null;
    }

    function buildDetailMedia(place) {
      const region = getRegionForPlace(place);
      const media = region && REGION_MEDIA[region.code] ? REGION_MEDIA[region.code] : null;
      if (!media) return null;

      const figure = document.createElement('figure');
      figure.className = 'detail-media';
      if (media.tone) {
        figure.style.setProperty('--tone', media.tone);
      }

      const frame = document.createElement('div');
      frame.className = 'detail-media__frame';

      const img = document.createElement('img');
      img.src = media.photo;
      img.alt = media.photoAlt || region.name;
      img.decoding = 'async';
      img.loading = 'lazy';
      if (media.photoPosition) {
        img.style.objectPosition = media.photoPosition;
      }

      const rule = document.createElement('div');
      rule.className = 'detail-media__rule';

      frame.appendChild(img);
      figure.appendChild(frame);
      figure.appendChild(rule);

      if (region && region.name) {
        const cap = document.createElement('figcaption');
        cap.className = 'detail-media__caption';
        cap.textContent = region.name;
        figure.appendChild(cap);
      }

      return figure;
    }

    function renderDefaultDetail() {
      detailBox.innerHTML = '';
      const p = document.createElement('p');
      p.style.color = 'var(--color-muted)';
      p.textContent = 'Chọn một địa danh trên bản đồ để xem đặc điểm tự nhiên, kinh tế và bài học liên quan.';
      detailBox.appendChild(p);
    }

    function renderNoResultDetail() {
      detailBox.innerHTML = '';
      const p = document.createElement('p');
      p.style.color = 'var(--color-muted)';
      p.textContent = 'Không tìm thấy địa danh nào khớp bộ lọc.';
      detailBox.appendChild(p);
    }

    function syncSelectedMarkers() {
      if (!markerLayer) return;
      markerLayer.eachLayer(function (layer) {
        const el = typeof layer.getElement === 'function' ? layer.getElement() : null;
        if (!el) return;
        const isSelected = selectedPlaceId !== null && el.dataset.placeId === String(selectedPlaceId);
        el.classList.toggle('is-selected', isSelected);
        el.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });
    }

    function renderPlaceDetail(place) {
      selectedPlace = place;
      selectedPlaceId = place.id;
      aiInput.value = place.name;
      detailBox.innerHTML = '';

      const mediaEl = buildDetailMedia(place);
      if (mediaEl) {
        detailBox.appendChild(mediaEl);
      }

      const h3 = document.createElement('h3');
      h3.className = 'detail-place-title';
      h3.textContent = place.name + ' (' + place.lat + ', ' + place.lng + ')';

      const list = document.createElement('ul');
      list.className = 'detail-facts';

      [
        ['Khí hậu', place.climate],
        ['Địa hình', place.terrain],
        ['Kinh tế', place.economy],
        ['Bài học liên kết', place.lessonTitle]
      ].forEach(function (pair) {
        const li = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = pair[0] + ': ';
        li.appendChild(label);
        li.appendChild(document.createTextNode(pair[1]));
        list.appendChild(li);
      });

      detailBox.appendChild(h3);
      detailBox.appendChild(list);
      syncSelectedMarkers();
    }

    function showMapNote(message) {
      if (!mapNote) return;
      mapNote.textContent = message;
      mapNote.classList.remove('hidden');
    }

    function hideMapNote() {
      if (!mapNote) return;
      mapNote.classList.add('hidden');
      mapNote.textContent = '';
    }

    function ensureMap() {
      if (map) return true;
      if (!window.L) return false;

      map = window.L.map(mapEl, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: false,
        minZoom: 3,
        maxZoom: 10
      });
      map.setView([16.2, 107.6], 4);
      markerLayer = window.L.layerGroup().addTo(map);
      return true;
    }

    async function loadOutline() {
      if (countryLayer) return;
      try {
        const res = await fetch(MAP_DATA_URL);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const geo = await res.json();

        countryLayer = window.L.geoJSON(geo, {
          style: function (feature) {
            if (feature.properties.kind === 'archipelago') {
              return { color: '#4f6477', weight: 1, fillColor: '#7d94a8', fillOpacity: 0.95 };
            }
            return { color: '#8a7d5c', weight: 1, fillColor: '#cfc09b', fillOpacity: 1 };
          },
          onEachFeature: function (feature, layer) {
            if (feature.properties.kind === 'archipelago') {
              layer.bindTooltip(feature.properties.name, {
                direction: 'top',
                className: 'map-pin-label'
              });
            } else {
              layer.options.interactive = false;
            }
          }
        }).addTo(map);

        map.fitBounds(countryLayer.getBounds(), { padding: [18, 18] });
        map.setMinZoom(Math.max(3, map.getZoom() - 1));
        hideMapNote();
      } catch (err) {
        showMapNote('Không tải được dữ liệu bản đồ Việt Nam. Kiểm tra kết nối rồi tải lại trang.');
      }
    }

    function renderPins() {
      if (!map || !markerLayer || !storeData) return;

      const regionId = regionSelect.value;
      const keyword = normalizeSearchText(searchInput.value);
      const isFiltered = regionId !== 'all' || keyword.length > 0;

      const filtered = storeData.places.filter(function (p) {
        const matchReg = regionId === 'all' || String(p.regionId) === regionId;
        const matchKey = !keyword || normalizeSearchText(p.name).includes(keyword);
        return matchReg && matchKey;
      });

      markerLayer.clearLayers();
      stateBox.innerHTML = '';
      workspace.classList.remove('hidden');

      if (filtered.length === 0) {
        selectedPlace = null;
        selectedPlaceId = null;
        if (emptyOverlay) {
          emptyOverlay.classList.remove('hidden');
        }
        renderNoResultDetail();
        return;
      }

      if (emptyOverlay) {
        emptyOverlay.classList.add('hidden');
      }

      const existingSelected = selectedPlaceId !== null
        ? filtered.find(function (p) { return p.id === selectedPlaceId; })
        : null;

      if (existingSelected) {
        renderPlaceDetail(existingSelected);
      } else if (filtered.length === 1 || isFiltered) {
        renderPlaceDetail(filtered[0]);
      } else {
        selectedPlace = null;
        selectedPlaceId = null;
        renderDefaultDetail();
      }

      filtered.forEach(function (place) {
        const lat = parseCoord(place.lat, 'S');
        const lng = parseCoord(place.lng, 'W');
        if (lat === null || lng === null) return;

        const marker = window.L.marker([lat, lng], {
          keyboard: true,
          title: place.name,
          riseOnHover: true,
          icon: window.L.divIcon({
            className: 'map-pin',
            html: '<span class="map-pin__dot" aria-hidden="true"></span>',
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          })
        });

        const labelCfg = LABEL_CONFIG[place.name] || { direction: 'right', offset: [8, 0] };
        marker.bindTooltip(place.name, {
          permanent: true,
          direction: labelCfg.direction,
          offset: labelCfg.offset,
          className: 'map-pin-label'
        });

        marker.on('click', function () {
          renderPlaceDetail(place);
        });

        marker.addTo(markerLayer);

        const el = marker.getElement();
        if (el) {
          el.dataset.placeId = String(place.id);
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', 'Địa danh ' + place.name);
          el.addEventListener('keydown', function (e) {
            if (e.key === ' ') {
              e.preventDefault();
              renderPlaceDetail(place);
            }
          });
        }
      });

      syncSelectedMarkers();
    }

    async function loadData(simulateError) {
      workspace.classList.add('hidden');
      stateBox.innerHTML = '<div class="card"><div class="skeleton"></div><div class="skeleton" style="width:65%;"></div></div>';

      try {
        storeData = await window.GeoStore.loadInitialData(simulateError);
        if (regionSelect.options.length === 1) {
          storeData.regions.forEach(function (r) {
            const opt = document.createElement('option');
            opt.value = String(r.id);
            opt.textContent = r.name;
            regionSelect.appendChild(opt);
          });
        }

        stateBox.innerHTML = '';
        workspace.classList.remove('hidden');

        if (!ensureMap()) {
          showMapNote('Không tải được thư viện bản đồ (Leaflet). Kiểm tra kết nối rồi tải lại trang.');
          return;
        }

        map.invalidateSize();
        await loadOutline();
        renderPins();
      } catch (err) {
        stateBox.innerHTML = '';
        const errBox = document.createElement('div');
        errBox.className = 'state-box is-error';
        const p = document.createElement('p');
        p.textContent = err.message;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-primary';
        btn.textContent = 'Thử lại';
        btn.addEventListener('click', function () { loadData(false); });
        errBox.appendChild(p);
        errBox.appendChild(btn);
        stateBox.appendChild(errBox);
      }
    }

    // Luồng AI-2 đủ 6 bước + AI Failure UX
    function runAiSummary(forceFail) {
      const query = aiInput.value.trim();
      aiResultArea.innerHTML = '<div class="skeleton"></div><p style="font-size:0.8125rem; color:var(--color-muted);">AI đang phân tích dữ liệu khí hậu &amp; địa hình...</p>';

      setTimeout(function () {
        aiResultArea.innerHTML = '';
        if (forceFail || query.length < 3) {
          const warn = document.createElement('div');
          warn.className = 'ai-warning';
          const title = document.createElement('strong');
          title.textContent = 'AI chưa đủ dữ liệu để tóm tắt chính xác (Độ tin cậy: 38%)';
          const hint = document.createElement('p');
          hint.style.margin = '0.35rem 0 0.6rem';
          hint.textContent = 'Vui lòng chọn một địa danh trên bản đồ hoặc nhập tên vùng rõ hơn (ví dụ: Tây Nguyên, Đà Lạt).';

          const chipBtn = document.createElement('button');
          chipBtn.type = 'button';
          chipBtn.className = 'btn btn-secondary';
          chipBtn.textContent = 'Thử mẫu: Đà Lạt';
          chipBtn.addEventListener('click', function () {
            aiInput.value = 'Đà Lạt';
            runAiSummary(false);
          });

          warn.appendChild(title);
          warn.appendChild(hint);
          warn.appendChild(chipBtn);
          aiResultArea.appendChild(warn);
          return;
        }

        const normQuery = normalizeSearchText(query);
        const matched = storeData.places.find(function (p) {
          if (normalizeSearchText(p.name).includes(normQuery)) return true;
          const reg = getRegionForPlace(p);
          return reg && normalizeSearchText(reg.name).includes(normQuery);
        }) || selectedPlace || storeData.places[0];

        const card = document.createElement('div');
        card.className = 'card';
        card.style.padding = '0.85rem';

        const summary = document.createElement('p');
        summary.style.fontWeight = '600';
        summary.textContent = 'Tóm tắt (' + matched.name + '): ' + matched.terrain + ', ' + matched.climate + '. Thế mạnh: ' + matched.economy + '.';

        const explain = document.createElement('p');
        explain.style.fontSize = '0.8125rem';
        explain.style.color = 'var(--color-muted)';
        explain.textContent = 'Giải thích (Độ tin cậy 92%): Tổng hợp từ 3 thuộc tính Khí hậu, Địa hình và Kinh tế của ' + matched.name + '.';

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '0.5rem';
        actions.style.flexWrap = 'wrap';

        const acceptBtn = document.createElement('button');
        acceptBtn.type = 'button';
        acceptBtn.className = 'btn btn-primary';
        acceptBtn.textContent = 'Chấp nhận & Lưu ghi chú';
        acceptBtn.addEventListener('click', function () {
          const store = window.GeoStore.getStore();
          store.notes.push({ id: Date.now(), place: matched.name, text: summary.textContent });
          window.GeoStore.saveStore(store);
          window.GeoUI.showToast('Đã lưu tóm tắt vào ghi chú học tập!', 'success');
        });

        const rejectBtn = document.createElement('button');
        rejectBtn.type = 'button';
        rejectBtn.className = 'btn btn-outline';
        rejectBtn.textContent = 'Từ chối';
        rejectBtn.addEventListener('click', function () {
          aiResultArea.innerHTML = '';
        });

        actions.appendChild(acceptBtn);
        actions.appendChild(rejectBtn);

        card.appendChild(summary);
        card.appendChild(explain);
        card.appendChild(actions);
        aiResultArea.appendChild(card);
      }, 450);
    }

    regionSelect.addEventListener('change', renderPins);
    searchInput.addEventListener('input', renderPins);
    searchInput.addEventListener('compositionend', renderPins);
    errBtn.addEventListener('click', function () { loadData(true); });
    aiRunBtn.addEventListener('click', function () { runAiSummary(false); });
    aiFailBtn.addEventListener('click', function () { runAiSummary(true); });

    loadData(false);
  });
})();
