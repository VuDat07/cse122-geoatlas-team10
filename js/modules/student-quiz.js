/* ==========================================================================
   GeoAtlas — Quiz ôn tập Địa lí 12 kết nối trực tiếp Giáo trình (3 chương)
   Đọc dữ liệu bài học từ assets/data/curriculum.json, lọc theo Chương 1/2/3,
   gắn nguồn từng bài học kèm liên kết đọc lại trong Giáo trình, hỗ trợ bản đồ
   tô sáng vùng (VNMap), giải thích ngay, làm lại câu sai & lưu lịch sử.
   ========================================================================== */

(function () {
  'use strict';

  const CURRICULUM_URL = '../assets/data/curriculum.json';

  const CHAPTER_LABELS = {
    ch1: 'Chương 1: Địa lí tự nhiên (Bài 1 – 6)',
    ch2: 'Chương 2: Địa lí dân cư (Bài 7 – 10)',
    ch3: 'Chương 3: Địa lí các vùng KT-XH (Bài 11 – 21)'
  };

  /* 12 câu hỏi trích 100% từ nội dung thật trong assets/data/curriculum.json (SGK Địa lí 12, tái bản 2026) */
  const CURRICULUM_QUIZ_BANK = [
    // --- CHƯƠNG 1: ĐỊA LÍ TỰ NHIÊN (BÀI 1 – 6) ---
    {
      id: 1,
      chapterId: 'ch1',
      lessonNumber: 1,
      visualType: 'map',
      highlightRegion: null,
      caption: 'Bản đồ phạm vi lãnh thổ Việt Nam · Giáo trình Chương 1, Bài 1 (tr.5)',
      question: 'Điểm cực Bắc (23°23\'B) và điểm cực Nam (8°34\'B) trên phần đất liền Việt Nam lần lượt thuộc hai địa phương nào?',
      options: [
        'Lũng Cú (Tuyên Quang) và Đất Mũi (Cà Mau)',
        'Sín Thầu (Điện Biên) và Đại Lãnh (Khánh Hòa)',
        'Lào Cai và Cần Thơ',
        'Cao Bằng và An Giang'
      ],
      correctIndex: 0,
      explanation: 'Theo Bài 1 (SGK Địa lí 12, tr.5), phần đất liền Việt Nam kéo dài từ 23°23\'B tại Lũng Cú (Tuyên Quang) đến 8°34\'B tại Đất Mũi (Cà Mau).'
    },
    {
      id: 2,
      chapterId: 'ch1',
      lessonNumber: 2,
      visualType: 'map',
      highlightRegion: 'dbsh',
      caption: 'Khí hậu nhiệt đới ẩm gió mùa · Giáo trình Chương 1, Bài 2 (tr.10)',
      question: 'Trong khí hậu nhiệt đới ẩm gió mùa của Việt Nam, lượng mưa trung bình năm phổ biến và độ ẩm không khí đạt mức nào?',
      options: [
        '500 – 800 mm/năm, độ ẩm dưới 60%',
        '1.500 – 2.000 mm/năm, độ ẩm trên 80%',
        '800 – 1.000 mm/năm, độ ẩm khoảng 65%',
        'Dưới 500 mm/năm, độ ẩm dưới 50%'
      ],
      correctIndex: 1,
      explanation: 'Theo Bài 2 (tr.10), khí hậu nước ta có lượng mưa lớn 1.500–2.000 mm/năm (vùng núi cao, sườn đón gió đạt 3.500–4.000 mm/năm) và độ ẩm không khí trên 80%.'
    },
    {
      id: 3,
      chapterId: 'ch1',
      lessonNumber: 3,
      visualType: 'map',
      highlightRegion: 'btb',
      caption: 'Ranh giới phân hoá thiên nhiên Bắc – Nam · Giáo trình Chương 1, Bài 3 (tr.17)',
      question: 'Dãy núi nào là ranh giới tự nhiên chủ yếu tạo nên sự phân hoá khí hậu giữa phần lãnh thổ phía Bắc và phía Nam (từ vĩ tuyến 16°B)?',
      options: ['Dãy Hoàng Liên Sơn', 'Dãy Bạch Mã', 'Dãy Đông Triều', 'Dãy Ngân Sơn'],
      correctIndex: 1,
      explanation: 'Theo Bài 3 (tr.17), dãy Bạch Mã là ranh giới phân hoá Bắc – Nam: phía Bắc có mùa đông lạnh, phía Nam có khí hậu cận xích đạo nóng quanh năm với hai mùa mưa – khô rõ rệt.'
    },
    {
      id: 4,
      chapterId: 'ch1',
      lessonNumber: 5,
      visualType: 'photo',
      photo: '../assets/images/regions/nui-lua-co-dai-o-tay-nguyen.jpg',
      photoAlt: 'Cảnh quan tài nguyên rừng và đất Việt Nam',
      caption: 'Tài nguyên thiên nhiên và bảo vệ môi trường · Giáo trình Chương 1, Bài 5 (tr.28–29)',
      question: 'Theo số liệu năm 2024 trong Bài 5, tổng diện tích rừng của Việt Nam đạt khoảng bao nhiêu triệu ha?',
      options: ['10,1 triệu ha', '14,9 triệu ha', '20,5 triệu ha', '8,4 triệu ha'],
      correctIndex: 1,
      explanation: 'Theo Bài 5 (tr.29), tổng diện tích rừng tăng từ 14,3 triệu ha (1943) lên 14,9 triệu ha năm 2024 (gồm 10,1 triệu ha rừng tự nhiên và 4,8 triệu ha rừng trồng).'
    },

    // --- CHƯƠNG 2: ĐỊA LÍ DÂN CƯ (BÀI 7 – 10) ---
    {
      id: 5,
      chapterId: 'ch2',
      lessonNumber: 7,
      visualType: 'map',
      highlightRegion: null,
      caption: 'Quy mô dân số Việt Nam năm 2024 · Giáo trình Chương 2, Bài 7 (tr.34)',
      question: 'Theo số liệu năm 2024 trong Bài 7, dân số Việt Nam đạt khoảng bao nhiêu triệu người?',
      options: ['85,3 triệu người', '92,5 triệu người', '101,3 triệu người', '115,0 triệu người'],
      correctIndex: 2,
      explanation: 'Theo Bài 7 (tr.34), năm 2024 dân số Việt Nam đạt 101,3 triệu người, đứng thứ 3 Đông Nam Á và thứ 16 thế giới, với 54 dân tộc anh em.'
    },
    {
      id: 6,
      chapterId: 'ch2',
      lessonNumber: 8,
      visualType: 'map',
      highlightRegion: 'dbsh',
      caption: 'Chất lượng lao động theo vùng (2024) · Giáo trình Chương 2, Bài 8 (tr.39–40)',
      question: 'Năm 2024, vùng nào có tỉ lệ lao động đã qua đào tạo từ sơ cấp trở lên cao nhất cả nước (đạt 39,2%)?',
      options: [
        'Đồng bằng sông Hồng',
        'Đồng bằng sông Cửu Long',
        'Trung du và miền núi phía Bắc',
        'Bắc Trung Bộ'
      ],
      correctIndex: 0,
      explanation: 'Theo Bài 8 (tr.40), tỉ lệ lao động đã qua đào tạo cả nước đạt 28,4% năm 2024, trong đó Đồng bằng sông Hồng cao nhất cả nước (39,2%).'
    },
    {
      id: 7,
      chapterId: 'ch2',
      lessonNumber: 9,
      visualType: 'photo',
      photo: '../assets/images/regions/dong-bang-bac-bo-1536x102420250313101227.jpg',
      photoAlt: 'Cảnh quan đồng bằng sông Hồng gắn với lịch sử đô thị hoá',
      caption: 'Quá trình đô thị hoá Việt Nam · Giáo trình Chương 2, Bài 9 (tr.43)',
      question: 'Đô thị đầu tiên được ghi nhận trong lịch sử Việt Nam (thế kỉ III trước Công nguyên) là đô thị nào?',
      options: ['Phố Hiến', 'Hội An', 'Thành Cổ Loa', 'Thăng Long'],
      correctIndex: 2,
      explanation: 'Theo Bài 9 (tr.43), đô thị đầu tiên ở nước ta là Thành Cổ Loa (thế kỉ III TCN); đến năm 2024 số dân thành thị đạt 39,0 triệu người (tỉ lệ 38,5%).'
    },

    // --- CHƯƠNG 3: ĐỊA LÍ CÁC VÙNG KINH TẾ - XÃ HỘI (BÀI 11 – 21) ---
    {
      id: 8,
      chapterId: 'ch3',
      lessonNumber: 11,
      visualType: 'photo',
      photo: '../assets/images/regions/hoang-su-phi-tdmnpb.jpg',
      photoAlt: 'Cảnh quan vùng núi phía Bắc',
      caption: 'Vùng kinh tế – xã hội phía Bắc · Giáo trình Chương 3, Bài 11 (tr.103)',
      question: 'Vùng kinh tế – xã hội nào là vùng duy nhất ở Việt Nam không giáp biển?',
      options: [
        'Bắc Trung Bộ',
        'Trung du và miền núi phía Bắc',
        'Đông Nam Bộ',
        'Đồng bằng sông Hồng'
      ],
      correctIndex: 1,
      explanation: 'Theo Bài 11 (tr.103), Trung du và miền núi phía Bắc là vùng duy nhất không giáp biển, tiếp giáp Trung Quốc và Lào, có mật độ dân số thấp nhất cả nước (136 người/km², 2024).'
    },
    {
      id: 9,
      chapterId: 'ch3',
      lessonNumber: 14,
      visualType: 'map',
      highlightRegion: 'btb',
      caption: 'Vùng đánh dấu trên bản đồ · Giáo trình Chương 3, Bài 14 (tr.119)',
      question: 'Địa hình phân hoá rõ từ tây sang đông (đồi núi – gò đồi – đồng bằng – biển, đảo) tạo cơ sở cho Bắc Trung Bộ phát triển cơ cấu nào?',
      options: [
        'Chuyên canh cây công nghiệp ôn đới',
        'Cơ cấu nông – lâm – ngư nghiệp kết hợp',
        'Khai thác dầu khí ngoài khơi quy mô lớn',
        'Chăn nuôi du mục trên thảo nguyên'
      ],
      correctIndex: 1,
      explanation: 'Theo Bài 14 (tr.119), sự phân hoá địa hình tây – đông ở Bắc Trung Bộ tạo điều kiện hình thành cơ cấu kinh tế nông – lâm – ngư nghiệp kết hợp.'
    },
    {
      id: 10,
      chapterId: 'ch3',
      lessonNumber: 15,
      visualType: 'map',
      highlightRegion: 'tay-nguyen',
      caption: 'Không gian cao nguyên và duyên hải · Giáo trình Chương 3, Bài 15 (tr.129)',
      question: 'Theo SGK Địa lí 12 (tái bản 2026), vùng nào có diện tích lớn nhất cả nước (99.200 km²)?',
      options: [
        'Đồng bằng sông Hồng',
        'Đông Nam Bộ',
        'Duyên hải Nam Trung Bộ và Tây Nguyên',
        'Đồng bằng sông Cửu Long'
      ],
      correctIndex: 2,
      explanation: 'Theo Bài 15 (tr.129), Duyên hải Nam Trung Bộ và Tây Nguyên gồm 6 tỉnh/thành (Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng) với diện tích 99.200 km² — lớn nhất nước.'
    },
    {
      id: 11,
      chapterId: 'ch3',
      lessonNumber: 17,
      visualType: 'map',
      highlightRegion: 'dnb',
      caption: 'Vùng đánh dấu ở phía Nam · Giáo trình Chương 3, Bài 17 (tr.142)',
      question: 'Vùng nào có tỉ lệ dân thành thị cao nhất cả nước (62,8% năm 2024), gồm TP. Hồ Chí Minh, Đồng Nai và Tây Ninh?',
      options: [
        'Đông Nam Bộ',
        'Đồng bằng sông Cửu Long',
        'Bắc Trung Bộ',
        'Trung du và miền núi phía Bắc'
      ],
      correctIndex: 0,
      explanation: 'Theo Bài 17 (tr.142), Đông Nam Bộ có tỉ lệ đô thị hoá cao nhất cả nước (62,8%), là đầu mối giao thông và vùng kinh tế năng động hàng đầu phía Nam.'
    },
    {
      id: 12,
      chapterId: 'ch3',
      lessonNumber: 20,
      visualType: 'map',
      highlightRegion: null,
      caption: 'Bản đồ Biển Đông và hai quần đảo · Giáo trình Chương 3, Bài 20 (tr.163)',
      question: 'Theo Bài 20 (tr.163), quần đảo Hoàng Sa và quần đảo Trường Sa của Việt Nam lần lượt trực thuộc hai địa phương nào?',
      options: [
        'TP. Hải Phòng và tỉnh Quảng Ninh',
        'TP. Đà Nẵng và tỉnh Khánh Hòa',
        'Tỉnh Quảng Trị và tỉnh Cà Mau',
        'Tỉnh Nghệ An và tỉnh An Giang'
      ],
      correctIndex: 1,
      explanation: 'Theo Bài 20 (tr.163), vùng biển Việt Nam rộng khoảng 1 triệu km² với đường bờ biển dài ~3.260 km, cùng quần đảo Hoàng Sa (TP. Đà Nẵng) và quần đảo Trường Sa (tỉnh Khánh Hòa).'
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
    const lessonRefEl = document.getElementById('quiz-lesson-ref');
    const lessonLinkEl = document.getElementById('quiz-lesson-link');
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

    // Tải trực tiếp curriculum.json để gắn chính xác tên chương & bài học vào từng câu Quiz
    const lessonsByNumber = {};
    const chaptersById = {};
    try {
      const res = await fetch(CURRICULUM_URL);
      if (res.ok) {
        const curData = await res.json();
        (curData.chapters || []).forEach(function (ch) {
          chaptersById[ch.id] = ch;
          (ch.lessons || []).forEach(function (l) {
            lessonsByNumber[l.number] = { chapter: ch, lesson: l };
          });
        });
      }
    } catch (e) {}

    // Đọc query ?chapter=ch1|ch2|ch3 nếu học sinh đi từ Giáo trình hoặc Bài tập sang
    const params = new URLSearchParams(window.location.search);
    const paramChapter = params.get('chapter');
    if (topicFilter && paramChapter && ['ch1', 'ch2', 'ch3'].indexOf(paramChapter) !== -1) {
      topicFilter.value = paramChapter;
    }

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
    let perChapterStats = {};
    let currentIdx = 0;
    let selectedIdx = null;
    let score = 0;
    let checked = false;

    function getChapterLabel(code) {
      if (chaptersById[code]) {
        return 'Chương ' + chaptersById[code].number + ': ' + chaptersById[code].title;
      }
      return CHAPTER_LABELS[code] || 'Tất cả 3 chương';
    }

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
        const topicStr = (r.topic && r.topic !== 'all') ? getChapterLabel(r.topic) : 'Tất cả 3 chương';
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
          ? CURRICULUM_QUIZ_BANK.slice()
          : CURRICULUM_QUIZ_BANK.filter(function (q) { return q.chapterId === topic; });
      }

      wrongQuestions = [];
      perChapterStats = {};
      currentIdx = 0;
      score = 0;
      checked = false;
      selectedIdx = null;

      summaryCard.classList.add('hidden');
      quizCard.classList.remove('hidden');

      if (activeQuestions.length === 0) {
        qTextEl.textContent = 'Chưa có câu hỏi cho chương này.';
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

      const meta = lessonsByNumber[q.lessonNumber];
      const chNum = meta ? meta.chapter.number : q.chapterId.replace('ch', '');
      const lessonTitle = meta ? meta.lesson.title : '';
      const pageNum = meta ? meta.lesson.page : null;

      progressEl.textContent = 'Câu ' + (currentIdx + 1) + ' / ' + activeQuestions.length;
      if (progressFill) {
        progressFill.style.width = Math.round(((currentIdx + 1) / activeQuestions.length) * 100) + '%';
      }
      if (topicBadge) {
        topicBadge.textContent = 'Chương ' + chNum + ' · Bài ' + q.lessonNumber + (pageNum ? ' (tr.' + pageNum + ')' : '');
      }
      if (lessonRefEl) {
        lessonRefEl.textContent = lessonTitle
          ? ('Bài ' + q.lessonNumber + ': ' + lessonTitle)
          : ('Chương ' + chNum + ' · Bài ' + q.lessonNumber);
      }
      if (lessonLinkEl) {
        lessonLinkEl.href = 'student-dashboard.html?chapter=' + encodeURIComponent(q.chapterId) + '&lesson=' + q.lessonNumber + '#giao-trinh';
        lessonLinkEl.textContent = 'Đọc lại Bài ' + q.lessonNumber + ' trong Giáo trình →';
      }

      scoreLiveEl.textContent = 'Điểm: ' + score;
      qTextEl.textContent = q.question;
      captionEl.textContent = q.caption;

      if (q.visualType === 'photo' && q.photo) {
        if (mapWrap) mapWrap.classList.add('hidden');
        if (photoEl) {
          photoEl.src = q.photo;
          photoEl.alt = q.photoAlt || 'Ảnh minh họa bài học Địa lí';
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

      if (!perChapterStats[q.chapterId]) {
        perChapterStats[q.chapterId] = { right: 0, total: 0 };
      }
      perChapterStats[q.chapterId].total += 1;

      if (isRight) {
        score += 1;
        perChapterStats[q.chapterId].right += 1;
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
          breakdown: perChapterStats,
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
          Object.keys(perChapterStats).forEach(function (code) {
            const st = perChapterStats[code];
            const li = document.createElement('li');
            li.className = 'stu-breakdown-row';
            li.innerHTML =
              '<strong>' + window.GeoUI.escapeHtml(getChapterLabel(code)) + '</strong>' +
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

    if (retryBtn) retryBtn.addEventListener('click', function () { startQuiz(); });
    if (retryWrongBtn) {
      retryWrongBtn.addEventListener('click', function () {
        if (wrongQuestions.length > 0) startQuiz(wrongQuestions);
      });
    }
    if (restartBtn) restartBtn.addEventListener('click', function () { startQuiz(); });
    if (topicFilter) topicFilter.addEventListener('change', function () { startQuiz(); });

    renderHistory();
    startQuiz();
  });
})();
