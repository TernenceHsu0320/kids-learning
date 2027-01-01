/**
 * 數字 1~100 互動樂園 — 主控制器（含互動點數、十位積木、百數表與貼紙牆）
 */
(function () {
  const STORAGE_KEY = 'numbers100_app_state_v1';
  const HOLD_DURATION_MS = 2000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 26;

  const DEFAULT_STATE = {
    defaultsVersion: 2,
    currentIndex: 0,
    mode: 'learn',
    stickers: {},
    quizScore: 0,
    crayonColor: 'rainbow',
    settings: {
      rangeMax: 10,     // 預設 1–10 最適合幼稚園小班
      langMode: 'zh',   // 'zh' | 'en'
      sPenOnly: false,
      restMinutes: 0,
      speechRate: 0.70,
      speechPitch: 0.90,
      quizChoices: 3
    }
  };

  const state = loadState();
  let board = null;
  let palmToastTimer = null;
  let stickerPopTimer = null;
  let restTimerId = null;
  let activeRecKey = null;
  let countedCount = 0;

  const quiz = { target: null, choices: [], locked: false, showHint: false, nextTimer: null };
  const els = {};

  function cloneDefault() {
    return { ...DEFAULT_STATE, stickers: {}, settings: { ...DEFAULT_STATE.settings } };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const p = JSON.parse(raw);
      const isOldDefaults = (p.defaultsVersion || 1) < 2;
      const mergedSettings = { ...DEFAULT_STATE.settings, ...(p.settings || {}) };
      if (isOldDefaults) {
        mergedSettings.speechRate = 0.70;
        mergedSettings.speechPitch = 0.90;
      }
      return {
        defaultsVersion: 2,
        currentIndex: typeof p.currentIndex === 'number' ? Math.max(0, Math.min(99, p.currentIndex)) : 0,
        mode: ['learn', 'quiz', 'stickers'].includes(p.mode) ? p.mode : 'learn',
        stickers: p.stickers && typeof p.stickers === 'object' ? p.stickers : {},
        quizScore: typeof p.quizScore === 'number' ? p.quizScore : 0,
        crayonColor: isOldDefaults
          ? 'rainbow'
          : (typeof p.crayonColor === 'string' ? p.crayonColor : 'rainbow'),
        settings: mergedSettings
      };
    } catch (e) { return cloneDefault(); }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function cacheElements() {
    const ids = [
      'stickerTopCount', 'btnOpenPicker', 'btnSPenIndicator', 'spenIcon', 'spenLabel',
      'btnExitApp', 'btnParentLock', 'parentHoldRing',
      'viewLearn', 'viewQuiz', 'viewStickers',
      'flashcard', 'cardRangeChip', 'btnLangZh', 'btnLangEn',
      'btnSymbolTap', 'cardNum', 'cardZh', 'cardEn',
      'countingStage', 'btnSpeakAll', 'cardStarCount',
      'strokeDots', 'tracingCanvas', 'palmToast', 'stickerPop', 'popEmoji',
      'btnPrev', 'btnDemo', 'btnReset', 'btnNext',
      'btnQuizPlay', 'btnQuizHint', 'quizScore', 'quizHintBar', 'quizHintVisual', 'quizHintText', 'quizGrid', 'quizFeedback',
      'stickerProgressFill', 'stickerProgressText', 'stickerBookGrid',
      'pickerModal', 'btnClosePicker', 'pickerGrid',
      'parentModal', 'btnCloseParent', 'optRangeMax', 'optLangMode', 'optSPenOnly',
      'optRestMinutes', 'optQuizChoices', 'optSpeechRate', 'rateVal', 'optSpeechPitch', 'pitchVal', 'btnTestSpeech',
      'recordedCountText', 'micEnvNote', 'btnExportAudio', 'inputImportAudio', 'studioList', 'btnResetProgress',
      'restOverlay', 'btnResumeRest', 'resumeHint',
      'exitOverlay', 'btnCancelExit'
    ];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function getCurrentItem() {
    const data = window.NUMBERS_DATA || [];
    return data[state.currentIndex] || data[0];
  }

  function pulseClass(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function switchMode(mode) {
    state.mode = mode;
    saveState();
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.viewLearn.classList.toggle('is-active', mode === 'learn');
    els.viewQuiz.classList.toggle('is-active', mode === 'quiz');
    els.viewStickers.classList.toggle('is-active', mode === 'stickers');
    if (quiz.nextTimer) { clearTimeout(quiz.nextTimer); quiz.nextTimer = null; }
    if (mode === 'learn') requestAnimationFrame(() => { if (board) board.resize(); });
    else if (mode === 'quiz') startQuizRound();
    else if (mode === 'stickers') renderStickerBook();
  }

  function renderCountingVisual(item) {
    els.countingStage.innerHTML = '';
    els.countingStage.style.setProperty('--c-accent', item.accent);
    countedCount = 0;

    if (item.value <= 10) {
      // 1~10：超大互動點數圖示，每點一個會亮起並數出來
      const hint = document.createElement('div');
      hint.className = 'counting-hint';
      hint.textContent = `點點看，一共有幾個${item.itemName}？`;
      els.countingStage.appendChild(hint);

      const grid = document.createElement('div');
      grid.className = `count-emoji-grid count-${item.value}`;
      for (let i = 1; i <= item.value; i += 1) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'count-item-btn';
        btn.innerHTML = `<span class="count-emoji">${item.emoji}</span><span class="count-num-tag"></span>`;
        btn.addEventListener('click', () => {
          if (btn.classList.contains('is-counted')) return;
          countedCount += 1;
          btn.classList.add('is-counted');
          btn.querySelector('.count-num-tag').textContent = String(countedCount);
          pulseClass(btn, 'is-bouncing');
          if (window.SoundEngine) window.SoundEngine.speakCountValue(countedCount);
          if (countedCount === item.value) {
            hint.textContent = `🎉 數完囉！共 ${item.value} 個${item.itemName}`;
          }
        });
        grid.appendChild(btn);
      }
      els.countingStage.appendChild(grid);
      return;
    }

    if (item.value <= 20) {
      // 11~20：十格盤（10）＋ 散裝個位
      const label = document.createElement('div');
      label.className = 'counting-hint';
      label.textContent = `10 ＋ ${item.value - 10} ＝ ${item.value}`;
      els.countingStage.appendChild(label);

      const wrap = document.createElement('div');
      wrap.className = 'tenframe-wrap';

      const frame = document.createElement('div');
      frame.className = 'ten-frame';
      for (let i = 0; i < 10; i += 1) {
        const cell = document.createElement('span');
        cell.className = 'ten-frame-cell';
        cell.textContent = item.emoji;
        frame.appendChild(cell);
      }
      wrap.appendChild(frame);

      const extra = document.createElement('div');
      extra.className = 'extra-ones';
      for (let i = 0; i < item.value - 10; i += 1) {
        const dot = document.createElement('span');
        dot.className = 'extra-one-item';
        dot.textContent = item.emoji;
        extra.appendChild(dot);
      }
      if (item.value > 10) wrap.appendChild(extra);
      els.countingStage.appendChild(wrap);
      return;
    }

    // 21~100：十位積木條（10格）＋ 個位小積木
    const label = document.createElement('div');
    label.className = 'counting-hint';
    label.textContent = item.value === 100
      ? '10 個十 ＝ 100！'
      : `${item.tens} 個十 ＋ ${item.ones} 個一 ＝ ${item.value}`;
    els.countingStage.appendChild(label);

    const blocksWrap = document.createElement('div');
    blocksWrap.className = 'blocks-wrap';

    const tensArea = document.createElement('div');
    tensArea.className = 'tens-rods';
    for (let t = 0; t < item.tens; t += 1) {
      const rod = document.createElement('div');
      rod.className = 'ten-rod';
      rod.title = '10';
      for (let k = 0; k < 5; k += 1) {
        const seg = document.createElement('span');
        seg.className = 'rod-seg';
        rod.appendChild(seg);
      }
      tensArea.appendChild(rod);
    }
    blocksWrap.appendChild(tensArea);

    if (item.ones > 0) {
      const onesArea = document.createElement('div');
      onesArea.className = 'ones-cubes';
      for (let o = 0; o < item.ones; o += 1) {
        const cube = document.createElement('span');
        cube.className = 'one-cube';
        onesArea.appendChild(cube);
      }
      blocksWrap.appendChild(onesArea);
    }
    els.countingStage.appendChild(blocksWrap);
  }

  function renderCurrentItem(autoSpeak) {
    const item = getCurrentItem();
    if (!item) return;

    els.flashcard.style.setProperty('--card-bg', item.cardBg);
    els.flashcard.style.setProperty('--card-accent', item.accent);
    els.cardRangeChip.textContent = `範圍 1–${state.settings.rangeMax}`;
    els.cardNum.textContent = item.symbol;
    els.cardZh.textContent = item.zhText;
    els.cardEn.textContent = item.enText;
    els.cardStarCount.textContent = String(state.stickers[item.id] || 0);

    els.btnLangZh.classList.toggle('is-active', state.settings.langMode === 'zh');
    els.btnLangEn.classList.toggle('is-active', state.settings.langMode === 'en');

    renderCountingVisual(item);
    if (board) board.loadNumber(item.symbol);
    if (autoSpeak && window.SoundEngine) window.SoundEngine.speakNumber(item);
  }

  function renderStrokeDots(done, total) {
    els.strokeDots.innerHTML = '';
    for (let i = 0; i < total; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'stroke-step-dot';
      if (i < done) { dot.classList.add('is-done'); dot.textContent = '✓'; }
      else if (i === done) { dot.classList.add('is-current'); dot.textContent = String(i + 1); }
      else dot.textContent = String(i + 1);
      els.strokeDots.appendChild(dot);
    }
  }

  function handleComplete() {
    const item = getCurrentItem();
    if (!item) return;
    state.stickers[item.id] = (state.stickers[item.id] || 0) + 1;
    saveState();
    els.cardStarCount.textContent = String(state.stickers[item.id]);
    updateStickerTopCount();
    if (window.SoundEngine) {
      window.SoundEngine.playFanfare();
      setTimeout(() => window.SoundEngine.playSticker(), 380);
      setTimeout(() => window.SoundEngine.speakPraise(), 650);
    }
    els.popEmoji.textContent = item.emoji;
    els.stickerPop.classList.add('is-visible');
    if (stickerPopTimer) clearTimeout(stickerPopTimer);
    stickerPopTimer = setTimeout(() => els.stickerPop.classList.remove('is-visible'), 1800);
  }

  function showPalmToast(msg) {
    if (msg) els.palmToast.textContent = msg;
    els.palmToast.classList.add('is-visible');
    if (palmToastTimer) clearTimeout(palmToastTimer);
    palmToastTimer = setTimeout(() => els.palmToast.classList.remove('is-visible'), 1400);
  }

  function updateSPenBadge() {
    const penOnly = Boolean(state.settings.sPenOnly);
    els.btnSPenIndicator.classList.toggle('is-pen-only', penOnly);
    els.spenIcon.textContent = penOnly ? '✏️' : '👆';
    els.spenLabel.textContent = penOnly ? '僅 S Pen' : '手指＋筆';
    if (board) board.setSPenOnly(penOnly);
  }

  function updateStickerTopCount() {
    const collected = Object.keys(state.stickers).filter((k) => state.stickers[k] > 0).length;
    els.stickerTopCount.textContent = `${collected}/100`;
  }

  function initTracingBoard() {
    board = new window.TracingBoard(els.tracingCanvas, {
      onProgress: renderStrokeDots,
      onStrokeDone(idx) { if (window.SoundEngine) window.SoundEngine.playStrokeDone(idx); },
      onComplete: handleComplete,
      onDemoChange(isDemo) {
        els.btnDemo.innerHTML = isDemo ? '<span>⏹️</span><span>停止示範</span>' : '<span>▶️</span><span>示範筆順</span>';
      },
      onPalmIgnored() { showPalmToast('✏️ 目前為 S Pen 模式喔'); }
    });
    board.setColor(state.crayonColor || 'rainbow');
    board.setSPenOnly(state.settings.sPenOnly);
    document.querySelectorAll('.crayon-dot').forEach((d) => {
      d.classList.toggle('is-selected', d.dataset.color === state.crayonColor);
    });
  }

  function navigateIndex(delta) {
    const maxLen = Math.max(10, Math.min(100, Number(state.settings.rangeMax) || 10));
    state.currentIndex = (state.currentIndex + delta + maxLen) % maxLen;
    saveState();
    els.stickerPop.classList.remove('is-visible');
    if (window.SoundEngine) window.SoundEngine.playPop();
    renderCurrentItem(true);
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuizRound() {
    const maxLen = Math.max(10, Math.min(100, Number(state.settings.rangeMax) || 10));
    const pool = (window.NUMBERS_DATA || []).slice(0, maxLen);
    if (!pool.length) return;
    if (quiz.nextTimer) { clearTimeout(quiz.nextTimer); quiz.nextTimer = null; }
    const choiceCount = Math.max(2, Math.min(4, Number(state.settings.quizChoices) || 3));
    const target = pool[Math.floor(Math.random() * pool.length)];
    const others = shuffle(pool.filter((d) => d.id !== target.id)).slice(0, choiceCount - 1);
    quiz.target = target;
    quiz.choices = shuffle([target, ...others]);
    quiz.locked = false;

    els.quizScore.textContent = String(state.quizScore);
    els.quizFeedback.textContent = `範圍 1–${maxLen}：聽聽看是哪個數字？`;
    els.quizHintVisual.textContent = target.value <= 10 ? target.emoji.repeat(target.value) : `${target.tens} 個十 ＋ ${target.ones} 個一`;
    els.quizHintText.textContent = state.settings.langMode === 'en' ? target.enText : target.zhText;
    els.quizHintBar.hidden = !quiz.showHint;
    els.btnQuizHint.setAttribute('aria-pressed', quiz.showHint ? 'true' : 'false');

    els.quizGrid.className = `quiz-grid choices-${choiceCount}`;
    els.quizGrid.innerHTML = '';

    quiz.choices.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'quiz-card';
      card.style.setProperty('--q-bg', item.cardBg);
      card.style.setProperty('--q-accent', item.accent);
      card.innerHTML = `
        <span class="quiz-symbol">${item.symbol}</span>
        <span class="quiz-reveal"><span>${item.emoji}</span><span>${state.settings.langMode === 'en' ? item.enText : item.zhText}</span></span>
      `;
      card.addEventListener('click', () => handleQuizPick(item, card));
      els.quizGrid.appendChild(card);
    });

    setTimeout(() => {
      if (state.mode === 'quiz' && quiz.target === target && window.SoundEngine) {
        window.SoundEngine.speakNumber(target);
      }
    }, 260);
  }

  function handleQuizPick(item, cardEl) {
    if (quiz.locked || !quiz.target) return;
    if (item.id === quiz.target.id) {
      quiz.locked = true;
      state.quizScore += 1;
      state.stickers[item.id] = (state.stickers[item.id] || 0) + 1;
      saveState();
      updateStickerTopCount();
      els.quizScore.textContent = String(state.quizScore);
      cardEl.classList.add('is-correct');
      els.quizFeedback.textContent = `答對了！是 ${item.symbol}（${item.zhText} / ${item.enText}）${item.emoji}`;
      if (window.SoundEngine) {
        window.SoundEngine.playCorrect();
        setTimeout(() => window.SoundEngine.speakNumber(item), 350);
      }
      quiz.nextTimer = setTimeout(() => { if (state.mode === 'quiz') startQuizRound(); }, 1850);
    } else {
      pulseClass(cardEl, 'is-wrong');
      els.quizFeedback.textContent = '差一點點，再聽一次喔！';
      if (window.SoundEngine) {
        window.SoundEngine.playRetry();
        setTimeout(() => {
          window.SoundEngine.speakText(state.settings.langMode === 'en' ? 'Try again!' : '再聽一次喔！', state.settings.langMode === 'en' ? 'en-US' : 'zh-TW');
          setTimeout(() => {
            if (state.mode === 'quiz' && !quiz.locked && quiz.target) window.SoundEngine.speakNumber(quiz.target);
          }, 1100);
        }, 240);
      }
    }
  }

  function renderStickerBook() {
    const data = window.NUMBERS_DATA || [];
    const collected = data.filter((d) => (state.stickers[d.id] || 0) > 0).length;
    els.stickerProgressFill.style.width = `${collected}%`;
    els.stickerProgressText.textContent = `已收集 ${collected} / 100 張貼紙`;
    els.stickerBookGrid.innerHTML = '';

    data.forEach((item) => {
      const count = state.stickers[item.id] || 0;
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `sticker-slot${count > 0 ? ' is-collected' : ''}`;
      slot.style.setProperty('--s-bg', item.cardBg);
      slot.style.setProperty('--s-accent', item.accent);
      slot.innerHTML = `
        <span class="slot-symbol">${item.symbol}</span>
        ${count > 0 ? `<span class="slot-mini-star">⭐${count > 1 ? count : ''}</span>` : ''}
      `;
      slot.addEventListener('click', () => {
        pulseClass(slot, 'is-bouncing');
        if (window.SoundEngine) window.SoundEngine.speakNumber(item);
      });
      els.stickerBookGrid.appendChild(slot);
    });
  }

  function openPickerModal() {
    if (window.SoundEngine) window.SoundEngine.playPop();
    els.pickerGrid.innerHTML = '';
    const rangeMax = Number(state.settings.rangeMax) || 10;
    (window.NUMBERS_DATA || []).forEach((item) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      const inRange = item.value <= rangeMax;
      tile.className = `hundred-tile${item.index === state.currentIndex ? ' is-current' : ''}${inRange ? ' in-range' : ''}`;
      tile.innerHTML = `
        <span>${item.symbol}</span>
        ${(state.stickers[item.id] || 0) > 0 ? '<span class="tile-dot">★</span>' : ''}
      `;
      tile.addEventListener('click', () => {
        state.currentIndex = item.index;
        if (item.value > state.settings.rangeMax) {
          state.settings.rangeMax = item.value <= 20 ? 20 : item.value <= 50 ? 50 : 100;
        }
        saveState();
        els.pickerModal.hidden = true;
        if (state.mode !== 'learn') switchMode('learn');
        renderCurrentItem(true);
      });
      els.pickerGrid.appendChild(tile);
    });
    els.pickerModal.hidden = false;
  }

  function bindLongPress(button, onProgress, onComplete) {
    let rafId = null; let startTime = 0; let triggered = false;
    const reset = () => { if (rafId) cancelAnimationFrame(rafId); rafId = null; startTime = 0; triggered = false; onProgress(0); };
    const tick = (now) => {
      if (!startTime || triggered) return;
      const ratio = Math.min(1, (now - startTime) / HOLD_DURATION_MS);
      onProgress(ratio);
      if (ratio >= 1) { triggered = true; rafId = null; onProgress(0); onComplete(); }
      else rafId = requestAnimationFrame(tick);
    };
    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (window.SoundEngine) window.SoundEngine.unlockAudio();
      startTime = performance.now(); triggered = false; rafId = requestAnimationFrame(tick);
    });
    button.addEventListener('pointerup', reset);
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
    button.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function syncParentUI() {
    els.optSPenOnly.checked = Boolean(state.settings.sPenOnly);
    els.optSpeechRate.value = String(state.settings.speechRate);
    els.rateVal.textContent = Number(state.settings.speechRate).toFixed(2);
    els.optSpeechPitch.value = String(state.settings.speechPitch);
    els.pitchVal.textContent = Number(state.settings.speechPitch).toFixed(2);
    els.optRangeMax.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.val) === Number(state.settings.rangeMax));
    });
    els.optLangMode.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.val === state.settings.langMode);
    });
    els.optRestMinutes.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.val) === Number(state.settings.restMinutes));
    });
    els.optQuizChoices.querySelectorAll('.seg-btn').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.val) === Number(state.settings.quizChoices));
    });
  }

  async function renderRecordingStudio() {
    if (!window.SoundEngine) return;
    await window.SoundEngine.listRecordingKeys();
    const canRec = window.SoundEngine.canRecord();
    els.micEnvNote.textContent = canRec
      ? '可錄製 1~20 的常用數字與鼓勵語，錄音會優先於內建語音播放！'
      : '⚠️ 目前環境無法開啟麥克風（需要透過 https:// 或 localhost 網址開啟）。';
    els.recordedCountText.textContent = `已錄製 ${window.SoundEngine.recordingKeys.size} 段`;
    els.studioList.innerHTML = '';

    const entries = [];
    (window.NUM_PRAISE_ZH || []).forEach((p) => entries.push({ key: p.id, label: `鼓勵語：「${p.text}」` }));
    (window.NUMBERS_DATA || []).slice(0, 20).forEach((item) => {
      entries.push({ key: item.id, label: `${item.symbol}（中文「${item.zhText}」）` });
    });

    entries.forEach((entry) => {
      const row = document.createElement('div');
      row.className = 'studio-item';
      const hasClip = window.SoundEngine.hasRecording(entry.key);
      const isRecThis = activeRecKey === entry.key;

      const label = document.createElement('div');
      label.className = 'studio-item-label';
      label.textContent = `${hasClip ? '✅' : '⚪'} ${entry.label}`;

      const btns = document.createElement('div');
      btns.className = 'studio-item-btns';

      const recBtn = document.createElement('button');
      recBtn.type = 'button';
      recBtn.className = `studio-mini-btn rec-btn${isRecThis ? ' is-recording' : ''}`;
      recBtn.textContent = isRecThis ? '⏹ 停止' : '🎙 錄音';
      recBtn.disabled = !canRec;
      recBtn.addEventListener('click', async () => {
        try {
          if (activeRecKey === entry.key) {
            const blob = await window.SoundEngine.stopRecording();
            activeRecKey = null;
            if (blob) await window.SoundEngine.saveRecording(entry.key, blob);
          } else {
            if (activeRecKey) window.SoundEngine.cancelRecording();
            await window.SoundEngine.startRecording();
            activeRecKey = entry.key;
          }
          renderRecordingStudio();
        } catch (err) {
          activeRecKey = null;
          window.alert(err && err.message ? err.message : '無法啟動麥克風');
          renderRecordingStudio();
        }
      });
      btns.appendChild(recBtn);

      if (hasClip) {
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'studio-mini-btn play-btn';
        playBtn.textContent = '▶ 試聽';
        playBtn.addEventListener('click', () => window.SoundEngine.playRecording(entry.key));
        btns.appendChild(playBtn);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'studio-mini-btn del-btn';
        delBtn.textContent = '刪除';
        delBtn.addEventListener('click', async () => {
          await window.SoundEngine.deleteRecording(entry.key);
          renderRecordingStudio();
        });
        btns.appendChild(delBtn);
      }

      row.appendChild(label);
      row.appendChild(btns);
      els.studioList.appendChild(row);
    });
  }

  function setLangMode(mode) {
    state.settings.langMode = mode === 'en' ? 'en' : 'zh';
    if (window.SoundEngine) window.SoundEngine.setLangMode(state.settings.langMode);
    saveState();
    els.btnLangZh.classList.toggle('is-active', state.settings.langMode === 'zh');
    els.btnLangEn.classList.toggle('is-active', state.settings.langMode === 'en');
    syncParentUI();
    if (window.SoundEngine) window.SoundEngine.speakNumber(getCurrentItem());
  }

  function scheduleRestTimer() {
    if (restTimerId) { clearTimeout(restTimerId); restTimerId = null; }
    const mins = Number(state.settings.restMinutes) || 0;
    if (mins <= 0) return;
    restTimerId = setTimeout(() => {
      els.restOverlay.hidden = false;
      if (window.SoundEngine) window.SoundEngine.speakText('眼睛休息一下喔，喝口水吧！', 'zh-TW');
    }, mins * 60 * 1000);
  }

  function bindEvents() {
    document.addEventListener('pointerdown', () => { if (window.SoundEngine) window.SoundEngine.unlockAudio(); }, { once: true });

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => { if (window.SoundEngine) window.SoundEngine.playPop(); switchMode(btn.dataset.mode); });
    });

    els.btnOpenPicker.addEventListener('click', openPickerModal);
    els.btnClosePicker.addEventListener('click', () => { els.pickerModal.hidden = true; });
    els.pickerModal.addEventListener('click', (e) => { if (e.target === els.pickerModal) els.pickerModal.hidden = true; });

    els.btnLangZh.addEventListener('click', () => setLangMode('zh'));
    els.btnLangEn.addEventListener('click', () => setLangMode('en'));

    els.btnSPenIndicator.addEventListener('click', () => {
      showPalmToast(state.settings.sPenOnly ? '✏️ S Pen 防誤觸已開啟（長按右上鎖頭可改）' : '👆 手指與筆皆可描寫（長按右上鎖頭可改）');
    });

    els.btnExitApp.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.playPop();
      try { window.close(); } catch (e) {}
      setTimeout(() => { els.exitOverlay.hidden = false; }, 150);
    });
    els.btnCancelExit.addEventListener('click', () => { els.exitOverlay.hidden = true; });

    bindLongPress(
      els.btnParentLock,
      (r) => { els.parentHoldRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - r)); },
      () => { syncParentUI(); renderRecordingStudio(); els.parentModal.hidden = false; }
    );
    bindLongPress(
      els.btnResumeRest,
      (r) => { els.resumeHint.textContent = r > 0 ? `繼續按住... ${Math.ceil((1 - r) * 2)} 秒` : '長按這裡 2 秒繼續練習'; },
      () => { els.restOverlay.hidden = true; scheduleRestTimer(); }
    );

    els.btnSymbolTap.addEventListener('click', () => {
      pulseClass(els.cardNum, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakNumber(getCurrentItem());
    });
    els.btnSpeakAll.addEventListener('click', () => {
      pulseClass(els.btnSpeakAll, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakNumber(getCurrentItem());
    });

    els.btnPrev.addEventListener('click', () => navigateIndex(-1));
    els.btnNext.addEventListener('click', () => navigateIndex(1));
    els.btnDemo.addEventListener('click', () => {
      if (!board) return;
      if (window.SoundEngine) window.SoundEngine.playPop();
      if (board.demoActive) board.stopDemo(); else board.playDemo();
    });
    els.btnReset.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.playPop();
      els.stickerPop.classList.remove('is-visible');
      if (board) board.reset();
    });

    document.querySelectorAll('.crayon-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const c = dot.dataset.color;
        state.crayonColor = c; saveState();
        document.querySelectorAll('.crayon-dot').forEach((d) => d.classList.toggle('is-selected', d === dot));
        if (board) board.setColor(c);
        if (window.SoundEngine) window.SoundEngine.playPop();
      });
    });

    els.btnQuizPlay.addEventListener('click', () => {
      if (quiz.target && window.SoundEngine) { pulseClass(els.btnQuizPlay, 'is-bouncing'); window.SoundEngine.speakNumber(quiz.target); }
    });
    els.btnQuizHint.addEventListener('click', () => {
      quiz.showHint = !quiz.showHint;
      els.quizHintBar.hidden = !quiz.showHint;
      els.btnQuizHint.setAttribute('aria-pressed', quiz.showHint ? 'true' : 'false');
      if (window.SoundEngine) window.SoundEngine.playPop();
    });

    els.btnCloseParent.addEventListener('click', () => {
      if (activeRecKey && window.SoundEngine) { window.SoundEngine.cancelRecording(); activeRecKey = null; }
      els.parentModal.hidden = true;
    });
    els.parentModal.addEventListener('click', (e) => {
      if (e.target === els.parentModal) {
        if (activeRecKey && window.SoundEngine) { window.SoundEngine.cancelRecording(); activeRecKey = null; }
        els.parentModal.hidden = true;
      }
    });

    els.optRangeMax.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.settings.rangeMax = Number(b.dataset.val);
        if (state.currentIndex >= state.settings.rangeMax) state.currentIndex = 0;
        saveState(); syncParentUI(); renderCurrentItem(false);
        if (state.mode === 'quiz') startQuizRound();
      });
    });
    els.optLangMode.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => setLangMode(b.dataset.val));
    });
    els.optSPenOnly.addEventListener('change', () => {
      state.settings.sPenOnly = els.optSPenOnly.checked; saveState(); updateSPenBadge();
    });
    els.optRestMinutes.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => { state.settings.restMinutes = Number(b.dataset.val); saveState(); syncParentUI(); scheduleRestTimer(); });
    });
    els.optQuizChoices.querySelectorAll('.seg-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.settings.quizChoices = Number(b.dataset.val); saveState(); syncParentUI();
        if (state.mode === 'quiz') startQuizRound();
      });
    });
    els.optSpeechRate.addEventListener('input', () => {
      const val = Number(els.optSpeechRate.value);
      state.settings.speechRate = val; els.rateVal.textContent = val.toFixed(2);
      if (window.SoundEngine) window.SoundEngine.setSpeechSettings(val, state.settings.speechPitch);
      saveState();
    });
    els.optSpeechPitch.addEventListener('input', () => {
      const val = Number(els.optSpeechPitch.value);
      state.settings.speechPitch = val; els.pitchVal.textContent = val.toFixed(2);
      if (window.SoundEngine) window.SoundEngine.setSpeechSettings(state.settings.speechRate, val);
      saveState();
    });
    els.btnTestSpeech.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.speakNumber(getCurrentItem());
    });
    els.btnExportAudio.addEventListener('click', async () => {
      if (!window.SoundEngine) return;
      try {
        const json = await window.SoundEngine.exportBackup();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'numbers-parent-audio.json'; a.click();
        URL.revokeObjectURL(url);
      } catch (err) { window.alert('匯出錄音失敗：' + (err.message || err)); }
    });
    els.inputImportAudio.addEventListener('change', async () => {
      const file = els.inputImportAudio.files && els.inputImportAudio.files[0];
      if (!file || !window.SoundEngine) return;
      try {
        const count = await window.SoundEngine.importBackup(await file.text());
        window.alert(`成功匯入 ${count} 段家長錄音！`);
        renderRecordingStudio();
      } catch (err) { window.alert('匯入失敗：' + (err.message || err)); }
      finally { els.inputImportAudio.value = ''; }
    });
    els.btnResetProgress.addEventListener('click', () => {
      if (window.confirm('確定要清除所有數字貼紙與測驗分數嗎？')) {
        state.stickers = {}; state.quizScore = 0; saveState();
        updateStickerTopCount(); els.cardStarCount.textContent = '0'; els.quizScore.textContent = '0';
        if (state.mode === 'stickers') renderStickerBook();
      }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    cacheElements();
    if (window.SoundEngine) {
      window.SoundEngine.init({
        rate: state.settings.speechRate,
        pitch: state.settings.speechPitch,
        langMode: state.settings.langMode
      });
    }
    saveState();
    initTracingBoard();
    updateSPenBadge();
    updateStickerTopCount();
    bindEvents();
    renderCurrentItem(false);
    switchMode(state.mode || 'learn');
    scheduleRestTimer();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
