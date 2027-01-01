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
    stemSolved: {},      // { missionId: true }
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
  let stemMissionIdx = 0;
  let stemShowZh = true;
  let stemActiveMissionKey = null;
  let stemClassifyState = null; // { placed: { itemId: 'a'|'b' }, checked: false, results: {} }
  let stemSeqState = null;      // { pool: [...steps], slots: [step|null], checked: false, results: [] }
  let stemActiveItemId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const p = JSON.parse(raw);
      return {
        mode: ['vocab', 'dialogue', 'spell', 'quiz', 'stem'].includes(p.mode) ? p.mode : 'vocab',
        semester: p.semester === 2 ? 2 : 1,
        currentUnitId: typeof p.currentUnitId === 'string' ? p.currentUnitId : 'u01',
        currentWordIdx: typeof p.currentWordIdx === 'number' ? Math.max(0, Math.min(9, p.currentWordIdx)) : 0,
        masteredWords: p.masteredWords && typeof p.masteredWords === 'object' ? p.masteredWords : {},
        wrongBank: Array.isArray(p.wrongBank) ? p.wrongBank : [],
        unitBadges: p.unitBadges && typeof p.unitBadges === 'object' ? p.unitBadges : {},
        thinkingSolved: p.thinkingSolved && typeof p.thinkingSolved === 'object' ? p.thinkingSolved : {},
        stemSolved: p.stemSolved && typeof p.stemSolved === 'object' ? p.stemSolved : {},
        settings: { ...DEFAULT_STATE.settings, ...(p.settings || {}) }
      };
    } catch (e) { return cloneDefault(); }
  }

  function cloneDefault() {
    return {
      ...DEFAULT_STATE,
      masteredWords: {}, wrongBank: [], unitBadges: {}, thinkingSolved: {}, stemSolved: {},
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
      'viewVocab', 'viewDialogue', 'viewSpell', 'viewQuiz', 'viewStem',
      'unitThemeTag', 'unitTitleHeading', 'unitProgressText', 'wordListGrid',
      'vocabCard', 'vocabIndexChip', 'btnMaskZh', 'btnMaskEn',
      'vocabEmoji', 'vocabWord', 'vocabPhonics', 'vocabZh',
      'btnSpeakExample', 'vocabExample', 'vocabExampleZh',
      'btnVocabPrev', 'btnVocabSpeak', 'btnVocabSlow', 'btnVocabNext',
      'phonicsTitle', 'phonicsTip', 'phonicsSamples',
      'dlgUnitTitle', 'dialogueList', 'btnClearRecs', 'recTempCount',
      'thinkingBadge', 'thinkingStatus', 'thinkingPrompt', 'thinkingPromptZh', 'thinkingOptions', 'thinkingFeedback', 'btnGoStemFromDlg',
      'btnSpellPrev', 'spellIdxLabel', 'btnSpellNext', 'spellEmoji', 'spellZh', 'spellPhonicsHint',
      'btnSpellSpeak', 'btnSpellSlow', 'spellSlots', 'spellTiles', 'spellFeedback', 'btnSpellHint', 'btnSpellClear',
      'chkShowGuide', 'chkSPenWrite', 'btnToolPen', 'btnToolEraser', 'btnWriteUndo', 'btnWriteClear',
      'wordPadCanvas', 'writePalmToast', 'btnPeekWord', 'peekWordText', 'btnWritePrev', 'btnWriteSpeak', 'btnWriteNext',
      'btnStartQuiz', 'quizStage', 'badgesSummary', 'badgesGrid',
      'stemBookBadge', 'stemLessonHeading', 'stemSkillChips', 'stemLessonProgress', 'btnStemZhToggle',
      'btnStemPrevLesson', 'stemMissionTabs', 'btnStemNextLesson', 'stemMissionStage',
      'stemTotalProgress', 'stemLessonMap',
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
      const stemLesson = (window.G2_STEM_LESSONS || []).find((l) => l.unitId === u.id);
      const stemDone = stemLesson ? stemLesson.missions.every((m) => state.stemSolved[m.id]) : false;
      const badge = state.mode === 'stem'
        ? (stemDone ? ' 🪐' : '')
        : (state.unitBadges[u.id] >= 80 ? ' 🏆' : '');
      btn.textContent = `${u.icon} U${u.number} ${u.zhTitle}${badge}`;
      btn.addEventListener('click', () => {
        if (window.G2Audio) window.G2Audio.playPop();
        state.currentUnitId = u.id;
        state.currentWordIdx = 0;
        stemMissionIdx = 0;
        stemActiveMissionKey = null;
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
    els.viewStem.classList.toggle('is-active', mode === 'stem');
    renderAllForCurrentMode();
  }

  function renderAllForCurrentMode() {
    renderUnitBar();
    updateWrongBadge();
    if (state.mode === 'vocab') renderVocabView();
    else if (state.mode === 'dialogue') renderDialogueView();
    else if (state.mode === 'spell') renderSpellView();
    else if (state.mode === 'quiz') renderBadges();
    else if (state.mode === 'stem') renderStemView();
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

  // ============ 模式 5：TEAMMS STEM 2（Venus Book）科學探究拓展 ============

  function getStemLesson() {
    const lessons = window.G2_STEM_LESSONS || [];
    return lessons.find((l) => l.unitId === state.currentUnitId) || lessons[0];
  }

  function shuffleNotSame(arr) {
    if (arr.length <= 1) return arr.slice();
    let res = shuffle(arr);
    let tries = 0;
    while (tries < 10 && res.every((x, i) => x.id === arr[i].id)) {
      res = shuffle(arr);
      tries += 1;
    }
    if (res.every((x, i) => x.id === arr[i].id)) {
      res = arr.slice(1).concat([arr[0]]);
    }
    return res;
  }

  function syncStemZhVisibility() {
    els.btnStemZhToggle.setAttribute('aria-pressed', stemShowZh ? 'true' : 'false');
    els.btnStemZhToggle.textContent = stemShowZh ? '💡 中文輔助：開' : '🙈 中文輔助：關';
    els.stemMissionStage.querySelectorAll('.stem-zh-helper').forEach((node) => {
      node.classList.toggle('stem-zh-hidden', !stemShowZh);
    });
  }

  function goStemMissionNext() {
    const lesson = getStemLesson();
    if (!lesson) return;
    if (stemMissionIdx + 1 < lesson.missions.length) {
      stemMissionIdx += 1;
      stemActiveMissionKey = null;
      renderStemView();
    } else {
      goStemLessonOffset(1);
    }
  }

  function goStemLessonOffset(delta) {
    const lessons = window.G2_STEM_LESSONS || [];
    if (!lessons.length) return;
    const curIdx = lessons.findIndex((l) => l.unitId === state.currentUnitId);
    const nextIdx = (curIdx + delta + lessons.length) % lessons.length;
    const nextLesson = lessons[nextIdx];
    state.semester = nextLesson.semester;
    state.currentUnitId = nextLesson.unitId;
    state.currentWordIdx = 0;
    stemMissionIdx = 0;
    stemActiveMissionKey = null;
    saveState();
    renderAllForCurrentMode();
  }

  function renderStemView() {
    const lessons = window.G2_STEM_LESSONS || [];
    const skills = window.G2_STEM_SKILLS || {};
    const lesson = getStemLesson();
    if (!lesson) return;

    if (stemMissionIdx < 0 || stemMissionIdx >= lesson.missions.length) stemMissionIdx = 0;
    const mission = lesson.missions[stemMissionIdx];

    els.stemBookBadge.textContent = `🚀 TEAMMS STEM 2・Venus Book・${lesson.pages}`;
    els.stemLessonHeading.textContent = `${lesson.icon} Lesson ${lesson.lesson} ${lesson.titleEn}（${lesson.titleZh}）`;

    els.stemSkillChips.innerHTML = '';
    lesson.skills.forEach((skKey) => {
      const sk = skills[skKey];
      if (!sk) return;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'stem-skill-chip';
      chip.style.setProperty('--sk-bg', sk.bg);
      chip.style.setProperty('--sk-color', sk.color);
      chip.textContent = `${sk.icon} ${sk.en} · ${sk.zh}`;
      chip.addEventListener('click', () => window.G2Audio.speak(sk.en));
      els.stemSkillChips.appendChild(chip);
    });

    const lessonSolvedCount = lesson.missions.filter((m) => state.stemSolved[m.id]).length;
    els.stemLessonProgress.textContent = `本課 ${lessonSolvedCount} / ${lesson.missions.length}`;

    els.stemMissionTabs.innerHTML = '';
    lesson.missions.forEach((m, i) => {
      const sk = skills[m.skill] || { icon: '🚀', zh: '' };
      const solved = Boolean(state.stemSolved[m.id]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stem-mission-tab${i === stemMissionIdx ? ' is-active' : ''}${solved ? ' is-solved' : ''}`;
      btn.textContent = `${solved ? '✅' : sk.icon} 任務 ${i + 1}`;
      btn.addEventListener('click', () => {
        window.G2Audio.playPop();
        stemMissionIdx = i;
        stemActiveMissionKey = null;
        renderStemView();
      });
      els.stemMissionTabs.appendChild(btn);
    });

    if (stemActiveMissionKey !== mission.id) {
      stemActiveMissionKey = mission.id;
      stemActiveItemId = null;
      if (mission.type === 'classify') {
        stemClassifyState = { placed: {}, checked: false, results: {} };
      } else if (mission.type === 'sequence') {
        stemSeqState = {
          pool: shuffleNotSame(mission.steps),
          slots: new Array(mission.steps.length).fill(null),
          checked: false,
          results: []
        };
      }
    }

    renderStemMission(lesson, mission);
    syncStemZhVisibility();

    // Venus 12 課探險地圖
    let totalDone = 0;
    let totalAll = 0;
    els.stemLessonMap.innerHTML = '';
    lessons.forEach((l) => {
      const done = l.missions.filter((m) => state.stemSolved[m.id]).length;
      totalDone += done;
      totalAll += l.missions.length;
      const tile = document.createElement('button');
      tile.type = 'button';
      const isComplete = done === l.missions.length;
      tile.className = `stem-map-tile${l.unitId === lesson.unitId ? ' is-active' : ''}${isComplete ? ' is-complete' : ''}`;
      tile.style.setProperty('--st-accent', l.accent);
      tile.style.setProperty('--st-bg', l.cardBg);
      tile.innerHTML = `
        <div class="stem-map-icon">${isComplete ? '🪐' : l.icon}</div>
        <div class="stem-map-name">L${l.lesson} ${l.titleZh.slice(0, 4)}</div>
        <div class="stem-map-prog">${done} / ${l.missions.length}</div>
      `;
      tile.addEventListener('click', () => {
        window.G2Audio.playPop();
        state.semester = l.semester;
        state.currentUnitId = l.unitId;
        state.currentWordIdx = 0;
        stemMissionIdx = 0;
        stemActiveMissionKey = null;
        saveState();
        renderAllForCurrentMode();
      });
      els.stemLessonMap.appendChild(tile);
    });
    els.stemTotalProgress.textContent = `${totalDone} / ${totalAll} 任務`;
  }

  function buildStemFeedbackHtml(isRight, mission) {
    const isLast = stemMissionIdx + 1 >= (getStemLesson().missions.length || 3);
    return `
      <div class="stem-feedback-box ${isRight ? 'is-right' : 'is-wrong'}">
        <div class="stem-feedback-texts">
          <div class="stem-feedback-en">${isRight ? '🎉 Awesome!' : '💪 Try again!'} ${mission.explanationEn}</div>
          <div class="stem-feedback-zh stem-zh-helper">${mission.explanationZh}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="tool-btn js-stem-say-exp">🔊 聽解說</button>
          ${isRight ? `<button type="button" class="speak-main-btn js-stem-next" style="flex:0 0 auto;padding:8px 16px;font-size:14px;">${isLast ? '下一課 ➡️' : '下一個任務 ➡️'}</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderStemMission(lesson, mission) {
    const sk = (window.G2_STEM_SKILLS || {})[mission.skill] || { en: 'STEM', zh: '探究', icon: '🚀', color: '#4F46E5', bg: '#EEF2FF' };
    const stage = els.stemMissionStage;
    stage.innerHTML = '';

    // 題目與朗讀列
    const promptBox = document.createElement('div');
    promptBox.className = 'stem-prompt-box';
    promptBox.innerHTML = `
      <div class="stem-prompt-texts">
        <span class="stem-prompt-badge" style="background:${sk.bg};color:${sk.color};">${sk.icon} ${sk.en} · ${sk.zh}</span>
        <div class="stem-prompt-en">${mission.promptEn}</div>
        <div class="stem-prompt-zh stem-zh-helper">${mission.promptZh}</div>
      </div>
      <div class="stem-audio-row">
        <button type="button" class="tool-btn js-stem-speak">🔊 正常朗讀</button>
        <button type="button" class="tool-btn js-stem-slow">🐢 慢速</button>
      </div>
    `;
    promptBox.querySelector('.js-stem-speak').addEventListener('click', () => window.G2Audio.speak(mission.promptEn));
    promptBox.querySelector('.js-stem-slow').addEventListener('click', () => window.G2Audio.speakSlow(mission.promptEn));
    stage.appendChild(promptBox);

    const body = document.createElement('div');
    body.style.display = 'flex';
    body.style.flexDirection = 'column';
    body.style.gap = '12px';
    stage.appendChild(body);

    const fbWrap = document.createElement('div');
    stage.appendChild(fbWrap);

    const bindFbButtons = () => {
      const sayBtn = fbWrap.querySelector('.js-stem-say-exp');
      if (sayBtn) sayBtn.addEventListener('click', () => window.G2Audio.speak(mission.explanationEn));
      const nextBtn = fbWrap.querySelector('.js-stem-next');
      if (nextBtn) nextBtn.addEventListener('click', goStemMissionNext);
      syncStemZhVisibility();
    };

    const markSolvedAndRefreshCounts = () => {
      state.stemSolved[mission.id] = true;
      saveState();
      renderUnitBar();
      const lDone = lesson.missions.filter((m) => state.stemSolved[m.id]).length;
      els.stemLessonProgress.textContent = `本課 ${lDone} / ${lesson.missions.length}`;
      const tabBtns = els.stemMissionTabs.querySelectorAll('.stem-mission-tab');
      if (tabBtns[stemMissionIdx]) {
        tabBtns[stemMissionIdx].classList.add('is-solved');
        tabBtns[stemMissionIdx].textContent = `✅ 任務 ${stemMissionIdx + 1}`;
      }
      let tDone = 0; let tAll = 0;
      (window.G2_STEM_LESSONS || []).forEach((l) => {
        tDone += l.missions.filter((m) => state.stemSolved[m.id]).length;
        tAll += l.missions.length;
      });
      els.stemTotalProgress.textContent = `${tDone} / ${tAll} 任務`;
    };

    if (mission.type === 'classify') {
      const renderClassify = () => {
        body.innerHTML = '';
        const binsGrid = document.createElement('div');
        binsGrid.className = 'stem-bins-grid';

        mission.bins.forEach((b) => {
          const binEl = document.createElement('div');
          binEl.className = `stem-bin${stemActiveItemId ? ' is-target-ready' : ''}`;
          binEl.innerHTML = `
            <div class="stem-bin-head">
              <span class="stem-bin-emoji">${b.emoji}</span>
              <div>
                <div class="stem-bin-en">${b.labelEn}</div>
                <div class="stem-bin-zh stem-zh-helper">${b.labelZh}</div>
              </div>
            </div>
            <div class="stem-bin-items"></div>
          `;
          const itemsWrap = binEl.querySelector('.stem-bin-items');
          mission.items.filter((it) => stemClassifyState.placed[it.id] === b.id).forEach((it) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            const res = stemClassifyState.results[it.id];
            chip.className = `stem-item-chip${res === true ? ' is-right' : (res === false ? ' is-wrong' : '')}`;
            chip.innerHTML = `<span>${it.emoji}</span><span>${it.labelEn}</span><span class="stem-item-zh stem-zh-helper">${it.labelZh}</span>`;
            chip.addEventListener('click', (e) => {
              e.stopPropagation();
              delete stemClassifyState.placed[it.id];
              stemClassifyState.checked = false;
              stemClassifyState.results = {};
              window.G2Audio.playPop();
              fbWrap.innerHTML = '';
              renderClassify();
            });
            itemsWrap.appendChild(chip);
          });

          binEl.addEventListener('click', () => {
            if (!stemActiveItemId) return;
            stemClassifyState.placed[stemActiveItemId] = b.id;
            stemActiveItemId = null;
            stemClassifyState.checked = false;
            stemClassifyState.results = {};
            window.G2Audio.playTile();
            fbWrap.innerHTML = '';
            renderClassify();
          });
          binsGrid.appendChild(binEl);
        });
        body.appendChild(binsGrid);

        const unplaced = mission.items.filter((it) => !stemClassifyState.placed[it.id]);
        const poolEl = document.createElement('div');
        poolEl.className = 'stem-item-pool';
        if (unplaced.length === 0) {
          poolEl.innerHTML = '<span style="font-size:14px;font-weight:800;color:#059669;">所有物品都放好囉！點下方「檢查分類」吧。</span>';
        } else {
          unplaced.forEach((it) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = `stem-item-chip${stemActiveItemId === it.id ? ' is-selected' : ''}`;
            chip.innerHTML = `<span>${it.emoji}</span><span>${it.labelEn}</span><span class="stem-item-zh stem-zh-helper">${it.labelZh}</span>`;
            chip.addEventListener('click', () => {
              stemActiveItemId = stemActiveItemId === it.id ? null : it.id;
              window.G2Audio.speak(it.labelEn);
              renderClassify();
            });
            poolEl.appendChild(chip);
          });
        }
        body.appendChild(poolEl);

        const hintLine = document.createElement('div');
        hintLine.style.textAlign = 'center';
        hintLine.style.fontSize = '13px';
        hintLine.style.fontWeight = '700';
        hintLine.style.color = '#64748B';
        hintLine.textContent = unplaced.length > 0
          ? '💡 先點一下物品卡片，再點上方的分類箱放進去！（點箱內卡片可拿回）'
          : '準備好了就按檢查！';
        body.appendChild(hintLine);

        const actBar = document.createElement('div');
        actBar.className = 'stem-action-bar';
        actBar.innerHTML = `
          <button type="button" class="soft-btn js-cls-reset">🔄 全部重放</button>
          <button type="button" class="speak-main-btn js-cls-check">✅ 檢查分類</button>
        `;
        actBar.querySelector('.js-cls-reset').addEventListener('click', () => {
          stemClassifyState = { placed: {}, checked: false, results: {} };
          stemActiveItemId = null;
          fbWrap.innerHTML = '';
          renderClassify();
        });
        actBar.querySelector('.js-cls-check').addEventListener('click', () => {
          if (unplaced.length > 0) {
            window.G2Audio.playWrong();
            fbWrap.innerHTML = `<div class="stem-feedback-box is-wrong"><div class="stem-feedback-texts"><div class="stem-feedback-en">還有 ${unplaced.length} 個物品還沒放進分類箱喔！</div></div></div>`;
            return;
          }
          let allRight = true;
          stemClassifyState.results = {};
          mission.items.forEach((it) => {
            const ok = stemClassifyState.placed[it.id] === it.bin;
            stemClassifyState.results[it.id] = ok;
            if (!ok) allRight = false;
          });
          stemClassifyState.checked = true;
          if (allRight) {
            window.G2Audio.playCorrect();
            markSolvedAndRefreshCounts();
          } else {
            window.G2Audio.playWrong();
          }
          renderClassify();
          fbWrap.innerHTML = buildStemFeedbackHtml(allRight, mission);
          bindFbButtons();
        });
        body.appendChild(actBar);
        syncStemZhVisibility();
      };
      renderClassify();
      return;
    }

    if (mission.type === 'data') {
      const maxVal = Math.max(1, ...mission.bars.map((b) => b.value));
      const chart = document.createElement('div');
      chart.className = 'stem-chart-card';
      chart.innerHTML = `
        <div class="stem-chart-title">📊 ${mission.chartTitleEn}<span class="stem-chart-sub stem-zh-helper">${mission.chartTitleZh}</span></div>
        ${mission.bars.map((b) => `
          <div class="stem-bar-row">
            <div class="stem-bar-label"><span>${b.emoji}</span><span>${b.label}</span></div>
            <div class="stem-bar-track"><div class="stem-bar-fill" style="width:${Math.round((b.value / maxVal) * 100)}%;background:${b.color};"></div></div>
            <div class="stem-bar-val">${b.value} ${mission.unitLabel}</div>
          </div>
        `).join('')}
      `;
      body.appendChild(chart);
    }

    if (mission.type === 'predict') {
      const clue = document.createElement('div');
      clue.className = 'stem-clue-banner';
      clue.innerHTML = `
        <div class="stem-clue-emoji">${mission.clueEmoji || '🔎'}</div>
        <div>
          <div class="stem-clue-en">${mission.clueEn || ''}</div>
          <div class="stem-clue-zh stem-zh-helper">${mission.clueZh || ''}</div>
        </div>
      `;
      body.appendChild(clue);
    }

    if (mission.type === 'data' || mission.type === 'predict') {
      const grid = document.createElement('div');
      grid.className = 'stem-options-grid';
      mission.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stem-opt-btn';
        btn.innerHTML = `
          <span class="stem-opt-emoji">${opt.emoji || '🔹'}</span>
          <span>
            <div class="stem-opt-en">${opt.labelEn}</div>
            <div class="stem-opt-zh stem-zh-helper">${opt.labelZh || ''}</div>
          </span>
        `;
        btn.addEventListener('click', () => {
          grid.querySelectorAll('.stem-opt-btn').forEach((b) => b.classList.remove('is-right', 'is-wrong'));
          const ok = i === mission.answerIndex;
          btn.classList.add(ok ? 'is-right' : 'is-wrong');
          if (ok) {
            window.G2Audio.playCorrect();
            markSolvedAndRefreshCounts();
          } else {
            window.G2Audio.playWrong();
          }
          fbWrap.innerHTML = buildStemFeedbackHtml(ok, mission);
          bindFbButtons();
        });
        grid.appendChild(btn);
      });
      body.appendChild(grid);
      return;
    }

    if (mission.type === 'sequence') {
      const renderSeq = () => {
        body.innerHTML = '';
        const slotsEl = document.createElement('div');
        slotsEl.className = 'stem-seq-slots';
        stemSeqState.slots.forEach((step, idx) => {
          const slot = document.createElement('button');
          slot.type = 'button';
          const res = stemSeqState.checked ? stemSeqState.results[idx] : null;
          slot.className = `stem-seq-slot${step ? ' is-filled' : ''}${res === true ? ' is-right' : (res === false ? ' is-wrong' : '')}`;
          slot.innerHTML = step
            ? `<div class="stem-seq-num">STEP ${idx + 1}</div><div style="font-size:26px;">${step.emoji}</div><div class="stem-seq-en">${step.textEn}</div><div class="stem-seq-zh stem-zh-helper">${step.textZh}</div>`
            : `<div class="stem-seq-num">STEP ${idx + 1}</div><div style="color:#94A3B8;font-size:13px;font-weight:800;">點下方卡片放入</div>`;
          slot.addEventListener('click', () => {
            if (!step) return;
            stemSeqState.slots[idx] = null;
            stemSeqState.checked = false;
            stemSeqState.results = [];
            window.G2Audio.playPop();
            fbWrap.innerHTML = '';
            renderSeq();
          });
          slotsEl.appendChild(slot);
        });
        body.appendChild(slotsEl);

        const placedIds = new Set(stemSeqState.slots.filter(Boolean).map((s) => s.id));
        const poolEl = document.createElement('div');
        poolEl.className = 'stem-seq-pool';
        stemSeqState.pool.forEach((step) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `stem-seq-card${placedIds.has(step.id) ? ' is-used' : ''}`;
          card.innerHTML = `<span style="font-size:28px;">${step.emoji}</span><span><div class="stem-seq-en">${step.textEn}</div><div class="stem-seq-zh stem-zh-helper">${step.textZh}</div></span>`;
          card.addEventListener('click', () => {
            if (placedIds.has(step.id)) return;
            const empty = stemSeqState.slots.indexOf(null);
            if (empty === -1) return;
            stemSeqState.slots[empty] = step;
            stemSeqState.checked = false;
            stemSeqState.results = [];
            window.G2Audio.playTile();
            window.G2Audio.speak(step.textEn);
            fbWrap.innerHTML = '';
            renderSeq();
          });
          poolEl.appendChild(card);
        });
        body.appendChild(poolEl);

        const actBar = document.createElement('div');
        actBar.className = 'stem-action-bar';
        actBar.innerHTML = `
          <button type="button" class="soft-btn js-seq-reset">🔄 重新排</button>
          <button type="button" class="speak-main-btn js-seq-check">✅ 檢查順序</button>
        `;
        actBar.querySelector('.js-seq-reset').addEventListener('click', () => {
          stemSeqState = {
            pool: shuffleNotSame(mission.steps),
            slots: new Array(mission.steps.length).fill(null),
            checked: false,
            results: []
          };
          fbWrap.innerHTML = '';
          renderSeq();
        });
        actBar.querySelector('.js-seq-check').addEventListener('click', () => {
          if (stemSeqState.slots.includes(null)) {
            window.G2Audio.playWrong();
            fbWrap.innerHTML = `<div class="stem-feedback-box is-wrong"><div class="stem-feedback-texts"><div class="stem-feedback-en">請先把 ${mission.steps.length} 個步驟都放進格子裡喔！</div></div></div>`;
            return;
          }
          stemSeqState.results = stemSeqState.slots.map((s, i) => s.id === mission.steps[i].id);
          const allRight = stemSeqState.results.every(Boolean);
          stemSeqState.checked = true;
          if (allRight) {
            window.G2Audio.playCorrect();
            markSolvedAndRefreshCounts();
          } else {
            window.G2Audio.playWrong();
          }
          renderSeq();
          fbWrap.innerHTML = buildStemFeedbackHtml(allRight, mission);
          bindFbButtons();
        });
        body.appendChild(actBar);
        syncStemZhVisibility();
      };
      renderSeq();
    }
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
      state.semester = 1; state.currentUnitId = 'u01'; state.currentWordIdx = 0; stemMissionIdx = 0; stemActiveMissionKey = null; saveState(); renderAllForCurrentMode();
    });
    els.btnSem2.addEventListener('click', () => {
      state.semester = 2; state.currentUnitId = 'u07'; state.currentWordIdx = 0; stemMissionIdx = 0; stemActiveMissionKey = null; saveState(); renderAllForCurrentMode();
    });

    // STEM 拓展館
    els.btnGoStemFromDlg.addEventListener('click', () => {
      window.G2Audio.playPop();
      stemMissionIdx = 0;
      stemActiveMissionKey = null;
      switchMode('stem');
    });
    els.btnStemZhToggle.addEventListener('click', () => {
      stemShowZh = !stemShowZh;
      syncStemZhVisibility();
    });
    els.btnStemPrevLesson.addEventListener('click', () => goStemLessonOffset(-1));
    els.btnStemNextLesson.addEventListener('click', () => goStemLessonOffset(1));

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
      if (window.confirm('確定要清除所有熟練單字、錯題本、徽章與 STEM 任務紀錄嗎？')) {
        state.masteredWords = {}; state.wrongBank = []; state.unitBadges = {}; state.thinkingSolved = {}; state.stemSolved = {};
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
