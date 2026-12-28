/* ==========================================================================
   GeoAtlas — Shared Vietnam Web GIS Map Module (Leaflet)
   Dùng chung cho student-map, student-layers, student-quiz.
   Tải dữ liệu giản lược (< 1 MB) từ assets/data/vn-regions.geojson & vn-provinces.geojson.
   Luôn hiển thị Quần đảo Hoàng Sa và Quần đảo Trường Sa có nhãn rõ ràng.
   ========================================================================== */

(function () {
  'use strict';

  const REGIONS_URL = '../assets/data/vn-regions.geojson';
  const PROVINCES_URL = '../assets/data/vn-provinces.geojson';

  const REGION_COLORS = {
    'tdmnpb': '#6f7f6a',
    'dbsh': '#cfc09b',
    'btb': '#c29179',
    'dhntb': '#78a09c',
    'tay-nguyen': '#a3a86b',
    'dnb': '#b08d5f',
    'dbscl': '#7d94a8'
  };

  const LABEL_OFFSETS = {
    'Hà Nội': { direction: 'left', offset: [-10, -2] },
    'Hải Phòng': { direction: 'right', offset: [10, 4] },
    'Đà Lạt': { direction: 'right', offset: [10, 2] },
    'Buôn Ma Thuột': { direction: 'left', offset: [-10, -2] },
    'Cần Thơ': { direction: 'right', offset: [10, 0] }
  };

  let cachedRegionsGeo = null;
  let cachedProvincesGeo = null;

  function formatNumber(n) {
    if (n === null || n === undefined || !isFinite(Number(n))) return 'Chưa có dữ liệu';
    return Number(n).toLocaleString('vi-VN');
  }

  function parseCoord(value, negativeHemisphere) {
    if (typeof value === 'number' && isFinite(value)) return value;
    const text = String(value === null || value === undefined ? '' : value).toUpperCase();
    const match = text.match(/-?\d+(?:[.,]\d+)?/);
    if (!match) return null;
    const num = parseFloat(match[0].replace(',', '.'));
    if (!isFinite(num)) return null;
    if (text.indexOf(negativeHemisphere) !== -1 || num < 0) return -Math.abs(num);
    return num;
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  async function fetchGeo(url, cacheRefName) {
    if (cacheRefName === 'regions' && cachedRegionsGeo) return cachedRegionsGeo;
    if (cacheRefName === 'provinces' && cachedProvincesGeo) return cachedProvincesGeo;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Không tải được dữ liệu bản đồ (HTTP ' + res.status + ').');
    const json = await res.json();
    if (cacheRefName === 'regions') cachedRegionsGeo = json;
    if (cacheRefName === 'provinces') cachedProvincesGeo = json;
    return json;
  }

  function create(containerEl, options) {
    const opts = Object.assign({
      allowProvinceToggle: true,
      initialShowProvinces: false,
      showToolbar: true,
      showLegend: true,
      showSource: true,
      showKeyboardBar: true,
      interactiveRegions: true,
      minZoom: 4,
      maxZoom: 11,
      onRegionSelect: null,
      onProvinceSelect: null,
      onPlaceSelect: null
    }, options || {});

    const stageEl = containerEl.closest('.vn-map-stage') || containerEl.parentElement;
    let map = null;
    let regionsGeo = null;
    let provincesGeo = null;
    let regionLayer = null;
    let provinceLayer = null;
    let archipelagoLayer = null;
    let seaLabelLayer = null;
    let markerLayer = null;
    let fullBounds = null;

    let selectedRegionCode = null;
    let selectedPlaceId = null;
    let showProvinces = !!opts.initialShowProvinces;
    let choroplethCfg = null;
    let currentOpacity = 0.88;
    let regionLayerMap = {};

    // Build internal UI chrome around containerEl if not present
    let toolbarEl = stageEl.querySelector('.vn-map-toolbar');
    let legendEl = stageEl.querySelector('.vn-map-legend');
    let sourceEl = stageEl.querySelector('.vn-map-source');
    let kbdBarEl = stageEl.querySelector('.vn-map-kbd-bar');
    let loadingEl = stageEl.querySelector('.vn-map-loading');
    let errorEl = stageEl.querySelector('.vn-map-error');
    let emptyEl = stageEl.querySelector('.vn-map-empty');

    let btnReset = null;
    let btnProv = null;
    let btnFull = null;

    function ensureChrome() {
      if (opts.showToolbar && !toolbarEl) {
        toolbarEl = document.createElement('div');
        toolbarEl.className = 'vn-map-toolbar';
        toolbarEl.setAttribute('role', 'toolbar');
        toolbarEl.setAttribute('aria-label', 'Công cụ bản đồ');

        btnReset = document.createElement('button');
        btnReset.type = 'button';
        btnReset.className = 'vn-map-btn';
        btnReset.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Toàn quốc</span>';
        btnReset.addEventListener('click', function () {
          resetView();
          if (typeof opts.onRegionSelect === 'function') opts.onRegionSelect(null);
        });
        toolbarEl.appendChild(btnReset);

        if (opts.allowProvinceToggle) {
          btnProv = document.createElement('button');
          btnProv.type = 'button';
          btnProv.className = 'vn-map-btn';
          btnProv.setAttribute('aria-pressed', String(showProvinces));
          btnProv.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z"/><path d="M9 3v15M15 6v15"/></svg><span>Ranh giới tỉnh</span>';
          btnProv.addEventListener('click', function () {
            setShowProvinces(!showProvinces);
          });
          toolbarEl.appendChild(btnProv);
        }

        btnFull = document.createElement('button');
        btnFull.type = 'button';
        btnFull.className = 'vn-map-btn';
        btnFull.setAttribute('aria-pressed', 'false');
        btnFull.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg><span>Toàn màn hình</span>';
        btnFull.addEventListener('click', toggleFullscreen);
        toolbarEl.appendChild(btnFull);

        containerEl.parentNode.insertBefore(toolbarEl, containerEl);
      }

      if (!loadingEl) {
        loadingEl = document.createElement('div');
        loadingEl.className = 'vn-map-overlay vn-map-loading hidden';
        loadingEl.setAttribute('role', 'status');
        loadingEl.innerHTML = '<div class="vn-map-skeleton"></div><p>Đang tải bản đồ Việt Nam...</p>';
        stageEl.appendChild(loadingEl);
      }

      if (!errorEl) {
        errorEl = document.createElement('div');
        errorEl.className = 'vn-map-overlay vn-map-error hidden';
        errorEl.setAttribute('role', 'alert');
        stageEl.appendChild(errorEl);
      }

      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.className = 'vn-map-overlay vn-map-empty hidden';
        emptyEl.setAttribute('role', 'status');
        emptyEl.setAttribute('aria-live', 'polite');
        stageEl.appendChild(emptyEl);
      }

      if (opts.showKeyboardBar && !kbdBarEl) {
        kbdBarEl = document.createElement('div');
        kbdBarEl.className = 'vn-map-kbd-bar';
        kbdBarEl.setAttribute('role', 'group');
        kbdBarEl.setAttribute('aria-label', 'Chọn nhanh vùng địa lí bằng bàn phím');
        containerEl.insertAdjacentElement('afterend', kbdBarEl);
      }

      if (opts.showLegend && !legendEl) {
        legendEl = document.createElement('div');
        legendEl.className = 'vn-map-legend';
        legendEl.setAttribute('aria-label', 'Chú giải bản đồ');
        (kbdBarEl || containerEl).insertAdjacentElement('afterend', legendEl);
      }

      if (opts.showSource && !sourceEl) {
        sourceEl = document.createElement('p');
        sourceEl.className = 'vn-map-source';
        sourceEl.textContent = 'Nguồn: Nguyễn Duy Liêm (Free-GIS-Data, 2025) — tổng hợp từ TTXVN & Cục ĐĐBĐ Việt Nam · Địa giới 34 tỉnh/thành năm 2025.';
        (legendEl || kbdBarEl || containerEl).insertAdjacentElement('afterend', sourceEl);
      }
    }

    function toggleFullscreen() {
      const isFs = stageEl.classList.toggle('is-fullscreen');
      if (btnFull) {
        btnFull.setAttribute('aria-pressed', String(isFs));
        btnFull.classList.toggle('is-active', isFs);
        const span = btnFull.querySelector('span');
        if (span) span.textContent = isFs ? 'Thu nhỏ' : 'Toàn màn hình';
      }
      document.body.classList.toggle('vn-map-fs-lock', isFs);
      setTimeout(function () {
        if (map) map.invalidateSize();
      }, 180);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && stageEl.classList.contains('is-fullscreen')) {
        toggleFullscreen();
      }
    });

    function showLoading(flag) {
      if (loadingEl) loadingEl.classList.toggle('hidden', !flag);
    }

    function showError(message, onRetry) {
      if (!errorEl) return;
      errorEl.innerHTML = '';
      const p = document.createElement('p');
      p.textContent = message || 'Không tải được dữ liệu bản đồ.';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = 'Thử lại';
      btn.addEventListener('click', function () {
        errorEl.classList.add('hidden');
        if (typeof onRetry === 'function') onRetry();
        else load();
      });
      errorEl.appendChild(p);
      errorEl.appendChild(btn);
      errorEl.classList.remove('hidden');
    }

    function hideError() {
      if (errorEl) errorEl.classList.add('hidden');
    }

    function setEmptyState(visible, message, onReset) {
      if (!emptyEl) return;
      if (!visible) {
        emptyEl.classList.add('hidden');
        return;
      }
      emptyEl.innerHTML = '';
      const p = document.createElement('p');
      p.textContent = message || 'Không tìm thấy địa danh phù hợp.';
      emptyEl.appendChild(p);
      if (typeof onReset === 'function') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary';
        btn.textContent = 'Xóa bộ lọc';
        btn.addEventListener('click', onReset);
        emptyEl.appendChild(btn);
      }
      emptyEl.classList.remove('hidden');
    }

    function getRegionStyle(feature, isHover) {
      const code = feature.properties.code;
      const isSelected = selectedRegionCode && selectedRegionCode === code;

      if (choroplethCfg && typeof choroplethCfg.getStyle === 'function') {
        const base = choroplethCfg.getStyle(feature) || {};
        return Object.assign({
          color: isSelected ? '#0f291e' : (isHover ? '#15803d' : '#ffffff'),
          weight: isSelected ? 2.4 : (isHover ? 2 : 1.2),
          fillOpacity: isHover ? Math.min(1, currentOpacity + 0.08) : currentOpacity
        }, base, isSelected ? { color: '#0f291e', weight: 2.5 } : {});
      }

      const baseColor = feature.properties.color || REGION_COLORS[code] || '#cfc09b';
      const dimmed = selectedRegionCode && !isSelected;
      return {
        color: isSelected ? '#0f291e' : (isHover ? '#15803d' : '#ffffff'),
        weight: isSelected ? 2.4 : (isHover ? 2 : 1.15),
        fillColor: baseColor,
        fillOpacity: dimmed ? 0.38 : (isHover ? 0.96 : currentOpacity)
      };
    }

    function buildRegionTooltip(feature) {
      if (choroplethCfg && typeof choroplethCfg.getTooltip === 'function') {
        return choroplethCfg.getTooltip(feature);
      }
      const p = feature.properties;
      const popText = p.population ? formatNumber(p.population) + ' người' : 'Chưa có dữ liệu';
      const densText = p.density ? formatNumber(p.density) + ' người/km²' : 'Chưa có dữ liệu';
      const note = p.hasIncompleteStats ? '<br><small>(Chưa gồm Đồng Tháp)</small>' : '';
      return '<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>' +
        p.provinceCount + ' tỉnh/thành · ' + formatNumber(p.areaKm2) + ' km²<br>' +
        'Dân số: ' + popText + ' (' + densText + ')' + note;
    }

    function renderDefaultLegend() {
      if (!legendEl || !regionsGeo) return;
      legendEl.innerHTML = '';
      const list = document.createElement('div');
      list.className = 'vn-map-legend__items';

      regionsGeo.features.forEach(function (ft) {
        if (ft.properties.kind !== 'region') return;
        const item = document.createElement('span');
        item.className = 'vn-map-legend__item';
        const sw = document.createElement('span');
        sw.className = 'vn-map-legend__swatch';
        sw.style.background = ft.properties.color || REGION_COLORS[ft.properties.code];
        item.appendChild(sw);
        item.appendChild(document.createTextNode(ft.properties.name));
        list.appendChild(item);
      });

      const isl = document.createElement('span');
      isl.className = 'vn-map-legend__item';
      const swIsl = document.createElement('span');
      swIsl.className = 'vn-map-legend__swatch vn-map-legend__swatch--island';
      isl.appendChild(swIsl);
      isl.appendChild(document.createTextNode('Quần đảo Hoàng Sa, Trường Sa'));
      list.appendChild(isl);

      legendEl.appendChild(list);
    }

    function renderKeyboardBar() {
      if (!kbdBarEl || !regionsGeo) return;
      kbdBarEl.innerHTML = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'vn-map-kbd-pill' + (!selectedRegionCode ? ' is-active' : '');
      allBtn.dataset.regionCode = 'all';
      allBtn.textContent = 'Toàn quốc';
      allBtn.addEventListener('click', function () {
        resetView();
        if (typeof opts.onRegionSelect === 'function') opts.onRegionSelect(null);
      });
      kbdBarEl.appendChild(allBtn);

      regionsGeo.features.forEach(function (ft) {
        if (ft.properties.kind !== 'region') return;
        const p = ft.properties;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vn-map-kbd-pill' + (selectedRegionCode === p.code ? ' is-active' : '');
        btn.dataset.regionCode = p.code;
        btn.setAttribute('aria-pressed', String(selectedRegionCode === p.code));
        const dot = document.createElement('span');
        dot.className = 'vn-map-kbd-pill__dot';
        dot.style.background = p.color || REGION_COLORS[p.code];
        btn.appendChild(dot);
        btn.appendChild(document.createTextNode(p.name));
        btn.addEventListener('click', function () {
          selectRegion(p.code, { zoom: true, notify: true });
        });
        kbdBarEl.appendChild(btn);
      });
    }

    function syncKeyboardBar() {
      if (!kbdBarEl) return;
      kbdBarEl.querySelectorAll('.vn-map-kbd-pill').forEach(function (btn) {
        const code = btn.dataset.regionCode;
        const active = (code === 'all' && !selectedRegionCode) || (code === selectedRegionCode);
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function refreshRegionStyles() {
      if (!regionLayer) return;
      regionLayer.eachLayer(function (layer) {
        if (!layer.feature) return;
        layer.setStyle(getRegionStyle(layer.feature, false));
        if (layer.getTooltip()) {
          layer.setTooltipContent(buildRegionTooltip(layer.feature));
        }
      });
      syncKeyboardBar();
    }

    function ensureMap() {
      if (map) return true;
      if (!window.L) return false;
      map = window.L.map(containerEl, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: false,
        minZoom: opts.minZoom,
        maxZoom: opts.maxZoom,
        zoomSnap: 0.25
      });
      window.L.control.scale({ imperial: false, metric: true, position: 'bottomleft' }).addTo(map);
      map.setView([16.0, 108.2], 5.5);
      markerLayer = window.L.layerGroup().addTo(map);
      seaLabelLayer = window.L.layerGroup().addTo(map);
      return true;
    }

    function addPermanentSeaAndIslandLabels() {
      if (!seaLabelLayer || !window.L) return;
      seaLabelLayer.clearLayers();

      // Always visible, non-overlapping labels for Hoàng Sa, Trường Sa, and Biển Đông
      const labels = [
        { lat: 16.55, lng: 112.15, text: 'Quần đảo Hoàng Sa', cls: 'vn-island-label' },
        { lat: 9.85, lng: 114.2, text: 'Quần đảo Trường Sa', cls: 'vn-island-label' },
        { lat: 13.6, lng: 113.0, text: 'BIỂN ĐÔNG', cls: 'vn-sea-label' }
      ];

      labels.forEach(function (item) {
        window.L.marker([item.lat, item.lng], {
          interactive: false,
          keyboard: false,
          icon: window.L.divIcon({
            className: item.cls,
            html: '<span>' + item.text + '</span>',
            iconSize: [140, 20],
            iconAnchor: [70, 10]
          })
        }).addTo(seaLabelLayer);
      });
    }

    function renderRegionsAndIslands() {
      if (!map || !regionsGeo) return;
      if (regionLayer) map.removeLayer(regionLayer);
      if (archipelagoLayer) map.removeLayer(archipelagoLayer);
      regionLayerMap = {};

      const regionFeatures = regionsGeo.features.filter(function (f) { return f.properties.kind === 'region'; });
      const islandFeatures = regionsGeo.features.filter(function (f) { return f.properties.kind === 'archipelago'; });

      regionLayer = window.L.geoJSON({ type: 'FeatureCollection', features: regionFeatures }, {
        style: function (ft) { return getRegionStyle(ft, false); },
        onEachFeature: function (feature, layer) {
          const code = feature.properties.code;
          regionLayerMap[code] = layer;

          if (!opts.interactiveRegions) {
            layer.options.interactive = false;
            return;
          }

          layer.bindTooltip(buildRegionTooltip(feature), {
            sticky: true,
            direction: 'auto',
            className: 'vn-map-tooltip'
          });

          layer.on('mouseover', function () {
            layer.setStyle(getRegionStyle(feature, true));
            if (typeof layer.bringToFront === 'function') layer.bringToFront();
            if (provinceLayer && showProvinces) provinceLayer.bringToFront();
          });

          layer.on('mouseout', function () {
            layer.setStyle(getRegionStyle(feature, false));
          });

          layer.on('click', function () {
            selectRegion(code, { zoom: true, notify: true });
          });
        }
      }).addTo(map);

      archipelagoLayer = window.L.geoJSON({ type: 'FeatureCollection', features: islandFeatures }, {
        style: function () {
          return {
            color: '#4f6477',
            weight: 1.1,
            fillColor: '#7d94a8',
            fillOpacity: 0.92
          };
        },
        onEachFeature: function (feature, layer) {
          layer.bindTooltip(
            '<strong>' + window.GeoUI.escapeHtml(feature.properties.name) + '</strong><br>Thuộc: ' +
            window.GeoUI.escapeHtml(feature.properties.adminProvince || 'Việt Nam'),
            { sticky: true, className: 'vn-map-tooltip' }
          );
        }
      }).addTo(map);

      addPermanentSeaAndIslandLabels();

      const group = window.L.featureGroup([regionLayer, archipelagoLayer]);
      fullBounds = group.getBounds();
      map.fitBounds(fullBounds, { padding: [18, 18] });
      map.setMinZoom(Math.max(4, Math.floor(map.getZoom())));

      renderKeyboardBar();
      if (!choroplethCfg) renderDefaultLegend();
    }

    async function setShowProvinces(flag) {
      showProvinces = !!flag;
      if (btnProv) {
        btnProv.setAttribute('aria-pressed', String(showProvinces));
        btnProv.classList.toggle('is-active', showProvinces);
      }

      if (!map) return;

      if (!showProvinces) {
        if (provinceLayer) {
          map.removeLayer(provinceLayer);
        }
        return;
      }

      try {
        if (!provincesGeo) {
          provincesGeo = await fetchGeo(PROVINCES_URL, 'provinces');
        }
        if (provinceLayer) map.removeLayer(provinceLayer);

        const onlyProvinces = provincesGeo.features.filter(function (f) { return f.properties.kind !== 'archipelago'; });
        provinceLayer = window.L.geoJSON({ type: 'FeatureCollection', features: onlyProvinces }, {
          style: function () {
            return {
              color: '#0f291e',
              weight: 0.75,
              opacity: 0.55,
              dashArray: '2 2',
              fillOpacity: 0
            };
          },
          onEachFeature: function (feature, layer) {
            const p = feature.properties;
            const popText = p.population !== null ? formatNumber(p.population) + ' người' : 'Chưa có dữ liệu';
            const areaText = p.areaKm2 !== null ? formatNumber(p.areaKm2) + ' km²' : 'Chưa có dữ liệu';
            const densText = p.density !== null ? formatNumber(p.density) + ' người/km²' : 'Chưa có dữ liệu';
            const note = p.dataNote ? '<br><small>' + window.GeoUI.escapeHtml(p.dataNote) + '</small>' : '';

            layer.bindTooltip(
              '<strong>' + window.GeoUI.escapeHtml(p.type + ' ' + p.name) + '</strong> (' + window.GeoUI.escapeHtml(p.regionName) + ')<br>' +
              'Diện tích: ' + areaText + ' · Dân số: ' + popText + '<br>Mật độ: ' + densText + note,
              { sticky: true, className: 'vn-map-tooltip' }
            );

            layer.on('mouseover', function () {
              layer.setStyle({ weight: 1.8, opacity: 0.95, fillColor: '#15803d', fillOpacity: 0.14 });
            });
            layer.on('mouseout', function () {
              layer.setStyle({ weight: 0.75, opacity: 0.55, fillOpacity: 0 });
            });
            layer.on('click', function () {
              if (typeof opts.onProvinceSelect === 'function') {
                opts.onProvinceSelect(p);
              } else {
                selectRegion(p.regionCode, { zoom: true, notify: true });
              }
            });
          }
        }).addTo(map);
      } catch (err) {
        if (window.GeoUI) window.GeoUI.showToast('Không tải được lớp ranh giới tỉnh.', 'error');
      }
    }

    function selectRegion(code, cfg) {
      const c = cfg || {};
      selectedRegionCode = code && code !== 'all' ? code : null;
      refreshRegionStyles();

      if (selectedRegionCode && regionLayerMap[selectedRegionCode] && c.zoom !== false && map) {
        const bounds = regionLayerMap[selectedRegionCode].getBounds();
        if (prefersReducedMotion()) {
          map.fitBounds(bounds, { padding: [36, 36], maxZoom: 8, animate: false });
        } else {
          map.flyToBounds(bounds, { padding: [36, 36], maxZoom: 8, duration: 0.55 });
        }
      } else if (!selectedRegionCode && c.zoom !== false) {
        resetView();
      }

      if (c.notify && typeof opts.onRegionSelect === 'function') {
        const layer = selectedRegionCode ? regionLayerMap[selectedRegionCode] : null;
        opts.onRegionSelect(layer ? layer.feature.properties : null);
      }
    }

    function resetView() {
      selectedRegionCode = null;
      refreshRegionStyles();
      if (map && fullBounds) {
        if (prefersReducedMotion()) {
          map.fitBounds(fullBounds, { padding: [18, 18], animate: false });
        } else {
          map.flyToBounds(fullBounds, { padding: [18, 18], duration: 0.45 });
        }
      }
    }

    function setPlaces(places, placeOpts) {
      if (!map || !markerLayer || !window.L) return;
      const pOpts = placeOpts || {};
      selectedPlaceId = pOpts.selectedId !== undefined ? pOpts.selectedId : selectedPlaceId;
      markerLayer.clearLayers();

      (places || []).forEach(function (place) {
        const lat = parseCoord(place.lat, 'S');
        const lng = parseCoord(place.lng, 'W');
        if (lat === null || lng === null) return;

        const isSel = selectedPlaceId !== null && String(selectedPlaceId) === String(place.id);
        const marker = window.L.marker([lat, lng], {
          keyboard: true,
          title: place.name,
          riseOnHover: true,
          icon: window.L.divIcon({
            className: 'vn-place-pin' + (isSel ? ' is-selected' : ''),
            html: '<span class="vn-place-pin__dot" aria-hidden="true"></span>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          })
        });

        const lbl = LABEL_OFFSETS[place.name] || { direction: 'right', offset: [10, 0] };
        marker.bindTooltip(place.name, {
          permanent: true,
          direction: lbl.direction,
          offset: lbl.offset,
          className: 'vn-place-label'
        });

        marker.on('click', function () {
          selectedPlaceId = place.id;
          if (typeof pOpts.onSelect === 'function') pOpts.onSelect(place);
          if (typeof opts.onPlaceSelect === 'function') opts.onPlaceSelect(place);
          if (pOpts.zoomOnClick !== false) {
            if (prefersReducedMotion()) {
              map.setView([lat, lng], Math.max(map.getZoom(), 7.5), { animate: false });
            } else {
              map.flyTo([lat, lng], Math.max(map.getZoom(), 7.5), { duration: 0.5 });
            }
          }
          syncSelectedPlacePins();
        });

        marker.addTo(markerLayer);

        const el = marker.getElement();
        if (el) {
          el.dataset.placeId = String(place.id);
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', 'Địa danh ' + place.name);
          el.setAttribute('aria-pressed', String(isSel));
          el.addEventListener('keydown', function (e) {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              marker.fire('click');
            }
          });
        }
      });
    }

    function syncSelectedPlacePins() {
      if (!markerLayer) return;
      markerLayer.eachLayer(function (layer) {
        const el = typeof layer.getElement === 'function' ? layer.getElement() : null;
        if (!el) return;
        const isSel = selectedPlaceId !== null && el.dataset.placeId === String(selectedPlaceId);
        el.classList.toggle('is-selected', isSel);
        el.setAttribute('aria-pressed', String(isSel));
      });
    }

    function setChoropleth(cfg) {
      choroplethCfg = cfg || null;
      refreshRegionStyles();
      if (!choroplethCfg) renderDefaultLegend();
    }

    function setOpacity(val) {
      const num = parseFloat(val);
      if (isFinite(num)) {
        currentOpacity = Math.max(0.15, Math.min(1, num));
        refreshRegionStyles();
      }
    }

    function setLegend(htmlContent) {
      if (!legendEl) return;
      if (typeof htmlContent === 'string') {
        legendEl.innerHTML = htmlContent;
      } else if (htmlContent instanceof Node) {
        legendEl.innerHTML = '';
        legendEl.appendChild(htmlContent);
      } else {
        renderDefaultLegend();
      }
    }

    async function load(simulateError) {
      ensureChrome();
      hideError();
      showLoading(true);
      try {
        if (simulateError) {
          throw new Error('Không thể tải dữ liệu bản đồ (mô phỏng lỗi kết nối).');
        }
        if (!ensureMap()) {
          throw new Error('Không tải được thư viện bản đồ Leaflet. Kiểm tra kết nối mạng rồi thử lại.');
        }
        regionsGeo = await fetchGeo(REGIONS_URL, 'regions');
        map.invalidateSize();
        renderRegionsAndIslands();
        if (showProvinces) {
          await setShowProvinces(true);
        }
        showLoading(false);
        return regionsGeo;
      } catch (err) {
        showLoading(false);
        showError(err.message, function () { load(false); });
        throw err;
      }
    }

    return {
      load: load,
      selectRegion: selectRegion,
      resetView: resetView,
      setShowProvinces: setShowProvinces,
      setPlaces: setPlaces,
      setSelectedPlaceId: function (id) {
        selectedPlaceId = id;
        syncSelectedPlacePins();
      },
      setEmptyState: setEmptyState,
      setChoropleth: setChoropleth,
      setOpacity: setOpacity,
      setLegend: setLegend,
      getRegionsData: function () {
        if (!regionsGeo) return [];
        return regionsGeo.features
          .filter(function (f) { return f.properties.kind === 'region'; })
          .map(function (f) { return f.properties; });
      },
      getProvincesData: async function () {
        if (!provincesGeo) provincesGeo = await fetchGeo(PROVINCES_URL, 'provinces');
        return provincesGeo.features
          .filter(function (f) { return f.properties.kind !== 'archipelago'; })
          .map(function (f) { return f.properties; });
      },
      getMap: function () { return map; },
      invalidateSize: function () { if (map) map.invalidateSize(); }
    };
  }

  window.VNMap = {
    create: create,
    formatNumber: formatNumber,
    parseCoord: parseCoord,
    REGION_COLORS: REGION_COLORS
  };
})();
