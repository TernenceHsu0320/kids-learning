/**
 * ㄅㄆㄇ 互動樂園 — 主應用程式控制器與狀態持久化
 */
(function () {
  const STORAGE_KEY = 'bopomofo_app_state_v1';
  const HOLD_DURATION_MS = 2000;
  const RING_CIRCUMFERENCE = 2 * Math.PI * 26;

  const GROUP_LABELS = {
    initials: '聲母',
    medials: '介音',
    finals: '韻母'
  };

  const DEFAULT_STATE = {
    defaultsVersion: 2,
    currentIndex: 0,
    mode: 'learn', // 'learn' | 'quiz' | 'stickers'
    stickers: {},  // { '01_b': 2, ... }
    quizScore: 0,
    crayonColor: 'rainbow',
    settings: {
      sPenOnly: false,
      restMinutes: 0,
      speechRate: 0.70,
      speechPitch: 0.90,
      pronunciationMode: 'native',
      quizChoices: 3
    }
  };

  const state = loadState();
  let board = null;
  let palmToastTimer = null;
  let stickerPopTimer = null;
  let restTimerId = null;
  let activeRecKey = null;

  // 聽音測驗狀態
  const quiz = {
    target: null,
    choices: [],
    locked: false,
    showHint: false,
    nextTimer: null
  };

  const els = {};

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      const isOldDefaults = (parsed.defaultsVersion || 1) < 2;
      const mergedSettings = {
        ...DEFAULT_STATE.settings,
        ...(parsed.settings || {})
      };
      if (isOldDefaults) {
        mergedSettings.speechRate = 0.70;
        mergedSettings.speechPitch = 0.90;
        mergedSettings.pronunciationMode = 'native';
      }
      return {
        defaultsVersion: 2,
        currentIndex: typeof parsed.currentIndex === 'number'
          ? Math.max(0, Math.min((window.BOPOMOFO_DATA || []).length - 1, parsed.currentIndex))
          : 0,
        mode: ['learn', 'quiz', 'stickers'].includes(parsed.mode) ? parsed.mode : 'learn',
        stickers: parsed.stickers && typeof parsed.stickers === 'object' ? parsed.stickers : {},
        quizScore: typeof parsed.quizScore === 'number' ? parsed.quizScore : 0,
        crayonColor: isOldDefaults
          ? 'rainbow'
          : (typeof parsed.crayonColor === 'string' ? parsed.crayonColor : 'rainbow'),
        settings: mergedSettings
      };
    } catch (e) {
      return cloneDefault();
    }
  }

  function cloneDefault() {
    return {
      ...DEFAULT_STATE,
      stickers: {},
      settings: { ...DEFAULT_STATE.settings }
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // 忽略儲存空間限制例外
    }
  }

  function cacheElements() {
    const ids = [
      'stickerTopCount', 'btnOpenPicker', 'btnSPenIndicator', 'spenIcon', 'spenLabel',
      'btnParentLock', 'parentHoldRing',
      'viewLearn', 'viewQuiz', 'viewStickers',
      'flashcard', 'cardGroupChip', 'cardIndexChip', 'btnSymbolTap', 'cardSymbol',
      'btnWordTap', 'cardCategory', 'cardEmoji', 'cardWord', 'btnSpeakAll', 'cardStarCount',
      'strokeDots', 'tracingCanvas', 'palmToast', 'stickerPop', 'popEmoji',
      'btnPrev', 'btnDemo', 'btnReset', 'btnNext',
      'btnQuizPlay', 'btnQuizHint', 'hintLabel', 'quizScore', 'quizHintBar',
      'quizHintEmoji', 'quizHintWord', 'quizGrid', 'quizFeedback',
      'stickerProgressFill', 'stickerProgressText', 'stickerBookGrid',
      'pickerModal', 'btnClosePicker', 'pickerGroups',
      'parentModal', 'btnCloseParent', 'optSPenOnly', 'optRestMinutes', 'optQuizChoices',
      'optSpeechRate', 'rateVal', 'optSpeechPitch', 'pitchVal', 'btnTestSpeech',
      'optPronunciationMode', 'btnComparePronunciation',
      'recordingStudio', 'recordedCountText', 'micEnvNote', 'btnExportAudio', 'inputImportAudio',
      'studioList', 'btnResetProgress',
      'btnExitApp', 'exitOverlay', 'btnCancelExit',
      'restOverlay', 'btnResumeRest', 'resumeHint'
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function getCurrentItem() {
    const data = window.BOPOMOFO_DATA || [];
    return data[state.currentIndex] || data[0];
  }

  function pulseClass(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  // ============ 頂部模式切換 ============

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

    if (quiz.nextTimer) {
      clearTimeout(quiz.nextTimer);
      quiz.nextTimer = null;
    }

    if (mode === 'learn') {
      requestAnimationFrame(() => {
        if (board) board.resize();
      });
    } else if (mode === 'quiz') {
      startQuizRound();
    } else if (mode === 'stickers') {
      renderStickerBook();
    }
  }

  // ============ 模式 1：學發音與描寫筆順 ============

  function renderCurrentItem(autoSpeak) {
    const data = window.BOPOMOFO_DATA || [];
    const item = getCurrentItem();
    if (!item) return;

    els.flashcard.style.setProperty('--card-bg', item.cardBg);
    els.flashcard.style.setProperty('--card-accent', item.accent);

    els.cardGroupChip.textContent = GROUP_LABELS[item.group] || '注音';
    els.cardIndexChip.textContent = `${item.index + 1} / ${data.length}`;
    els.cardSymbol.textContent = item.symbol;
    els.cardCategory.textContent = item.category;
    els.cardEmoji.textContent = item.emoji;
    els.cardWord.textContent = item.word;
    els.cardStarCount.textContent = String(state.stickers[item.id] || 0);

    if (board) {
      board.loadSymbol(item.symbol);
    }
    if (autoSpeak && window.SoundEngine) {
      window.SoundEngine.speakSymbolAndWord(item);
    }
  }

  function renderStrokeDots(doneCount, totalCount) {
    els.strokeDots.innerHTML = '';
    for (let i = 0; i < totalCount; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'stroke-step-dot';
      if (i < doneCount) {
        dot.classList.add('is-done');
        dot.textContent = '✓';
      } else if (i === doneCount) {
        dot.classList.add('is-current');
        dot.textContent = String(i + 1);
      } else {
        dot.textContent = String(i + 1);
      }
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
    stickerPopTimer = setTimeout(() => {
      els.stickerPop.classList.remove('is-visible');
    }, 1850);
  }

  function showPalmToast() {
    els.palmToast.classList.add('is-visible');
    if (palmToastTimer) clearTimeout(palmToastTimer);
    palmToastTimer = setTimeout(() => {
      els.palmToast.classList.remove('is-visible');
    }, 1400);
  }

  function updateSPenBadge() {
    const penOnly = Boolean(state.settings.sPenOnly);
    els.btnSPenIndicator.classList.toggle('is-pen-only', penOnly);
    els.spenIcon.textContent = penOnly ? '✏️' : '👆';
    els.spenLabel.textContent = penOnly ? '僅 S Pen' : '手指＋筆';
    if (board) board.setSPenOnly(penOnly);
  }

  function updateStickerTopCount() {
    const total = (window.BOPOMOFO_DATA || []).length;
    const collected = Object.keys(state.stickers).filter((k) => state.stickers[k] > 0).length;
    els.stickerTopCount.textContent = `${collected}/${total}`;
  }

  function initTracingBoard() {
    board = new window.TracingBoard(els.tracingCanvas, {
      onProgress(done, total) {
        renderStrokeDots(done, total);
      },
      onStrokeDone(idx) {
        if (window.SoundEngine) window.SoundEngine.playStrokeDone(idx);
      },
      onComplete() {
        handleSymbolComplete();
      },
      onDemoChange(isDemo) {
        els.btnDemo.disabled = false;
        els.btnDemo.innerHTML = isDemo ? '<span>⏹️</span><span>停止示範</span>' : '<span>▶️</span><span>示範筆順</span>';
      },
      onPalmIgnored() {
        showPalmToast();
      }
    });

    board.setColor(state.crayonColor || 'rainbow');
    board.setSPenOnly(state.settings.sPenOnly);

    document.querySelectorAll('.crayon-dot').forEach((dot) => {
      dot.classList.toggle('is-selected', dot.dataset.color === state.crayonColor);
    });
  }

  function navigateIndex(delta) {
    const len = (window.BOPOMOFO_DATA || []).length;
    state.currentIndex = (state.currentIndex + delta + len) % len;
    saveState();
    els.stickerPop.classList.remove('is-visible');
    if (window.SoundEngine) window.SoundEngine.playPop();
    renderCurrentItem(true);
  }

  // ============ 模式 2：聽音找找看 ============

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function startQuizRound() {
    const data = window.BOPOMOFO_DATA || [];
    if (!data.length) return;

    if (quiz.nextTimer) {
      clearTimeout(quiz.nextTimer);
      quiz.nextTimer = null;
    }

    const choiceCount = Math.max(2, Math.min(4, Number(state.settings.quizChoices) || 3));
    const target = data[Math.floor(Math.random() * data.length)];
    const others = shuffle(data.filter((d) => d.id !== target.id)).slice(0, choiceCount - 1);
    quiz.target = target;
    quiz.choices = shuffle([target, ...others]);
    quiz.locked = false;

    els.quizScore.textContent = String(state.quizScore);
    els.quizFeedback.textContent = '聽聽看，是哪一個呢？';
    els.quizHintEmoji.textContent = target.emoji;
    els.quizHintWord.textContent = target.word;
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
        <span class="quiz-reveal"><span>${item.emoji}</span><span>${item.word}</span></span>
      `;
      card.addEventListener('click', () => handleQuizPick(item, card));
      els.quizGrid.appendChild(card);
    });

    setTimeout(() => {
      if (state.mode === 'quiz' && quiz.target === target && window.SoundEngine) {
        window.SoundEngine.speakSymbol(target);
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
      els.quizFeedback.textContent = `答對了！是「${item.symbol}」${item.word} ${item.emoji}`;
      if (window.SoundEngine) {
        window.SoundEngine.playCorrect();
        setTimeout(() => window.SoundEngine.speakSymbolAndWord(item), 380);
      }

      quiz.nextTimer = setTimeout(() => {
        if (state.mode === 'quiz') startQuizRound();
      }, 1900);
    } else {
      pulseClass(cardEl, 'is-wrong');
      els.quizFeedback.textContent = '差一點點，再聽一次喔！';
      if (window.SoundEngine) {
        window.SoundEngine.playRetry();
        setTimeout(() => {
          window.SoundEngine.speakText('再聽一次喔！');
          setTimeout(() => {
            if (state.mode === 'quiz' && !quiz.locked && quiz.target) {
              window.SoundEngine.speakSymbol(quiz.target);
            }
          }, 1150);
        }, 250);
      }
    }
  }

  // ============ 模式 3：貼紙簿 ============

  function renderStickerBook() {
    const data = window.BOPOMOFO_DATA || [];
    const collected = data.filter((d) => (state.stickers[d.id] || 0) > 0).length;
    const pct = data.length ? Math.round((collected / data.length) * 100) : 0;
    els.stickerProgressFill.style.width = `${pct}%`;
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
        <span class="slot-symbol">${item.symbol}</span>
        <span class="slot-emoji">${item.emoji}</span>
        <span class="slot-word">${count > 0 ? item.word : '還沒收集'}</span>
        ${count > 0 ? `<span class="slot-stars">⭐ ${count}</span>` : ''}
      `;
      slot.addEventListener('click', () => {
        pulseClass(slot, 'is-bouncing');
        if (window.SoundEngine) {
          window.SoundEngine.playPop();
          if (count > 0) {
            window.SoundEngine.speakSymbolAndWord(item);
          } else {
            window.SoundEngine.speakSymbol(item);
          }
        }
      });
      els.stickerBookGrid.appendChild(slot);
    });
  }

  // ============ 選字大網格彈窗 ============

  function openPickerModal() {
    if (window.SoundEngine) window.SoundEngine.playPop();
    els.pickerGroups.innerHTML = '';
    const groups = window.BOPOMOFO_GROUPS || [];
    const data = window.BOPOMOFO_DATA || [];

    groups.forEach((grp) => {
      const section = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'picker-group-title';
      title.style.color = grp.color;
      title.textContent = grp.label;
      section.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'picker-grid';

      data.filter((item) => item.group === grp.key).forEach((item) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `picker-tile${item.index === state.currentIndex ? ' is-current' : ''}`;
        tile.style.setProperty('--t-bg', item.cardBg);
        tile.style.setProperty('--t-accent', item.accent);
        const stars = state.stickers[item.id] || 0;
        tile.innerHTML = `
          ${stars > 0 ? '<span class="picker-tile-star">⭐</span>' : ''}
          <span class="picker-tile-symbol">${item.symbol}</span>
          <span class="picker-tile-emoji">${item.emoji}</span>
        `;
        tile.addEventListener('click', () => {
          state.currentIndex = item.index;
          saveState();
          els.pickerModal.hidden = true;
          if (state.mode !== 'learn') switchMode('learn');
          renderCurrentItem(true);
        });
        grid.appendChild(tile);
      });

      section.appendChild(grid);
      els.pickerGroups.appendChild(section);
    });

    els.pickerModal.hidden = false;
  }

  // ============ 長按 2 秒互動（家長鎖 / 解除休息） ============

  function bindLongPress(button, onProgress, onComplete) {
    let rafId = null;
    let startTime = 0;
    let triggered = false;

    const reset = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      startTime = 0;
      triggered = false;
      onProgress(0);
    };

    const tick = (now) => {
      if (!startTime || triggered) return;
      const ratio = Math.min(1, (now - startTime) / HOLD_DURATION_MS);
      onProgress(ratio);
      if (ratio >= 1) {
        triggered = true;
        rafId = null;
        onProgress(0);
        onComplete();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    button.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (window.SoundEngine) window.SoundEngine.unlockAudio();
      startTime = performance.now();
      triggered = false;
      rafId = requestAnimationFrame(tick);
    });
    button.addEventListener('pointerup', reset);
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
    button.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ============ 家長專區 & 錄音室 ============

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
    els.optPronunciationMode.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.val === (state.settings.pronunciationMode || 'native'));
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
    if (!canRec) {
      els.micEnvNote.textContent = '⚠️ 目前環境無法開啟麥克風（需要透過 https:// 或 localhost 網址開啟）。您仍可使用內建語音，或把錄好的音檔放進 audio/ 資料夾。';
    } else {
      els.micEnvNote.textContent = '按下「錄音 → 唸出來 → 停止」就會自動存在平板裡，並優先於內建語音播放！';
    }

    const totalKeys = window.SoundEngine.recordingKeys.size;
    els.recordedCountText.textContent = `已錄製 ${totalKeys} 段`;

    els.studioList.innerHTML = '';

    const entries = [];
    (window.PRAISE_PHRASES || []).forEach((p) => {
      entries.push({ key: p.id, label: `鼓勵語：「${p.text}」` });
    });
    (window.BOPOMOFO_DATA || []).forEach((item) => {
      entries.push({ key: item.id, label: `${item.symbol}（${item.emoji} ${item.word}）— 只唸注音` });
      entries.push({ key: `${item.id}_word`, label: `${item.symbol} — 唸詞彙「${item.word}」` });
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
          window.alert(err && err.message ? err.message : '無法啟動麥克風，請檢查權限設定。');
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

  // ============ 休息提醒計時器 ============

  function scheduleRestTimer() {
    if (restTimerId) {
      clearTimeout(restTimerId);
      restTimerId = null;
    }
    const mins = Number(state.settings.restMinutes) || 0;
    if (mins <= 0) return;
    restTimerId = setTimeout(() => {
      els.restOverlay.hidden = false;
      if (window.SoundEngine) window.SoundEngine.speakText('眼睛休息一下喔，喝口水吧！');
    }, mins * 60 * 1000);
  }

  // ============ 事件綁定 ============

  function bindEvents() {
    // 第一次互動解鎖 AudioContext
    document.addEventListener('pointerdown', () => {
      if (window.SoundEngine) window.SoundEngine.unlockAudio();
    }, { once: true });

    // 模式切換
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.SoundEngine) window.SoundEngine.playPop();
        switchMode(btn.dataset.mode);
      });
    });

    // 選字大網格
    els.btnOpenPicker.addEventListener('click', openPickerModal);
    els.btnClosePicker.addEventListener('click', () => { els.pickerModal.hidden = true; });
    els.pickerModal.addEventListener('click', (e) => {
      if (e.target === els.pickerModal) els.pickerModal.hidden = true;
    });

    // 指示目前模式（點擊輕提醒如何切換）
    els.btnSPenIndicator.addEventListener('click', () => {
      showPalmToast();
      els.palmToast.textContent = state.settings.sPenOnly
        ? '✏️ S Pen 防誤觸已開啟（長按右上鎖頭可改）'
        : '👆 手指與筆皆可描寫（長按右上鎖頭可改）';
    });

    // 家長鎖：長按 2 秒
    bindLongPress(
      els.btnParentLock,
      (ratio) => {
        els.parentHoldRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
      },
      openParentModal
    );

    // 離開 / 關閉 App
    els.btnExitApp.addEventListener('click', () => {
      if (window.SoundEngine) window.SoundEngine.playPop();
      try {
        window.close();
      } catch (e) { /* ignore */ }
      setTimeout(() => {
        els.exitOverlay.hidden = false;
      }, 150);
    });

    els.btnCancelExit.addEventListener('click', () => {
      els.exitOverlay.hidden = true;
    });

    // 休息畫面解除：長按 2 秒
    bindLongPress(
      els.btnResumeRest,
      (ratio) => {
        els.resumeHint.textContent = ratio > 0
          ? `繼續按住... ${Math.ceil((1 - ratio) * 2)} 秒`
          : '長按這裡 2 秒繼續練習';
      },
      () => {
        els.restOverlay.hidden = true;
        scheduleRestTimer();
      }
    );

    // 圖卡互動
    els.btnSymbolTap.addEventListener('click', () => {
      const item = getCurrentItem();
      pulseClass(els.cardSymbol, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakSymbol(item);
    });

    els.btnWordTap.addEventListener('click', () => {
      const item = getCurrentItem();
      pulseClass(els.btnWordTap, 'is-wiggling');
      if (window.SoundEngine) window.SoundEngine.speakWord(item);
    });

    els.btnSpeakAll.addEventListener('click', () => {
      const item = getCurrentItem();
      pulseClass(els.btnSpeakAll, 'is-bouncing');
      if (window.SoundEngine) window.SoundEngine.speakSymbolAndWord(item);
    });

    // 畫板控制
    els.btnPrev.addEventListener('click', () => navigateIndex(-1));
    els.btnNext.addEventListener('click', () => navigateIndex(1));

    els.btnDemo.addEventListener('click', () => {
      if (!board) return;
      if (window.SoundEngine) window.SoundEngine.playPop();
      if (board.demoActive) {
        board.stopDemo();
      } else {
        board.playDemo();
      }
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
        document.querySelectorAll('.crayon-dot').forEach((d) => {
          d.classList.toggle('is-selected', d === dot);
        });
        if (board) board.setColor(c);
        if (window.SoundEngine) window.SoundEngine.playPop();
      });
    });

    // 聽音找找
    els.btnQuizPlay.addEventListener('click', () => {
      if (quiz.target && window.SoundEngine) {
        pulseClass(els.btnQuizPlay, 'is-bouncing');
        window.SoundEngine.speakSymbol(quiz.target);
      }
    });

    els.btnQuizHint.addEventListener('click', () => {
      quiz.showHint = !quiz.showHint;
      els.quizHintBar.hidden = !quiz.showHint;
      els.btnQuizHint.setAttribute('aria-pressed', quiz.showHint ? 'true' : 'false');
      if (window.SoundEngine) window.SoundEngine.playPop();
    });

    // 家長專區控制
    els.btnCloseParent.addEventListener('click', () => {
      if (activeRecKey && window.SoundEngine) {
        window.SoundEngine.cancelRecording();
        activeRecKey = null;
      }
      els.parentModal.hidden = true;
    });

    els.parentModal.addEventListener('click', (e) => {
      if (e.target === els.parentModal) {
        if (activeRecKey && window.SoundEngine) {
          window.SoundEngine.cancelRecording();
          activeRecKey = null;
        }
        els.parentModal.hidden = true;
      }
    });

    els.optSPenOnly.addEventListener('change', () => {
      state.settings.sPenOnly = els.optSPenOnly.checked;
      saveState();
      updateSPenBadge();
    });

    els.optRestMinutes.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.restMinutes = Number(btn.dataset.val);
        saveState();
        syncParentUI();
        scheduleRestTimer();
      });
    });

    els.optQuizChoices.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.quizChoices = Number(btn.dataset.val);
        saveState();
        syncParentUI();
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
      if (window.SoundEngine) window.SoundEngine.speakSymbolAndWord(getCurrentItem());
    });

    els.optPronunciationMode.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.val === 'native' ? 'native' : 'homophone';
        state.settings.pronunciationMode = mode;
        if (window.SoundEngine) window.SoundEngine.setPronunciationMode(mode);
        saveState();
        syncParentUI();
      });
    });

    els.btnComparePronunciation.addEventListener('click', () => {
      if (!window.SoundEngine) return;
      const sampleIds = ['01_b', '05_d', '06_t', '07_n', '08_l'];
      const data = window.BOPOMOFO_DATA || [];
      const text = sampleIds
        .map((id) => data.find((d) => d.id === id))
        .filter(Boolean)
        .map((item) => state.settings.pronunciationMode === 'native' ? item.symbol : item.ttsChar)
        .join('、');
      window.SoundEngine.speakText(text);
    });

    els.btnExportAudio.addEventListener('click', async () => {
      if (!window.SoundEngine) return;
      try {
        const json = await window.SoundEngine.exportBackup();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'bopomofo-parent-audio.json';
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        window.alert('匯出錄音失敗：' + (err.message || err));
      }
    });

    els.inputImportAudio.addEventListener('change', async () => {
      const file = els.inputImportAudio.files && els.inputImportAudio.files[0];
      if (!file || !window.SoundEngine) return;
      try {
        const text = await file.text();
        const count = await window.SoundEngine.importBackup(text);
        window.alert(`成功匯入 ${count} 段家長錄音！`);
        renderRecordingStudio();
      } catch (err) {
        window.alert('匯入失敗：' + (err.message || err));
      } finally {
        els.inputImportAudio.value = '';
      }
    });

    els.btnResetProgress.addEventListener('click', () => {
      if (window.confirm('確定要清除所有收集到的貼紙與測驗分數嗎？')) {
        state.stickers = {};
        state.quizScore = 0;
        saveState();
        updateStickerTopCount();
        els.cardStarCount.textContent = '0';
        els.quizScore.textContent = '0';
        if (state.mode === 'stickers') renderStickerBook();
      }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isSecure =
      location.protocol === 'https:' ||
      location.hostname === 'localhost' ||
      location.hostname === '127.0.0.1';
    if (!isSecure) return;
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // 忽略離線註冊例外
    });
  }

  function init() {
    cacheElements();
    if (window.SoundEngine) {
      window.SoundEngine.init({
        rate: state.settings.speechRate,
        pitch: state.settings.speechPitch,
        pronunciationMode: state.settings.pronunciationMode || 'native'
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
