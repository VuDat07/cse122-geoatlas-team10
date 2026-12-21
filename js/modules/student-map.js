/* ==========================================================================
   GeoAtlas — Bản đồ tương tác & AI-2 Tóm tắt vùng 6 bước (TASK-08)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const pinsLayer = document.getElementById('student-map-pins');
    if (!pinsLayer) return;

    const regionSelect = document.getElementById('map-region-filter');
    const searchInput = document.getElementById('map-search');
    const stateBox = document.getElementById('map-state-box');
    const workspace = document.getElementById('map-workspace');
    const detailBox = document.getElementById('student-place-detail');
    const errBtn = document.getElementById('btn-map-error');

    const aiInput = document.getElementById('ai2-prompt-input');
    const aiRunBtn = document.getElementById('btn-ai2-run');
    const aiFailBtn = document.getElementById('btn-ai2-fail');
    const aiResultArea = document.getElementById('ai2-result-area');

    let storeData = null;
    let selectedPlace = null;

    function renderPlaceDetail(place) {
      selectedPlace = place;
      aiInput.value = place.name;
      detailBox.innerHTML = '';

      const h3 = document.createElement('h3');
      h3.style.color = 'var(--color-primary)';
      h3.textContent = place.name + ' (' + place.lat + ', ' + place.lng + ')';

      const list = document.createElement('ul');
      list.style.paddingLeft = '1.2rem';
      list.style.margin = '0.5rem 0';

      [
        'Khí hậu: ' + place.climate,
        'Địa hình: ' + place.terrain,
        'Kinh tế: ' + place.economy,
        'Bài học liên kết: ' + place.lessonTitle
      ].forEach(function (line) {
        const li = document.createElement('li');
        li.textContent = line;
        list.appendChild(li);
      });

      detailBox.appendChild(h3);
      detailBox.appendChild(list);
    }

    function renderPins() {
      const regionId = regionSelect.value;
      const keyword = searchInput.value.trim().toLowerCase();

      const filtered = storeData.places.filter(function (p) {
        const matchReg = regionId === 'all' || String(p.regionId) === regionId;
        const matchKey = !keyword || p.name.toLowerCase().includes(keyword);
        return matchReg && matchKey;
      });

      pinsLayer.innerHTML = '';
      stateBox.innerHTML = '';

      if (filtered.length === 0) {
        workspace.classList.add('hidden');
        const empty = document.createElement('div');
        empty.className = 'state-box';
        const p = document.createElement('p');
        p.textContent = 'Không tìm thấy địa danh nào khớp bộ lọc.';
        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'btn btn-secondary';
        reset.textContent = 'Xóa bộ lọc';
        reset.addEventListener('click', function () {
          regionSelect.value = 'all';
          searchInput.value = '';
          renderPins();
        });
        empty.appendChild(p);
        empty.appendChild(reset);
        stateBox.appendChild(empty);
        return;
      }

      workspace.classList.remove('hidden');
      filtered.forEach(function (place) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'map-pin');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', 'Địa danh ' + place.name);
        g.dataset.placeId = String(place.id);

        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', String(place.x));
        circle.setAttribute('cy', String(place.y));
        circle.setAttribute('r', '9');
        circle.setAttribute('fill', '#15803d');
        circle.setAttribute('stroke', '#ffffff');
        circle.setAttribute('stroke-width', '2.5');

        const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txt.setAttribute('x', String(place.x + 12));
        txt.setAttribute('y', String(place.y + 4));
        txt.setAttribute('font-size', '12');
        txt.setAttribute('font-weight', '600');
        txt.setAttribute('fill', '#0f291e');
        txt.textContent = place.name;

        g.appendChild(circle);
        g.appendChild(txt);
        pinsLayer.appendChild(g);
      });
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

        const matched = selectedPlace || storeData.places.find(function (p) {
          return p.name.toLowerCase().includes(query.toLowerCase());
        }) || storeData.places[0];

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

    pinsLayer.addEventListener('click', function (e) {
      const pin = e.target.closest('.map-pin');
      if (!pin || !storeData) return;
      const place = storeData.places.find(function (p) { return String(p.id) === pin.dataset.placeId; });
      if (place) renderPlaceDetail(place);
    });

    regionSelect.addEventListener('change', renderPins);
    searchInput.addEventListener('input', renderPins);
    errBtn.addEventListener('click', function () { loadData(true); });
    aiRunBtn.addEventListener('click', function () { runAiSummary(false); });
    aiFailBtn.addEventListener('click', function () { runAiSummary(true); });

    loadData(false);
  });
})();
