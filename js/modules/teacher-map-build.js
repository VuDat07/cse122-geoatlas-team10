/* ==========================================================================
   GeoAtlas — Teacher Map & Layer Builder (teacher-map-build.js)
   CRUD Lớp bản đồ chuyên đề & Dữ liệu 7 vùng, xem trước Choropleth bằng VNMap.
   ========================================================================== */

(function () {
  'use strict';

  const DEFAULT_REGION_SCORES = {
    climate: { tdmnpb: 58, dbsh: 66, btb: 74, dhntb: 82, 'tay-nguyen': 62, dnb: 88, dbscl: 92 },
    terrain: { tdmnpb: 94, dbsh: 22, btb: 70, dhntb: 65, 'tay-nguyen': 86, dnb: 44, dbscl: 14 },
    population: { tdmnpb: 32, dbsh: 98, btb: 48, dhntb: 54, 'tay-nguyen': 28, dnb: 88, dbscl: 66 },
    economy: { tdmnpb: 40, dbsh: 92, btb: 46, dhntb: 62, 'tay-nguyen': 58, dnb: 98, dbscl: 72 }
  };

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

  async function initMapBuild() {
    const mapCanvas = document.getElementById('teacher-layer-map');
    if (!mapCanvas) return;

    const teacher = window.TeacherNav ? window.TeacherNav.requireTeacherAuth() : null;
    if (!teacher) return;

    let store = await window.GeoStore.loadInitialData(false);
    if (window.TeacherNav) window.TeacherNav.updateApiStatusBadge('tea-api-status');

    const allMeta = window.GeoStore.getAllRegionsMeta ? window.GeoStore.getAllRegionsMeta() : [];
    const listEl = document.getElementById('tea-layers-list');
    const formWrap = document.getElementById('layer-form-wrap');
    const formEl = document.getElementById('layer-form');
    const opacityInput = document.getElementById('tea-layer-opacity');
    const opacityValEl = document.getElementById('tea-layer-opacity-val');
    const provCheck = document.getElementById('tea-overlay-provinces');
    const placesCheck = document.getElementById('tea-overlay-places');
    const tableWrap = document.getElementById('layer-data-table-wrap');

    let activeLayerCode = (store.mapLayers && store.mapLayers[0]) ? store.mapLayers[0].code : 'climate';
    let vnMap = null;

    function getActiveLayer() {
      const layers = store.mapLayers || [];
      return layers.find(function (l) { return l.code === activeLayerCode; }) || layers[0] || null;
    }

    function getRegionValue(layerCode, regionCode) {
      const saved = (store.layerData || []).find(function (d) {
        return d.layerCode === layerCode && d.regionCode === regionCode;
      });
      if (saved) return saved;
      const preset = DEFAULT_REGION_SCORES[layerCode] || {};
      return {
        layerCode: layerCode,
        regionCode: regionCode,
        value: preset[regionCode] !== undefined ? preset[regionCode] : 55,
        note: ''
      };
    }

    function updateKpis() {
      const layers = store.mapLayers || [];
      const active = getActiveLayer();
      document.getElementById('kpi-layer-total').textContent = layers.length + ' lớp';
      document.getElementById('kpi-layer-active').textContent = active ? active.name : '--';
      document.getElementById('active-layer-data-name').textContent = active ? active.name : '--';
    }

    function applyChoropleth() {
      if (!vnMap) return;
      const active = getActiveLayer();
      if (!active) {
        vnMap.setChoropleth(null);
        return;
      }

      vnMap.setChoropleth({
        getStyle: function (feature) {
          const code = feature.properties.code;
          const entry = getRegionValue(active.code, code);
          const ratio = Number(entry.value || 50) / 100;
          return {
            fillColor: tintColor(active.color || '#15803d', ratio)
          };
        },
        getTooltip: function (feature) {
          const p = feature.properties;
          const entry = getRegionValue(active.code, p.code);
          const noteHtml = entry.note ? '<br><small>' + window.GeoUI.escapeHtml(entry.note) + '</small>' : '';
          return '<strong>' + window.GeoUI.escapeHtml(p.name) + '</strong><br>' +
            window.GeoUI.escapeHtml(active.name) + ': <strong>' + entry.value + '/100</strong>' + noteHtml;
        }
      });

      const low = tintColor(active.color || '#15803d', 0.25);
      const mid = tintColor(active.color || '#15803d', 0.6);
      const high = tintColor(active.color || '#15803d', 0.95);
      vnMap.setLegend(
        '<div class="vn-map-legend__items">' +
          '<span class="vn-map-legend__item"><strong>' + window.GeoUI.escapeHtml(active.name) + ':</strong></span>' +
          '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + low + '"></span>Thấp (0–35)</span>' +
          '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + mid + '"></span>Trung bình (36–70)</span>' +
          '<span class="vn-map-legend__item"><span class="vn-map-legend__swatch" style="background:' + high + '"></span>Cao (71–100)</span>' +
        '</div>'
      );
    }

    function renderLayersList() {
      const layers = store.mapLayers || [];
      listEl.innerHTML = '';

      if (layers.length === 0) {
        listEl.innerHTML = '<div class="state-box" style="padding:18px;"><p style="margin:0; color:var(--color-muted);">Chưa có lớp bản đồ nào.</p></div>';
        return;
      }

      layers.forEach(function (layer) {
        const isAct = layer.code === activeLayerCode;
        const card = document.createElement('div');
        card.className = 'tea-item-card' + (isAct ? ' is-selected' : '');
        card.innerHTML =
          '<div class="tea-item-card__head">' +
            '<div style="display:flex; align-items:center; gap:8px;">' +
              '<span class="tea-color-swatch" style="background:' + window.GeoUI.escapeHtml(layer.color || '#15803d') + ';"></span>' +
              '<div>' +
                '<h3 class="tea-item-card__title">' + window.GeoUI.escapeHtml(layer.name) + '</h3>' +
                '<span class="tea-mono">code: ' + window.GeoUI.escapeHtml(layer.code) + '</span>' +
              '</div>' +
            '</div>' +
            (isAct ? '<span class="stu-badge stu-badge--success">Đang xem</span>' : '') +
          '</div>' +
          '<p class="tea-item-card__meta">' + window.GeoUI.escapeHtml(layer.summary || '') + '</p>' +
          '<div class="tea-item-card__foot">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-select-layer="' + window.GeoUI.escapeHtml(layer.code) + '">' + (isAct ? 'Đang hiển thị' : 'Xem trước') + '</button>' +
            '<div class="tea-actions-row">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-layer="' + layer.id + '">Sửa</button>' +
              '<button type="button" class="btn btn-danger-outline btn-sm" data-del-layer="' + layer.id + '">Xóa</button>' +
            '</div>' +
          '</div>';
        listEl.appendChild(card);
      });
    }

    function renderLayerDataTable() {
      const active = getActiveLayer();
      if (!active) {
        tableWrap.innerHTML = '<p style="padding:14px; margin:0; color:var(--color-muted);">Hãy chọn hoặc tạo một lớp chuyên đề.</p>';
        return;
      }

      const table = document.createElement('table');
      table.className = 'tea-table';
      table.innerHTML =
        '<thead>' +
          '<tr>' +
            '<th>Vùng địa lí</th>' +
            '<th style="width:120px;">Chỉ số (1–100)</th>' +
            '<th>Ghi chú hiển thị trên bản đồ</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody></tbody>';

      const tbody = table.querySelector('tbody');
      allMeta.forEach(function (reg) {
        const entry = getRegionValue(active.code, reg.code);
        const tr = document.createElement('tr');
        tr.dataset.regionCode = reg.code;
        tr.innerHTML =
          '<td><strong>' + window.GeoUI.escapeHtml(reg.name) + '</strong><br><span class="tea-mono">' + window.GeoUI.escapeHtml(reg.code) + '</span></td>' +
          '<td><input type="number" min="1" max="100" class="form-control" data-ld-val value="' + Number(entry.value || 50) + '" aria-label="Chỉ số ' + window.GeoUI.escapeHtml(reg.name) + '"></td>' +
          '<td><input type="text" class="form-control" data-ld-note value="' + window.GeoUI.escapeHtml(entry.note || '') + '" placeholder="Ghi chú đặc điểm vùng..." aria-label="Ghi chú ' + window.GeoUI.escapeHtml(reg.name) + '"></td>';
        tbody.appendChild(tr);
      });

      tableWrap.innerHTML = '';
      tableWrap.appendChild(table);
    }

    function renderAll() {
      updateKpis();
      renderLayersList();
      renderLayerDataTable();
      applyChoropleth();
    }

    function clearLayerErrors() {
      ['err-layer-name', 'err-layer-code', 'err-layer-summary'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = '';
      });
    }

    function openLayerForm(layer) {
      clearLayerErrors();
      document.getElementById('layer-id').value = layer ? String(layer.id) : '';
      document.getElementById('layer-name').value = layer ? (layer.name || '') : '';
      document.getElementById('layer-code').value = layer ? (layer.code || '') : '';
      document.getElementById('layer-color').value = layer ? (layer.color || '#059669') : '#059669';
      document.getElementById('layer-summary').value = layer ? (layer.summary || '') : '';
      document.getElementById('layer-form-heading').textContent = layer ? 'Chỉnh sửa lớp chuyên đề' : 'Thêm lớp bản đồ mới';
      formWrap.classList.remove('hidden');
      document.getElementById('layer-name').focus();
    }

    formEl.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearLayerErrors();

      const idRaw = document.getElementById('layer-id').value.trim();
      const name = document.getElementById('layer-name').value.trim();
      const code = document.getElementById('layer-code').value.trim().toLowerCase().replace(/\s+/g, '-');
      const color = document.getElementById('layer-color').value || '#059669';
      const summary = document.getElementById('layer-summary').value.trim();

      let valid = true;
      if (name.length < 2) {
        document.getElementById('err-layer-name').textContent = 'Nhập tên lớp tối thiểu 2 ký tự.';
        valid = false;
      }
      if (!/^[a-z0-9-]+$/.test(code)) {
        document.getElementById('err-layer-code').textContent = 'Mã lớp chỉ gồm chữ thường, số và dấu gạch ngang.';
        valid = false;
      }
      if (summary.length < 6) {
        document.getElementById('err-layer-summary').textContent = 'Mô tả tối thiểu 6 ký tự.';
        valid = false;
      }
      if (!valid) return;

      store = window.GeoStore.getStore();
      store.mapLayers = store.mapLayers || [];

      if (idRaw) {
        const idx = store.mapLayers.findIndex(function (l) { return String(l.id) === idRaw; });
        if (idx !== -1) {
          const updated = Object.assign({}, store.mapLayers[idx], { name: name, code: code, color: color, summary: summary });
          store.mapLayers[idx] = updated;
          activeLayerCode = updated.code;
          window.GeoStore.saveStore(store);
          await window.GeoStore.syncToApi('mapLayers', 'PATCH', updated, updated.id);
          window.GeoUI.showToast('Đã cập nhật lớp "' + name + '".', 'success');
        }
      } else {
        const dup = store.mapLayers.some(function (l) { return l.code === code; });
        if (dup) {
          document.getElementById('err-layer-code').textContent = 'Mã lớp này đã tồn tại.';
          return;
        }
        const newLayer = { id: Date.now(), code: code, name: name, color: color, summary: summary };
        store.mapLayers.push(newLayer);
        activeLayerCode = newLayer.code;
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('mapLayers', 'POST', newLayer);
        window.GeoUI.showToast('Đã thêm lớp "' + name + '".', 'success');
      }

      formWrap.classList.add('hidden');
      renderAll();
    });

    listEl.addEventListener('click', async function (e) {
      const selBtn = e.target.closest('[data-select-layer]');
      if (selBtn) {
        activeLayerCode = selBtn.getAttribute('data-select-layer');
        renderAll();
        return;
      }
      const editBtn = e.target.closest('[data-edit-layer]');
      if (editBtn) {
        const lid = editBtn.getAttribute('data-edit-layer');
        const found = (store.mapLayers || []).find(function (l) { return String(l.id) === lid; });
        if (found) openLayerForm(found);
        return;
      }
      const delBtn = e.target.closest('[data-del-layer]');
      if (delBtn) {
        const lid = delBtn.getAttribute('data-del-layer');
        const found = (store.mapLayers || []).find(function (l) { return String(l.id) === lid; });
        if (!found) return;
        store = window.GeoStore.getStore();
        store.mapLayers = (store.mapLayers || []).filter(function (l) { return String(l.id) !== lid; });
        window.GeoStore.saveStore(store);
        await window.GeoStore.syncToApi('mapLayers', 'DELETE', null, found.id);
        if (activeLayerCode === found.code) {
          activeLayerCode = store.mapLayers[0] ? store.mapLayers[0].code : '';
        }
        window.GeoUI.showToast('Đã xóa lớp "' + found.name + '".', 'success');
        renderAll();
      }
    });

    document.getElementById('btn-save-layer-data').addEventListener('click', async function () {
      const active = getActiveLayer();
      if (!active) return;

      store = window.GeoStore.getStore();
      store.layerData = Array.isArray(store.layerData) ? store.layerData : [];

      const rows = tableWrap.querySelectorAll('tbody tr');
      rows.forEach(function (tr) {
        const regCode = tr.dataset.regionCode;
        const valInput = tr.querySelector('[data-ld-val]');
        const noteInput = tr.querySelector('[data-ld-note]');
        const val = Math.max(1, Math.min(100, parseInt(valInput.value, 10) || 50));
        const note = (noteInput.value || '').trim();

        const idx = store.layerData.findIndex(function (d) {
          return d.layerCode === active.code && d.regionCode === regCode;
        });
        const record = {
          id: idx !== -1 && store.layerData[idx].id ? store.layerData[idx].id : (Date.now() + Math.floor(Math.random() * 1000)),
          layerCode: active.code,
          regionCode: regCode,
          value: val,
          note: note
        };
        if (idx !== -1) store.layerData[idx] = record;
        else store.layerData.push(record);
      });

      window.GeoStore.saveStore(store);
      await window.GeoStore.syncToApi('layerData', 'POST', {
        layerCode: active.code,
        updatedAt: new Date().toISOString()
      });
      applyChoropleth();
      window.GeoUI.showToast('Đã lưu dữ liệu 7 vùng cho lớp "' + active.name + '".', 'success');
    });

    document.getElementById('btn-new-layer').addEventListener('click', function () { openLayerForm(null); });
    document.getElementById('btn-cancel-layer').addEventListener('click', function () { formWrap.classList.add('hidden'); });
    document.getElementById('btn-reset-layer-form').addEventListener('click', function () { formEl.reset(); clearLayerErrors(); });

    opacityInput.addEventListener('input', function () {
      const pct = parseInt(opacityInput.value, 10) || 85;
      opacityValEl.textContent = pct + '%';
      document.getElementById('kpi-layer-opacity').textContent = pct + '%';
      if (vnMap) vnMap.setOpacity(pct / 100);
    });

    provCheck.addEventListener('change', function () {
      if (vnMap) vnMap.setShowProvinces(provCheck.checked);
    });

    placesCheck.addEventListener('change', function () {
      if (vnMap) vnMap.setPlaces(placesCheck.checked ? (store.places || []) : []);
    });

    vnMap = window.VNMap.create(mapCanvas, {
      allowProvinceToggle: true,
      showToolbar: true,
      showLegend: true,
      showSource: true,
      showKeyboardBar: true
    });

    try {
      await vnMap.load(false);
      vnMap.setOpacity(0.85);
      if (placesCheck.checked) vnMap.setPlaces(store.places || []);
    } catch (e) {}

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', initMapBuild);
})();
