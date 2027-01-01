/**
 * 小二英文 5-Skills 互動樂園 — 主控制器
 * 支援：單字發音、Phonics、句型跟讀錄音、TEAMMS Thinking、字母拼字、S Pen 四線格手寫、闖關測驗、錯題本
 */
(function () {
  const STORAGE_KEY = 'grade2_english_state_v1';

  const DEFAULT_STATE = {
    mode: 'vocab',
    semester: 1,
    currentUnitId: 'u01',
    currentWordIdx: 0,
    masteredWords: {},   // { wordId: count }
    wrongBank: [],       // [wordId, ...]
    unitBadges: {},      // { unitId: bestPercent }
    thinkingSolved: {},  // { unitId: true }
    settings: {
      speechRate: 0.75,
      speechPitch: 0.95,
      sPenOnly: false
    }
  };

  const state = loadState();
  const els = {};
  let wordPad = null;
  let sentencePad = null;
  let activeSentDlg = null;
  let activeSentSide = 'q'; // 'q' | 'a'
  let maskZh = false;
  let maskEn = false;
  let quizScope = 'unit';
  let quizSession = null;
  let spellState = { letters: [], placed: [], used: [] };
  let activeDlgRecKey = null;
  let palmTimer = null;
  let sentPalmTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const p = JSON.parse(raw);
      return {
        mode: ['vocab', 'dialogue', 'spell', 'quiz'].includes(p.mode) ? p.mode : 'vocab',
        semester: p.semester === 2 ? 2 : 1,
        currentUnitId: typeof p.currentUnitId === 'string' ? p.currentUnitId : 'u01',
        currentWordIdx: typeof p.currentWordIdx === 'number' ? Math.max(0, Math.min(9, p.currentWordIdx)) : 0,
        masteredWords: p.masteredWords && typeof p.masteredWords === 'object' ? p.masteredWords : {},
        wrongBank: Array.isArray(p.wrongBank) ? p.wrongBank : [],
        unitBadges: p.unitBadges && typeof p.unitBadges === 'object' ? p.unitBadges : {},
        thinkingSolved: p.thinkingSolved && typeof p.thinkingSolved === 'object' ? p.thinkingSolved : {},
        settings: { ...DEFAULT_STATE.settings, ...(p.settings || {}) }
      };
    } catch (e) { return cloneDefault(); }
  }

  function cloneDefault() {
    return {
      ...DEFAULT_STATE,
      masteredWords: {}, wrongBank: [], unitBadges: {}, thinkingSolved: {},
      settings: { ...DEFAULT_STATE.settings }
    };
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function cacheElements() {
    const ids = [
      'btnWrongBank', 'wrongCountBadge', 'btnSettings', 'btnExitApp',
      'btnSem1', 'btnSem2', 'unitPills',
      'viewVocab', 'viewDialogue', 'viewSpell', 'viewQuiz',
      'unitThemeTag', 'unitTitleHeading', 'unitProgressText', 'wordListGrid',
      'vocabCard', 'vocabIndexChip', 'btnMaskZh', 'btnMaskEn',
      'vocabEmoji', 'vocabWord', 'vocabPhonics', 'vocabZh',
      'btnSpeakExample', 'vocabExample', 'vocabExampleZh',
      'btnVocabPrev', 'btnVocabSpeak', 'btnVocabSlow', 'btnVocabNext',
      'phonicsTitle', 'phonicsTip', 'phonicsSamples',
      'dlgUnitTitle', 'dialogueList', 'btnClearRecs', 'recTempCount',
      'thinkingBadge', 'thinkingStatus', 'thinkingPrompt', 'thinkingPromptZh', 'thinkingOptions', 'thinkingFeedback',
      'btnSpellPrev', 'spellIdxLabel', 'btnSpellNext', 'spellEmoji', 'spellZh', 'spellPhonicsHint',
      'btnSpellSpeak', 'btnSpellSlow', 'spellSlots', 'spellTiles', 'spellFeedback', 'btnSpellHint', 'btnSpellClear',
      'chkShowGuide', 'chkSPenWrite', 'btnToolPen', 'btnToolEraser', 'btnWriteUndo', 'btnWriteClear',
      'wordPadCanvas', 'writePalmToast', 'btnPeekWord', 'peekWordText', 'btnWritePrev', 'btnWriteSpeak', 'btnWriteNext',
      'btnStartQuiz', 'quizStage', 'badgesSummary', 'badgesGrid',
      'wrongModal', 'btnCloseWrong', 'wrongList', 'btnClearWrong', 'btnQuizWrong',
      'settingsModal', 'btnCloseSettings', 'optRate', 'rateVal', 'optPitch', 'pitchVal', 'optSPenOnly', 'btnTestVoice', 'btnClearRecsSettings', 'btnResetAll',
      'sentencePadModal', 'btnCloseSentPad', 'btnSentQ', 'btnSentA', 'sentTargetText', 'sentTargetZh',
      'btnSentSpeak', 'btnSentSlow', 'chkSentGuide', 'chkSentSPen', 'btnSentPen', 'btnSentEraser',
      'btnSentUndo', 'btnSentClear', 'sentencePadCanvas', 'sentPalmToast', 'btnSentPeek', 'sentPeekText',
      'exitOverlay', 'btnCancelExit'
    ];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function getUnit() {
    const units = window.G2_ENGLISH_UNITS || [];
    return units.find((u) => u.id === state.currentUnitId) || units[0];
  }

  function getWord() {
    const u = getUnit();
    return u.words[state.currentWordIdx] || u.words[0];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateWrongBadge() {
    els.wrongCountBadge.textContent = String(state.wrongBank.length);
  }

  function updateRecTempCount() {
    const count = window.G2Audio && typeof window.G2Audio.getClipCount === 'function'
      ? window.G2Audio.getClipCount()
      : 0;
    if (els.recTempCount) els.recTempCount.textContent = String(count);
    if (els.btnClearRecs) els.btnClearRecs.disabled = count === 0 && !activeDlgRecKey;
    if (els.btnClearRecsSettings) els.btnClearRecsSettings.textContent = `🗑️ 清除跟讀錄音 (${count})`;
  }

  function clearTempRecordings() {
    const count = window.G2Audio && typeof window.G2Audio.getClipCount === 'function'
      ? window.G2Audio.getClipCount()
      : 0;
    if (count === 0 && !activeDlgRecKey) {
      window.alert('目前沒有暫存的跟讀錄音檔！');
      return;
    }
    const msg = count > 0
      ? `確定要清除目前暫存的 ${count} 筆跟讀錄音嗎？`
      : '確定要停止並清除目前的跟讀錄音嗎？';
    if (!window.confirm(msg)) return;
    activeDlgRecKey = null;
    if (window.G2Audio && typeof window.G2Audio.clearAllClips === 'function') {
      window.G2Audio.clearAllClips();
    }
    updateRecTempCount();
    if (state.mode === 'dialogue') renderDialogueView();
  }

  function addWrong(wordId) {
    if (!wordId) return;
    if (!state.wrongBank.includes(wordId)) {
      state.wrongBank.push(wordId);
      saveState();
      updateWrongBadge();
    }
  }

  function removeWrong(wordId) {
    const idx = state.wrongBank.indexOf(wordId);
    if (idx >= 0) {
      state.wrongBank.splice(idx, 1);
      saveState();
      updateWrongBadge();
    }
  }

  function markMastered(wordId) {
    state.masteredWords[wordId] = (state.masteredWords[wordId] || 0) + 1;
    removeWrong(wordId);
    saveState();
  }

  // ============ 學期與單元列 ============

  function renderUnitBar() {
    const units = window.G2_ENGLISH_UNITS || [];
    els.btnSem1.classList.toggle('is-active', state.semester === 1);
    els.btnSem2.classList.toggle('is-active', state.semester === 2);

    const semUnits = units.filter((u) => u.semester === state.semester);
    els.unitPills.innerHTML = '';
    semUnits.forEach((u) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `unit-pill${u.id === state.currentUnitId ? ' is-active' : ''}`;
      btn.style.setProperty('--u-accent', u.accent);
      const badge = state.unitBadges[u.id] >= 80 ? ' 🏆' : '';
      btn.textContent = `${u.icon} U${u.number} ${u.zhTitle}${badge}`;
      btn.addEventListener('click', () => {
        if (window.G2Audio) window.G2Audio.playPop();
        state.currentUnitId = u.id;
        state.currentWordIdx = 0;
        saveState();
        renderAllForCurrentMode();
      });
      els.unitPills.appendChild(btn);
    });
  }

  function switchMode(mode) {
    state.mode = mode;
    saveState();
    document.querySelectorAll('.mode-tab').forEach((b) => {
      const active = b.dataset.mode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    els.viewVocab.classList.toggle('is-active', mode === 'vocab');
    els.viewDialogue.classList.toggle('is-active', mode === 'dialogue');
    els.viewSpell.classList.toggle('is-active', mode === 'spell');
    els.viewQuiz.classList.toggle('is-active', mode === 'quiz');
    renderAllForCurrentMode();
  }

  function renderAllForCurrentMode() {
    renderUnitBar();
    updateWrongBadge();
    if (state.mode === 'vocab') renderVocabView();
    else if (state.mode === 'dialogue') renderDialogueView();
    else if (state.mode === 'spell') renderSpellView();
    else if (state.mode === 'quiz') renderBadges();
  }

  // ============ 模式 1：單字圖卡與 Phonics ============

  function renderVocabView() {
    const unit = getUnit();
    const word = getWord();

    els.unitThemeTag.textContent = unit.themeTag;
    els.unitTitleHeading.textContent = `U${unit.number} ${unit.zhTitle}`;
    const masteredCount = unit.words.filter((w) => state.masteredWords[w.id] > 0).length;
    els.unitProgressText.textContent = `已熟練 ${masteredCount}/${unit.words.length}`;

    els.wordListGrid.innerHTML = '';
    unit.words.forEach((w, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `word-row-btn${idx === state.currentWordIdx ? ' is-active' : ''}`;
      btn.style.setProperty('--w-bg', unit.cardBg);
      btn.style.setProperty('--w-accent', unit.accent);
      const star = state.masteredWords[w.id] > 0 ? '⭐' : (state.wrongBank.includes(w.id) ? '📕' : '');
      btn.innerHTML = `
        <span class="word-row-left">
          <span class="word-row-emoji">${w.emoji}</span>
          <span>
            <div class="word-row-en">${w.word}</div>
            <div class="word-row-zh">${w.zh}</div>
          </span>
        </span>
        <span>${star}</span>
      `;
      btn.addEventListener('click', () => {
        state.currentWordIdx = idx;
        saveState();
        renderVocabView();
        if (window.G2Audio) window.G2Audio.speak(w.word);
      });
      els.wordListGrid.appendChild(btn);
    });

    els.vocabCard.style.setProperty('--card-bg', unit.cardBg);
    els.vocabCard.style.setProperty('--card-accent', unit.accent);
    els.vocabIndexChip.textContent = `${state.currentWordIdx + 1} / ${unit.words.length}`;
    els.vocabEmoji.textContent = word.emoji;
    els.vocabWord.textContent = word.word;
    els.vocabPhonics.textContent = word.phonics;
    els.vocabZh.textContent = word.zh;
    els.vocabExample.textContent = word.example;
    els.vocabExampleZh.textContent = word.exampleZh;

    els.vocabWord.classList.toggle('is-masked', maskEn);
    els.vocabZh.classList.toggle('is-masked', maskZh);
    els.btnMaskEn.setAttribute('aria-pressed', maskEn ? 'true' : 'false');
    els.btnMaskZh.setAttribute('aria-pressed', maskZh ? 'true' : 'false');

    // 本字自然發音 Phonics 小卡（隨每個單字動態對應）
    const ph = typeof window.getWordPhonics === 'function'
      ? window.getWordPhonics(word, unit)
      : unit.phonics;
    els.phonicsTitle.textContent = `${ph.pattern} ${ph.title}`;
    els.phonicsTip.textContent = ph.tip;
    els.phonicsSamples.innerHTML = '';
    ph.samples.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'phonics-sample-btn';
      b.innerHTML = `
        <span class="phonics-sample-emoji">${s.emoji}</span>
        <span>
          <div class="phonics-sample-word">${s.word}</div>
          <div class="phonics-sample-split">${s.split} · ${s.zh}</div>
        </span>
      `;
      b.addEventListener('click', () => { if (window.G2Audio) window.G2Audio.speak(s.word); });
      els.phonicsSamples.appendChild(b);
    });
  }

  // ============ 模式 2：句型對話跟讀 & TEAMMS Thinking ============

  function renderDialogueView() {
    const unit = getUnit();
    els.dlgUnitTitle.textContent = `U${unit.number} ${unit.title}`;
    updateRecTempCount();
    els.dialogueList.innerHTML = '';

    unit.dialogues.forEach((d, idx) => {
      const card = document.createElement('div');
      card.className = 'dialogue-card';
      const recKeyQ = `${unit.id}_d${idx}_q`;
      const recKeyA = `${unit.id}_d${idx}_a`;
      const isRecQ = activeDlgRecKey === recKeyQ;
      const isRecA = activeDlgRecKey === recKeyA;
      const hasClipQ = window.G2Audio && window.G2Audio.hasClip(recKeyQ);
      const hasClipA = window.G2Audio && window.G2Audio.hasClip(recKeyA);

      card.innerHTML = `
        <div class="bubble-row">
          <div class="bubble is-q">
            <div class="bubble-en">Q: ${d.q}</div>
            <div class="bubble-zh">${d.qZh}</div>
          </div>
          <div class="bubble-tools">
            <button type="button" class="tool-btn js-q-play">🔊</button>
            <button type="button" class="tool-btn js-q-slow">🐢</button>
            <button type="button" class="tool-btn js-rec-q${isRecQ ? ' is-recording' : ''}">${isRecQ ? '⏹ 停止' : '🎙️ 跟讀'}</button>
            ${hasClipQ ? '<button type="button" class="tool-btn js-play-self-q">▶ 聽自己唸</button>' : ''}
          </div>
        </div>
        <div class="bubble-row">
          <div class="bubble is-a">
            <div class="bubble-en">A: ${d.a}</div>
            <div class="bubble-zh">${d.aZh}</div>
          </div>
          <div class="bubble-tools">
            <button type="button" class="tool-btn js-a-play">🔊</button>
            <button type="button" class="tool-btn js-a-slow">🐢</button>
            <button type="button" class="tool-btn js-rec-a${isRecA ? ' is-recording' : ''}">${isRecA ? '⏹ 停止' : '🎙️ 跟讀'}</button>
            ${hasClipA ? '<button type="button" class="tool-btn js-play-self-a">▶ 聽自己唸</button>' : ''}
          </div>
        </div>
        <div class="dialogue-footer-row">
          <div class="grammar-tip">💡 Grammar in Use：${d.grammarTip}</div>
          <div class="dialogue-actions">
            <button type="button" class="tool-btn btn-write-sentence js-write-sent">✍️ 練習寫句子</button>
          </div>
        </div>
      `;

      card.querySelector('.js-q-play').addEventListener('click', () => window.G2Audio.speak(d.q));
      card.querySelector('.js-q-slow').addEventListener('click', () => window.G2Audio.speakSlow(d.q));
      card.querySelector('.js-a-play').addEventListener('click', () => window.G2Audio.speak(d.a));
      card.querySelector('.js-a-slow').addEventListener('click', () => window.G2Audio.speakSlow(d.a));

      const bindRecordBtn = (selector, key) => {
        card.querySelector(selector).addEventListener('click', async () => {
          try {
            if (activeDlgRecKey === key) {
              await window.G2Audio.stopRecord();
              activeDlgRecKey = null;
            } else {
              await window.G2Audio.startRecord(key);
              activeDlgRecKey = key;
            }
            updateRecTempCount();
            renderDialogueView();
          } catch (err) {
            activeDlgRecKey = null;
            window.alert(err && err.message ? err.message : '無法啟動麥克風');
            updateRecTempCount();
            renderDialogueView();
          }
        });
      };

      bindRecordBtn('.js-rec-q', recKeyQ);
      bindRecordBtn('.js-rec-a', recKeyA);

      const playSelfQ = card.querySelector('.js-play-self-q');
      if (playSelfQ) playSelfQ.addEventListener('click', () => window.G2Audio.playClip(recKeyQ));

      const playSelfA = card.querySelector('.js-play-self-a');
      if (playSelfA) playSelfA.addEventListener('click', () => window.G2Audio.playClip(recKeyA));

      card.querySelector('.js-write-sent').addEventListener('click', () => openSentencePad(d, 'q'));

      els.dialogueList.appendChild(card);
    });

    // TEAMMS Thinking 思考挑戰
    const th = unit.thinking;
    els.thinkingBadge.textContent = th.badge;
    els.thinkingStatus.textContent = state.thinkingSolved[unit.id] ? '✅ 已挑戰成功' : '';
    els.thinkingPrompt.textContent = th.prompt;
    els.thinkingPromptZh.textContent = th.promptZh;
    els.thinkingFeedback.hidden = true;
    els.thinkingOptions.innerHTML = '';

    th.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thinking-opt';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        els.thinkingOptions.querySelectorAll('.thinking-opt').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
        if (i === th.answerIndex) {
          btn.classList.add('is-right');
          state.thinkingSolved[unit.id] = true;
          saveState();
          els.thinkingStatus.textContent = '✅ 已挑戰成功';
          els.thinkingFeedback.textContent = `🎉 答對了！${th.explanation}`;
          els.thinkingFeedback.hidden = false;
          window.G2Audio.playCorrect();
        } else {
          btn.classList.add('is-wrong');
          els.thinkingFeedback.textContent = `再想想看喔！提示：${th.promptZh}`;
          els.thinkingFeedback.hidden = false;
          window.G2Audio.playWrong();
        }
      });
      els.thinkingOptions.appendChild(btn);
    });
  }

  // ============ 模式 3：拼字積木 & S Pen 四線格手寫 ============

  function setupSpellWord(wordObj) {
    const clean = wordObj.word.toLowerCase();
    const chars = clean.split('');
    const shuffled = shuffle(chars.map((c, idx) => ({ c, id: idx })));
    spellState = {
      target: clean,
      chars,
      tiles: shuffled,
      placed: new Array(chars.length).fill(null),
      used: new Set(),
      done: false
    };
    renderSpellBoard();
    if (wordPad) {
      wordPad.setWord(wordObj.word, true);
    }
    els.peekWordText.hidden = true;
    els.peekWordText.textContent = wordObj.word;
  }

  function renderSpellView() {
    const unit = getUnit();
    const word = getWord();
    els.spellIdxLabel.textContent = `${state.currentWordIdx + 1} / ${unit.words.length}`;
    els.spellEmoji.textContent = word.emoji;
    els.spellZh.textContent = word.zh;
    els.spellPhonicsHint.textContent = word.phonics;
    setupSpellWord(word);
    requestAnimationFrame(() => { if (wordPad) wordPad.resize(); });
  }

  function renderSpellBoard() {
    els.spellSlots.innerHTML = '';
    spellState.placed.forEach((tileObj, idx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `spell-slot${tileObj ? ' is-filled' : ''}${spellState.done ? ' is-done' : ''}`;
      slot.textContent = tileObj ? tileObj.c : '';
      slot.addEventListener('click', () => {
        if (spellState.done || !tileObj) return;
        spellState.used.delete(tileObj.id);
        spellState.placed[idx] = null;
        window.G2Audio.playPop();
        renderSpellBoard();
      });
      els.spellSlots.appendChild(slot);
    });

    els.spellTiles.innerHTML = '';
    spellState.tiles.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `letter-tile${spellState.used.has(t.id) ? ' is-used' : ''}`;
      btn.textContent = t.c;
      btn.addEventListener('click', () => {
        if (spellState.done || spellState.used.has(t.id)) return;
        const emptyIdx = spellState.placed.indexOf(null);
        if (emptyIdx === -1) return;
        spellState.placed[emptyIdx] = t;
        spellState.used.add(t.id);
        window.G2Audio.playTile();
        checkSpellComplete();
        renderSpellBoard();
      });
      els.spellTiles.appendChild(btn);
    });
  }

  function checkSpellComplete() {
    if (spellState.placed.includes(null)) {
      els.spellFeedback.textContent = '繼續加油，把剩下的字母放進去！';
      return;
    }
    const guess = spellState.placed.map((p) => p.c).join('');
    const word = getWord();
    if (guess === spellState.target) {
      spellState.done = true;
      markMastered(word.id);
      els.spellFeedback.textContent = `🎉 拼對囉！${word.word}（${word.zh}）`;
      window.G2Audio.playCorrect();
      setTimeout(() => window.G2Audio.speak(word.word), 280);
    } else {
      els.spellFeedback.textContent = '再檢查一下順序喔！點格子可以把字母拿下來。';
      window.G2Audio.playWrong();
    }
  }

  function initWordPad() {
    wordPad = new window.WordPad(els.wordPadCanvas, {
      onPalmIgnored() {
        els.writePalmToast.classList.add('is-visible');
        if (palmTimer) clearTimeout(palmTimer);
        palmTimer = setTimeout(() => els.writePalmToast.classList.remove('is-visible'), 1300);
      }
    });
    sentencePad = new window.WordPad(els.sentencePadCanvas, {
      onPalmIgnored() {
        els.sentPalmToast.classList.add('is-visible');
        if (sentPalmTimer) clearTimeout(sentPalmTimer);
        sentPalmTimer = setTimeout(() => els.sentPalmToast.classList.remove('is-visible'), 1300);
      }
    });
    els.chkSPenWrite.checked = Boolean(state.settings.sPenOnly);
    els.chkSentSPen.checked = Boolean(state.settings.sPenOnly);
    wordPad.setSPenOnly(state.settings.sPenOnly);
    sentencePad.setSPenOnly(state.settings.sPenOnly);
  }

  function renderSentencePadTarget() {
    if (!activeSentDlg) return;
    const text = activeSentSide === 'a' ? activeSentDlg.a : activeSentDlg.q;
    const zh = activeSentSide === 'a' ? activeSentDlg.aZh : activeSentDlg.qZh;
    els.btnSentQ.classList.toggle('is-active', activeSentSide === 'q');
    els.btnSentA.classList.toggle('is-active', activeSentSide === 'a');
    els.sentTargetText.textContent = text;
    els.sentTargetZh.textContent = zh;
    els.sentPeekText.textContent = text;
    els.sentPeekText.hidden = true;
    if (sentencePad) {
      sentencePad.setShowGuide(els.chkSentGuide.checked);
      sentencePad.setWord(text, true);
    }
  }

  function openSentencePad(dialogueObj, side) {
    activeSentDlg = dialogueObj;
    activeSentSide = side === 'a' ? 'a' : 'q';
    els.chkSentGuide.checked = true;
    els.chkSentSPen.checked = Boolean(state.settings.sPenOnly);
    if (sentencePad) sentencePad.setSPenOnly(state.settings.sPenOnly);
    els.sentencePadModal.hidden = false;
    renderSentencePadTarget();
    requestAnimationFrame(() => { if (sentencePad) sentencePad.resize(); });
  }

  // ============ 模式 4：闖關測驗 & 徽章 ============

  function getPoolByScope(scope) {
    const units = window.G2_ENGLISH_UNITS || [];
    if (scope === 'unit') {
      const u = getUnit();
      return u.words.map((w) => ({ ...w, unitId: u.id, accent: u.accent, cardBg: u.cardBg }));
    }
    if (scope === 'sem1') return window.G2_ALL_WORDS.filter((w) => w.semester === 1);
    if (scope === 'sem2') return window.G2_ALL_WORDS.filter((w) => w.semester === 2);
    if (scope === 'wrong') return window.G2_ALL_WORDS.filter((w) => state.wrongBank.includes(w.id));
    return window.G2_ALL_WORDS.slice();
  }

  function startQuiz(scopeOverride) {
    if (scopeOverride) {
      quizScope = scopeOverride;
      document.querySelectorAll('.scope-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.scope === quizScope));
    }
    const pool = getPoolByScope(quizScope);
    if (!pool.length) {
      els.quizStage.innerHTML = `<div class="quiz-empty"><div class="quiz-empty-emoji">🎉</div><h3>錯題本目前是空的！</h3><p>太棒了，沒有答錯的單字，先試試「本單元」挑戰吧。</p></div>`;
      return;
    }

    const totalQ = Math.min(8, pool.length);
    const chosen = shuffle(pool).slice(0, totalQ);
    const allPool = window.G2_ALL_WORDS;

    const questions = chosen.map((target, idx) => {
      const qType = idx % 3 === 0 ? 'listen' : (idx % 3 === 1 ? 'picture' : 'meaning');
      const distractors = shuffle(allPool.filter((w) => w.id !== target.id)).slice(0, 3);
      return {
        type: qType,
        target,
        options: shuffle([target, ...distractors])
      };
    });

    quizSession = { scope: quizScope, unitId: state.currentUnitId, questions, idx: 0, correct: 0, locked: false };
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    if (!quizSession) return;
    if (quizSession.idx >= quizSession.questions.length) {
      const pct = Math.round((quizSession.correct / quizSession.questions.length) * 100);
      if (quizSession.scope === 'unit') {
        const prev = state.unitBadges[quizSession.unitId] || 0;
        if (pct > prev) state.unitBadges[quizSession.unitId] = pct;
        saveState();
      }
      renderBadges();
      window.G2Audio.playFanfare();
      els.quizStage.innerHTML = `
        <div class="quiz-result-box">
          <div style="font-size:64px;">${pct >= 80 ? '🏆' : '💪'}</div>
          <div class="quiz-result-score">${pct} 分</div>
          <div style="font-size:18px;font-weight:800;">答對 ${quizSession.correct} / ${quizSession.questions.length} 題</div>
          <div style="color:#64748B;font-size:14px;">${pct >= 80 ? '超厲害！獲得單元金盃徽章囉！' : '答錯的單字已經幫你收進「錯題本」，再練一次一定更強！'}</div>
          <button type="button" class="speak-main-btn" id="btnRetryQuiz" style="flex:0 0 auto;padding:10px 26px;">再挑戰一次</button>
        </div>
      `;
      document.getElementById('btnRetryQuiz').addEventListener('click', () => startQuiz());
      return;
    }

    const q = quizSession.questions[quizSession.idx];
    quizSession.locked = false;

    const promptHtml = q.type === 'listen'
      ? `<button type="button" class="speak-main-btn" id="btnQListen" style="flex:0 0 auto;padding:10px 24px;">🔊 聽音再播一次</button><div class="quiz-q-text">聽到的是哪一個單字？</div>`
      : q.type === 'picture'
        ? `<div class="quiz-q-emoji">${q.target.emoji}</div><div class="quiz-q-text">這個圖案的英文是什麼？</div>`
        : `<div class="quiz-q-text" style="font-size:32px;color:#4F46E5;">${q.target.zh}</div><div class="quiz-q-text" style="font-size:16px;color:#64748B;">選出對應的英文單字</div>`;

    els.quizStage.innerHTML = `
      <div class="quiz-q-head">
        <span class="meta-chip">第 ${quizSession.idx + 1} / ${quizSession.questions.length} 題</span>
        <span class="progress-chip">答對 ${quizSession.correct}</span>
      </div>
      <div class="quiz-q-prompt">${promptHtml}</div>
      <div class="quiz-q-options" id="quizOptsWrap"></div>
    `;

    const listenBtn = document.getElementById('btnQListen');
    if (listenBtn) {
      listenBtn.addEventListener('click', () => window.G2Audio.speak(q.target.word));
      setTimeout(() => window.G2Audio.speak(q.target.word), 200);
    }

    const wrap = document.getElementById('quizOptsWrap');
    q.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.textContent = q.type === 'listen' ? `${opt.emoji} ${opt.word}` : opt.word;
      btn.addEventListener('click', () => {
        if (quizSession.locked) return;
        quizSession.locked = true;
        if (opt.id === q.target.id) {
          btn.classList.add('is-right');
          quizSession.correct += 1;
          markMastered(q.target.id);
          window.G2Audio.playCorrect();
        } else {
          btn.classList.add('is-wrong');
          addWrong(q.target.id);
          window.G2Audio.playWrong();
          wrap.querySelectorAll('.quiz-opt-btn').forEach((b) => {
            if (b.textContent.includes(q.target.word)) b.classList.add('is-right');
          });
        }
        setTimeout(() => {
          quizSession.idx += 1;
          renderQuizQuestion();
        }, 1250);
      });
      wrap.appendChild(btn);
    });
  }

  function renderBadges() {
    const units = window.G2_ENGLISH_UNITS || [];
    let earned = 0;
    els.badgesGrid.innerHTML = '';
    units.forEach((u) => {
      const best = state.unitBadges[u.id] || 0;
      const isEarned = best >= 80;
      if (isEarned) earned += 1;
      const tile = document.createElement('div');
      tile.className = `badge-tile${isEarned ? ' is-earned' : ''}`;
      tile.innerHTML = `
        <div class="badge-icon">${isEarned ? '🏆' : u.icon}</div>
        <div class="badge-name">U${u.number} ${u.zhTitle}</div>
        <div class="badge-score">${best > 0 ? `最高 ${best} 分` : '未挑戰'}</div>
      `;
      els.badgesGrid.appendChild(tile);
    });
    els.badgesSummary.textContent = `${earned} / ${units.length} 枚`;
  }

  // ============ 錯題本 & 設定 ============

  function openWrongModal() {
    els.wrongList.innerHTML = '';
    const items = window.G2_ALL_WORDS.filter((w) => state.wrongBank.includes(w.id));
    if (!items.length) {
      els.wrongList.innerHTML = '<div style="text-align:center;color:#64748B;padding:24px;">目前沒有錯題，表現超棒！🎉</div>';
    } else {
      items.forEach((w) => {
        const row = document.createElement('div');
        row.className = 'wrong-row';
        row.innerHTML = `
          <div class="wrong-row-main">
            <span style="font-size:24px;">${w.emoji}</span>
            <span>${w.word}</span>
            <span style="color:#64748B;font-size:13px;">${w.zh}（U${w.unitNumber}）</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="tool-btn js-w-play">🔊</button>
            <button type="button" class="tool-btn js-w-go">去練習</button>
          </div>
        `;
        row.querySelector('.js-w-play').addEventListener('click', () => window.G2Audio.speak(w.word));
        row.querySelector('.js-w-go').addEventListener('click', () => {
          state.semester = w.semester;
          state.currentUnitId = w.unitId;
          state.currentWordIdx = w.wordIndex;
          saveState();
          els.wrongModal.hidden = true;
          switchMode('spell');
        });
        els.wrongList.appendChild(row);
      });
    }
    els.wrongModal.hidden = false;
  }

  function syncSettingsUI() {
    els.optRate.value = String(state.settings.speechRate);
    els.rateVal.textContent = Number(state.settings.speechRate).toFixed(2);
    els.optPitch.value = String(state.settings.speechPitch);
    els.pitchVal.textContent = Number(state.settings.speechPitch).toFixed(2);
    els.optSPenOnly.checked = Boolean(state.settings.sPenOnly);
    els.chkSPenWrite.checked = Boolean(state.settings.sPenOnly);
    if (els.chkSentSPen) els.chkSentSPen.checked = Boolean(state.settings.sPenOnly);
    if (wordPad) wordPad.setSPenOnly(state.settings.sPenOnly);
    if (sentencePad) sentencePad.setSPenOnly(state.settings.sPenOnly);
    updateRecTempCount();
  }

  // ============ 事件綁定 ============

  function bindEvents() {
    document.addEventListener('pointerdown', () => { if (window.G2Audio) window.G2Audio.unlock(); }, { once: true });

    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => { window.G2Audio.playPop(); switchMode(btn.dataset.mode); });
    });

    els.btnSem1.addEventListener('click', () => {
      state.semester = 1; state.currentUnitId = 'u01'; state.currentWordIdx = 0; saveState(); renderAllForCurrentMode();
    });
    els.btnSem2.addEventListener('click', () => {
      state.semester = 2; state.currentUnitId = 'u07'; state.currentWordIdx = 0; saveState(); renderAllForCurrentMode();
    });

    // 單字卡控制
    els.btnMaskZh.addEventListener('click', () => { maskZh = !maskZh; renderVocabView(); });
    els.btnMaskEn.addEventListener('click', () => { maskEn = !maskEn; renderVocabView(); });
    els.btnVocabSpeak.addEventListener('click', () => window.G2Audio.speak(getWord().word));
    els.btnVocabSlow.addEventListener('click', () => window.G2Audio.speakSlow(getWord().word));
    els.btnSpeakExample.addEventListener('click', () => window.G2Audio.speak(getWord().example));
    els.btnVocabPrev.addEventListener('click', () => {
      const len = getUnit().words.length;
      state.currentWordIdx = (state.currentWordIdx - 1 + len) % len;
      saveState(); renderVocabView(); window.G2Audio.speak(getWord().word);
    });
    els.btnVocabNext.addEventListener('click', () => {
      const len = getUnit().words.length;
      state.currentWordIdx = (state.currentWordIdx + 1) % len;
      saveState(); renderVocabView(); window.G2Audio.speak(getWord().word);
    });

    // 拼字與手寫控制
    els.btnSpellPrev.addEventListener('click', () => {
      const len = getUnit().words.length;
      state.currentWordIdx = (state.currentWordIdx - 1 + len) % len;
      saveState(); renderSpellView();
    });
    els.btnSpellNext.addEventListener('click', () => {
      const len = getUnit().words.length;
      state.currentWordIdx = (state.currentWordIdx + 1) % len;
      saveState(); renderSpellView();
    });
    els.btnSpellSpeak.addEventListener('click', () => window.G2Audio.speak(getWord().word));
    els.btnSpellSlow.addEventListener('click', () => window.G2Audio.speakSlow(getWord().word));
    els.btnSpellHint.addEventListener('click', () => {
      if (spellState.done) return;
      const idx = spellState.placed.indexOf(null);
      if (idx === -1) return;
      const needed = spellState.chars[idx];
      const tile = spellState.tiles.find((t) => t.c === needed && !spellState.used.has(t.id));
      if (!tile) return;
      spellState.placed[idx] = tile;
      spellState.used.add(tile.id);
      window.G2Audio.playTile();
      checkSpellComplete();
      renderSpellBoard();
    });
    els.btnSpellClear.addEventListener('click', () => setupSpellWord(getWord()));

    els.chkShowGuide.addEventListener('change', () => { if (wordPad) wordPad.setShowGuide(els.chkShowGuide.checked); });
    els.chkSPenWrite.addEventListener('change', () => {
      state.settings.sPenOnly = els.chkSPenWrite.checked;
      saveState(); syncSettingsUI();
    });
    document.querySelectorAll('.pen-dot').forEach((d) => {
      d.addEventListener('click', () => {
        document.querySelectorAll('.pen-dot').forEach((x) => x.classList.remove('is-selected'));
        d.classList.add('is-selected');
        if (wordPad) wordPad.setColor(d.dataset.color);
        els.btnToolPen.classList.add('is-active');
        els.btnToolEraser.classList.remove('is-active');
      });
    });
    els.btnToolPen.addEventListener('click', () => {
      if (wordPad) wordPad.setTool('pen');
      els.btnToolPen.classList.add('is-active');
      els.btnToolEraser.classList.remove('is-active');
    });
    els.btnToolEraser.addEventListener('click', () => {
      if (wordPad) wordPad.setTool('eraser');
      els.btnToolEraser.classList.add('is-active');
      els.btnToolPen.classList.remove('is-active');
    });
    els.btnWriteUndo.addEventListener('click', () => { if (wordPad) wordPad.undo(); });
    els.btnWriteClear.addEventListener('click', () => { if (wordPad) wordPad.clear(); });
    els.btnPeekWord.addEventListener('click', () => {
      els.peekWordText.hidden = !els.peekWordText.hidden;
    });
    const goSpellOffset = (delta) => {
      const len = getUnit().words.length;
      state.currentWordIdx = (state.currentWordIdx + delta + len) % len;
      saveState();
      renderSpellView();
    };
    els.btnWritePrev.addEventListener('click', () => goSpellOffset(-1));
    els.btnWriteNext.addEventListener('click', () => goSpellOffset(1));
    els.btnWriteSpeak.addEventListener('click', () => window.G2Audio.speak(getWord().word));

    // 清除暫存錄音
    els.btnClearRecs.addEventListener('click', clearTempRecordings);
    els.btnClearRecsSettings.addEventListener('click', clearTempRecordings);

    // 句型手寫彈窗
    els.btnCloseSentPad.addEventListener('click', () => { els.sentencePadModal.hidden = true; });
    els.btnSentQ.addEventListener('click', () => { activeSentSide = 'q'; renderSentencePadTarget(); });
    els.btnSentA.addEventListener('click', () => { activeSentSide = 'a'; renderSentencePadTarget(); });
    els.btnSentSpeak.addEventListener('click', () => {
      if (!activeSentDlg) return;
      window.G2Audio.speak(activeSentSide === 'a' ? activeSentDlg.a : activeSentDlg.q);
    });
    els.btnSentSlow.addEventListener('click', () => {
      if (!activeSentDlg) return;
      window.G2Audio.speakSlow(activeSentSide === 'a' ? activeSentDlg.a : activeSentDlg.q);
    });
    els.chkSentGuide.addEventListener('change', () => {
      if (sentencePad) sentencePad.setShowGuide(els.chkSentGuide.checked);
    });
    els.chkSentSPen.addEventListener('change', () => {
      state.settings.sPenOnly = els.chkSentSPen.checked;
      saveState();
      syncSettingsUI();
    });
    document.querySelectorAll('.sent-pen-dot').forEach((d) => {
      d.addEventListener('click', () => {
        document.querySelectorAll('.sent-pen-dot').forEach((x) => x.classList.remove('is-selected'));
        d.classList.add('is-selected');
        if (sentencePad) sentencePad.setColor(d.dataset.color);
        els.btnSentPen.classList.add('is-active');
        els.btnSentEraser.classList.remove('is-active');
      });
    });
    els.btnSentPen.addEventListener('click', () => {
      if (sentencePad) sentencePad.setTool('pen');
      els.btnSentPen.classList.add('is-active');
      els.btnSentEraser.classList.remove('is-active');
    });
    els.btnSentEraser.addEventListener('click', () => {
      if (sentencePad) sentencePad.setTool('eraser');
      els.btnSentEraser.classList.add('is-active');
      els.btnSentPen.classList.remove('is-active');
    });
    els.btnSentUndo.addEventListener('click', () => { if (sentencePad) sentencePad.undo(); });
    els.btnSentClear.addEventListener('click', () => { if (sentencePad) sentencePad.clear(); });
    els.btnSentPeek.addEventListener('click', () => {
      els.sentPeekText.hidden = !els.sentPeekText.hidden;
    });

    // 測驗
    document.querySelectorAll('.scope-btn').forEach((b) => {
      b.addEventListener('click', () => {
        quizScope = b.dataset.scope;
        document.querySelectorAll('.scope-btn').forEach((x) => x.classList.toggle('is-active', x === b));
      });
    });
    els.btnStartQuiz.addEventListener('click', () => startQuiz());

    // 錯題本
    els.btnWrongBank.addEventListener('click', openWrongModal);
    els.btnCloseWrong.addEventListener('click', () => { els.wrongModal.hidden = true; });
    els.btnClearWrong.addEventListener('click', () => {
      if (window.confirm('確定清空所有錯題嗎？')) {
        state.wrongBank = []; saveState(); updateWrongBadge(); openWrongModal();
      }
    });
    els.btnQuizWrong.addEventListener('click', () => {
      els.wrongModal.hidden = true;
      switchMode('quiz');
      startQuiz('wrong');
    });

    // 設定
    els.btnSettings.addEventListener('click', () => { syncSettingsUI(); els.settingsModal.hidden = false; });
    els.btnCloseSettings.addEventListener('click', () => { els.settingsModal.hidden = true; });
    els.optRate.addEventListener('input', () => {
      const v = Number(els.optRate.value);
      state.settings.speechRate = v; els.rateVal.textContent = v.toFixed(2);
      window.G2Audio.setSettings(v, state.settings.speechPitch); saveState();
    });
    els.optPitch.addEventListener('input', () => {
      const v = Number(els.optPitch.value);
      state.settings.speechPitch = v; els.pitchVal.textContent = v.toFixed(2);
      window.G2Audio.setSettings(state.settings.speechRate, v); saveState();
    });
    els.optSPenOnly.addEventListener('change', () => {
      state.settings.sPenOnly = els.optSPenOnly.checked; saveState(); syncSettingsUI();
    });
    els.btnTestVoice.addEventListener('click', () => window.G2Audio.speak('Hello! Let us learn English together.'));
    els.btnResetAll.addEventListener('click', () => {
      if (window.confirm('確定要清除所有熟練單字、錯題本與徽章紀錄嗎？')) {
        state.masteredWords = {}; state.wrongBank = []; state.unitBadges = {}; state.thinkingSolved = {};
        saveState(); renderAllForCurrentMode();
      }
    });

    // 離開
    els.btnExitApp.addEventListener('click', () => {
      try { window.close(); } catch (e) {}
      setTimeout(() => { els.exitOverlay.hidden = false; }, 150);
    });
    els.btnCancelExit.addEventListener('click', () => { els.exitOverlay.hidden = true; });

    [els.wrongModal, els.settingsModal, els.sentencePadModal].forEach((m) => {
      m.addEventListener('click', (e) => { if (e.target === m) m.hidden = true; });
    });
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    cacheElements();
    window.G2Audio.init({ rate: state.settings.speechRate, pitch: state.settings.speechPitch });
    initWordPad();
    updateRecTempCount();
    bindEvents();
    switchMode(state.mode || 'vocab');
    registerSW();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
