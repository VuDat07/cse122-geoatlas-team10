/* ==========================================================================
   GeoAtlas — Lớp chồng chuyên đề Choropleth (Học sinh)
   Đồng bộ 100% bố cục, sắc độ màu và dữ liệu lớp (store.mapLayers / layerData)
   với phần Dựng bản đồ của Giáo viên (teacher-map-build.js), kèm bảng chỉ số
   7 vùng tương tác, so sánh 2 vùng (Chart.js) và AI-1 gợi ý lớp.
   ========================================================================== */

(function () {
  'use strict';

  /* Thang chỉ số giảng dạy 1–100 đồng bộ với teacher-map-build.js (dùng khi chưa có bản ghi tùy chỉnh trong store.layerData) */
  const DEFAULT_REGION_SCORES = {
    climate: {
      tdmnpb: { value: 58, note: 'Nhiệt đới ẩm gió mùa có mùa đông lạnh sâu, phân hóa theo độ cao' },
      dbsh: { value: 66, note: 'Gió mùa Đông Bắc rõ rệt, có mùa đông lạnh và mưa phùn' },
      btb: { value: 74, note: 'Chịu tác động gió phơn Tây Nam khô nóng và bão mùa thu' },
      dhntb: { value: 82, note: 'Nắng nhiều, khô hạn rõ rệt ở cực Nam Trung Bộ, mưa lệch thu đông' },
      'tay-nguyen': { value: 62, note: 'Cận xích đạo cao nguyên, hai mùa mưa – khô rõ rệt, mát theo độ cao' },
      dnb: { value: 88, note: 'Cận xích đạo nóng ẩm quanh năm, ít bão, hai mùa mưa – khô' },
      dbscl: { value: 92, note: 'Cận xích đạo ẩm, nền nhiệt cao ổn định, nguồn nước dồi dào' }
    },
    terrain: {
      tdmnpb: { value: 94, note: 'Đồi núi cao và trung bình đồ sộ nhất cả nước (dãy Hoàng Liên Sơn)' },
      dbsh: { value: 22, note: 'Đồng bằng châu thổ phù sa sông Hồng – Thái Bình có hệ thống đê' },
      btb: { value: 70, note: 'Hẹp ngang, phía tây là dãy Trường Sơn Bắc, phía đông là đồng bằng hẹp' },
      dhntb: { value: 65, note: 'Núi ăn lan sát biển tạo nhiều vũng vịnh sâu và bán đảo' },
      'tay-nguyen': { value: 86, note: 'Các cao nguyên xếp tầng phủ đất đỏ bazan màu mỡ' },
      dnb: { value: 44, note: 'Bán bình nguyên đất xám và đồi badan lượn sóng nhẹ' },
      dbscl: { value: 14, note: 'Đồng bằng châu thổ thấp, bằng phẳng, mạng lưới sông rạch chằng chịt' }
    },
    population: {
      tdmnpb: { value: 32, note: 'Mật độ thấp nhất cả nước, đa dạng thành phần dân tộc' },
      dbsh: { value: 98, note: 'Đông dân và mật độ dân số cao nhất cả nước' },
      btb: { value: 48, note: 'Dân cư tập trung chủ yếu ở dải đồng bằng ven biển phía đông' },
      dhntb: { value: 54, note: 'Phân bố dọc các đô thị cảng và đồng bằng duyên hải' },
      'tay-nguyen': { value: 28, note: 'Thưa dân, tập trung dọc các trục quốc lộ và đô thị cao nguyên' },
      dnb: { value: 88, note: 'Tỉ lệ đô thị hóa cao nhất cả nước, thu hút lao động nhập cư lớn' },
      dbscl: { value: 66, note: 'Phân bố dọc sông Tiền, sông Hậu và các tuyến kênh rạch' }
    },
    economy: {
      tdmnpb: { value: 40, note: 'Thế mạnh thủy điện, khai khoáng, cây công nghiệp cận nhiệt và du lịch' },
      dbsh: { value: 92, note: 'Trung tâm kinh tế, công nghiệp công nghệ cao và dịch vụ phía Bắc' },
      btb: { value: 46, note: 'Nông – lâm – ngư kết hợp, công nghiệp cảng biển và du lịch di sản' },
      dhntb: { value: 62, note: 'Kinh tế biển, đánh bắt xa bờ, cảng nước sâu và du lịch nghỉ dưỡng' },
      'tay-nguyen': { value: 58, note: 'Vùng chuyên canh cây công nghiệp lâu năm (cà phê, hồ tiêu) và thủy điện' },
      dnb: { value: 98, note: 'Đầu tàu kinh tế, công nghiệp hiện đại, thương mại và dịch vụ cả nước' },
      dbscl: { value: 72, note: 'Vựa lúa gạo, cây ăn quả và nuôi trồng – chế biến thủy sản hàng đầu' }
    }
  };

  const FALLBACK_LAYERS = [
    { id: 1, code: 'population', name: 'Dân cư', color: '#e11d48', summary: 'Mật độ dân số 2025 theo 7 vùng (tính từ 34 tỉnh/thành sau sáp nhập).' },
    { id: 2, code: 'climate', name: 'Khí hậu', color: '#f59e0b', summary: 'Phân hóa nền nhiệt, gió mùa Đông Bắc và chế độ mưa theo 7 vùng.' },
    { id: 3, code: 'terrain', name: 'Địa hình', color: '#65a30d', summary: 'Mức độ phân cắt đồi núi, cao nguyên bazan và đồng bằng châu thổ.' },
    { id: 4, code: 'economy', name: 'Kinh tế', color: '#2563eb', summary: 'Mức độ phát triển công nghiệp, dịch vụ và nông – lâm – ngư nghiệp.' }
  ];

  const DENSITY_BINS = [
    { min: 1000, color: '#9f1239', label: '≥ 1.000 người/km²' },
    { min: 500, color: '#e11d48', label: '500 – 999 người/km²' },
    { min: 250, color: '#fb7185', label: '250 – 499 người/km²' },
    { min: 150, color: '#fda4af', label: '150 – 249 người/km²' },
    { min: 0, color: '#ffe4e6', label: '< 150 người/km²' }
  ];

  function hexToRgb(hex) {
    const clean = String(hex || '#15803d').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function tintColor(hex, intensity01) {
    const rgb = hexToRgb(hex);
    const t = Math.max(0.18, Math.min(1, intensity01));
    const r = Math.round(255 - (255 - rgb.r) * t);
    const g = Math.round(255 - (255 - rgb.g) * t);
    const b = Math.round(255 - (255 - rgb.b) * t);
    return 'rgb(' + r + ', ' + g + ', ' + b + ')';
  }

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

    const kpiTotal = document.getElementById('stu-kpi-layer-total');
    const kpiActive = document.getElementById('stu-kpi-layer-active');
    const kpiOpacity = document.getElementById('stu-kpi-layer-opacity');
    const summaryBox = document.getElementById('layers-summary');
    const opacityRange = document.getElementById('layer-opacity-range');
    const opacityVal = document.getElementById('layer-opacity-value');
    const overlayProvCb = document.getElementById('overlay-provinces');
    const overlayPlacesCb = document.getElementById('overlay-places');

    const tableWrap = document.getElementById('stu-layer-data-table');
    const tableTitleSpan = document.getElementById('stu-active-layer-table-name');
    const tableNote = document.getElementById('stu-layer-table-note');

    const goalSelect = document.getElementById('ai1-goal-select');
    const ai1Btn = document.getElementById('btn-ai1-suggest');
    const ai1Output = document.getElementById('ai1-output');

    const cmpA = document.getElementById('compare-region-a');
    const cmpB = document.getElementById('compare-region-b');
    const chartCanvas = document.getElementById('layers-compare-chart');
    const chartNote = document.getElementById('compare-chart-note');

    const storeData = await window.GeoStore.loadInitialData(false);
    const layersList = (storeData.mapLayers && storeData.mapLayers.length > 0)
      ? storeData.mapLayers
      : FALLBACK_LAYERS;

    let activeCode = layersList.some(function (l) { return l.code === 'population'; })
      ? 'population'
      : layersList[0].code;
    let regionsList = [];
    let selectedRegionCode = null;
    let compareChart = null;

    const vnMap = window.VNMap.create(mapEl, {
      allowProvinceToggle: true,
      initialShowProvinces: false,
      showToolbar: true,
      showLegend: true,
      showSource: true,
      showKeyboardBar: true,
      onRegionSelect: function (regionMeta) {
        selectedRegionCode = regionMeta ? regionMeta.code : null;
        highlightTableRow();
      }
    });

    function getActiveLayer() {
      return layersList.find(function (l) { return l.code === activeCode; }) || layersList[0];
    }

    function getRegionScoreEntry(layerCode, regionCode) {
      const saved = (storeData.layerData || []).find(function (d) {
        return d.layerCode === layerCode && d.regionCode === regionCode;
      });
      const presetMap = DEFAULT_REGION_SCORES[layerCode] || {};
      const preset = presetMap[regionCode] || { value: 55, note: '' };
      if (saved) {
        return {
          value: Number(saved.value || preset.value || 55),
          note: saved.note || preset.note || ''
        };
      }
      return { value: preset.value, note: preset.note };
    }

    function updateKpis() {
      const active = getActiveLayer();
      if (kpiTotal) kpiTotal.textContent = layersList.length + ' lớp';
      if (kpiActive) kpiActive.textContent = active ? active.name : '--';
      if (tableTitleSpan) tableTitleSpan.textContent = active ? active.name : '--';
    }

    function buildChoroplethLegend(layer) {
      if (!layer) return '';
      if (layer.code === 'population') {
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
      const color = layer.color || '#15803d';
      const low = tintColor(color, 0.25);
      const mid = tintColor(color, 0.6);
      const high = tintColor(color, 0.95);
      return '<div class="vn-map-legend__items">' +
        '<span class="vn-map-legend__item"><strong>' + window.GeoUI.escapeHtml(layer.name) + ' (chỉ số 1–100):</strong></span>' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + low + ';"></span>Thấp (0–35)</span>' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + mid + ';"></span>Trung bình (36–70)</span>' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + high + ';"></span>Cao (71–100)</span>' +
        '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch vn-map-legend__swatch--island"></span>Hoàng Sa, Trường Sa</span>' +
        '</div>';
    }

    function applyActiveLayer() {
      const layer = getActiveLayer();
      if (!layer) return;

      if (layer.code === 'population') {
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
          getStyle: function (feature) {
            const entry = getRegionScoreEntry(layer.code, feature.properties.code);
            return { fillColor: tintColor(layer.color || '#15803d', Number(entry.value || 55) / 100) };
          },
          getTooltip: function (feature) {
            const p = feature.properties;
            const entry = getRegionScoreEntry(layer.code, p.code);
            const noteHtml = entry.note ? '<br><small>' + window.GeoUI.escapeHtml(entry.note) + '</small>' : '';
            return '<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>' +
              window.GeoUI.escapeHtml(layer.name) + ': <strong>' + entry.value + '/100</strong>' + noteHtml;
          }
        });
      }

      vnMap.setLegend(buildChoroplethLegend(layer));

      summaryBox.innerHTML =
        '<strong>Lớp đang xem: ' + window.GeoUI.escapeHtml(layer.name) + '</strong>' +
        '<p style="margin:6px 0 0; color:var(--color-muted);">' +
        window.GeoUI.escapeHtml(layer.summary || 'Bản đồ phân hóa chuyên đề theo 7 vùng địa lí Việt Nam.') +
        '</p>';
    }

    function renderControls() {
      controlsBox.innerHTML = '';
      layersList.forEach(function (layer) {
        const isAct = layer.code === activeCode;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'stu-layer-card' + (isAct ? ' is-selected' : '');
        card.setAttribute('role', 'radio');
        card.setAttribute('aria-checked', String(isAct));
        card.dataset.layerCode = layer.code;

        const isPop = layer.code === 'population';
        const tagLabel = isPop ? 'Số liệu 2025' : 'Chỉ số 1–100';

        card.innerHTML =
          '<div class="stu-layer-card__head">' +
            '<span class="stu-layer-card__left">' +
              '<span class="stu-layer-swatch" style="background:' + window.GeoUI.escapeHtml(layer.color || '#15803d') + ';"></span>' +
              '<span class="stu-layer-card__title">' + window.GeoUI.escapeHtml(layer.name) + '</span>' +
            '</span>' +
            (isAct
              ? '<span class="stu-badge stu-badge--success">Đang xem</span>'
              : '<span class="stu-layer-card__meta">' + tagLabel + '</span>') +
          '</div>' +
          '<p class="stu-layer-card__desc">' + window.GeoUI.escapeHtml(layer.summary || '') + '</p>';

        card.addEventListener('click', function () {
          activeCode = layer.code;
          renderAll();
        });

        controlsBox.appendChild(card);
      });
    }

    function highlightTableRow() {
      if (!tableWrap) return;
      tableWrap.querySelectorAll('tbody tr').forEach(function (tr) {
        tr.classList.toggle('is-selected', selectedRegionCode && tr.dataset.regionCode === selectedRegionCode);
      });
    }

    function renderRegionDataTable() {
      if (!tableWrap) return;
      const layer = getActiveLayer();
      if (!layer || regionsList.length === 0) {
        tableWrap.innerHTML = '<p style="padding:14px; margin:0; color:var(--color-muted);">Chưa có dữ liệu vùng.</p>';
        return;
      }

      const isPop = layer.code === 'population';
      const table = document.createElement('table');
      table.className = 'stu-data-table';
      table.innerHTML =
        '<thead>' +
          '<tr>' +
            '<th>Vùng địa lí</th>' +
            '<th style="width:150px;">' + (isPop ? 'Mật độ (người/km²)' : 'Chỉ số (1–100)') + '</th>' +
            '<th>Đặc điểm nổi bật</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody></tbody>';

      const tbody = table.querySelector('tbody');
      regionsList.forEach(function (reg) {
        const entry = getRegionScoreEntry(layer.code, reg.code);
        const tr = document.createElement('tr');
        tr.dataset.regionCode = reg.code;
        tr.tabIndex = 0;
        tr.setAttribute('role', 'button');
        tr.setAttribute('aria-label', 'Phóng to vùng ' + reg.name);
        if (selectedRegionCode === reg.code) tr.classList.add('is-selected');

        const metricText = isPop
          ? (reg.density ? window.VNMap.formatNumber(reg.density) : 'Chưa có dữ liệu')
          : (entry.value + ' / 100');
        const noteText = entry.note || (reg.hasIncompleteStats ? 'Chưa gồm số liệu Đồng Tháp' : 'Theo dữ liệu phân vùng GeoAtlas');

        tr.innerHTML =
          '<td><strong>' + window.GeoUI.escapeHtml(reg.name) + '</strong></td>' +
          '<td style="font-family:var(--ui-mono); font-weight:600; color:var(--color-primary);">' + window.GeoUI.escapeHtml(metricText) + '</td>' +
          '<td style="color:var(--color-muted);">' + window.GeoUI.escapeHtml(noteText) + '</td>';

        function focusRegion() {
          selectedRegionCode = reg.code;
          vnMap.selectRegion(reg.code, { zoom: true, silent: true });
          highlightTableRow();
        }
        tr.addEventListener('click', focusRegion);
        tr.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            focusRegion();
          }
        });

        tbody.appendChild(tr);
      });

      tableWrap.innerHTML = '';
      tableWrap.appendChild(table);

      if (tableNote) {
        tableNote.textContent = isPop
          ? 'Nguồn: Nguyễn Duy Liêm (Free-GIS-Data, 2025) — tổng hợp từ TTXVN & Cục ĐĐBĐ Việt Nam. Riêng Đồng Tháp thiếu số liệu trong nguồn.'
          : 'Nguồn: Chỉ số chuyên đề giảng dạy đồng bộ từ hệ thống Giáo viên (GeoStore / db.json, thang điểm 1–100).';
      }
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
          plugins: { legend: { position: 'bottom' } },
          scales: { y: { beginAtZero: true } }
        }
      });

      const incomplete = (rA.hasIncompleteStats || rB.hasIncompleteStats)
        ? ' Lưu ý: số liệu ĐBSCL chưa bao gồm Đồng Tháp do thiếu dữ liệu trong nguồn.'
        : '';
      chartNote.textContent = 'Nguồn: Nguyễn Duy Liêm (Free-GIS-Data, 2025) — tổng hợp từ TTXVN & Cục ĐĐBĐ Việt Nam.' + incomplete;
    }

    function renderAll() {
      updateKpis();
      renderControls();
      applyActiveLayer();
      renderRegionDataTable();
    }

    if (opacityRange) {
      opacityRange.addEventListener('input', function () {
        const pct = Number(opacityRange.value) || 85;
        if (opacityVal) opacityVal.textContent = pct + '%';
        if (kpiOpacity) kpiOpacity.textContent = pct + '%';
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
              text: 'Đề xuất bật lớp Địa hình kết hợp điểm địa danh Tây Nguyên (Đà Lạt, Buôn Ma Thuột) để đối chiếu cao nguyên bazan.'
            },
            rice: {
              layer: 'economy',
              provinces: true,
              places: true,
              cmp: ['dbscl', 'dbsh'],
              text: 'Đề xuất bật lớp Kinh tế kết hợp điểm địa danh và so sánh Đồng bằng sông Cửu Long với Đồng bằng sông Hồng.'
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
            renderAll();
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
      vnMap.setOpacity(0.85);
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

      renderAll();
      syncPlacesOverlay();
      renderCompareChart();
    } catch (err) {
      // VNMap already displays its error overlay with Retry
    }
  });
})();
