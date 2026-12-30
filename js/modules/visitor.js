/* ==========================================================================
   GeoAtlas — Logic 3 trang Khách (TASK-06: index, visitor-preview, register)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  /* Phần trình bày của thẻ vùng: ảnh, lược đồ vị trí, tông màu và nhãn chuyên đề.
     Tên và mô tả vẫn lấy từ GeoStore, tra theo region.code. */
  const REGION_PRESENTATION = {
    'tdmnpb': {
      photo: '../assets/images/regions/hoang-su-phi-tdmnpb.jpg',
      photoAlt: 'Ruộng bậc thang Hoàng Su Phì ở Trung du và miền núi phía Bắc',
      photoPosition: '50% 50%',
      tone: 'var(--r-tdmnpb)',
      chips: ['Đồi núi cao', 'Thủy điện', 'Khoáng sản']
    },
    'dbsh': {
      photo: '../assets/images/regions/dong-bang-bac-bo-1536x102420250313101227.jpg',
      photoAlt: 'Quang cảnh đồng bằng sông Hồng',
      photoPosition: '50% 42%',
      locator: '../assets/images/vn-focus-dbsh.svg',
      locatorAlt: 'Vị trí đồng bằng sông Hồng trên lược đồ Việt Nam',
      tone: 'var(--r-dbsh)',
      chips: ['Đất phù sa', 'Lúa nước', 'Hệ thống đê']
    },
    'btb': {
      photo: '../assets/images/regions/phong-nha-ke-bang-bac-trung-bo.jpg',
      photoAlt: 'Cảnh quan Phong Nha - Kẻ Bàng ở Bắc Trung Bộ',
      photoPosition: '50% 48%',
      tone: 'var(--r-btb)',
      chips: ['Địa hình hẹp ngang', 'Hang động đá vôi', 'Kinh tế biển']
    },
    'dhntb': {
      photo: '../assets/images/regions/ganh-da-dia-duyen-hai-nam-trung-bo.jpg',
      photoAlt: 'Gành Đá Đĩa ở Duyên hải Nam Trung Bộ',
      photoPosition: '50% 50%',
      tone: 'var(--r-dhntb)',
      chips: ['Vũng vịnh sâu', 'Đánh bắt xa bờ', 'Du lịch biển']
    },
    'tay-nguyen': {
      photo: '../assets/images/regions/cay-ca-phe-trong-tren-dat-do-bazan.jpg',
      photoAlt: 'Cây cà phê trồng trên đất đỏ bazan ở Tây Nguyên',
      photoPosition: '50% 55%',
      locator: '../assets/images/vn-focus-tn.svg',
      locatorAlt: 'Vị trí Tây Nguyên trên lược đồ Việt Nam',
      tone: 'var(--r-tn)',
      chips: ['Đất đỏ bazan', 'Cà phê', 'Cao nguyên xếp tầng']
    },
    'dnb': {
      photo: '../assets/images/regions/1-goc-thanh-pho-hcm.jpg',
      photoAlt: 'Đô thị Thành phố Hồ Chí Minh ở Đông Nam Bộ',
      photoPosition: '50% 48%',
      tone: 'var(--r-dnb)',
      chips: ['Công nghiệp hiện đại', 'Đô thị hóa cao', 'Dịch vụ']
    },
    'dbscl': {
      photo: '../assets/images/regions/canh-dong-lua-tom-1780029866771703231720.webp',
      photoAlt: 'Mô hình cánh đồng lúa tôm ở đồng bằng sông Cửu Long',
      photoPosition: '50% 48%',
      locator: '../assets/images/vn-focus-dbscl.svg',
      locatorAlt: 'Vị trí đồng bằng sông Cửu Long trên lược đồ Việt Nam',
      tone: 'var(--r-dbscl)',
      chips: ['Sông ngòi', 'Lúa gạo', 'Thủy sản']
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

  function buildRegionCard(region, index, total) {
    const pres = REGION_PRESENTATION[region.code] || null;

    const card = document.createElement('article');
    card.className = 'card region-card';
    if (typeof index === 'number') {
      card.dataset.regionIndex = String(index);
      if (index === 0) {
        card.classList.add('is-active');
      }
    }
    if (pres && pres.tone) {
      card.style.setProperty('--tone', pres.tone);
    }

    const media = document.createElement('div');
    media.className = 'region-card__media';

    if (pres && pres.photo) {
      const photo = document.createElement('img');
      photo.src = pres.photo;
      photo.alt = pres.photoAlt || '';
      photo.decoding = 'async';
      photo.loading = index === 0 ? 'eager' : 'lazy';
      if (pres.photoPosition) {
        photo.style.objectPosition = pres.photoPosition;
      }
      media.appendChild(photo);
    }

    if (pres && pres.locator) {
      const locator = document.createElement('img');
      locator.className = 'region-card__locator';
      locator.src = pres.locator;
      locator.alt = pres.locatorAlt || '';
      locator.decoding = 'async';
      locator.loading = 'lazy';
      media.appendChild(locator);
    }

    const rule = document.createElement('div');
    rule.className = 'region-card__rule';

    const body = document.createElement('div');
    body.className = 'region-card__body';

    if (typeof index === 'number' && typeof total === 'number') {
      const counter = document.createElement('p');
      counter.className = 'region-card__index';
      const num = String(index + 1).padStart(2, '0');
      const all = String(total).padStart(2, '0');
      counter.textContent = num + ' / ' + all + ' · Vùng trọng điểm';
      body.appendChild(counter);
    }

    const title = document.createElement('h3');
    title.className = 'region-card__title';
    title.textContent = region.name;

    const desc = document.createElement('p');
    desc.className = 'region-card__desc';
    desc.textContent = region.desc;

    body.appendChild(title);
    body.appendChild(desc);

    if (pres && pres.chips && pres.chips.length > 0) {
      const chips = document.createElement('ul');
      chips.className = 'chips';
      pres.chips.forEach(function (label) {
        const chip = document.createElement('li');
        chip.className = 'chip';
        chip.textContent = label;
        chips.appendChild(chip);
      });
      body.appendChild(chips);
    }

    const link = document.createElement('a');
    link.href = 'visitor-preview.html';
    link.className = 'region-card__link';
    link.textContent = 'Xem trên bản đồ →';
    body.appendChild(link);

    card.appendChild(media);
    card.appendChild(rule);
    card.appendChild(body);

    return card;
  }

  function initHomeScrollEffects(regionCards) {
    if (!document.body.classList.contains('page-home')) return;

    const topbar = document.querySelector('body.page-home .topbar');
    const heroEl = document.getElementById('home-hero');
    const heroMedia = heroEl ? heroEl.querySelector('.home-hero__media') : null;
    const regionsSection = document.getElementById('home-regions-section');
    const regionsTrack = document.getElementById('home-regions-track');
    const dotsContainer = document.getElementById('home-regions-dots');
    const methodSection = document.getElementById('home-method-section');
    const methodPath = document.getElementById('home-method-path');
    const methodNodes = methodSection ? Array.prototype.slice.call(methodSection.querySelectorAll('.home-method__node')) : [];
    const methodSteps = methodSection ? Array.prototype.slice.call(methodSection.querySelectorAll('.step')) : [];

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    let prefersReduced = reducedMotionQuery.matches;
    let isDesktop = desktopQuery.matches;

    let activeRegionIdx = 0;
    const dotButtons = [];

    function setActiveRegion(idx) {
      if (!regionCards || regionCards.length === 0) return;
      const clamped = Math.max(0, Math.min(regionCards.length - 1, idx));
      activeRegionIdx = clamped;
      regionCards.forEach(function (card, i) {
        card.classList.toggle('is-active', i === clamped);
      });
      dotButtons.forEach(function (btn, i) {
        const active = i === clamped;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    if (dotsContainer && regionCards && regionCards.length > 0) {
      dotsContainer.innerHTML = '';
      regionCards.forEach(function (card, idx) {
        const titleEl = card.querySelector('.region-card__title');
        const label = titleEl ? titleEl.textContent : 'Vùng ' + (idx + 1);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'home-regions__dot' + (idx === 0 ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', 'Xem ' + label);
        btn.addEventListener('click', function () {
          if (!regionsTrack || !isDesktop || prefersReduced) return;
          const rect = regionsTrack.getBoundingClientRect();
          const trackTop = window.scrollY + rect.top - 64;
          const scrollable = Math.max(1, regionsTrack.offsetHeight - (window.innerHeight - 64));
          const targetRatio = regionCards.length > 1 ? (idx + 0.15) / regionCards.length : 0;
          window.scrollTo({
            top: trackTop + scrollable * Math.min(0.98, targetRatio),
            behavior: 'smooth'
          });
        });
        dotsContainer.appendChild(btn);
        dotButtons.push(btn);
      });
    }

    // Prepare SVG path stroke length for scroll draw
    let pathLength = 0;
    if (methodPath && typeof methodPath.getTotalLength === 'function') {
      pathLength = methodPath.getTotalLength();
      methodPath.style.strokeDasharray = String(pathLength);
    }

    function applyModeClasses() {
      prefersReduced = reducedMotionQuery.matches;
      isDesktop = desktopQuery.matches;

      if (regionsSection) {
        const enablePin = isDesktop && !prefersReduced && regionCards && regionCards.length > 1;
        regionsSection.classList.toggle('is-pinned', enablePin);
      }

      if (methodSection) {
        if (prefersReduced) {
          methodSection.classList.remove('is-scroll-animated');
          if (methodPath) {
            methodPath.style.strokeDashoffset = '0';
          }
          methodSteps.forEach(function (s) { s.classList.add('is-visible'); });
          methodNodes.forEach(function (n) { n.classList.add('is-active'); });
        } else {
          methodSection.classList.add('is-scroll-animated');
        }
      }
    }

    let maxMethodProgress = 0;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight || 800;

      // 1. Topbar transparent -> solid transition
      if (topbar) {
        topbar.classList.toggle('is-scrolled', scrollY > 40);
      }

      // 2. Subtle hero scroll parallax / gentle zoom
      if (heroMedia && heroEl) {
        if (prefersReduced) {
          heroMedia.style.transform = '';
        } else {
          const heroH = heroEl.offsetHeight || vh;
          const p = Math.max(0, Math.min(1, scrollY / (heroH * 0.85)));
          const scale = 1 + p * 0.05;
          const shift = p * 24;
          heroMedia.style.transform = 'translate3d(0, ' + shift.toFixed(1) + 'px, 0) scale(' + scale.toFixed(4) + ')';
        }
      }

      // 3. Pinned 3-region scroll swap on desktop
      if (regionsSection && regionsTrack && regionCards && regionCards.length > 1 && isDesktop && !prefersReduced) {
        const rect = regionsTrack.getBoundingClientRect();
        const stickyH = Math.max(1, vh - 64);
        const scrollable = Math.max(1, regionsTrack.offsetHeight - stickyH);
        const scrolledInto = 64 - rect.top;
        const progress = Math.max(0, Math.min(0.9999, scrolledInto / scrollable));
        const nextIdx = Math.floor(progress * regionCards.length);
        if (nextIdx !== activeRegionIdx) {
          setActiveRegion(nextIdx);
        }
      }

      // 4. "Học như thế nào" SVG path draw + 3 steps fade in
      if (methodSection && !prefersReduced) {
        const rect = methodSection.getBoundingClientRect();
        const docMaxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
        let progress = 0;

        if (docMaxScroll > 0 && scrollY >= docMaxScroll - 24) {
          progress = 1;
        } else {
          const start = vh * 0.86;
          const end = vh * 0.24;
          progress = (start - rect.top) / Math.max(1, start - end);
          progress = Math.max(0, Math.min(1, progress));
        }

        if (methodPath && pathLength > 0) {
          methodPath.style.strokeDashoffset = String(pathLength * (1 - progress));
        }

        if (progress > maxMethodProgress) {
          maxMethodProgress = progress;
        }

        const thresholds = [0.14, 0.48, 0.78];
        methodSteps.forEach(function (step, idx) {
          const th = thresholds[idx] !== undefined ? thresholds[idx] : 0.5;
          if (maxMethodProgress >= th || progress >= th) {
            step.classList.add('is-visible');
          }
        });
        methodNodes.forEach(function (node, idx) {
          const th = thresholds[idx] !== undefined ? thresholds[idx] : 0.5;
          node.classList.toggle('is-active', progress >= th);
        });
      }
    }

    let rafId = null;
    function scheduleUpdate() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(function () {
        rafId = null;
        updateOnScroll();
      });
    }

    applyModeClasses();
    setActiveRegion(0);
    updateOnScroll();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', function () {
      applyModeClasses();
      scheduleUpdate();
    }, { passive: true });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', function () {
        applyModeClasses();
        scheduleUpdate();
      });
    }
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', function () {
        applyModeClasses();
        scheduleUpdate();
      });
    }
  }

  async function initHomePage() {
    const container = document.getElementById('home-regions-list');
    if (!container) return;

    const renderedCards = [];

    try {
      const store = await window.GeoStore.loadInitialData(false);
      container.innerHTML = '';

      if (!store.regions || store.regions.length === 0) {
        container.innerHTML = '<div class="state-box"><p>Chưa có vùng địa lý nào được công bố.</p></div>';
      } else {
        const total = store.regions.length;
        store.regions.forEach(function (region, idx) {
          const card = buildRegionCard(region, idx, total);
          renderedCards.push(card);
          container.appendChild(card);
        });
      }
    } catch (err) {
      container.innerHTML = '<div class="state-box is-error"><p>Không thể tải danh sách vùng địa lý.</p></div>';
    }

    initHomeScrollEffects(renderedCards);
  }

  async function initPreviewPage() {
    const mapEl = document.getElementById('preview-pins-layer');
    if (!mapEl) return;

    const regionSelect = document.getElementById('preview-region-filter');
    const searchInput = document.getElementById('preview-search');
    const stateBox = document.getElementById('preview-state-container');
    const workspace = document.getElementById('preview-workspace');
    const detailBox = document.getElementById('preview-place-detail');
    const errBtn = document.getElementById('btn-simulate-error');
    const mapNote = document.getElementById('preview-map-note');

    const MAP_DATA_URL = '../assets/data/vietnam.geojson';

    const mapStage = mapEl.closest('.map-stage');

    let storeData = null;
    let map = null;
    let markerLayer = null;
    let countryLayer = null;
    let selectedPlaceId = null;

    let emptyOverlay = mapStage ? mapStage.querySelector('.map-empty-state') : null;
    if (mapStage && !emptyOverlay) {
      emptyOverlay = document.createElement('div');
      emptyOverlay.className = 'map-empty-state hidden';
      emptyOverlay.setAttribute('role', 'status');
      emptyOverlay.setAttribute('aria-live', 'polite');

      const emptyMsg = document.createElement('p');
      emptyMsg.textContent = 'Không tìm thấy địa danh phù hợp với bộ lọc.';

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

    function renderDefaultDetail() {
      detailBox.innerHTML = '';
      const p = document.createElement('p');
      p.style.color = 'var(--color-muted)';
      p.textContent = 'Hãy click vào một điểm xanh trên bản đồ để xem thông tin chi tiết.';
      detailBox.appendChild(p);
    }

    function renderNoResultDetail() {
      detailBox.innerHTML = '';
      const p = document.createElement('p');
      p.style.color = 'var(--color-muted)';
      p.textContent = 'Không tìm thấy địa danh phù hợp với bộ lọc.';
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

    function selectPlace(place) {
      selectedPlaceId = place.id;
      renderDetail(place);
      syncSelectedMarkers();
    }

    function getRegionForPlace(place) {
      if (!storeData || !Array.isArray(storeData.regions)) return null;
      return storeData.regions.find(function (r) { return r.id === place.regionId; }) || null;
    }

    function buildDetailMedia(place) {
      const region = getRegionForPlace(place);
      const pres = region && REGION_PRESENTATION[region.code] ? REGION_PRESENTATION[region.code] : null;
      if (!pres || !pres.photo) return null;

      const figure = document.createElement('figure');
      figure.className = 'detail-media';
      if (pres.tone) {
        figure.style.setProperty('--tone', pres.tone);
      }

      const frame = document.createElement('div');
      frame.className = 'detail-media__frame';

      const img = document.createElement('img');
      img.src = pres.photo;
      img.alt = pres.photoAlt || region.name;
      img.decoding = 'async';
      img.loading = 'lazy';
      if (pres.photoPosition) {
        img.style.objectPosition = pres.photoPosition;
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

    function renderDetail(place) {
      detailBox.innerHTML = '';

      const mediaEl = buildDetailMedia(place);
      if (mediaEl) {
        detailBox.appendChild(mediaEl);
      }

      const h3 = document.createElement('h3');
      h3.className = 'detail-place-title';
      h3.textContent = place.name;

      const list = document.createElement('ul');
      list.className = 'detail-facts';

      [
        ['Tọa độ', place.lat + ', ' + place.lng],
        ['Khí hậu', place.climate],
        ['Địa hình', place.terrain]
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

    /* Khởi tạo Leaflet một lần. Trả về false nếu thư viện chưa tải được. */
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

    /* Ranh giới quốc gia + hai quần đảo, vẽ từ assets/data/vietnam.geojson. */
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
                permanent: true,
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
        const matchRegion = regionId === 'all' || String(p.regionId) === regionId;
        const matchKey = !keyword || normalizeSearchText(p.name).includes(keyword);
        return matchRegion && matchKey;
      });

      markerLayer.clearLayers();
      stateBox.innerHTML = '';
      workspace.classList.remove('hidden');

      if (filtered.length === 0) {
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
        renderDetail(existingSelected);
      } else if (filtered.length === 1 || isFiltered) {
        selectedPlaceId = filtered[0].id;
        renderDetail(filtered[0]);
      } else {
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

        /* Nhãn luôn hiển thị. Hà Nội đặt bên trái, Hải Phòng đặt bên phải để không đè nhau. */
        const labelCfg = LABEL_CONFIG[place.name] || { direction: 'right', offset: [8, 0] };
        marker.bindTooltip(place.name, {
          permanent: true,
          direction: labelCfg.direction,
          offset: labelCfg.offset,
          className: 'map-pin-label'
        });

        marker.on('click', function () {
          selectPlace(place);
        });

        marker.addTo(markerLayer);

        const el = marker.getElement();
        if (el) {
          el.dataset.placeId = String(place.id);
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', 'Xem địa danh ' + place.name);
          el.addEventListener('keydown', function (e) {
            if (e.key === ' ') {
              e.preventDefault();
              selectPlace(place);
            }
          });
        }
      });

      syncSelectedMarkers();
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

    regionSelect.addEventListener('change', renderPins);
    searchInput.addEventListener('input', renderPins);
    searchInput.addEventListener('compositionend', renderPins);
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

      const regErrBanner = document.getElementById('reg-error-banner');
      if (regErrBanner) regErrBanner.classList.add('hidden');

      setTimeout(async function () {
        if (window.GeoAuth) {
          const result = await window.GeoAuth.register({
            name: nameVal,
            email: emailVal,
            role: roleVal,
            className: classEl.value.trim() || '12A3',
            password: passVal
          });
          if (!result.ok) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Đăng ký tài khoản';
            if (regErrBanner) {
              regErrBanner.textContent = result.message;
              regErrBanner.classList.remove('hidden');
            }
            return;
          }
          const redLink = document.getElementById('reg-redirect-link');
          if (redLink) {
            redLink.href = result.redirectUrl;
            redLink.textContent = roleVal === 'teacher' ? 'Vào không gian Giáo viên →' : 'Vào Giáo trình Học sinh →';
          }
        } else {
          const store = window.GeoStore.getStore();
          store.registeredUsers.push({
            id: Date.now(),
            name: nameVal,
            email: emailVal,
            role: roleVal,
            className: classEl.value.trim() || '12A3'
          });
          window.GeoStore.saveStore(store);
        }

        form.classList.add('hidden');
        successBox.classList.remove('hidden');
        successMsg.textContent = 'Chào mừng ' + nameVal + ' (' + emailVal + ') đã gia nhập GeoAtlas!';
        window.GeoUI.showToast('Đăng ký tài khoản thành công!', 'success');
      }, 300);
    });

    // Tab switching & Login handler on register.html
    const tabBtns = Array.prototype.slice.call(document.querySelectorAll('[data-auth-tab]'));
    const panelLogin = document.getElementById('auth-panel-login');
    const panelReg = document.getElementById('auth-panel-register');
    const loginForm = document.getElementById('login-form');
    const loginEmail = document.getElementById('login-email');
    const loginPass = document.getElementById('login-password');
    const loginErrBanner = document.getElementById('login-error-banner');
    const loginSuccessBox = document.getElementById('login-success-box');
    const loginSuccessMsg = document.getElementById('login-success-msg');
    const loginRedirectLink = document.getElementById('login-redirect-link');

    function setAuthTab(tabName) {
      const isLogin = tabName === 'login';
      tabBtns.forEach(function (b) {
        const active = b.dataset.authTab === (isLogin ? 'login' : 'register');
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (panelLogin) panelLogin.classList.toggle('hidden', !isLogin);
      if (panelReg) panelReg.classList.toggle('hidden', isLogin);
    }

    tabBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setAuthTab(btn.dataset.authTab);
      });
    });

    if (window.location.search.indexOf('tab=login') !== -1) {
      setAuthTab('login');
    }

    document.querySelectorAll('[data-demo-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (loginEmail) loginEmail.value = btn.getAttribute('data-demo-email');
        if (loginPass) loginPass.value = '123456';
        if (loginErrBanner) loginErrBanner.classList.add('hidden');
      });
    });

    if (loginForm && window.GeoAuth) {
      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (loginErrBanner) loginErrBanner.classList.add('hidden');

        const em = loginEmail.value.trim();
        const pw = loginPass.value;
        let ok = true;
        if (!em) {
          setError(loginEmail, 'err-login-email', 'Vui lòng nhập email.');
          ok = false;
        } else {
          setError(loginEmail, 'err-login-email', '');
        }
        if (!pw) {
          setError(loginPass, 'err-login-password', 'Vui lòng nhập mật khẩu.');
          ok = false;
        } else {
          setError(loginPass, 'err-login-password', '');
        }
        if (!ok) return;

        const res = await window.GeoAuth.login(em, pw);
        if (!res.ok) {
          if (loginErrBanner) {
            loginErrBanner.textContent = res.message;
            loginErrBanner.classList.remove('hidden');
          }
          return;
        }

        loginForm.classList.add('hidden');
        if (loginSuccessBox) loginSuccessBox.classList.remove('hidden');
        const roleLabel = res.user.role === 'admin' ? 'Quản trị viên' : (res.user.role === 'teacher' ? 'Giáo viên' : 'Học sinh');
        if (loginSuccessMsg) {
          loginSuccessMsg.textContent = 'Xin chào ' + res.user.name + ' (' + roleLabel + ' · ' + res.user.className + ').';
        }
        if (loginRedirectLink) {
          loginRedirectLink.href = res.redirectUrl;
          loginRedirectLink.textContent = 'Vào không gian ' + roleLabel + ' →';
        }
        window.GeoUI.showToast('Đăng nhập thành công!', 'success');
        if (res.user.role === 'student') {
          setTimeout(function () { window.location.href = res.redirectUrl; }, 500);
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHomePage();
    initPreviewPage();
    initRegisterPage();
  });
})();
