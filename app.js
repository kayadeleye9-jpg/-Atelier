(function () {
  'use strict';

  const STORAGE_KEY = 'atelier_study_state_v1';
  const DAILY_GOAL_XP = 100;

  const TRACKS = {
    aws: window.AWS_DATA,
    french: window.FRENCH_DATA
  };

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      theme: 'light',
      streak: 0,
      lastStudyDate: null,
      dailyXp: 0,
      dailyXpDate: todayKey(),
      cards: {}, // cardId -> { dueAt: timestamp, reps: number, intervalMin: number, mastered: boolean }
      quizStats: { answered: 0, correct: 0 }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const state = { ...defaultState(), ...parsed };
      if (state.dailyXpDate !== todayKey()) {
        state.dailyXp = 0;
        state.dailyXpDate = todayKey();
      }
      return state;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  let state = loadState();
  let currentView = 'dashboard';
  let currentTrackId = 'aws';
  let currentMode = 'flashcards';
  let currentCategory = 'All';
  let forceReviewAll = false;

  // Flashcard session state
  let activeCard = null;
  let isFlipped = false;

  // Quiz session state
  let quizPool = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizLocked = false;

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    $('#theme-icon').textContent = state.theme === 'dark' ? '☀' : '☾';
    $('#theme-label').textContent = state.theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  $('#theme-toggle').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  });

  // XP & Streak
  function addXp(amount) {
    const today = todayKey();
    if (state.dailyXpDate !== today) {
      state.dailyXp = 0;
      state.dailyXpDate = today;
    }
    if (state.lastStudyDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      state.streak = state.lastStudyDate === yKey ? state.streak + 1 : 1;
      state.lastStudyDate = today;
    }
    state.dailyXp += amount;
    saveState();
    renderGlobalStats();
  }

  function isCardDue(cardId) {
    const rec = state.cards[cardId];
    if (!rec) return true;
    return Date.now() >= rec.dueAt;
  }

  function getTrackMetrics(trackId) {
    const track = TRACKS[trackId];
    const total = track.flashcards.length;
    let due = 0;
    let mastered = 0;
    let reviewed = 0;

    track.flashcards.forEach((c) => {
      const rec = state.cards[c.id];
      if (rec) {
        reviewed++;
        if (rec.mastered) mastered++;
      }
      if (isCardDue(c.id)) due++;
    });

    const masteryPct = total ? Math.round((mastered / total) * 100) : 0;
    return { total, due, mastered, reviewed, masteryPct };
  }

  function renderGlobalStats() {
    const aws = getTrackMetrics('aws');
    const fr = getTrackMetrics('french');

    $('#nav-aws-due').textContent = aws.due;
    $('#nav-fr-due').textContent = fr.due;
    $('#sidebar-streak').textContent = `${state.streak} ${state.streak === 1 ? 'day' : 'days'}`;
    $('#sidebar-xp').textContent = `${state.dailyXp} / ${DAILY_GOAL_XP}`;
    const pct = Math.min(100, Math.round((state.dailyXp / DAILY_GOAL_XP) * 100));
    $('#sidebar-xp-bar').style.width = `${pct}%`;

    // Dashboard
    $('#dash-xp').textContent = `${state.dailyXp} / ${DAILY_GOAL_XP} XP`;
    $('#dash-goal-status').textContent =
      state.dailyXp >= DAILY_GOAL_XP ? 'Daily goal reached!' : `${DAILY_GOAL_XP - state.dailyXp} XP left for today's goal`;
    $('#dash-streak').textContent = `${state.streak} ${state.streak === 1 ? 'day' : 'days'}`;

    $('#dash-aws-mastery').textContent = `${aws.masteryPct}%`;
    $('#dash-aws-meta').textContent = `${aws.mastered} of ${aws.total} cards mastered`;
    $('#dash-aws-due').textContent = `${aws.due} due`;

    $('#dash-fr-mastery').textContent = `${fr.masteryPct}%`;
    $('#dash-fr-meta').textContent = `${fr.mastered} of ${fr.total} cards mastered`;
    $('#dash-fr-due').textContent = `${fr.due} due`;

    renderDomainBars('aws', '#dash-aws-domains');
    renderDomainBars('french', '#dash-fr-domains');
  }

  function renderDomainBars(trackId, containerSel) {
    const track = TRACKS[trackId];
    const container = $(containerSel);
    container.innerHTML = '';

    track.categories.forEach((cat) => {
      const cards = track.flashcards.filter((c) => c.category === cat);
      const mastered = cards.filter((c) => state.cards[c.id]?.mastered).length;
      const pct = cards.length ? Math.round((mastered / cards.length) * 100) : 0;

      const row = document.createElement('div');
      row.className = 'domain-row';
      row.innerHTML = `
        <div class="domain-row-top">
          <span>${cat}</span>
          <span>${mastered}/${cards.length}</span>
        </div>
        <div class="domain-bar-track">
          <div class="domain-bar-fill" style="width: ${pct}%"></div>
        </div>
      `;
      container.appendChild(row);
    });
  }

  // Navigation
  function switchView(view, trackId = currentTrackId, mode = currentMode) {
    currentView = view;
    $$('.nav-item').forEach((btn) => {
      const isMatch =
        (view === 'dashboard' && btn.dataset.view === 'dashboard') ||
        (view === 'study' && btn.dataset.view === trackId);
      btn.classList.toggle('active', isMatch);
    });

    $('#view-dashboard').classList.toggle('active', view === 'dashboard');
    $('#view-study').classList.toggle('active', view === 'study');

    if (view === 'study') {
      currentTrackId = trackId;
      currentCategory = 'All';
      forceReviewAll = false;
      setStudyMode(mode);
      renderStudyHeader();
      renderCategoryChips();
      if (mode === 'flashcards') loadNextFlashcard();
      if (mode === 'quiz') startQuiz();
      if (mode === 'reference') renderReference();
    } else {
      renderGlobalStats();
    }
  }

  $$('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.view;
      if (v === 'dashboard') switchView('dashboard');
      else switchView('study', v, 'flashcards');
    });
  });

  $$('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView('study', btn.dataset.jump, btn.dataset.mode || 'flashcards');
    });
  });

  $$('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode;
      setStudyMode(mode);
      if (mode === 'flashcards') loadNextFlashcard();
      if (mode === 'quiz') startQuiz();
      if (mode === 'reference') renderReference();
    });
  });

  function setStudyMode(mode) {
    currentMode = mode;
    $$('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    $$('.study-mode').forEach((m) => m.classList.toggle('active', m.id === `mode-${mode}`));
    $('#study-filters').classList.toggle('hidden', mode === 'reference');
  }

  function renderStudyHeader() {
    const track = TRACKS[currentTrackId];
    $('#study-breadcrumb').textContent = track.breadcrumb;
    $('#study-title').textContent = track.title;
  }

  function renderCategoryChips() {
    const track = TRACKS[currentTrackId];
    const wrap = $('#category-chips');
    wrap.innerHTML = '';

    const cats = ['All', ...track.categories];
    cats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.className = `chip ${currentCategory === cat ? 'active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        currentCategory = cat;
        forceReviewAll = false;
        renderCategoryChips();
        if (currentMode === 'flashcards') loadNextFlashcard();
        if (currentMode === 'quiz') startQuiz();
      });
      wrap.appendChild(btn);
    });
  }

  // Flashcards
  function getFilteredFlashcards() {
    const all = TRACKS[currentTrackId].flashcards;
    return currentCategory === 'All' ? all : all.filter((c) => c.category === currentCategory);
  }

  function loadNextFlashcard() {
    const pool = getFilteredFlashcards();
    const duePool = pool.filter((c) => isCardDue(c.id));
    const list = forceReviewAll ? pool : duePool;

    $('#study-progress-meta').textContent = `${duePool.length} due · ${pool.length} total`;

    isFlipped = false;
    $('#flashcard').classList.remove('flipped');
    $('#fc-rating-buttons').classList.add('hidden');
    $('#fc-flip-btn').classList.remove('hidden');

    if (list.length === 0) {
      activeCard = null;
      $('.flashcard-stage').classList.add('hidden');
      $('#fc-controls').classList.add('hidden');
      $('#fc-empty').classList.remove('hidden');
      return;
    }

    $('.flashcard-stage').classList.remove('hidden');
    $('#fc-controls').classList.remove('hidden');
    $('#fc-empty').classList.add('hidden');

    activeCard = list[0];
    $('#fc-category').textContent = activeCard.category;
    $('#fc-back-category').textContent = activeCard.category;
    $('#fc-front-text').textContent = activeCard.front;
    $('#fc-front-sub').textContent = activeCard.frontSub || '';
    $('#fc-back-text').textContent = activeCard.back;
    $('#fc-back-detail').textContent = activeCard.detail || '';

    const hasSpeech = Boolean(activeCard.speak && 'speechSynthesis' in window);
    $('#fc-speak-btn').classList.toggle('hidden', !hasSpeech);
    $('#fc-speak-back-btn').classList.toggle('hidden', !hasSpeech);
  }

  function flipCard() {
    if (!activeCard) return;
    isFlipped = !isFlipped;
    $('#flashcard').classList.toggle('flipped', isFlipped);
    $('#fc-rating-buttons').classList.toggle('hidden', !isFlipped);
    $('#fc-flip-btn').classList.toggle('hidden', isFlipped);
  }

  function rateCard(rating) {
    if (!activeCard) return;
    const now = Date.now();
    const prev = state.cards[activeCard.id] || { reps: 0, intervalMin: 0, mastered: false };

    let intervalMin = 1;
    let reps = prev.reps;
    let mastered = prev.mastered;

    if (rating === 'again') {
      intervalMin = 1;
      reps = 0;
      mastered = false;
    } else if (rating === 'good') {
      reps += 1;
      intervalMin = reps === 1 ? 24 * 60 : Math.max(24 * 60, prev.intervalMin * 2);
      mastered = reps >= 1;
    } else if (rating === 'easy') {
      reps += 2;
      intervalMin = 4 * 24 * 60;
      mastered = true;
    }

    state.cards[activeCard.id] = {
      dueAt: now + intervalMin * 60 * 1000,
      reps,
      intervalMin,
      mastered
    };

    if (forceReviewAll) {
      // Rotate reviewed card to the end in free-review mode
      const arr = TRACKS[currentTrackId].flashcards;
      const idx = arr.findIndex((c) => c.id === activeCard.id);
      if (idx >= 0) {
        arr.push(arr.splice(idx, 1)[0]);
      }
    }

    addXp(rating === 'again' ? 5 : 10);
    loadNextFlashcard();
  }

  $('#flashcard').addEventListener('click', (e) => {
    if (e.target.closest('.speak-btn')) return;
    flipCard();
  });
  $('#fc-flip-btn').addEventListener('click', flipCard);

  $$('.rate-btn').forEach((btn) => {
    btn.addEventListener('click', () => rateCard(btn.dataset.rate));
  });

  $('#fc-review-all-btn').addEventListener('click', () => {
    forceReviewAll = true;
    loadNextFlashcard();
  });

  // French Pronunciation TTS
  function speakFrench(text) {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find((v) => v.lang.startsWith('fr'));
    if (frVoice) utter.voice = frVoice;
    window.speechSynthesis.speak(utter);
  }

  $('#fc-speak-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeCard?.speak) speakFrench(activeCard.speak);
  });
  $('#fc-speak-back-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    if (activeCard?.speak) speakFrench(activeCard.speak);
  });

  // Keyboard shortcuts for Flashcards
  document.addEventListener('keydown', (e) => {
    if (currentView !== 'study' || currentMode !== 'flashcards' || !activeCard) return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    if (e.code === 'Space') {
      e.preventDefault();
      flipCard();
    } else if (isFlipped && e.key === '1') {
      rateCard('again');
    } else if (isFlipped && e.key === '2') {
      rateCard('good');
    } else if (isFlipped && e.key === '3') {
      rateCard('easy');
    }
  });

  // Quiz Mode
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuiz() {
    const all = TRACKS[currentTrackId].quiz;
    const filtered = currentCategory === 'All' ? all : all.filter((q) => q.category === currentCategory);
    quizPool = shuffle(filtered).slice(0, 10);
    quizIndex = 0;
    quizScore = 0;
    $('#quiz-container').classList.remove('hidden');
    $('#quiz-summary').classList.add('hidden');
    $('#study-progress-meta').textContent = `${quizPool.length} questions`;
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = quizPool[quizIndex];
    if (!q) {
      showQuizSummary();
      return;
    }

    quizLocked = false;
    $('#quiz-domain').textContent = q.category;
    $('#quiz-counter').textContent = `Question ${quizIndex + 1} of ${quizPool.length}`;
    $('#quiz-question').textContent = q.question;
    $('#quiz-feedback').classList.add('hidden');
    $('#quiz-feedback').classList.remove('is-correct', 'is-wrong');

    if (q.promptSub) {
      $('#quiz-sub').textContent = q.promptSub;
      $('#quiz-sub').classList.remove('hidden');
    } else {
      $('#quiz-sub').classList.add('hidden');
    }

    const optsEl = $('#quiz-options');
    const typeWrap = $('#quiz-type-wrap');
    optsEl.innerHTML = '';

    if (q.type === 'type') {
      optsEl.classList.add('hidden');
      typeWrap.classList.remove('hidden');
      $('#quiz-type-input').value = '';
      $('#quiz-type-input').disabled = false;
      $('#quiz-type-submit').disabled = false;
      $('#quiz-type-input').focus();
    } else {
      typeWrap.classList.add('hidden');
      optsEl.classList.remove('hidden');
      q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = optText;
        btn.addEventListener('click', () => handleChoiceAnswer(idx, btn));
        optsEl.appendChild(btn);
      });
    }
  }

  function handleChoiceAnswer(selectedIdx, btnEl) {
    if (quizLocked) return;
    quizLocked = true;
    const q = quizPool[quizIndex];
    const isCorrect = selectedIdx === q.answer;
    const buttons = $$('#quiz-options .quiz-option');

    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
    });
    if (!isCorrect) btnEl.classList.add('wrong');

    recordQuizResult(isCorrect, q.explanation);
  }

  function normalizeFrench(str) {
    return str
      .trim()
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/\s+/g, ' ');
  }

  function handleTypeAnswer() {
    if (quizLocked) return;
    const q = quizPool[quizIndex];
    const userAns = normalizeFrench($('#quiz-type-input').value);
    if (!userAns) return;

    quizLocked = true;
    $('#quiz-type-input').disabled = true;
    $('#quiz-type-submit').disabled = true;

    const accepted = q.accepted.map(normalizeFrench);
    const isCorrect = accepted.includes(userAns);
    const extra = isCorrect ? q.explanation : `Accepted answer: "${q.accepted[0]}". ${q.explanation}`;
    recordQuizResult(isCorrect, extra);
  }

  function recordQuizResult(isCorrect, explanation) {
    if (isCorrect) quizScore++;
    state.quizStats.answered += 1;
    if (isCorrect) state.quizStats.correct += 1;
    addXp(isCorrect ? 15 : 5);

    const fb = $('#quiz-feedback');
    fb.classList.remove('hidden', 'is-correct', 'is-wrong');
    fb.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
    $('#quiz-feedback-title').textContent = isCorrect ? 'Correct! +15 XP' : 'Not quite — +5 XP for trying';
    $('#quiz-feedback-body').textContent = explanation;
  }

  $('#quiz-type-submit').addEventListener('click', handleTypeAnswer);
  $('#quiz-type-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleTypeAnswer();
  });

  $$('.accent-key').forEach((key) => {
    key.addEventListener('click', () => {
      const input = $('#quiz-type-input');
      if (input.disabled) return;
      const start = input.selectionStart || input.value.length;
      const end = input.selectionEnd || input.value.length;
      input.value = input.value.slice(0, start) + key.textContent + input.value.slice(end);
      input.focus();
      input.setSelectionRange(start + 1, start + 1);
    });
  });

  $('#quiz-next-btn').addEventListener('click', () => {
    quizIndex++;
    renderQuizQuestion();
  });

  function showQuizSummary() {
    $('#quiz-container').classList.add('hidden');
    $('#quiz-summary').classList.remove('hidden');
    $('#quiz-summary-score').textContent = `${quizScore} / ${quizPool.length}`;
    const pct = quizPool.length ? Math.round((quizScore / quizPool.length) * 100) : 0;
    $('#quiz-summary-msg').textContent =
      pct >= 80
        ? 'Strong performance! Your recall is sharp.'
        : 'Good practice—review the missed concepts in Flashcards and try again.';
  }

  $('#quiz-restart-btn').addEventListener('click', startQuiz);
  $('#quiz-to-cards-btn').addEventListener('click', () => {
    setStudyMode('flashcards');
    loadNextFlashcard();
  });

  // Reference Mode
  function renderReference() {
    const refs = TRACKS[currentTrackId].references;
    const container = $('#reference-content');
    container.innerHTML = '';

    refs.forEach((section) => {
      const card = document.createElement('div');
      card.className = 'card ref-card';
      const ths = section.headers.map((h) => `<th>${h}</th>`).join('');
      const trs = section.rows
        .map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join('')}</tr>`)
        .join('');
      card.innerHTML = `
        <h3>${section.title}</h3>
        <table class="ref-table">
          <thead><tr>${ths}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      `;
      container.appendChild(card);
    });
  }

  // Export & Import JSON
  $('#export-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atelier-progress-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  $('#import-input').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        state = { ...defaultState(), ...imported };
        saveState();
        applyTheme();
        switchView('dashboard');
      } catch {
        alert('Invalid progress JSON file.');
      }
    };
    reader.readAsText(file);
  });

  // Init
  applyTheme();
  renderGlobalStats();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
