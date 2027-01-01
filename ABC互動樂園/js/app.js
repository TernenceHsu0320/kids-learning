/**
 * ABC 互動樂園 — 主應用程式控制器
 */
(function () {
  const STORAGE_KEY = 'abc_app_state_v2';
  const LEGACY_STORAGE_KEY = 'abc_app_state_v1';
  const HOLD_DURATION_MS = 2000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 26;

  const DEFAULT_STATE = {
    defaultsVersion: 2,
    currentIndex: 0,
    mode: 'learn',
    letterCase: 'both', // 'both' | 'upper' | 'lower'
    stickers: {},
    quizScore: 0,
    crayonColor: 'rainbow',
    settings: {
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

  const quiz = { target: null, choices: [], locked: false, showHint: false, nextTimer: null };
  const els = {};

  function cloneDefault() {
    return { ...DEFAULT_STATE, stickers: {}, settings: { ...DEFAULT_STATE.settings } };
  }

  function loadState() {
    try {
      const rawV2 = localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        const isOldDefaults = (parsed.defaultsVersion || 1) < 2;
        const mergedSettings = { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) };
        if (isOldDefaults) {
          mergedSettings.speechRate = 0.70;
          mergedSettings.speechPitch = 0.90;
        }
        return {
          defaultsVersion: 2,
          currentIndex: typeof parsed.currentIndex === 'number'
            ? Math.max(0, Math.min((window.ABC_DATA || []).length - 1, parsed.currentIndex))
            : 0,
          mode: ['learn', 'quiz', 'stickers'].includes(parsed.mode) ? parsed.mode : 'learn',
          letterCase: ['both', 'upper', 'lower'].includes(parsed.letterCase) ? parsed.letterCase : 'both',
          stickers: parsed.stickers && typeof parsed.stickers === 'object' ? parsed.stickers : {},
          quizScore: typeof parsed.quizScore === 'number' ? parsed.quizScore : 0,
          crayonColor: isOldDefaults
            ? 'rainbow'
            : (typeof parsed.crayonColor === 'string' ? parsed.crayonColor : 'rainbow'),
          settings: mergedSettings
        };
      }
      const rawV1 = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        const old = JSON.parse(rawV1);
        const mergedOldSettings = { ...DEFAULT_STATE.settings, ...(old.settings || {}) };
        mergedOldSettings.speechRate = 0.70;
        mergedOldSettings.speechPitch = 0.90;
        return {
          defaultsVersion: 2,
          currentIndex: typeof old.currentIndex === 'number'
            ? Math.max(0, Math.min((window.ABC_DATA || []).length - 1, old.currentIndex))
            : 0,
          mode: ['learn', 'quiz', 'stickers'].includes(old.mode) ? old.mode : 'learn',
          letterCase: 'both',
          stickers: old.stickers && typeof old.stickers === 'object' ? old.stickers : {},
          quizScore: typeof old.quizScore === 'number' ? old.quizScore : 0,
          crayonColor: 'rainbow',
          settings: mergedOldSettings
        };
      }
      return cloneDefault();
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
      'flashcard', 'cardGroupChip', 'cardIndexChip', 'btnSymbolTap', 'cardSymbol',
      'btnWordTap', 'cardCategory', 'cardEmoji', 'cardWord', 'cardZhWord', 'btnSpeakAll', 'cardStarCount',
      'strokeDots', 'btnCaseBoth', 'btnCaseUpper', 'btnCaseLower', 'tracingCanvas', 'palmToast', 'stickerPop', 'popEmoji',
      'btnPrev', 'btnDemo', 'btnReset', 'btnNext',
      'btnQuizPlay', 'btnQuizHint', 'quizScore', 'quizHintBar', 'quizHintEmoji', 'quizHintWord', 'quizGrid', 'quizFeedback',
      'stickerProgressFill', 'stickerProgressText', 'stickerBookGrid',
      'pickerModal', 'btnClosePicker', 'pickerGrid',
      'parentModal', 'btnCloseParent', 'optSPenOnly', 'optRestMinutes', 'optQuizChoices',
      'optSpeechRate', 'rateVal', 'optSpeechPitch', 'pitchVal', 'btnTestSpeech',
      'recordedCountText', 'micEnvNote', 'btnExportAudio', 'inputImportAudio', 'studioList', 'btnResetProgress',
      'restOverlay', 'btnResumeRest', 'resumeHint',
      'exitOverlay', 'btnCancelExit'
    ];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function getCurrentItem() {
    const data = window.ABC_DATA || [];
    return data[state.currentIndex] || data[0];
  }

  function pulseClass(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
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

  function getCaseLabel(mode) {
    if (mode === 'upper') return '大寫 A–Z';
    if (mode === 'lower') return '小寫 a–z';
    return '大小寫 Aa';
  }

  function syncCaseButtons() {
    els.btnCaseBoth.classList.toggle('is-active', state.letterCase === 'both');
    els.btnCaseUpper.classList.toggle('is-active', state.letterCase === 'upper');
    els.btnCaseLower.classList.toggle('is-active', state.letterCase === 'lower');
  }

  function setLetterCase(c) {
    state.letterCase = ['both', 'upper', 'lower'].includes(c) ? c : 'both';
    saveState();
    syncCaseButtons();
    els.cardGroupChip.textContent = getCaseLabel(state.letterCase);
    const item = getCurrentItem();
    if (board && item) {
      board.loadPair(item.upper, item.lower, state.letterCase);
    }
  }

  function renderCurrentItem(autoSpeak) {
    const data = window.ABC_DATA || [];
    const item = getCurrentItem();
    if (!item) return;

    els.flashcard.style.setProperty('--card-bg', item.cardBg);
    els.flashcard.style.setProperty('--card-accent', item.accent);
    els.cardGroupChip.textContent = getCaseLabel(state.letterCase);
    els.cardIndexChip.textContent = `${item.index + 1} / ${data.length}`;
    els.cardSymbol.innerHTML = `${item.upper}<span class="symbol-lower">${item.lower}</span>`;
    els.cardCategory.textContent = item.category;
    els.cardEmoji.textContent = item.emoji;
    els.cardWord.textContent = item.word;
    els.cardZhWord.textContent = item.zhWord;
    els.cardStarCount.textContent = String(state.stickers[item.id] || 0);

    syncCaseButtons();

    if (board) board.loadPair(item.upper, item.lower, state.letterCase);
    if (autoSpeak && window.SoundEngine) window.SoundEngine.speakLetterAndWord(item);
  }

  function renderStrokeDots(doneCount, totalCount, entries) {
    els.strokeDots.innerHTML = '';
    const isBoth = state.letterCase === 'both' && Array.isArray(entries) && entries.some((e) => e.group === 'upper') && entries.some((e) => e.group === 'lower');
    let prevGroup = null;
    for (let i = 0; i < totalCount; i += 1) {
      const entry = Array.isArray(entries) ? entries[i] : null;
      if (isBoth && entry && entry.group !== prevGroup) {
        if (prevGroup !== null) {
          const sep = document.createElement('span');
          sep.className = 'stroke-group-sep';
          els.strokeDots.appendChild(sep);
        }
        const tag = document.createElement('span');
        tag.className = 'stroke-group-tag';
        tag.textContent = entry.group === 'upper' ? '大' : '小';
        els.strokeDots.appendChild(tag);
        prevGroup = entry.group;
      }
      const dot = document.createElement('span');
      dot.className = 'stroke-step-dot';
      const numLabel = entry && entry.localNum ? String(entry.localNum) : String(i + 1);
      if (i < doneCount) { dot.classList.add('is-done'); dot.textContent = '✓'; }
      else if (i === doneCount) { dot.classList.add('is-current'); dot.textContent = numLabel; }
      else dot.textContent = numLabel;
      els.strokeDots.appendChild(dot);
    }
  }

  function handleSymbolComplete() {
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
    stickerPopTimer = setTimeout(() => els.stickerPop.classList.remove('is-visible'), 1850);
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
    const total = (window.ABC_DATA || []).length;
    const collected = Object.keys(state.stickers).filter((k) => state.stickers[k] > 0).length;
    els.stickerTopCount.textContent = `${collected}/${total}`;
  }

  function initTracingBoard() {
    board = new window.TracingBoard(els.tracingCanvas, {
      onProgress(done, total, entries) { renderStrokeDots(done, total, entries); },
      onStrokeDone(idx) { if (window.SoundEngine) window.SoundEngine.playStrokeDone(idx); },
      onComplete() { handleSymbolComplete(); },
      onDemoChange(isDemo) {
        els.btnDemo.innerHTML = isDemo ? '<span>⏹️</span><span>停止示範</span>' : '<span>▶️</span><span>示範筆順</span>';
      },
      onPalmIgnored() { showPalmToast('✏️ 目前為 S Pen 模式喔'); }
    });
    board.setColor(state.crayonColor || 'rainbow');
    board.setSPenOnly(state.settings.sPenOnly);
    document.querySelectorAll('.crayon-dot').forEach((dot) => {
      dot.classList.toggle('is-selected', dot.dataset.color === state.crayonColor);
    });
  }

  function navigateIndex(delta) {
    const len = (window.ABC_DATA || []).length;
    state.currentIndex = (state.currentIndex + delta + len) % len;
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
    const data = window.ABC_DATA || [];
    if (!data.length) return;
    if (quiz.nextTimer) { clearTimeout(quiz.nextTimer); quiz.nextTimer = null; }
    const choiceCount = Math.max(2, Math.min(4, Number(state.settings.quizChoices) || 3));
    const target = data[Math.floor(Math.random() * data.length)];
    const others = shuffle(data.filter((d) => d.id !== target.id)).slice(0, choiceCount - 1);
    quiz.target = target;
    quiz.choices = shuffle([target, ...others]);
    quiz.locked = false;

    els.quizScore.textContent = String(state.quizScore);
    els.quizFeedback.textContent = '聽聽看，是哪一個字母呢？';
    els.quizHintEmoji.textContent = target.emoji;
    els.quizHintWord.textContent = `${target.word}（${target.zhWord}）`;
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
      const isPair = state.letterCase === 'both';
      const disp = isPair ? `${item.upper}${item.lower}` : (state.letterCase === 'lower' ? item.lower : item.upper);
      card.innerHTML = `
        <span class="quiz-symbol${isPair ? ' is-pair' : ''}">${disp}</span>
        <span class="quiz-reveal"><span>${item.emoji}</span><span>${item.word}</span></span>
      `;
      card.addEventListener('click', () => handleQuizPick(item, card));
      els.quizGrid.appendChild(card);
    });

    setTimeout(() => {
      if (state.mode === 'quiz' && quiz.target === target && window.SoundEngine) {
        window.SoundEngine.speakLetter(target);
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
      els.quizFeedback.textContent = `答對了！${item.upper} — ${item.word} ${item.emoji}`;
      if (window.SoundEngine) {
        window.SoundEngine.playCorrect();
        setTimeout(() => window.SoundEngine.speakLetterAndWord(item), 380);
      }
      quiz.nextTimer = setTimeout(() => { if (state.mode === 'quiz') startQuizRound(); }, 1900);
    } else {
      pulseClass(cardEl, 'is-wrong');
      els.quizFeedback.textContent = '差一點點，再聽一次喔！';
      if (window.SoundEngine) {
        window.SoundEngine.playRetry();
        setTimeout(() => {
          window.SoundEngine.speakText('Try again!', 'en-US');
          setTimeout(() => {
            if (state.mode === 'quiz' && !quiz.locked && quiz.target) {
              window.SoundEngine.speakLetter(quiz.target);
            }
          }, 950);
        }, 250);
      }
    }
  }

  function renderStickerBook() {
    const data = window.ABC_DATA || [];
    const collected = data.filter((d) => (state.stickers[d.id] || 0) > 0).length;
    els.stickerProgressFill.style.width = `${Math.round((collected / data.length) * 100)}%`;
    els.stickerProgressText.textContent = `已收集 ${collected} / ${data.length} 張貼紙`;
    els.stickerBookGrid.innerHTML = '';

    data.forEach((item) => {
      const count = state.stickers[item.id] || 0;
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `sticker-slot${count > 0 ? ' is-collected' : ''}`;
      slot.style.setProperty('--s-bg', item.cardBg);
      slot.style.setProperty('--s-accent', item.accent);
      slot.innerHTML = `
        <span class="slot-symbol">${item.upper}${item.lower}</span>
        <span class="slot-emoji">${item.emoji}</span>
        <span class="slot-word">${count > 0 ? item.word : '還沒收集'}</span>
        ${count > 0 ? `<span class="slot-stars">⭐ ${count}</span>` : ''}
      `;
      slot.addEventListener('click', () => {
        pulseClass(slot, 'is-bouncing');
        if (window.SoundEngine) {
          window.SoundEngine.playPop();
          if (count > 0) window.SoundEngine.speakLetterAndWord(item);
          else window.SoundEngine.speakLetter(item);
        }
      });
      els.stickerBookGrid.appendChild(slot);
    });
  }

  function openPickerModal() {
    if (window.SoundEngine) window.SoundEngine.playPop();
    els.pickerGrid.innerHTML = '';
    (window.ABC_DATA || []).forEach((item) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `picker-tile${item.index === state.currentIndex ? ' is-current' : ''}`;
      tile.style.setProperty('--t-bg', item.cardBg);
      tile.style.setProperty('--t-accent', item.accent);
      const stars = state.stickers[item.id] || 0;
      tile.innerHTML = `
        ${stars > 0 ? '<span class="picker-tile-star">⭐</span>' : ''}
        <span class="picker-tile-symbol">${item.upper}${item.lower}</span>
        <span class="picker-tile-emoji">${item.emoji}</span>
      `;
      tile.addEventListener('click', () => {
        state.currentIndex = item.index;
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
    const reset = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null; startTime = 0; triggered = false; onProgress(0);
    };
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
    els.optRestMinutes.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.val) === Number(state.settings.restMinutes));
    });
    els.optQuizChoices.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.val) === Number(state.settings.quizChoices));
    });
  }

  function openParentModal() {
    if (window.SoundEngine) window.SoundEngine.playPop();
    syncParentUI();
    renderRecordingStudio();
    els.parentModal.hidden = false;
  }

  async function renderRecordingStudio() {
    if (!window.SoundEngine) return;
    await window.SoundEngine.listRecordingKeys();
    const canRec = window.SoundEngine.canRecord();
    els.micEnvNote.textContent = canRec
      ? '按下「錄音 → 唸出來 → 停止」就會自動存在平板裡，並優先於內建英文語音播放！'
      : '⚠️ 目前環境無法開啟麥克風（需要透過 https:// 或 localhost 網址開啟）。';
    els.recordedCountText.textContent = `已錄製 ${window.SoundEngine.recordingKeys.size} 段`;
    els.studioList.innerHTML = '';

    const entries = [];
    (window.ABC_PRAISE || []).forEach((p) => entries.push({ key: p.id, label: `鼓勵語：「${p.text}」` }));
    (window.ABC_DATA || []).forEach((item) => {
      entries.push({ key: item.id, label: `${item.upper}${item.lower}（${item.emoji}）— 唸字母` });
      entries.push({ key: `${item.id}_word`, label: `${item.upper} — 唸單字「${item.word}」` });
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

    els.btnCaseBoth.addEventListener('click', () => { if (window.SoundEngine) window.SoundEngine.playPop(); setLetterCase('both'); });
    els.btnCaseUpper.addEventListener('click', () => { if (window.SoundEngine) window.SoundEngine.playPop(); setLetterCase('upper'); });
    els.btnCaseLower.addEventListener('click', () => { if (window.SoundEngine) window.SoundEngine.playPop(); setLetterCase('lower'); });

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
      (ratio) => { els.parentHoldRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio)); },
      openParentModal
    );

    bindLongPress(
      els.btnResumeRest,
      (ratio) => { els.resumeHint.textContent = ratio > 0 ? `繼續按住... ${Math.ceil((1 - ratio) * 2)} 秒` : '長按這裡 2 秒繼續練習'; },
      () => { els.restOverlay.hidden = true; scheduleRestTimer(); }
    );

    els.btnSymbolTap.addEventListener('click', () => {
      pulseClass(els.cardSymbol, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakLetter(getCurrentItem());
    });
    els.btnWordTap.addEventListener('click', () => {
      pulseClass(els.btnWordTap, 'is-wiggling');
      if (window.SoundEngine) window.SoundEngine.speakWord(getCurrentItem());
    });
    els.btnSpeakAll.addEventListener('click', () => {
      pulseClass(els.btnSpeakAll, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakLetterAndWord(getCurrentItem());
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
        state.crayonColor = c;
        saveState();
        document.querySelectorAll('.crayon-dot').forEach((d) => d.classList.toggle('is-selected', d === dot));
        if (board) board.setColor(c);
        if (window.SoundEngine) window.SoundEngine.playPop();
      });
    });

    els.btnQuizPlay.addEventListener('click', () => {
      if (quiz.target && window.SoundEngine) {
        pulseClass(els.btnQuizPlay, 'is-bouncing');
        window.SoundEngine.speakLetter(quiz.target);
      }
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
    els.optSPenOnly.addEventListener('change', () => {
      state.settings.sPenOnly = els.optSPenOnly.checked; saveState(); updateSPenBadge();
    });
    els.optRestMinutes.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.restMinutes = Number(btn.dataset.val); saveState(); syncParentUI(); scheduleRestTimer();
      });
    });
    els.optQuizChoices.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.quizChoices = Number(btn.dataset.val); saveState(); syncParentUI();
        if (state.mode === 'quiz') startQuizRound();
      });
    });
    els.optSpeechRate.addEventListener('input', () => {
      const val = Number(els.optSpeechRate.value);
      state.settings.speechRate = val;
      els.rateVal.textContent = val.toFixed(2);
      if (window.SoundEngine) window.SoundEngine.setSpeechSettings(val, state.settings.speechPitch);
      saveState();
    });
    els.optSpeechPitch.addEventListener('input', () => {
      const val = Number(els.optSpeechPitch.value);
      state.settings.speechPitch = val;
      els.pitchVal.textContent = val.toFixed(2);
      if (window.SoundEngine) window.SoundEngine.setSpeechSettings(state.settings.speechRate, val);
      saveState();
    });
    els.btnTestSpeech.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.speakLetterAndWord(getCurrentItem());
    });
    els.btnExportAudio.addEventListener('click', async () => {
      if (!window.SoundEngine) return;
      try {
        const json = await window.SoundEngine.exportBackup();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'abc-parent-audio.json'; a.click();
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
      if (window.confirm('確定要清除所有收集到的貼紙與測驗分數嗎？')) {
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
      window.SoundEngine.init({ rate: state.settings.speechRate, pitch: state.settings.speechPitch });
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
