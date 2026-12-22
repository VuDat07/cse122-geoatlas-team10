/* ==========================================================================
   GeoAtlas — Logic 3 trang Khách (TASK-06: index, visitor-preview, register)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  async function initHomePage() {
    const container = document.getElementById('home-regions-list');
    if (!container) return;

    try {
      const store = await window.GeoStore.loadInitialData(false);
      container.innerHTML = '';

      if (!store.regions || store.regions.length === 0) {
        container.innerHTML = '<div class="state-box"><p>Chưa có vùng địa lý nào được công bố.</p></div>';
        return;
      }

      store.regions.forEach(function (region) {
        const card = document.createElement('article');
        card.className = 'card';

        const title = document.createElement('h3');
        title.style.color = 'var(--color-primary)';
        title.textContent = region.name;

        const desc = document.createElement('p');
        desc.style.color = 'var(--color-muted)';
        desc.textContent = region.desc;

        const link = document.createElement('a');
        link.href = 'visitor-preview.html';
        link.className = 'btn btn-secondary';
        link.textContent = 'Xem thử trên bản đồ →';

        card.appendChild(title);
        card.appendChild(desc);
        card.appendChild(link);
        container.appendChild(card);
      });
    } catch (err) {
      container.innerHTML = '<div class="state-box is-error"><p>Không thể tải danh sách vùng địa lý.</p></div>';
    }
  }

  async function initPreviewPage() {
    const pinsLayer = document.getElementById('preview-pins-layer');
    if (!pinsLayer) return;

    const regionSelect = document.getElementById('preview-region-filter');
    const searchInput = document.getElementById('preview-search');
    const stateBox = document.getElementById('preview-state-container');
    const workspace = document.getElementById('preview-workspace');
    const detailBox = document.getElementById('preview-place-detail');
    const errBtn = document.getElementById('btn-simulate-error');

    let storeData = null;

    function renderDetail(place) {
      detailBox.innerHTML = '';
      const h3 = document.createElement('h3');
      h3.style.color = 'var(--color-primary)';
      h3.textContent = place.name;

      const p1 = document.createElement('p');
      p1.textContent = 'Tọa độ: ' + place.lat + ', ' + place.lng;

      const p2 = document.createElement('p');
      p2.textContent = 'Khí hậu: ' + place.climate;

      const p3 = document.createElement('p');
      p3.textContent = 'Địa hình: ' + place.terrain;

      detailBox.appendChild(h3);
      detailBox.appendChild(p1);
      detailBox.appendChild(p2);
      detailBox.appendChild(p3);
    }

    function renderPins() {
      const regionId = regionSelect.value;
      const keyword = searchInput.value.trim().toLowerCase();

      const filtered = storeData.places.filter(function (p) {
        const matchRegion = regionId === 'all' || String(p.regionId) === regionId;
        const matchKey = !keyword || p.name.toLowerCase().includes(keyword);
        return matchRegion && matchKey;
      });

      pinsLayer.innerHTML = '';
      stateBox.innerHTML = '';

      if (filtered.length === 0) {
        workspace.classList.add('hidden');
        const empty = document.createElement('div');
        empty.className = 'state-box';
        const msg = document.createElement('p');
        msg.textContent = 'Không tìm thấy địa danh phù hợp với bộ lọc.';
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn btn-secondary';
        resetBtn.textContent = 'Xóa bộ lọc';
        resetBtn.addEventListener('click', function () {
          regionSelect.value = 'all';
          searchInput.value = '';
          renderPins();
        });
        empty.appendChild(msg);
        empty.appendChild(resetBtn);
        stateBox.appendChild(empty);
        return;
      }

      workspace.classList.remove('hidden');
      filtered.forEach(function (place) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'map-pin');
        g.setAttribute('tabindex', '0');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', 'Xem địa danh ' + place.name);
        g.dataset.placeId = String(place.id);

        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', String(place.x));
        circle.setAttribute('cy', String(place.y));
        circle.setAttribute('r', '9');
        circle.setAttribute('fill', '#15803d');
        circle.setAttribute('stroke', '#ffffff');
        circle.setAttribute('stroke-width', '2.5');

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', String(place.x + 12));
        label.setAttribute('y', String(place.y + 4));
        label.setAttribute('font-size', '12');
        label.setAttribute('font-weight', '600');
        label.setAttribute('fill', '#0f291e');
        label.textContent = place.name;

        g.appendChild(circle);
        g.appendChild(label);
        pinsLayer.appendChild(g);
      });
    }

    async function load(simulateError) {
      workspace.classList.add('hidden');
      stateBox.innerHTML = '<div class="card"><div class="skeleton"></div><div class="skeleton" style="width:70%;"></div></div>';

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
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn btn-primary';
        retryBtn.textContent = 'Thử lại';
        retryBtn.addEventListener('click', function () {
          load(false);
        });
        errBox.appendChild(p);
        errBox.appendChild(retryBtn);
        stateBox.appendChild(errBox);
      }
    }

    // Event Delegation cho click & phím Enter trên SVG pins
    pinsLayer.addEventListener('click', function (e) {
      const pin = e.target.closest('.map-pin');
      if (!pin || !storeData) return;
      const place = storeData.places.find(function (p) { return String(p.id) === pin.dataset.placeId; });
      if (place) renderDetail(place);
    });

    pinsLayer.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        const pin = e.target.closest('.map-pin');
        if (!pin || !storeData) return;
        e.preventDefault();
        const place = storeData.places.find(function (p) { return String(p.id) === pin.dataset.placeId; });
        if (place) renderDetail(place);
      }
    });

    regionSelect.addEventListener('change', renderPins);
    searchInput.addEventListener('input', renderPins);
    if (errBtn) {
      errBtn.addEventListener('click', function () { load(true); });
    }

    load(false);
  }

  function initRegisterPage() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const nameEl = document.getElementById('reg-name');
    const emailEl = document.getElementById('reg-email');
    const roleEl = document.getElementById('reg-role');
    const classEl = document.getElementById('reg-class');
    const passEl = document.getElementById('reg-password');
    const submitBtn = document.getElementById('reg-submit-btn');
    const successBox = document.getElementById('register-success-box');
    const successMsg = document.getElementById('register-success-msg');

    function setError(input, errId, msg) {
      const errSpan = document.getElementById(errId);
      if (msg) {
        input.classList.add('is-invalid');
        errSpan.textContent = msg;
      } else {
        input.classList.remove('is-invalid');
        errSpan.textContent = '';
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let isValid = true;

      const nameVal = nameEl.value.trim();
      const emailVal = emailEl.value.trim();
      const roleVal = roleEl.value;
      const passVal = passEl.value;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (nameVal.length < 2) {
        setError(nameEl, 'err-name', 'Vui lòng nhập họ tên tối thiểu 2 ký tự.');
        isValid = false;
      } else {
        setError(nameEl, 'err-name', '');
      }

      if (!emailRegex.test(emailVal)) {
        setError(emailEl, 'err-email', 'Email không đúng định dạng (ví dụ: ten@truong.edu.vn).');
        isValid = false;
      } else {
        setError(emailEl, 'err-email', '');
      }

      if (!roleVal) {
        setError(roleEl, 'err-role', 'Vui lòng chọn vai trò.');
        isValid = false;
      } else {
        setError(roleEl, 'err-role', '');
      }

      if (passVal.length < 6) {
        setError(passEl, 'err-password', 'Mật khẩu phải có ít nhất 6 ký tự.');
        isValid = false;
      } else {
        setError(passEl, 'err-password', '');
      }

      if (!isValid) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang xử lý...';

      setTimeout(function () {
        const store = window.GeoStore.getStore();
        store.registeredUsers.push({
          id: Date.now(),
          name: nameVal,
          email: emailVal,
          role: roleVal,
          className: classEl.value.trim() || '12A3'
        });
        window.GeoStore.saveStore(store);

        form.classList.add('hidden');
        successBox.classList.remove('hidden');
        successMsg.textContent = 'Chào mừng ' + nameVal + ' (' + emailVal + ') đã gia nhập GeoAtlas!';
        window.GeoUI.showToast('Đăng ký tài khoản thành công!', 'success');
      }, 450);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHomePage();
    initPreviewPage();
    initRegisterPage();
  });
})();
