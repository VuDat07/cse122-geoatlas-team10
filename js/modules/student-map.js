/* ==========================================================================
   GeoAtlas — Bản đồ tương tác 7 vùng, Tab chi tiết, Yêu thích & AI-2
   Phụ trách: Vũ Đức Lợi (2551271177)
   ========================================================================== */

(function () {
  'use strict';

  const REGION_MEDIA = {
    'tdmnpb': {
      photo: '../assets/images/regions/hoang-su-phi-tdmnpb.jpg',
      photoAlt: 'Ruộng bậc thang Hoàng Su Phì thuộc vùng Trung du và miền núi phía Bắc',
      tone: 'var(--r-tdmnpb)'
    },
    'btb': {
      photo: '../assets/images/regions/phong-nha-ke-bang-bac-trung-bo.jpg',
      photoAlt: 'Cảnh quan Vườn quốc gia Phong Nha – Kẻ Bàng thuộc vùng Bắc Trung Bộ',
      tone: 'var(--r-btb)'
    },
    'dhntb': {
      photo: '../assets/images/regions/ganh-da-dia-duyen-hai-nam-trung-bo.jpg',
      photoAlt: 'Gành Đá Đĩa thuộc vùng Duyên hải Nam Trung Bộ',
      tone: 'var(--r-dhntb)'
    },
    'tay-nguyen': {
      photo: '../assets/images/regions/ho-lak-tay-nguyen.jpg',
      photoAlt: 'Hồ Lắk (Đắk Lắk) thuộc vùng Tây Nguyên',
      tone: 'var(--r-tn)'
    },
    'dbsh': {
      photo: '../assets/images/regions/dong-bang-bac-bo-1536x102420250313101227.jpg',
      photoAlt: 'Quang cảnh đồng bằng sông Hồng',
      tone: 'var(--r-dbsh)'
    },
    'dbscl': {
      photo: '../assets/images/regions/canh-dong-lua-tom-1780029866771703231720.webp',
      photoAlt: 'Mô hình cánh đồng lúa tôm ở đồng bằng sông Cửu Long',
      tone: 'var(--r-dbscl)'
    },
    'dnb': {
      photo: '../assets/images/regions/1-goc-thanh-pho-hcm.jpg',
      photoAlt: 'Một góc Thành phố Hồ Chí Minh thuộc vùng Đông Nam Bộ',
      tone: 'var(--r-dnb)'
    }
  };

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

  document.addEventListener('DOMContentLoaded', function () {
    const mapEl = document.getElementById('student-map-pins');
    if (!mapEl || !window.VNMap) return;

    const regionSelect = document.getElementById('map-region-filter');
    const searchInput = document.getElementById('map-search');
    const suggestList = document.getElementById('map-search-suggestions');
    const stateBox = document.getElementById('map-state-box');
    const workspace = document.getElementById('map-workspace');
    const detailBox = document.getElementById('student-place-detail');
    const detailEyebrow = document.getElementById('detail-eyebrow');
    const detailHeading = document.getElementById('detail-heading');
    const favBtn = document.getElementById('btn-toggle-fav');
    const favLabel = document.getElementById('btn-fav-label');
    const favListEl = document.getElementById('stu-favorites-list');
    const errBtn = document.getElementById('btn-map-error');
    const tabButtons = Array.prototype.slice.call(document.querySelectorAll('.stu-tab'));

    const aiInput = document.getElementById('ai2-prompt-input');
    const aiRunBtn = document.getElementById('btn-ai2-run');
    const aiFailBtn = document.getElementById('btn-ai2-fail');
    const aiResultArea = document.getElementById('ai2-result-area');
    const aiSavedNotesEl = document.getElementById('ai2-saved-notes');

    let storeData = null;
    let vnMap = null;
    let allRegions = [];
    let activeTab = 'overview';
    let currentSelection = null; // { kind: 'place' | 'region', place?, region? }

    function findRegionByCode(code) {
      return allRegions.find(function (r) { return r.code === code; }) || null;
    }

    function findRegionMeta(code) {
      if (window.GeoStore && typeof window.GeoStore.getAllRegionsMeta === 'function') {
        const metas = window.GeoStore.getAllRegionsMeta();
        return metas.find(function (m) { return m.code === code; }) || null;
      }
      if (storeData && Array.isArray(storeData.regions)) {
        return storeData.regions.find(function (r) { return r.code === code; }) || null;
      }
      return null;
    }

    function getRegionCodeForPlace(place) {
      if (!place) return null;
      if (place.regionCode) return place.regionCode;
      if (storeData && Array.isArray(storeData.regions)) {
        const r = storeData.regions.find(function (x) { return x.id === place.regionId; });
        if (r) return r.code;
      }
      return null;
    }

    function getSelectionKey(sel) {
      if (!sel) return null;
      if (sel.kind === 'place' && sel.place) return 'place:' + sel.place.id;
      if (sel.kind === 'region' && sel.region) return 'region:' + sel.region.code;
      return null;
    }

    function renderFavoritesStrip() {
      if (!favListEl) return;
      const store = window.GeoStore.getStore();
      const favs = store.favorites || [];
      favListEl.innerHTML = '';

      if (favs.length === 0) {
        const empty = document.createElement('span');
        empty.style.fontSize = '0.8125rem';
        empty.style.color = 'var(--color-muted)';
        empty.textContent = 'Chưa lưu địa danh nào. Chọn một địa danh hoặc vùng rồi bấm "Lưu yêu thích".';
        favListEl.appendChild(empty);
        return;
      }

      favs.forEach(function (fav) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'stu-fav-chip';
        chip.textContent = fav.label;
        chip.addEventListener('click', function () {
          if (fav.kind === 'place') {
            const p = (storeData && storeData.places || []).find(function (x) { return String(x.id) === String(fav.refId); });
            if (p) selectPlace(p, true);
          } else if (fav.kind === 'region') {
            selectRegionByCode(fav.refId, true);
          }
        });
        favListEl.appendChild(chip);
      });
    }

    function syncFavButton() {
      if (!favBtn) return;
      const key = getSelectionKey(currentSelection);
      if (!key) {
        favBtn.classList.add('hidden');
        return;
      }
      favBtn.classList.remove('hidden');
      const store = window.GeoStore.getStore();
      const saved = (store.favorites || []).some(function (f) { return f.key === key; });
      favBtn.classList.toggle('is-saved', saved);
      favBtn.setAttribute('aria-pressed', String(saved));
      favLabel.textContent = saved ? 'Đã lưu' : 'Lưu yêu thích';
    }

    function toggleFavorite() {
      if (!currentSelection) return;
      const key = getSelectionKey(currentSelection);
      const store = window.GeoStore.getStore();
      store.favorites = store.favorites || [];
      const idx = store.favorites.findIndex(function (f) { return f.key === key; });

      if (idx !== -1) {
        store.favorites.splice(idx, 1);
        window.GeoStore.saveStore(store);
        window.GeoUI.showToast('Đã bỏ khỏi danh sách yêu thích.', 'info');
      } else {
        const item = currentSelection.kind === 'place'
          ? { key: key, kind: 'place', refId: currentSelection.place.id, label: currentSelection.place.name }
          : { key: key, kind: 'region', refId: currentSelection.region.code, label: currentSelection.region.name };
        store.favorites.push(item);
        window.GeoStore.saveStore(store);
        window.GeoUI.showToast('Đã lưu "' + item.label + '" vào yêu thích!', 'success');
      }
      syncFavButton();
      renderFavoritesStrip();
    }

    function buildPhotoFigure(photoUrl, altText, caption, tone) {
      if (!photoUrl) return null;
      const fig = document.createElement('figure');
      fig.className = 'detail-media';
      fig.style.borderRadius = '0';
      if (tone) fig.style.setProperty('--tone', tone);

      const frame = document.createElement('div');
      frame.className = 'detail-media__frame';
      const img = document.createElement('img');
      img.src = photoUrl;
      img.alt = altText || caption || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      frame.appendChild(img);

      const rule = document.createElement('div');
      rule.className = 'detail-media__rule';
      fig.appendChild(frame);
      fig.appendChild(rule);

      if (caption) {
        const cap = document.createElement('figcaption');
        cap.className = 'detail-media__caption';
        cap.textContent = caption;
        fig.appendChild(cap);
      }
      return fig;
    }

    function buildKvList(rows) {
      const ul = document.createElement('ul');
      ul.className = 'stu-kv-list';
      rows.forEach(function (pair) {
        const li = document.createElement('li');
        const strong = document.createElement('strong');
        strong.textContent = pair[0] + ': ';
        li.appendChild(strong);
        li.appendChild(document.createTextNode(pair[1] || 'Chưa có dữ liệu'));
        ul.appendChild(li);
      });
      return ul;
    }

    function renderDetailContent() {
      detailBox.innerHTML = '';
      syncFavButton();

      if (!currentSelection) {
        detailEyebrow.textContent = 'Toàn cảnh lãnh thổ';
        detailHeading.textContent = '7 vùng địa lí Việt Nam';
        detailBox.appendChild(buildKvList([
          ['Phạm vi', '7 vùng địa lí (nhóm theo 34 tỉnh/thành phố năm 2025) cùng Quần đảo Hoàng Sa và Quần đảo Trường Sa.'],
          ['Hướng dẫn', 'Nhấp vào một vùng hoặc điểm địa danh trên bản đồ, hoặc chọn từ thanh vùng phía dưới bản đồ.'],
          ['Nguồn dữ liệu', 'Nguyễn Duy Liêm (Free-GIS-Data, 2025) & học liệu GeoAtlas.']
        ]));
        return;
      }

      const isPlace = currentSelection.kind === 'place';
      const place = isPlace ? currentSelection.place : null;
      const regionCode = isPlace ? getRegionCodeForPlace(place) : currentSelection.region.code;
      const region = findRegionByCode(regionCode) || currentSelection.region;
      const regMeta = findRegionMeta(regionCode);
      const regMedia = REGION_MEDIA[regionCode] || null;

      detailEyebrow.textContent = isPlace ? (region ? region.name : 'Địa danh') : 'Vùng địa lí (2025)';
      detailHeading.textContent = isPlace ? place.name : (region ? region.name : 'Chưa có dữ liệu');

      if (activeTab === 'overview') {
        const photoUrl = (place && place.photo) || (regMedia && regMedia.photo) || null;
        const photoAlt = (place && place.photoAlt) || (regMedia && regMedia.photoAlt) || '';
        const fig = buildPhotoFigure(photoUrl, photoAlt, isPlace ? place.name : (region ? region.name : ''), regMedia ? regMedia.tone : null);
        if (fig) detailBox.appendChild(fig);

        const rows = [];
        if (isPlace) {
          rows.push(['Tọa độ', place.lat + ', ' + place.lng]);
          rows.push(['Thuộc vùng', region ? region.name : 'Chưa có dữ liệu']);
          rows.push(['Khái quát', (regMeta && regMeta.desc) || 'Chưa có dữ liệu']);
        } else if (region) {
          rows.push(['Số đơn vị cấp tỉnh (2025)', region.provinceCount + ' tỉnh/thành (' + (region.provinces || []).join(', ') + ')']);
          rows.push(['Diện tích (2025)', window.VNMap.formatNumber(region.areaKm2) + ' km²']);
          rows.push(['Khái quát', (regMeta && regMeta.desc) || 'Chưa có dữ liệu']);
          if (region.hasIncompleteStats) {
            rows.push(['Lưu ý số liệu', region.statsNote]);
          }
        }
        detailBox.appendChild(buildKvList(rows));
      } else if (activeTab === 'nature') {
        if (isPlace) {
          detailBox.appendChild(buildKvList([
            ['Khí hậu', place.climate || 'Chưa có dữ liệu'],
            ['Địa hình', place.terrain || 'Chưa có dữ liệu']
          ]));
        } else {
          const regionPlaces = (storeData && storeData.places || []).filter(function (p) {
            return getRegionCodeForPlace(p) === regionCode;
          });
          if (regionPlaces.length > 0) {
            detailBox.appendChild(buildKvList([
              ['Khí hậu tiêu biểu', regionPlaces.map(function (p) { return p.name + ': ' + p.climate; }).join(' · ')],
              ['Địa hình tiêu biểu', regionPlaces.map(function (p) { return p.name + ': ' + p.terrain; }).join(' · ')]
            ]));
          } else {
            detailBox.appendChild(buildKvList([
              ['Khí hậu', 'Chưa có dữ liệu'],
              ['Địa hình', 'Chưa có dữ liệu']
            ]));
          }
        }
      } else if (activeTab === 'socio') {
        const rows = [];
        if (region) {
          rows.push(['Dân số vùng (2025)', region.population ? window.VNMap.formatNumber(region.population) + ' người' : 'Chưa có dữ liệu']);
          rows.push(['Mật độ dân số vùng', region.density ? window.VNMap.formatNumber(region.density) + ' người/km²' : 'Chưa có dữ liệu']);
          if (region.hasIncompleteStats) {
            rows.push(['Ghi chú dân cư', region.statsNote]);
          }
        } else {
          rows.push(['Dân cư', 'Chưa có dữ liệu']);
        }
        if (isPlace) {
          rows.push(['Thế mạnh kinh tế', place.economy || 'Chưa có dữ liệu']);
        } else {
          const regionPlaces = (storeData && storeData.places || []).filter(function (p) {
            return getRegionCodeForPlace(p) === regionCode;
          });
          rows.push([
            'Kinh tế tiêu biểu',
            regionPlaces.length > 0
              ? regionPlaces.map(function (p) { return p.name + ': ' + p.economy; }).join(' · ')
              : 'Chưa có dữ liệu'
          ]);
        }
        detailBox.appendChild(buildKvList(rows));
      } else if (activeTab === 'lesson') {
        const lessons = (storeData && storeData.lessons) || [];
        const matchedLesson = lessons.find(function (l) { return l.regionCode === regionCode; });
        const lessonTitle = (isPlace && place.lessonTitle) || (matchedLesson && matchedLesson.title) || null;
        if (!lessonTitle) {
          detailBox.appendChild(buildKvList([
            ['Bài học liên kết', 'Chưa có dữ liệu'],
            ['Luyện tập', 'Bạn có thể chuyển sang trang Lớp chồng hoặc Quiz để ôn tập thêm.']
          ]));
        } else {
          detailBox.appendChild(buildKvList([
            ['Bài học liên kết', lessonTitle],
            ['Nội dung trọng tâm', (matchedLesson && matchedLesson.summary) || (regMeta && regMeta.desc) || 'Chưa có dữ liệu']
          ]));
          const actions = document.createElement('div');
          actions.style.display = 'flex';
          actions.style.gap = '8px';
          actions.style.flexWrap = 'wrap';
          actions.style.marginTop = '12px';

          const quizLink = document.createElement('a');
          quizLink.href = 'student-quiz.html?region=' + encodeURIComponent(regionCode || '');
          quizLink.className = 'btn btn-primary';
          quizLink.textContent = 'Làm Quiz vùng này →';

          const layerLink = document.createElement('a');
          layerLink.href = 'student-layers.html';
          layerLink.className = 'btn btn-outline';
          layerLink.textContent = 'Xem lớp chồng';

          actions.appendChild(quizLink);
          actions.appendChild(layerLink);
          detailBox.appendChild(actions);
        }
      }
    }

    function selectPlace(place, shouldZoom) {
      const regCode = getRegionCodeForPlace(place);
      currentSelection = { kind: 'place', place: place, region: findRegionByCode(regCode) };
      if (aiInput) aiInput.value = place.name;
      if (vnMap) {
        vnMap.setSelectedPlaceId(place.id);
        if (shouldZoom) {
          vnMap.selectRegion(regCode, { zoom: false, notify: false });
          const lat = window.VNMap.parseCoord(place.lat, 'S');
          const lng = window.VNMap.parseCoord(place.lng, 'W');
          if (lat !== null && lng !== null && vnMap.getMap()) {
            vnMap.getMap().flyTo([lat, lng], 7.5, { duration: 0.5 });
          }
        }
      }
      renderDetailContent();
    }

    function selectRegionByCode(code, shouldZoom) {
      if (!code || code === 'all') {
        currentSelection = null;
        if (regionSelect) regionSelect.value = 'all';
        if (vnMap) {
          vnMap.setSelectedPlaceId(null);
          if (shouldZoom) vnMap.resetView();
        }
        renderDetailContent();
        return;
      }
      const reg = findRegionByCode(code);
      currentSelection = reg ? { kind: 'region', region: reg } : null;
      if (regionSelect) regionSelect.value = code;
      if (aiInput && reg) aiInput.value = reg.name;
      if (vnMap) {
        vnMap.setSelectedPlaceId(null);
        vnMap.selectRegion(code, { zoom: !!shouldZoom, notify: false });
      }
      renderDetailContent();
    }

    function filterAndRenderPins() {
      if (!storeData || !vnMap) return;
      const regVal = regionSelect.value;
      const keyword = normalizeSearchText(searchInput.value);

      const filteredPlaces = (storeData.places || []).filter(function (p) {
        const pRegCode = getRegionCodeForPlace(p);
        const matchReg = regVal === 'all' || pRegCode === regVal;
        const regObj = findRegionByCode(pRegCode);
        const matchKey = !keyword ||
          normalizeSearchText(p.name).includes(keyword) ||
          (regObj && normalizeSearchText(regObj.name).includes(keyword));
        return matchReg && matchKey;
      });

      const matchingRegions = allRegions.filter(function (r) {
        const matchReg = regVal === 'all' || r.code === regVal;
        const matchKey = !keyword || normalizeSearchText(r.name).includes(keyword);
        return matchReg && matchKey;
      });

      vnMap.setPlaces(filteredPlaces, {
        selectedId: currentSelection && currentSelection.kind === 'place' ? currentSelection.place.id : null,
        onSelect: function (place) {
          selectPlace(place, false);
        }
      });

      if (keyword && filteredPlaces.length === 0 && matchingRegions.length === 0) {
        vnMap.setEmptyState(true, 'Không tìm thấy vùng hoặc địa danh khớp từ khóa "' + searchInput.value.trim() + '".', function () {
          regionSelect.value = 'all';
          searchInput.value = '';
          hideSuggestions();
          vnMap.resetView();
          currentSelection = null;
          filterAndRenderPins();
          renderDetailContent();
        });
      } else {
        vnMap.setEmptyState(false);
      }
    }

    function hideSuggestions() {
      if (suggestList) {
        suggestList.classList.add('hidden');
        suggestList.innerHTML = '';
      }
    }

    function renderSuggestions() {
      if (!suggestList || !storeData) return;
      const keyword = normalizeSearchText(searchInput.value);
      if (!keyword) {
        hideSuggestions();
        return;
      }

      const matches = [];
      (storeData.places || []).forEach(function (p) {
        if (normalizeSearchText(p.name).includes(keyword)) {
          matches.push({ kind: 'place', label: p.name, tag: 'Địa danh', data: p });
        }
      });
      allRegions.forEach(function (r) {
        if (normalizeSearchText(r.name).includes(keyword)) {
          matches.push({ kind: 'region', label: r.name, tag: 'Vùng địa lí', data: r });
        }
      });

      suggestList.innerHTML = '';
      if (matches.length === 0) {
        hideSuggestions();
        return;
      }

      matches.slice(0, 7).forEach(function (item) {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stu-search-suggest__item';
        btn.innerHTML = '<span>' + window.GeoUI.escapeHtml(item.label) + '</span><span class="stu-search-suggest__tag">' + item.tag + '</span>';
        btn.addEventListener('click', function () {
          searchInput.value = item.label;
          hideSuggestions();
          if (item.kind === 'place') {
            const rc = getRegionCodeForPlace(item.data);
            regionSelect.value = rc || 'all';
            filterAndRenderPins();
            selectPlace(item.data, true);
          } else {
            regionSelect.value = item.data.code;
            filterAndRenderPins();
            selectRegionByCode(item.data.code, true);
          }
        });
        li.appendChild(btn);
        suggestList.appendChild(li);
      });

      suggestList.classList.remove('hidden');
    }

    function renderSavedNotes() {
      if (!aiSavedNotesEl) return;
      const store = window.GeoStore.getStore();
      const notes = store.notes || [];
      if (notes.length === 0) {
        aiSavedNotesEl.classList.add('hidden');
        return;
      }
      aiSavedNotesEl.classList.remove('hidden');
      aiSavedNotesEl.innerHTML = '<p class="ui-eyebrow" style="margin-bottom:4px;">Ghi chú AI đã lưu (' + notes.length + ')</p>';
      notes.slice(-3).reverse().forEach(function (n) {
        const div = document.createElement('div');
        div.className = 'stu-note-item';
        div.textContent = n.text;
        aiSavedNotesEl.appendChild(div);
      });
    }

    // AI-2 Summary (fixed null-guard + clean UX)
    function runAiSummary(forceFail) {
      const query = aiInput.value.trim();
      aiResultArea.innerHTML = '<div class="skeleton"></div><p style="font-size:0.8125rem; color:var(--color-muted);">Đang tổng hợp dữ liệu khí hậu, địa hình &amp; kinh tế...</p>';

      setTimeout(function () {
        aiResultArea.innerHTML = '';
        if (!storeData || forceFail || query.length < 2) {
          const warn = document.createElement('div');
          warn.className = 'ai-warning';
          warn.innerHTML = '<strong>Chưa đủ dữ liệu để tóm tắt chính xác</strong><p style="margin:6px 0 10px; font-size:0.875rem;">Hãy chọn một vùng/địa danh trên bản đồ hoặc nhập rõ tên (ví dụ: Tây Nguyên, Đà Lạt, Hà Nội).</p>';
          const chipBtn = document.createElement('button');
          chipBtn.type = 'button';
          chipBtn.className = 'btn btn-secondary';
          chipBtn.textContent = 'Thử mẫu: Đà Lạt';
          chipBtn.addEventListener('click', function () {
            aiInput.value = 'Đà Lạt';
            runAiSummary(false);
          });
          warn.appendChild(chipBtn);
          aiResultArea.appendChild(warn);
          return;
        }

        const normQ = normalizeSearchText(query);
        const matchedPlace = (storeData.places || []).find(function (p) {
          return normalizeSearchText(p.name).includes(normQ);
        });
        const matchedRegion = allRegions.find(function (r) {
          return normalizeSearchText(r.name).includes(normQ);
        });

        let summaryText = '';
        let targetName = '';
        if (matchedPlace) {
          targetName = matchedPlace.name;
          summaryText = 'Tóm tắt (' + matchedPlace.name + '): ' + matchedPlace.terrain + ', ' + matchedPlace.climate + '. Thế mạnh: ' + matchedPlace.economy + '.';
        } else if (matchedRegion) {
          targetName = matchedRegion.name;
          const meta = findRegionMeta(matchedRegion.code);
          summaryText = 'Tóm tắt (' + matchedRegion.name + '): ' + matchedRegion.provinceCount + ' tỉnh/thành (2025), diện tích ' + window.VNMap.formatNumber(matchedRegion.areaKm2) + ' km², dân số ' + window.VNMap.formatNumber(matchedRegion.population) + ' người. ' + ((meta && meta.desc) ? meta.desc : 'Đặc điểm tự nhiên – kinh tế chi tiết: Chưa có dữ liệu.');
        } else {
          const warn = document.createElement('div');
          warn.className = 'ai-warning';
          warn.textContent = 'Không tìm thấy "' + query + '" trong dữ liệu hiện có. Hãy thử: Đà Lạt, Hà Nội, Cần Thơ, Tây Nguyên...';
          aiResultArea.appendChild(warn);
          return;
        }

        const card = document.createElement('div');
        card.className = 'card';
        card.style.padding = '12px';

        const p = document.createElement('p');
        p.style.fontWeight = '600';
        p.style.fontSize = '0.875rem';
        p.style.marginBottom = '10px';
        p.textContent = summaryText;

        const actions = document.createElement('div');
        actions.style.display = 'flex';
        actions.style.gap = '8px';
        actions.style.flexWrap = 'wrap';

        const acceptBtn = document.createElement('button');
        acceptBtn.type = 'button';
        acceptBtn.className = 'btn btn-primary';
        acceptBtn.textContent = 'Lưu vào ghi chú';
        acceptBtn.addEventListener('click', function () {
          const store = window.GeoStore.getStore();
          store.notes = store.notes || [];
          store.notes.push({ id: Date.now(), place: targetName, text: summaryText });
          window.GeoStore.saveStore(store);
          renderSavedNotes();
          window.GeoUI.showToast('Đã lưu tóm tắt vào ghi chú học tập!', 'success');
        });

        const rejectBtn = document.createElement('button');
        rejectBtn.type = 'button';
        rejectBtn.className = 'btn btn-outline';
        rejectBtn.textContent = 'Đóng';
        rejectBtn.addEventListener('click', function () { aiResultArea.innerHTML = ''; });

        actions.appendChild(acceptBtn);
        actions.appendChild(rejectBtn);
        card.appendChild(p);
        card.appendChild(actions);
        aiResultArea.appendChild(card);
      }, 280);
    }

    // Tabs wiring
    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.dataset.tab;
        tabButtons.forEach(function (b) {
          const act = b === btn;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-selected', String(act));
        });
        renderDetailContent();
      });
    });

    if (favBtn) favBtn.addEventListener('click', toggleFavorite);

    regionSelect.addEventListener('change', function () {
      const code = regionSelect.value;
      filterAndRenderPins();
      selectRegionByCode(code, true);
    });

    searchInput.addEventListener('input', function () {
      renderSuggestions();
      filterAndRenderPins();
    });
    searchInput.addEventListener('compositionend', function () {
      renderSuggestions();
      filterAndRenderPins();
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.stu-filter-bar')) hideSuggestions();
    });

    errBtn.addEventListener('click', function () { loadAll(true); });
    aiRunBtn.addEventListener('click', function () { runAiSummary(false); });
    aiFailBtn.addEventListener('click', function () { runAiSummary(true); });

    async function loadAll(simulateError) {
      stateBox.innerHTML = '';
      try {
        storeData = await window.GeoStore.loadInitialData(simulateError);
        if (!vnMap) {
          vnMap = window.VNMap.create(mapEl, {
            allowProvinceToggle: true,
            onRegionSelect: function (regProps) {
              if (!regProps) {
                selectRegionByCode('all', false);
                filterAndRenderPins();
              } else {
                selectRegionByCode(regProps.code, false);
                filterAndRenderPins();
              }
            }
          });
        }
        await vnMap.load(simulateError);
        allRegions = vnMap.getRegionsData();

        if (regionSelect.options.length === 1) {
          allRegions.forEach(function (r) {
            const opt = document.createElement('option');
            opt.value = r.code;
            opt.textContent = r.name;
            regionSelect.appendChild(opt);
          });
        }

        workspace.classList.remove('hidden');
        filterAndRenderPins();
        renderDetailContent();
        renderFavoritesStrip();
        renderSavedNotes();
      } catch (err) {
        stateBox.innerHTML = '';
        const errBox = document.createElement('div');
        errBox.className = 'state-box is-error';
        errBox.style.marginBottom = '16px';
        errBox.innerHTML = '<p>' + window.GeoUI.escapeHtml(err.message) + '</p>';
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'btn btn-primary';
        retry.textContent = 'Thử lại';
        retry.addEventListener('click', function () { loadAll(false); });
        errBox.appendChild(retry);
        stateBox.appendChild(errBox);
      }
    }

    loadAll(false);
  });
})();
