/* ==========================================================================
   GeoAtlas — Lớp chồng chuyên đề Choropleth, So sánh 2 vùng (Chart.js) & AI-1
   Dùng chung module VNMap (Leaflet) với dữ liệu thật từ assets/data/vn-regions.geojson.
   Không tự bịa số liệu: lớp chưa có dữ liệu định lượng hiển thị rõ "Chưa có dữ liệu".
   ========================================================================== */

(function () {
  'use strict';

  const LAYER_META = {
    population: {
      code: 'population',
      name: 'Dân cư',
      unit: 'người/km²',
      color: '#e11d48',
      hasNumeric: true,
      explain: 'Mật độ dân số theo 7 vùng (tính từ dân số và diện tích 34 tỉnh/thành sau sáp nhập năm 2025; riêng Đồng Tháp chưa có dữ liệu chuẩn trong nguồn).'
    },
    climate: {
      code: 'climate',
      name: 'Khí hậu',
      unit: 'Chưa có dữ liệu định lượng',
      color: '#f59e0b',
      hasNumeric: false,
      explain: 'Phân hóa theo độ cao (Tây Nguyên) và mùa đông lạnh (ĐBSH). Số liệu nhiệt độ/lượng mưa định lượng theo vùng: Chưa có dữ liệu.'
    },
    terrain: {
      code: 'terrain',
      name: 'Địa hình',
      unit: 'Chưa có dữ liệu định lượng',
      color: '#65a30d',
      hasNumeric: false,
      explain: 'Cao nguyên bazan xếp tầng (Tây Nguyên) đối lập đồng bằng châu thổ phù sa (ĐBSH, ĐBSCL). Số liệu độ cao trung bình theo vùng: Chưa có dữ liệu.'
    },
    economy: {
      code: 'economy',
      name: 'Kinh tế',
      unit: 'Chưa có dữ liệu định lượng',
      color: '#2563eb',
      hasNumeric: false,
      explain: 'Cây công nghiệp lâu năm, lúa gạo, thủy sản và công nghiệp cảng biển. Số liệu GRDP theo vùng: Chưa có dữ liệu.'
    }
  };

  const DENSITY_BINS = [
    { min: 1000, color: '#9f1239', label: '≥ 1.000 người/km²' },
    { min: 500, color: '#e11d48', label: '500 – 999 người/km²' },
    { min: 250, color: '#fb7185', label: '250 – 499 người/km²' },
    { min: 150, color: '#fda4af', label: '150 – 249 người/km²' },
    { min: 0, color: '#ffe4e6', label: '< 150 người/km²' }
  ];

  function getDensityColor(val) {
    if (val === null || val === undefined || !isFinite(Number(val))) return '#cbd5e1';
    for (let i = 0; i < DENSITY_BINS.length; i++) {
      if (val >= DENSITY_BINS[i].min) return DENSITY_BINS[i].color;
    }
    return DENSITY_BINS[DENSITY_BINS.length - 1].color;
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const controlsBox = document.getElementById('layer-controls');
    const mapEl = document.getElementById('layers-map-canvas');
    if (!controlsBox || !mapEl || !window.VNMap) return;

    const summaryBox = document.getElementById('layers-summary');
    const opacityRange = document.getElementById('layer-opacity-range');
    const opacityVal = document.getElementById('layer-opacity-value');
    const overlayProvCb = document.getElementById('overlay-provinces');
    const overlayPlacesCb = document.getElementById('overlay-places');

    const goalSelect = document.getElementById('ai1-goal-select');
    const ai1Btn = document.getElementById('btn-ai1-suggest');
    const ai1Output = document.getElementById('ai1-output');

    const cmpA = document.getElementById('compare-region-a');
    const cmpB = document.getElementById('compare-region-b');
    const chartCanvas = document.getElementById('layers-compare-chart');
    const chartNote = document.getElementById('compare-chart-note');

    let storeData = await window.GeoStore.loadInitialData(false);
    let activeCode = 'population';
    let regionsList = [];
    let compareChart = null;

    const vnMap = window.VNMap.create(mapEl, {
      allowProvinceToggle: true,
      initialShowProvinces: false,
      showToolbar: true,
      showLegend: true,
      showSource: true,
      showKeyboardBar: true
    });

    function buildChoroplethLegend(code) {
      const meta = LAYER_META[code];
      if (!meta) return '';
      if (code === 'population') {
        const items = DENSITY_BINS.map(function (b) {
          return '<span class="vn-map-legend__item">' +
            '<span class="vn-map-legend__swatch" style="background:' + b.color + ';"></span>' +
            b.label + '</span>';
        }).join('');
        return '<div class="vn-map-legend__items">' +
          '<strong style="color:var(--color-text); margin-right:6px;">Mật độ dân số (người/km²):</strong>' +
          items +
          '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch vn-map-legend__swatch--island"></span>Hoàng Sa, Trường Sa</span>' +
          '</div>';
      }
      return '<div class="vn-map-legend__items">' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:#e2e8f0;"></span>Chưa có dữ liệu định lượng cho lớp ' + window.GeoUI.escapeHtml(meta.name) + '</span>' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch vn-map-legend__swatch--island"></span>Quần đảo Hoàng Sa, Trường Sa</span>' +
        '</div>';
    }

    function applyActiveLayer() {
      const meta = LAYER_META[activeCode] || LAYER_META.population;
      const storeLayer = (storeData.mapLayers || []).find(function (l) { return l.code === activeCode; });

      if (activeCode === 'population') {
        vnMap.setChoropleth({
          getStyle: function (feature) {
            return { fillColor: getDensityColor(feature.properties.density) };
          },
          getTooltip: function (feature) {
            const p = feature.properties;
            const popText = p.population ? window.VNMap.formatNumber(p.population) + ' người' : 'Chưa có dữ liệu';
            const densText = p.density ? window.VNMap.formatNumber(p.density) + ' người/km²' : 'Chưa có dữ liệu';
            const note = p.hasIncompleteStats ? '<br><small>(Chưa gồm Đồng Tháp — thiếu dữ liệu nguồn)</small>' : '';
            return '<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>' +
              'Mật độ dân số: <strong>' + densText + '</strong><br>' +
              'Dân số: ' + popText + ' · Diện tích: ' + window.VNMap.formatNumber(p.areaKm2) + ' km²' + note;
          }
        });
      } else {
        vnMap.setChoropleth({
          getStyle: function () {
            return { fillColor: '#e2e8f0' };
          },
          getTooltip: function (feature) {
            const p = feature.properties;
            return '<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>' +
              window.GeoUI.escapeHtml(meta.name) + ': <em>Chưa có dữ liệu định lượng</em>';
          }
        });
      }

      vnMap.setLegend(buildChoroplethLegend(activeCode));

      summaryBox.innerHTML =
        '<strong>Lớp đang xem: ' + window.GeoUI.escapeHtml(meta.name) + '</strong>' +
        '<p style="margin:6px 0 0; color:var(--color-muted);">' +
        window.GeoUI.escapeHtml(meta.explain) +
        (storeLayer && storeLayer.summary ? ' (' + window.GeoUI.escapeHtml(storeLayer.summary) + ')' : '') +
        '</p>';
    }

    function renderControls() {
      controlsBox.innerHTML = '';
      ['population', 'climate', 'terrain', 'economy'].forEach(function (code) {
        const meta = LAYER_META[code];
        const label = document.createElement('label');
        label.className = 'stu-layer-item' + (activeCode === code ? ' is-active' : '');

        const left = document.createElement('span');
        left.className = 'stu-layer-item__left';
        const dot = document.createElement('span');
        dot.className = 'layer-dot';
        dot.style.backgroundColor = meta.color;
        left.appendChild(dot);
        left.appendChild(document.createTextNode(meta.name));

        const right = document.createElement('span');
        right.style.display = 'inline-flex';
        right.style.alignItems = 'center';
        right.style.gap = '8px';

        const tag = document.createElement('span');
        tag.className = 'stu-layer-item__meta';
        tag.textContent = meta.hasNumeric ? 'Có số liệu 2025' : 'Chưa có số liệu';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'choropleth-layer';
        radio.value = code;
        radio.checked = activeCode === code;

        right.appendChild(tag);
        right.appendChild(radio);
        label.appendChild(left);
        label.appendChild(right);
        controlsBox.appendChild(label);
      });
    }

    function syncPlacesOverlay() {
      if (overlayPlacesCb && overlayPlacesCb.checked) {
        vnMap.setPlaces(storeData.places || [], { zoomOnClick: true });
      } else {
        vnMap.setPlaces([]);
      }
    }

    function renderCompareChart() {
      if (!chartCanvas || !window.Chart || regionsList.length < 2) return;
      const rA = regionsList.find(function (r) { return r.code === cmpA.value; }) || regionsList[0];
      const rB = regionsList.find(function (r) { return r.code === cmpB.value; }) || regionsList[1];

      const labels = ['Mật độ dân số (người/km²)', 'Diện tích (×100 km²)', 'Dân số (×100 nghìn người)'];
      const dataA = [
        rA.density || 0,
        rA.areaKm2 ? Math.round(rA.areaKm2 / 100) : 0,
        rA.population ? Math.round(rA.population / 100000) : 0
      ];
      const dataB = [
        rB.density || 0,
        rB.areaKm2 ? Math.round(rB.areaKm2 / 100) : 0,
        rB.population ? Math.round(rB.population / 100000) : 0
      ];

      if (compareChart) compareChart.destroy();
      compareChart = new window.Chart(chartCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            { label: rA.name, data: dataA, backgroundColor: '#15803d', borderWidth: 0 },
            { label: rB.name, data: dataB, backgroundColor: '#78a09c', borderWidth: 0 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });

      const incomplete = (rA.hasIncompleteStats || rB.hasIncompleteStats)
        ? ' Lưu ý: số liệu ĐBSCL chưa bao gồm Đồng Tháp do thiếu dữ liệu trong nguồn.'
        : '';
      chartNote.textContent = 'Nguồn: Nguyễn Duy Liêm (Free-GIS-Data, 2025) — tổng hợp từ TTXVN & Cục ĐĐBĐ Việt Nam.' + incomplete;
    }

    controlsBox.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'choropleth-layer') {
        activeCode = e.target.value;
        renderControls();
        applyActiveLayer();
      }
    });

    if (opacityRange) {
      opacityRange.addEventListener('input', function () {
        const pct = Number(opacityRange.value);
        if (opacityVal) opacityVal.textContent = pct + '%';
        vnMap.setOpacity(pct / 100);
      });
    }

    if (overlayProvCb) {
      overlayProvCb.addEventListener('change', function () {
        vnMap.setShowProvinces(overlayProvCb.checked);
      });
    }

    if (overlayPlacesCb) {
      overlayPlacesCb.addEventListener('change', syncPlacesOverlay);
    }

    if (cmpA) cmpA.addEventListener('change', renderCompareChart);
    if (cmpB) cmpB.addEventListener('change', renderCompareChart);

    // AI-1 gợi ý lớp bằng tiếng Việt, áp dụng sẽ chuyển lớp + lớp phủ + vùng so sánh
    if (ai1Btn) {
      ai1Btn.addEventListener('click', function () {
        const goal = goalSelect.value;
        ai1Output.innerHTML = '<div class="skeleton"></div>';

        setTimeout(function () {
          ai1Output.innerHTML = '';
          if (!goal) {
            const warn = document.createElement('div');
            warn.className = 'ai-warning';
            warn.textContent = 'AI chưa đủ dữ liệu: Hãy chọn một mục tiêu phân tích để nhận gợi ý lớp.';
            ai1Output.appendChild(warn);
            return;
          }

          const presets = {
            density: {
              layer: 'population',
              provinces: true,
              places: true,
              cmp: ['dbsh', 'tay-nguyen'],
              text: 'Đề xuất bật lớp Dân cư kèm ranh giới 34 tỉnh và so sánh Đồng bằng sông Hồng với Tây Nguyên.'
            },
            coffee: {
              layer: 'terrain',
              provinces: false,
              places: true,
              cmp: ['tay-nguyen', 'dnb'],
              text: 'Đề xuất xem lớp Địa hình kết hợp điểm địa danh Tây Nguyên (Đà Lạt, Buôn Ma Thuột). Lưu ý: lớp Địa hình hiện mới có mô tả định tính.'
            },
            rice: {
              layer: 'population',
              provinces: true,
              places: true,
              cmp: ['dbscl', 'dbsh'],
              text: 'Đề xuất bật lớp Dân cư kèm điểm địa danh và so sánh Đồng bằng sông Cửu Long với Đồng bằng sông Hồng.'
            }
          };

          const rec = presets[goal] || presets.density;
          const box = document.createElement('div');
          box.className = 'stu-note-item';

          const p = document.createElement('p');
          p.style.margin = '0 0 8px';
          p.style.fontWeight = '600';
          p.textContent = rec.text;

          const applyBtn = document.createElement('button');
          applyBtn.type = 'button';
          applyBtn.className = 'btn btn-primary';
          applyBtn.style.width = '100%';
          applyBtn.textContent = 'Áp dụng lớp AI gợi ý';
          applyBtn.addEventListener('click', function () {
            activeCode = rec.layer;
            renderControls();
            applyActiveLayer();
            if (overlayProvCb) {
              overlayProvCb.checked = rec.provinces;
              vnMap.setShowProvinces(rec.provinces);
            }
            if (overlayPlacesCb) {
              overlayPlacesCb.checked = rec.places;
              syncPlacesOverlay();
            }
            if (cmpA && cmpB && rec.cmp) {
              cmpA.value = rec.cmp[0];
              cmpB.value = rec.cmp[1];
              renderCompareChart();
            }
            window.GeoUI.showToast('Đã áp dụng cấu hình lớp theo gợi ý AI!', 'success');
          });

          box.appendChild(p);
          box.appendChild(applyBtn);
          ai1Output.appendChild(box);
        }, 350);
      });
    }

    try {
      await vnMap.load(false);
      regionsList = vnMap.getRegionsData();

      if (cmpA && cmpB) {
        cmpA.innerHTML = '';
        cmpB.innerHTML = '';
        regionsList.forEach(function (r) {
          const oA = document.createElement('option');
          oA.value = r.code;
          oA.textContent = r.name;
          cmpA.appendChild(oA);
          const oB = document.createElement('option');
          oB.value = r.code;
          oB.textContent = r.name;
          cmpB.appendChild(oB);
        });
        cmpA.value = 'dbsh';
        cmpB.value = 'tay-nguyen';
      }

      renderControls();
      applyActiveLayer();
      syncPlacesOverlay();
      renderCompareChart();
    } catch (err) {
      // VNMap already displays its error overlay with Retry
    }
  });
})();
