/* ==========================================================================
   GeoAtlas — Lớp chồng thông tin & AI-1 Gợi ý lớp (TASK-08)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const controlsBox = document.getElementById('layer-controls');
    if (!controlsBox) return;

    const store = window.GeoStore.getStore();
    const activeCodes = new Set(['climate', 'terrain']);
    const summaryBox = document.getElementById('layers-summary');

    const goalSelect = document.getElementById('ai1-goal-select');
    const ai1Btn = document.getElementById('btn-ai1-suggest');
    const ai1Output = document.getElementById('ai1-output');

    const overlayCoords = {
      climate: [{ x: 245, y: 205, r: 28 }, { x: 195, y: 60, r: 26 }],
      terrain: [{ x: 238, y: 170, r: 34 }, { x: 155, y: 280, r: 30 }],
      population: [{ x: 205, y: 65, r: 22 }, { x: 165, y: 280, r: 20 }],
      economy: [{ x: 250, y: 215, r: 18 }, { x: 235, y: 68, r: 18 }]
    };

    function renderSvgLayers() {
      store.mapLayers.forEach(function (layer) {
        const g = document.getElementById('svg-layer-' + layer.code);
        if (!g) return;
        g.innerHTML = '';
        if (!activeCodes.has(layer.code)) return;

        (overlayCoords[layer.code] || []).forEach(function (pt) {
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('cx', String(pt.x));
          c.setAttribute('cy', String(pt.y));
          c.setAttribute('r', String(pt.r));
          c.setAttribute('fill', layer.color);
          c.setAttribute('fill-opacity', '0.32');
          c.setAttribute('stroke', layer.color);
          c.setAttribute('stroke-width', '2');
          g.appendChild(c);
        });
      });

      if (activeCodes.size === 0) {
        summaryBox.textContent = 'Chưa bật lớp chồng nào. Hãy chọn ít nhất 1 lớp bên trái.';
      } else {
        const activeNames = store.mapLayers
          .filter(function (l) { return activeCodes.has(l.code); })
          .map(function (l) { return l.name + ' (' + l.summary + ')'; });
        summaryBox.textContent = 'Đang bật: ' + activeNames.join(' | ');
      }
    }

    function renderControls() {
      controlsBox.innerHTML = '';
      store.mapLayers.forEach(function (layer) {
        const label = document.createElement('label');
        label.className = 'layer-toggle';

        const left = document.createElement('span');
        const dot = document.createElement('span');
        dot.className = 'layer-dot';
        dot.style.backgroundColor = layer.color;
        left.appendChild(dot);
        left.appendChild(document.createTextNode(layer.name));

        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = activeCodes.has(layer.code);
        cb.dataset.layerCode = layer.code;

        label.appendChild(left);
        label.appendChild(cb);
        controlsBox.appendChild(label);
      });
    }

    controlsBox.addEventListener('change', function (e) {
      const cb = e.target;
      if (!cb || !cb.dataset.layerCode) return;
      if (cb.checked) activeCodes.add(cb.dataset.layerCode);
      else activeCodes.delete(cb.dataset.layerCode);
      renderSvgLayers();
    });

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

        const recCodes = goal === 'coffee' ? ['climate', 'terrain', 'economy'] : ['terrain', 'population', 'economy'];
        const box = document.createElement('div');
        box.className = 'card';
        box.style.padding = '0.75rem';

        const p = document.createElement('p');
        p.style.fontWeight = '600';
        p.textContent = 'Đề xuất bật: ' + recCodes.join(', ') + ' (Độ tin cậy: 90%).';

        const applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'btn btn-primary';
        applyBtn.textContent = 'Áp dụng lớp AI gợi ý';
        applyBtn.addEventListener('click', function () {
          activeCodes.clear();
          recCodes.forEach(function (c) { activeCodes.add(c); });
          renderControls();
          renderSvgLayers();
          window.GeoUI.showToast('Đã bật các lớp bản đồ theo gợi ý AI!', 'success');
        });

        box.appendChild(p);
        box.appendChild(applyBtn);
        ai1Output.appendChild(box);
      }, 400);
    });

    renderControls();
    renderSvgLayers();
  });
})();
