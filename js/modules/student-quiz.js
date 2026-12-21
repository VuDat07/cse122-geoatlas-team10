/* ==========================================================================
   GeoAtlas — Quiz ôn tập Địa lý có hình ảnh (TASK-09)
   Phụ trách: Lợi (SV1)
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const optionsBox = document.getElementById('quiz-options-list');
    if (!optionsBox) return;

    const store = window.GeoStore.getStore();
    const questions = store.quizQuestions || [];

    const progressEl = document.getElementById('quiz-progress');
    const scoreLiveEl = document.getElementById('quiz-score-live');
    const qTextEl = document.getElementById('quiz-question-text');
    const captionEl = document.getElementById('quiz-diagram-caption');
    const explainEl = document.getElementById('quiz-explanation');
    const checkBtn = document.getElementById('btn-quiz-check');
    const nextBtn = document.getElementById('btn-quiz-next');
    const quizCard = document.getElementById('quiz-card');
    const summaryCard = document.getElementById('quiz-summary');
    const finalText = document.getElementById('quiz-final-text');
    const retryBtn = document.getElementById('btn-quiz-retry');

    let currentIdx = 0;
    let selectedIdx = null;
    let score = 0;
    let checked = false;

    function renderQuestion() {
      const q = questions[currentIdx];
      selectedIdx = null;
      checked = false;

      progressEl.textContent = 'Câu ' + (currentIdx + 1) + ' / ' + questions.length;
      scoreLiveEl.textContent = 'Điểm: ' + score;
      qTextEl.textContent = q.question;
      captionEl.textContent = q.diagramLabel;

      explainEl.classList.add('hidden');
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
      });
      btn.classList.add('is-selected');
      checkBtn.disabled = false;
    });

    checkBtn.addEventListener('click', function () {
      if (selectedIdx === null || checked) return;
      checked = true;
      const q = questions[currentIdx];
      const isRight = selectedIdx === q.correctIndex;
      if (isRight) score += 1;

      scoreLiveEl.textContent = 'Điểm: ' + score;
      optionsBox.querySelectorAll('.quiz-option').forEach(function (el) {
        const idx = Number(el.dataset.optIndex);
        if (idx === q.correctIndex) el.classList.add('is-correct');
        else if (idx === selectedIdx) el.classList.add('is-wrong');
      });

      explainEl.classList.remove('hidden');
      explainEl.style.borderColor = isRight ? 'var(--color-success)' : 'var(--color-danger)';
      explainEl.textContent = (isRight ? 'Chính xác! ' : 'Chưa đúng. ') + 'Giải thích: ' + q.explanation;

      checkBtn.classList.add('hidden');
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = currentIdx < questions.length - 1 ? 'Câu tiếp theo →' : 'Hoàn thành & Lưu điểm';
    });

    nextBtn.addEventListener('click', function () {
      if (currentIdx < questions.length - 1) {
        currentIdx += 1;
        renderQuestion();
      } else {
        const currentStore = window.GeoStore.getStore();
        currentStore.quizResults.push({
          id: Date.now(),
          score: score,
          total: questions.length,
          completedAt: new Date().toISOString()
        });
        window.GeoStore.saveStore(currentStore);

        quizCard.classList.add('hidden');
        summaryCard.classList.remove('hidden');
        finalText.textContent = 'Bạn trả lời đúng ' + score + ' / ' + questions.length + ' câu!';
        window.GeoUI.showToast('Đã lưu kết quả Quiz vào hệ thống!', 'success');
      }
    });

    retryBtn.addEventListener('click', function () {
      currentIdx = 0;
      score = 0;
      summaryCard.classList.add('hidden');
      quizCard.classList.remove('hidden');
      renderQuestion();
    });

    if (questions.length > 0) renderQuestion();
  });
})();
