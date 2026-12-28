/* ==========================================================================
   GeoAtlas — Quiz ôn tập Địa lí (Bản đồ thật / Ảnh không lộ đáp án)
   Hỗ trợ chọn vùng/chủ đề, thanh tiến độ, giải thích ngay, thống kê theo vùng,
   làm lại câu sai và lưu lịch sử trong LocalStorage (+ đồng bộ Mock API).
   ========================================================================== */

(function () {
  'use strict';

  const TOPIC_NAMES = {
    'tay-nguyen': 'Tây Nguyên',
    'dbsh': 'Đồng bằng sông Hồng',
    'dbscl': 'Đồng bằng sông Cửu Long',
    'bien-dao': 'Biển đảo & Lãnh thổ 2025'
  };

  /* 10 câu hỏi soạn hoàn toàn từ dữ liệu thật có sẵn trong repo (geo-store.js & Free-GIS-Data 2025) */
  const VERIFIED_BANK = [
    {
      id: 1,
      regionCode: 'tay-nguyen',
      visualType: 'map',
      highlightRegion: 'tay-nguyen',
      caption: 'Vùng đánh dấu trên bản đồ Việt Nam · Nguồn: Free-GIS-Data (2025)',
      question: 'Loại đất nào chiếm diện tích lớn nhất ở vùng được đánh dấu, rất thuận lợi trồng cà phê và hồ tiêu?',
      options: ['Đất phù sa ngọt', 'Đất đỏ bazan', 'Đất mặn ven biển', 'Đất cát pha'],
      correctIndex: 1,
      explanation: 'Tây Nguyên có các cao nguyên xếp tầng phủ đất đỏ bazan màu mỡ, tầng phong hóa sâu, giàu dinh dưỡng.'
    },
    {
      id: 2,
      regionCode: 'tay-nguyen',
      visualType: 'photo',
      photo: '../assets/images/regions/nui-lua-co-dai-o-tay-nguyen.jpg',
      photoAlt: 'Cảnh quan cao nguyên ở Tây Nguyên',
      caption: 'Cảnh quan vùng cao nguyên · Học liệu GeoAtlas',
      question: 'Địa danh nào ở Tây Nguyên nằm trên cao nguyên Lâm Viên (~1500m) với khí hậu ôn hòa quanh năm (~18°C)?',
      options: ['Đà Lạt', 'Cần Thơ', 'Hải Phòng', 'Hà Nội'],
      correctIndex: 0,
      explanation: 'Đà Lạt nằm trên cao nguyên Lâm Viên ở độ cao khoảng 1.500 m nên khí hậu mát mẻ, ôn hòa quanh năm (~18°C), nổi tiếng về hoa, rau ôn đới và du lịch sinh thái.'
    },
    {
      id: 3,
      regionCode: 'tay-nguyen',
      visualType: 'map',
      highlightRegion: 'tay-nguyen',
      caption: 'Vùng đánh dấu trên bản đồ Việt Nam · Nguồn: Free-GIS-Data (2025)',
      question: 'Địa danh nào trên cao nguyên Đắk Lắk được mệnh danh là thủ phủ cà phê của Việt Nam?',
      options: ['Hải Phòng', 'Buôn Ma Thuột', 'Cần Thơ', 'Hà Nội'],
      correctIndex: 1,
      explanation: 'Buôn Ma Thuột nằm trên cao nguyên Đắk Lắk phủ đất bazan, khí hậu hai mùa mưa – khô rõ rệt, là thủ phủ cà phê Việt Nam.'
    },
    {
      id: 4,
      regionCode: 'dbsh',
      visualType: 'map',
      highlightRegion: 'dbsh',
      caption: 'Vùng đánh dấu trên bản đồ Việt Nam · Nguồn: Free-GIS-Data (2025)',
      question: 'Điểm khác biệt nổi bật nhất về khí hậu của Đồng bằng sông Hồng so với Đồng bằng sông Cửu Long là gì?',
      options: ['Có mùa đông lạnh', 'Nóng ẩm quanh năm', 'Không có mùa mưa', 'Khí hậu hoang mạc'],
      correctIndex: 0,
      explanation: 'Đồng bằng sông Hồng chịu ảnh hưởng trực tiếp của gió mùa Đông Bắc nên có một mùa đông lạnh rõ rệt.'
    },
    {
      id: 5,
      regionCode: 'dbsh',
      visualType: 'photo',
      photo: '../assets/images/regions/xahadongthanhphohaiphong.jpg',
      photoAlt: 'Cảnh quan vùng đồng bằng duyên hải Bắc Bộ',
      caption: 'Cảnh quan đồng bằng duyên hải · Học liệu GeoAtlas',
      question: 'Thành phố ven biển nào thuộc Đồng bằng sông Hồng nổi bật với cảng biển quốc tế và công nghiệp chế biến?',
      options: ['Đà Lạt', 'Buôn Ma Thuột', 'Hải Phòng', 'Cần Thơ'],
      correctIndex: 2,
      explanation: 'Hải Phòng nằm ở đồng bằng duyên hải Bắc Bộ, có khí hậu ven biển nhiệt đới ẩm, nổi bật với cảng biển quốc tế và công nghiệp chế biến.'
    },
    {
      id: 6,
      regionCode: 'dbsh',
      visualType: 'map',
      highlightRegion: 'dbsh',
      caption: 'Vùng đánh dấu trên bản đồ Việt Nam · Nguồn: Free-GIS-Data (2025)',
      question: 'Theo dữ liệu hành chính năm 2025 (Free-GIS-Data), địa phương nào có mật độ dân số cao nhất cả nước (khoảng 2.622 người/km²)?',
      options: ['Hà Nội', 'Lâm Đồng', 'Lai Châu', 'Điện Biên'],
      correctIndex: 0,
      explanation: 'Theo dữ liệu 2025 (TTXVN & Cục ĐĐBĐ), Hà Nội có mật độ dân số 2.621,6 người/km² (8.807.523 người trên 3.359,6 km²), cao nhất cả nước.'
    },
    {
      id: 7,
      regionCode: 'dbscl',
      visualType: 'map',
      highlightRegion: 'dbscl',
      caption: 'Vùng đánh dấu trên bản đồ Việt Nam · Nguồn: Free-GIS-Data (2025)',
      question: 'Thế mạnh nông nghiệp hàng đầu của vùng được đánh dấu ở phía Nam đất nước là gì?',
      options: ['Cây công nghiệp ôn đới', 'Trồng lúa gạo và nuôi trồng thủy sản', 'Khai thác than đá', 'Chăn nuôi gia súc lớn'],
      correctIndex: 1,
      explanation: 'Đồng bằng sông Cửu Long là vùng trọng điểm lương thực, cây ăn quả và thủy sản hàng đầu cả nước với mạng lưới sông ngòi chằng chịt.'
    },
    {
      id: 8,
      regionCode: 'dbscl',
      visualType: 'photo',
      photo: '../assets/images/regions/canh-dong-lua-tom-1780029866771703231720.webp',
      photoAlt: 'Cảnh quan đồng bằng sông nước Nam Bộ',
      caption: 'Cảnh quan vùng đồng bằng sông nước · Học liệu GeoAtlas',
      question: 'Đô thị trung tâm của Đồng bằng sông Cửu Long nằm trên đồng bằng phù sa sông Hậu là thành phố nào?',
      options: ['Cần Thơ', 'Hải Phòng', 'Buôn Ma Thuột', 'Đà Lạt'],
      correctIndex: 0,
      explanation: 'Cần Thơ (10.04°N, 105.74°E) nằm bên sông Hậu, khí hậu cận xích đạo nóng ẩm, là trung tâm kinh tế của Đồng bằng sông Cửu Long.'
    },
    {
      id: 9,
      regionCode: 'bien-dao',
      visualType: 'map',
      highlightRegion: null,
      caption: 'Bản đồ lãnh thổ Việt Nam kèm hai quần đảo · Nguồn: Free-GIS-Data (2025)',
      question: 'Trên bản đồ hành chính Việt Nam năm 2025, Quần đảo Hoàng Sa trực thuộc đơn vị hành chính cấp tỉnh/thành phố nào?',
      options: ['Thành phố Đà Nẵng', 'Tỉnh Quảng Ninh', 'Thành phố Hải Phòng', 'Tỉnh Cà Mau'],
      correctIndex: 0,
      explanation: 'Trong bộ dữ liệu hành chính Việt Nam (2025), Quần đảo Hoàng Sa thuộc địa giới quản lí của Thành phố Đà Nẵng.'
    },
    {
      id: 10,
      regionCode: 'bien-dao',
      visualType: 'map',
      highlightRegion: null,
      caption: 'Bản đồ lãnh thổ Việt Nam kèm hai quần đảo · Nguồn: Free-GIS-Data (2025)',
      question: 'Trên bản đồ hành chính Việt Nam năm 2025, Quần đảo Trường Sa trực thuộc tỉnh nào?',
      options: ['Tỉnh Khánh Hòa', 'Tỉnh Nghệ An', 'Tỉnh Hà Tĩnh', 'Tỉnh An Giang'],
      correctIndex: 0,
      explanation: 'Trong bộ dữ liệu hành chính Việt Nam (2025), Quần đảo Trường Sa thuộc địa giới quản lí của Tỉnh Khánh Hòa.'
    }
  ];

  document.addEventListener('DOMContentLoaded', async function () {
    const optionsBox = document.getElementById('quiz-options-list');
    if (!optionsBox) return;

    const topicFilter = document.getElementById('quiz-topic-filter');
    const restartBtn = document.getElementById('btn-quiz-restart');
    const progressEl = document.getElementById('quiz-progress');
    const progressFill = document.getElementById('quiz-progress-fill');
    const topicBadge = document.getElementById('quiz-topic-badge');
    const scoreLiveEl = document.getElementById('quiz-score-live');
    const qTextEl = document.getElementById('quiz-question-text');
    const mapWrap = document.getElementById('quiz-map-wrap');
    const mapCanvas = document.getElementById('quiz-map-canvas');
    const photoEl = document.getElementById('quiz-photo-el');
    const captionEl = document.getElementById('quiz-diagram-caption');
    const explainEl = document.getElementById('quiz-explanation');
    const checkBtn = document.getElementById('btn-quiz-check');
    const nextBtn = document.getElementById('btn-quiz-next');
    const quizCard = document.getElementById('quiz-card');
    const summaryCard = document.getElementById('quiz-summary');
    const finalText = document.getElementById('quiz-final-text');
    const breakdownList = document.getElementById('quiz-region-breakdown');
    const retryBtn = document.getElementById('btn-quiz-retry');
    const retryWrongBtn = document.getElementById('btn-quiz-retry-wrong');
    const historyList = document.getElementById('quiz-history-list');

    let vnMap = null;
    if (mapCanvas && window.VNMap) {
      vnMap = window.VNMap.create(mapCanvas, {
        allowProvinceToggle: false,
        showToolbar: false,
        showLegend: false,
        showSource: false,
        showKeyboardBar: false,
        interactiveRegions: false
      });
      try {
        await vnMap.load(false);
      } catch (e) {
        vnMap = null;
      }
    }

    let activeQuestions = [];
    let wrongQuestions = [];
    let perRegionStats = {};
    let currentIdx = 0;
    let selectedIdx = null;
    let score = 0;
    let checked = false;

    function renderHistory() {
      if (!historyList) return;
      const store = window.GeoStore.getStore();
      const curUser = window.GeoAuth ? window.GeoAuth.getCurrentUser() : { id: 1 };
      const results = (store.quizResults || [])
        .filter(function (r) {
          return r.userId ? String(r.userId) === String(curUser.id) : String(curUser.id) === '1';
        })
        .slice().reverse().slice(0, 8);
      historyList.innerHTML = '';

      if (results.length === 0) {
        const li = document.createElement('li');
        li.style.fontSize = '0.875rem';
        li.style.color = 'var(--color-muted)';
        li.textContent = 'Chưa có lượt làm Quiz nào. Hoàn thành 1 lượt để lưu lịch sử tại đây.';
        historyList.appendChild(li);
        return;
      }

      results.forEach(function (r) {
        const li = document.createElement('li');
        li.className = 'stu-history-item';
        const dateStr = r.completedAt ? new Date(r.completedAt).toLocaleString('vi-VN') : '';
        const topicStr = r.topic && TOPIC_NAMES[r.topic] ? TOPIC_NAMES[r.topic] : 'Tất cả chủ đề';
        li.innerHTML =
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
            '<strong>' + r.score + ' / ' + r.total + ' câu đúng</strong>' +
            '<span class="stu-badge stu-badge--success">' + Math.round((r.score / Math.max(1, r.total)) * 100) + '%</span>' +
          '</div>' +
          '<div style="color:var(--color-muted); margin-top:4px;">' +
            window.GeoUI.escapeHtml(topicStr) + (dateStr ? ' · ' + window.GeoUI.escapeHtml(dateStr) : '') +
          '</div>';
        historyList.appendChild(li);
      });
    }

    function startQuiz(customList) {
      const topic = topicFilter ? topicFilter.value : 'all';
      if (Array.isArray(customList) && customList.length > 0) {
        activeQuestions = customList.slice();
      } else {
        activeQuestions = topic === 'all'
          ? VERIFIED_BANK.slice()
          : VERIFIED_BANK.filter(function (q) { return q.regionCode === topic; });
      }

      wrongQuestions = [];
      perRegionStats = {};
      currentIdx = 0;
      score = 0;
      checked = false;
      selectedIdx = null;

      summaryCard.classList.add('hidden');
      quizCard.classList.remove('hidden');

      if (activeQuestions.length === 0) {
        qTextEl.textContent = 'Chưa có câu hỏi cho chủ đề này.';
        optionsBox.innerHTML = '';
        checkBtn.disabled = true;
        return;
      }
      renderQuestion();
    }

    function renderQuestion() {
      const q = activeQuestions[currentIdx];
      selectedIdx = null;
      checked = false;

      progressEl.textContent = 'Câu ' + (currentIdx + 1) + ' / ' + activeQuestions.length;
      if (progressFill) {
        progressFill.style.width = Math.round(((currentIdx + 1) / activeQuestions.length) * 100) + '%';
      }
      if (topicBadge) {
        topicBadge.textContent = TOPIC_NAMES[q.regionCode] || 'Địa lí Việt Nam';
      }
      scoreLiveEl.textContent = 'Điểm: ' + score;
      qTextEl.textContent = q.question;
      captionEl.textContent = q.caption;

      if (q.visualType === 'photo' && q.photo) {
        if (mapWrap) mapWrap.classList.add('hidden');
        if (photoEl) {
          photoEl.src = q.photo;
          photoEl.alt = q.photoAlt || 'Ảnh minh họa câu hỏi Địa lí';
          photoEl.classList.remove('hidden');
        }
      } else {
        if (photoEl) photoEl.classList.add('hidden');
        if (mapWrap) mapWrap.classList.remove('hidden');
        if (vnMap) {
          setTimeout(function () {
            vnMap.invalidateSize();
            if (q.highlightRegion) {
              vnMap.selectRegion(q.highlightRegion, { zoom: true, notify: false });
            } else {
              vnMap.resetView();
            }
          }, 60);
        }
      }

      explainEl.classList.add('hidden');
      explainEl.classList.remove('is-wrong');
      explainEl.textContent = '';
      checkBtn.disabled = true;
      checkBtn.classList.remove('hidden');
      nextBtn.classList.add('hidden');

      optionsBox.innerHTML = '';
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach(function (optText, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option';
        btn.dataset.optIndex = String(idx);
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = letters[idx] + '. ' + optText;
        optionsBox.appendChild(btn);
      });
    }

    optionsBox.addEventListener('click', function (e) {
      if (checked) return;
      const btn = e.target.closest('button[data-opt-index]');
      if (!btn) return;

      selectedIdx = Number(btn.dataset.optIndex);
      optionsBox.querySelectorAll('.quiz-option').forEach(function (el) {
        el.classList.remove('is-selected');
        el.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', 'true');
      checkBtn.disabled = false;
    });

    checkBtn.addEventListener('click', function () {
      if (selectedIdx === null || checked) return;
      checked = true;
      const q = activeQuestions[currentIdx];
      const isRight = selectedIdx === q.correctIndex;

      if (!perRegionStats[q.regionCode]) {
        perRegionStats[q.regionCode] = { right: 0, total: 0 };
      }
      perRegionStats[q.regionCode].total += 1;

      if (isRight) {
        score += 1;
        perRegionStats[q.regionCode].right += 1;
      } else {
        wrongQuestions.push(q);
      }

      scoreLiveEl.textContent = 'Điểm: ' + score;
      optionsBox.querySelectorAll('.quiz-option').forEach(function (el) {
        const idx = Number(el.dataset.optIndex);
        el.disabled = true;
        if (idx === q.correctIndex) el.classList.add('is-correct');
        else if (idx === selectedIdx) el.classList.add('is-wrong');
      });

      explainEl.classList.remove('hidden');
      explainEl.classList.toggle('is-wrong', !isRight);
      explainEl.textContent = (isRight ? 'Chính xác! ' : 'Chưa đúng. ') + 'Giải thích: ' + q.explanation;

      checkBtn.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = currentIdx < activeQuestions.length - 1 ? 'Câu tiếp theo →' : 'Hoàn thành & Lưu điểm';
    });

    nextBtn.addEventListener('click', function () {
      if (currentIdx < activeQuestions.length - 1) {
        currentIdx += 1;
        renderQuestion();
      } else {
        const curUser = window.GeoAuth ? window.GeoAuth.getCurrentUser() : { id: 1 };
        const record = {
          id: Date.now(),
          userId: curUser.id,
          topic: topicFilter ? topicFilter.value : 'all',
          score: score,
          total: activeQuestions.length,
          breakdown: perRegionStats,
          completedAt: new Date().toISOString()
        };
        const currentStore = window.GeoStore.getStore();
        currentStore.quizResults.push(record);
        window.GeoStore.saveStore(currentStore);
        window.GeoStore.syncToApi('quizResults', 'POST', record);

        quizCard.classList.add('hidden');
        summaryCard.classList.remove('hidden');
        finalText.textContent = 'Bạn trả lời đúng ' + score + ' / ' + activeQuestions.length + ' câu (' + Math.round((score / activeQuestions.length) * 100) + '%)';

        if (breakdownList) {
          breakdownList.innerHTML = '';
          Object.keys(perRegionStats).forEach(function (code) {
            const st = perRegionStats[code];
            const li = document.createElement('li');
            li.className = 'stu-breakdown-row';
            li.innerHTML =
              '<strong>' + window.GeoUI.escapeHtml(TOPIC_NAMES[code] || code) + '</strong>' +
              '<span>' + st.right + ' / ' + st.total + ' câu đúng</span>';
            breakdownList.appendChild(li);
          });
        }

        if (retryWrongBtn) {
          if (wrongQuestions.length > 0) {
            retryWrongBtn.textContent = 'Làm lại ' + wrongQuestions.length + ' câu sai';
            retryWrongBtn.classList.remove('hidden');
          } else {
            retryWrongBtn.classList.add('hidden');
          }
        }

        renderHistory();
        window.GeoUI.showToast('Đã lưu kết quả Quiz vào lịch sử!', 'success');
      }
    });

    if (retryBtn) {
      retryBtn.addEventListener('click', function () { startQuiz(); });
    }
    if (retryWrongBtn) {
      retryWrongBtn.addEventListener('click', function () {
        if (wrongQuestions.length > 0) startQuiz(wrongQuestions);
      });
    }
    if (restartBtn) {
      restartBtn.addEventListener('click', function () { startQuiz(); });
    }
    if (topicFilter) {
      topicFilter.addEventListener('change', function () { startQuiz(); });
    }

    renderHistory();
    startQuiz();
  });
})();
