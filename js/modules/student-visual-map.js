/* ==========================================================================
   GeoAtlas — Chế độ bản đồ Trực quan (pages/student-map.html)
   Giữ nguyên 100% chế độ "Theo vùng" hiện có; bổ sung:
   - Công tắc "Theo vùng | Trực quan" (aria-pressed, bàn phím, localStorage)
   - Bản đồ Leaflet nền Vệ tinh (Esri), Địa hình (OpenTopoMap), Đường phố (OSM)
   - Lớp 34 tỉnh/thành (2025) + Quần đảo Hoàng Sa & Trường Sa từ assets/data/vn-provinces.geojson
   - Lớp "Quốc gia thế giới" tải lười từ assets/data/world-countries.geojson
   - Panel chi tiết tỉnh + liên kết Google Maps & Google Earth (tab mới, noopener)
   - Đủ 3 trạng thái: loading (skeleton), empty, error (kèm nút Thử lại)
   ========================================================================== */

(function () {
  'use strict';

  const MODE_STORAGE_KEY = 'geoatlas_student_map_mode_v1';
  const PROVINCES_URL = '../assets/data/vn-provinces.geojson';
  const WORLD_URL = '../assets/data/world-countries.geojson';

  const BASEMAPS = {
    satellite: {
      label: 'Vệ tinh',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, GIS User Community',
      maxZoom: 18
    },
    topo: {
      label: 'Địa hình',
      url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)',
      maxZoom: 17
    },
    osm: {
      label: 'Đường phố',
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }
  };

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

  function formatNumber(n) {
    if (n === null || n === undefined || !isFinite(Number(n))) return 'Chưa có dữ liệu';
    return Number(n).toLocaleString('vi-VN');
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function verifyProvinces34(geo) {
    const features = (geo && Array.isArray(geo.features)) ? geo.features : [];
    const provinces = features.filter(function (f) { return f.properties && f.properties.kind !== 'archipelago'; });
    const islands = features.filter(function (f) { return f.properties && f.properties.kind === 'archipelago'; });
    const names = provinces.map(function (f) { return f.properties.name; });
    const uniqueNames = Array.from(new Set(names));
    const duplicates = names.filter(function (n, i) { return names.indexOf(n) !== i; });
    const dongThap = provinces.find(function (f) { return normalizeText(f.properties.name) === 'dong thap'; });
    const dongThapClean = !!(dongThap && dongThap.properties.areaKm2 === null && dongThap.properties.population === null && dongThap.properties.density === null);

    const report = {
      provinceCount: provinces.length,
      isExactly34: provinces.length === 34 && duplicates.length === 0,
      duplicates: duplicates,
      archipelagoCount: islands.length,
      archipelagos: islands.map(function (f) { return f.properties.name + ' (' + f.properties.adminProvince + ')'; }),
      dongThapClean: dongThapClean,
      provinceNames: uniqueNames
    };

    if (typeof console !== 'undefined' && console.info) {
      console.info('[GeoAtlas · Kiểm tra 34 tỉnh/thành 2025]', report);
    }
    return report;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const modeSwitch = document.getElementById('map-mode-switch');
    const regionalContainer = document.getElementById('regional-mode-container');
    const visualContainer = document.getElementById('visual-mode-container');
    if (!modeSwitch || !regionalContainer || !visualContainer) return;

    const modeButtons = Array.prototype.slice.call(modeSwitch.querySelectorAll('[data-map-mode]'));
    const modeHint = document.getElementById('map-mode-hint');
    const legacyErrBtn = document.getElementById('btn-map-error');

    const vmapCanvas = document.getElementById('vmap-canvas');
    const vmapWorkspace = document.getElementById('vmap-workspace');
    const vmapLoading = document.getElementById('vmap-loading');
    const vmapEmpty = document.getElementById('vmap-empty');
    const vmapError = document.getElementById('vmap-error');
    const vmapSearch = document.getElementById('vmap-search');
    const vmapSuggest = document.getElementById('vmap-search-suggestions');
    const vmapWorldToggle = document.getElementById('vmap-world-toggle');
    const vmapResetBtn = document.getElementById('vmap-btn-reset');
    const vmapErrBtn = document.getElementById('vmap-btn-error');
    const basemapButtons = Array.prototype.slice.call(document.querySelectorAll('[data-basemap]'));

    const detailPanel = document.getElementById('vmap-detail-panel');
    const detailEyebrow = document.getElementById('vmap-detail-eyebrow');
    const detailTitle = document.getElementById('vmap-detail-title');
    const detailBody = document.getElementById('vmap-detail-body');
    const detailExt = document.getElementById('vmap-ext-links');
    const detailClose = document.getElementById('vmap-detail-close');

    let currentMode = 'regional';
    let vMap = null;
    let activeBasemapKey = 'satellite';
    let activeTileLayer = null;
    let provincesGeo = null;
    let provincesLayer = null;
    let islandsLayer = null;
    let islandLabelsLayer = null;
    let worldGeo = null;
    let worldLayer = null;
    let fullBounds = null;
    let provinceLayerByName = {};
    let selectedProvinceName = null;
    let hasLoadedVisual = false;

    function getProvinceStyle(feature, isHover) {
      const name = feature.properties.name;
      const isSel = selectedProvinceName && selectedProvinceName === name;
      const lightStroke = activeBasemapKey === 'satellite';
      if (isSel) {
        return {
          color: '#15803d',
          weight: 2.6,
          fillColor: '#15803d',
          fillOpacity: 0.28
        };
      }
      if (isHover) {
        return {
          color: lightStroke ? '#ffffff' : '#15803d',
          weight: 2.2,
          fillColor: '#15803d',
          fillOpacity: 0.2
        };
      }
      return {
        color: lightStroke ? '#f4faf6' : '#0f291e',
        weight: 1.1,
        opacity: 0.85,
        fillColor: '#15803d',
        fillOpacity: 0.06
      };
    }

    function showOverlay(el, show) {
      if (el) el.classList.toggle('hidden', !show);
    }

    function showVisualError(message) {
      if (!vmapError) return;
      vmapError.innerHTML = '';
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = message || 'Không thể tải dữ liệu bản đồ Trực quan.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = 'Thử lại';
      btn.addEventListener('click', function () {
        showOverlay(vmapError, false);
        loadVisualData(false);
      });
      vmapError.appendChild(p);
      vmapError.appendChild(btn);
      showOverlay(vmapError, true);
    }

    function showVisualEmpty(keyword) {
      if (!vmapEmpty) return;
      vmapEmpty.innerHTML = '';
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = 'Không tìm thấy tỉnh/thành nào khớp "' + keyword + '".';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-secondary';
      btn.textContent = 'Xóa tìm kiếm';
      btn.addEventListener('click', function () {
        vmapSearch.value = '';
        hideSuggestions();
        showOverlay(vmapEmpty, false);
        resetVisualView();
      });
      vmapEmpty.appendChild(p);
      vmapEmpty.appendChild(btn);
      showOverlay(vmapEmpty, true);
    }

    function ensureVisualMap() {
      if (vMap) return true;
      if (!window.L || !vmapCanvas) return false;

      vMap = window.L.map(vmapCanvas, {
        zoomControl: true,
        scrollWheelZoom: true,
        attributionControl: true,
        minZoom: 3,
        maxZoom: 18
      });
      if (vMap.attributionControl) {
        vMap.attributionControl.setPrefix('Leaflet');
      }
      window.L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(vMap);
      vMap.setView([16.0, 108.2], 5.5);
      islandLabelsLayer = window.L.layerGroup().addTo(vMap);
      setBasemap(activeBasemapKey);
      return true;
    }

    function setBasemap(key) {
      if (!BASEMAPS[key]) return;
      activeBasemapKey = key;
      basemapButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.basemap === key));
      });
      if (!vMap || !window.L) return;
      if (activeTileLayer) {
        vMap.removeLayer(activeTileLayer);
      }
      const cfg = BASEMAPS[key];
      activeTileLayer = window.L.tileLayer(cfg.url, {
        attribution: cfg.attribution,
        maxZoom: cfg.maxZoom
      }).addTo(vMap);
      activeTileLayer.bringToBack();
      refreshProvinceStyles();
    }

    function refreshProvinceStyles() {
      if (!provincesLayer) return;
      provincesLayer.eachLayer(function (layer) {
        if (layer.feature) layer.setStyle(getProvinceStyle(layer.feature, false));
      });
    }

    function addIslandLabels() {
      if (!islandLabelsLayer || !window.L) return;
      islandLabelsLayer.clearLayers();
      [
        { lat: 16.55, lng: 112.15, text: 'Quần đảo Hoàng Sa (Đà Nẵng)', cls: 'vn-island-label' },
        { lat: 9.85, lng: 114.2, text: 'Quần đảo Trường Sa (Khánh Hòa)', cls: 'vn-island-label' }
      ].forEach(function (item) {
        window.L.marker([item.lat, item.lng], {
          interactive: false,
          keyboard: false,
          icon: window.L.divIcon({
            className: item.cls,
            html: '<span>' + item.text + '</span>',
            iconSize: [180, 20],
            iconAnchor: [90, 10]
          })
        }).addTo(islandLabelsLayer);
      });
    }

    function closeDetailPanel() {
      selectedProvinceName = null;
      refreshProvinceStyles();
      if (detailPanel) detailPanel.classList.add('hidden');
      if (vmapWorkspace) vmapWorkspace.classList.remove('has-detail');
      setTimeout(function () { if (vMap) vMap.invalidateSize(); }, 120);
    }

    function renderProvinceDetail(props) {
      if (!detailPanel || !detailBody || !detailExt) return;
      detailEyebrow.textContent = (props.type || 'Tỉnh') + ' · Địa giới 2025';
      detailTitle.textContent = props.name;

      const isDongThap = normalizeText(props.name) === 'dong thap';
      const areaText = (!isDongThap && props.areaKm2 !== null) ? formatNumber(props.areaKm2) + ' km²' : 'Chưa có dữ liệu';
      const popText = (!isDongThap && props.population !== null) ? formatNumber(props.population) + ' người' : 'Chưa có dữ liệu';
      const densText = (!isDongThap && props.density !== null) ? formatNumber(props.density) + ' người/km²' : 'Chưa có dữ liệu';

      const rows = [
        ['Thuộc vùng', props.regionName || 'Chưa có dữ liệu'],
        ['Diện tích', areaText],
        ['Dân số', popText],
        ['Mật độ dân số', densText]
      ];
      if (props.mergedFrom) {
        rows.push(['Sáp nhập từ', props.mergedFrom]);
      }
      if (isDongThap) {
        rows.push(['Lưu ý nguồn dữ liệu', 'File nguồn Free-GIS-Data (2025) gắn nhầm số liệu Lạng Sơn vào Đồng Tháp nên tạm hiển thị "Chưa có dữ liệu"; tổng số liệu vùng Đồng bằng sông Cửu Long chưa bao gồm Đồng Tháp.']);
      } else if (props.regionCode === 'dbscl') {
        rows.push(['Lưu ý vùng ĐBSCL', 'Tổng số liệu vùng Đồng bằng sông Cửu Long hiện chưa bao gồm Đồng Tháp do thiếu dữ liệu chuẩn trong nguồn.']);
      }

      detailBody.innerHTML = '';
      const ul = document.createElement('ul');
      ul.className = 'stu-kv-list';
      rows.forEach(function (pair) {
        const li = document.createElement('li');
        const st = document.createElement('strong');
        st.textContent = pair[0] + ': ';
        li.appendChild(st);
        li.appendChild(document.createTextNode(pair[1]));
        ul.appendChild(li);
      });
      detailBody.appendChild(ul);

      const queryName = encodeURIComponent(props.name + ', Việt Nam');
      const gMapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + queryName;
      const gEarthUrl = 'https://earth.google.com/web/search/' + queryName;

      detailExt.innerHTML = '';
      const aMaps = document.createElement('a');
      aMaps.className = 'btn btn-primary';
      aMaps.href = gMapsUrl;
      aMaps.target = '_blank';
      aMaps.rel = 'noopener noreferrer';
      aMaps.textContent = 'Mở Google Maps →';

      const aEarth = document.createElement('a');
      aEarth.className = 'btn btn-outline';
      aEarth.href = gEarthUrl;
      aEarth.target = '_blank';
      aEarth.rel = 'noopener noreferrer';
      aEarth.textContent = 'Mở Google Earth →';

      detailExt.appendChild(aMaps);
      detailExt.appendChild(aEarth);

      detailPanel.classList.remove('hidden');
      if (vmapWorkspace) vmapWorkspace.classList.add('has-detail');
      setTimeout(function () { if (vMap) vMap.invalidateSize(); }, 120);
    }

    function selectProvinceByName(name, shouldZoom) {
      const layer = provinceLayerByName[name];
      if (!layer || !layer.feature) return;
      selectedProvinceName = name;
      refreshProvinceStyles();
      if (typeof layer.bringToFront === 'function') layer.bringToFront();
      renderProvinceDetail(layer.feature.properties);

      if (shouldZoom !== false && vMap) {
        const bounds = layer.getBounds();
        if (prefersReducedMotion()) {
          vMap.fitBounds(bounds, { padding: [32, 32], maxZoom: 10, animate: false });
        } else {
          vMap.flyToBounds(bounds, { padding: [32, 32], maxZoom: 10, duration: 0.55 });
        }
      }
    }

    function resetVisualView() {
      closeDetailPanel();
      if (vMap && fullBounds) {
        if (prefersReducedMotion()) {
          vMap.fitBounds(fullBounds, { padding: [18, 18], animate: false });
        } else {
          vMap.flyToBounds(fullBounds, { padding: [18, 18], duration: 0.45 });
        }
      }
    }

    function renderProvincesAndIslands() {
      if (!vMap || !provincesGeo) return;
      if (provincesLayer) vMap.removeLayer(provincesLayer);
      if (islandsLayer) vMap.removeLayer(islandsLayer);
      provinceLayerByName = {};

      const onlyProvs = provincesGeo.features.filter(function (f) { return f.properties.kind !== 'archipelago'; });
      const onlyIslands = provincesGeo.features.filter(function (f) { return f.properties.kind === 'archipelago'; });

      provincesLayer = window.L.geoJSON({ type: 'FeatureCollection', features: onlyProvs }, {
        style: function (ft) { return getProvinceStyle(ft, false); },
        onEachFeature: function (feature, layer) {
          const p = feature.properties;
          provinceLayerByName[p.name] = layer;

          layer.bindTooltip('<strong>' + window.GeoUI.escapeHtml(p.type + ' ' + p.name) + '</strong><br>' + window.GeoUI.escapeHtml(p.regionName || ''), {
            sticky: true,
            className: 'vn-map-tooltip'
          });

          layer.on('mouseover', function () {
            layer.setStyle(getProvinceStyle(feature, true));
            if (typeof layer.bringToFront === 'function') layer.bringToFront();
          });
          layer.on('mouseout', function () {
            layer.setStyle(getProvinceStyle(feature, false));
          });
          layer.on('click', function () {
            selectProvinceByName(p.name, true);
          });
        }
      }).addTo(vMap);

      islandsLayer = window.L.geoJSON({ type: 'FeatureCollection', features: onlyIslands }, {
        style: function () {
          return {
            color: '#f4faf6',
            weight: 1.2,
            fillColor: '#7d94a8',
            fillOpacity: 0.9
          };
        },
        onEachFeature: function (feature, layer) {
          const p = feature.properties;
          layer.bindTooltip('<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>Thuộc: ' + window.GeoUI.escapeHtml(p.adminProvince || 'Việt Nam'), {
            sticky: true,
            className: 'vn-map-tooltip'
          });
        }
      }).addTo(vMap);

      addIslandLabels();
      const group = window.L.featureGroup([provincesLayer, islandsLayer]);
      fullBounds = group.getBounds();
      vMap.fitBounds(fullBounds, { padding: [18, 18] });
    }

    async function toggleWorldCountries(enabled) {
      if (!vMap) return;
      if (!enabled) {
        if (worldLayer) vMap.removeLayer(worldLayer);
        return;
      }
      try {
        if (!worldGeo) {
          const res = await fetch(WORLD_URL);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          worldGeo = await res.json();
        }
        if (worldLayer) vMap.removeLayer(worldLayer);
        worldLayer = window.L.geoJSON(worldGeo, {
          style: function () {
            return {
              color: '#4b6b5c',
              weight: 0.85,
              fillColor: '#cfe8d8',
              fillOpacity: 0.08
            };
          },
          onEachFeature: function (feature, layer) {
            const name = (feature.properties && feature.properties.name) || 'Quốc gia';
            layer.bindTooltip(window.GeoUI.escapeHtml(name), {
              sticky: true,
              className: 'vn-map-tooltip'
            });
            layer.on('mouseover', function () {
              layer.setStyle({ weight: 1.6, fillOpacity: 0.22 });
            });
            layer.on('mouseout', function () {
              layer.setStyle({ weight: 0.85, fillOpacity: 0.08 });
            });
          }
        }).addTo(vMap);
        worldLayer.bringToBack();
        if (activeTileLayer) activeTileLayer.bringToBack();
      } catch (err) {
        if (vmapWorldToggle) vmapWorldToggle.checked = false;
        if (window.GeoUI) window.GeoUI.showToast('Không tải được lớp Quốc gia thế giới.', 'error');
      }
    }

    async function loadVisualData(simulateError) {
      showOverlay(vmapError, false);
      showOverlay(vmapEmpty, false);
      showOverlay(vmapLoading, true);
      try {
        if (simulateError) {
          throw new Error('Không thể tải dữ liệu bản đồ Trực quan (mô phỏng lỗi tải).');
        }
        if (!ensureVisualMap()) {
          throw new Error('Không khởi tạo được thư viện bản đồ Leaflet.');
        }
        if (!provincesGeo) {
          const res = await fetch(PROVINCES_URL);
          if (!res.ok) throw new Error('Không tải được dữ liệu 34 tỉnh/thành (HTTP ' + res.status + ').');
          provincesGeo = await res.json();
          verifyProvinces34(provincesGeo);
        }
        vMap.invalidateSize();
        renderProvincesAndIslands();
        hasLoadedVisual = true;
        showOverlay(vmapLoading, false);
      } catch (err) {
        showOverlay(vmapLoading, false);
        showVisualError(err.message);
      }
    }

    function hideSuggestions() {
      if (vmapSuggest) {
        vmapSuggest.classList.add('hidden');
        vmapSuggest.innerHTML = '';
      }
    }

    function handleSearchInput() {
      if (!provincesGeo) return;
      const raw = vmapSearch.value.trim();
      const q = normalizeText(raw);
      showOverlay(vmapEmpty, false);

      if (!q) {
        hideSuggestions();
        return;
      }

      const onlyProvs = provincesGeo.features.filter(function (f) { return f.properties.kind !== 'archipelago'; });
      const matches = onlyProvs.filter(function (f) {
        const p = f.properties;
        return normalizeText(p.name).includes(q) ||
          normalizeText(p.regionName || '').includes(q) ||
          normalizeText(p.mergedFrom || '').includes(q);
      });

      vmapSuggest.innerHTML = '';
      if (matches.length === 0) {
        hideSuggestions();
        showVisualEmpty(raw);
        return;
      }

      matches.slice(0, 8).forEach(function (ft) {
        const p = ft.properties;
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stu-search-suggest__item';
        btn.innerHTML = '<span>' + window.GeoUI.escapeHtml(p.name) + '</span><span class="stu-search-suggest__tag">' + window.GeoUI.escapeHtml(p.regionName || '') + '</span>';
        btn.addEventListener('click', function () {
          vmapSearch.value = p.name;
          hideSuggestions();
          showOverlay(vmapEmpty, false);
          selectProvinceByName(p.name, true);
        });
        li.appendChild(btn);
        vmapSuggest.appendChild(li);
      });
      vmapSuggest.classList.remove('hidden');
    }

    function setMode(mode, persist) {
      currentMode = mode === 'visual' ? 'visual' : 'regional';
      modeButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn.dataset.mapMode === currentMode));
      });

      if (persist !== false) {
        try { localStorage.setItem(MODE_STORAGE_KEY, currentMode); } catch (e) {}
      }

      if (currentMode === 'visual') {
        regionalContainer.classList.add('hidden');
        visualContainer.classList.remove('hidden');
        if (modeHint) {
          modeHint.textContent = 'Chế độ Trực quan: Bản đồ vệ tinh / địa hình / đường phố, 34 tỉnh/thành (2025) và liên kết Google Maps / Earth.';
        }
        if (!hasLoadedVisual) {
          loadVisualData(false);
        } else if (vMap) {
          setTimeout(function () { vMap.invalidateSize(); }, 80);
        }
      } else {
        visualContainer.classList.add('hidden');
        regionalContainer.classList.remove('hidden');
        if (modeHint) {
          modeHint.textContent = 'Chế độ Theo vùng: 7 vùng địa lí, bài học gắn vùng và AI tóm tắt.';
        }
        // Trigger resize so regional Leaflet map recalculates dimensions cleanly
        setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 80);
      }
    }

    // Mode switcher click + keyboard navigation
    modeButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        setMode(btn.dataset.mapMode, true);
      });
      btn.addEventListener('keydown', function (e) {
        let nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % modeButtons.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + modeButtons.length) % modeButtons.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = modeButtons.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          modeButtons[nextIdx].focus();
          setMode(modeButtons[nextIdx].dataset.mapMode, true);
        }
      });
    });

    basemapButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setBasemap(btn.dataset.basemap);
      });
    });

    if (vmapWorldToggle) {
      vmapWorldToggle.addEventListener('change', function () {
        toggleWorldCountries(vmapWorldToggle.checked);
      });
    }
    if (vmapResetBtn) vmapResetBtn.addEventListener('click', resetVisualView);
    if (vmapErrBtn) vmapErrBtn.addEventListener('click', function () { loadVisualData(true); });
    if (legacyErrBtn) {
      legacyErrBtn.addEventListener('click', function () {
        if (currentMode === 'visual') loadVisualData(true);
      });
    }
    if (detailClose) detailClose.addEventListener('click', closeDetailPanel);

    if (vmapSearch) {
      vmapSearch.addEventListener('input', handleSearchInput);
      vmapSearch.addEventListener('compositionend', handleSearchInput);
      vmapSearch.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hideSuggestions();
      });
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.vmap-toolbar')) hideSuggestions();
    });

    // Expose verification helper for testing
    window.GeoVisualMap = {
      verifyProvinces34: function () { return verifyProvinces34(provincesGeo); },
      triggerError: function () { loadVisualData(true); },
      setMode: function (m) { setMode(m, true); }
    };

    // Restore persisted mode
    let savedMode = 'regional';
    try {
      const raw = localStorage.getItem(MODE_STORAGE_KEY);
      if (raw === 'visual' || raw === 'regional') savedMode = raw;
    } catch (e) {}
    setMode(savedMode, false);
  });
})();
