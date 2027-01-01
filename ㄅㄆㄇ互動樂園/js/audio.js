/**
 * ㄅㄆㄇ 互動樂園 — 音效引擎、語音播放與家長錄音室（IndexedDB）
 * 優先順序：家長錄音室（IndexedDB） → audio/ 自訂清單 → 內建 speechSynthesis（zh-TW）
 */
(function () {
  const DB_NAME = 'zhuyin_parent_audio';
  const DB_VERSION = 1;
  const STORE_NAME = 'clips';

  const SoundEngine = {
    ctx: null,
    voices: [],
    preferredVoice: null,
    rate: 0.82,
    pitch: 1.05,
    pronunciationMode: 'homophone', // 'homophone' | 'native'
    muted: false,
    dbPromise: null,
    recordingKeys: new Set(),
    activeAudio: null,
    mediaRecorder: null,
    recordingChunks: [],
    recordingStream: null,
    isRecording: false,
    recordingMime: '',
    speakToken: 0,
    lastTickAt: 0,

    init(options) {
      if (options) {
        if (typeof options.rate === 'number') this.rate = options.rate;
        if (typeof options.pitch === 'number') this.pitch = options.pitch;
        if (options.pronunciationMode === 'native' || options.pronunciationMode === 'homophone') {
          this.pronunciationMode = options.pronunciationMode;
        }
        if (typeof options.muted === 'boolean') this.muted = options.muted;
      }
      this.initVoices();
      this.initDB().catch(() => {
        // IndexedDB 不可用時（部分無痕模式或特殊環境）仍可正常使用內建語音
      });
    },

    unlockAudio() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      } catch (e) {
        // 忽略瀏覽器音訊解鎖例外
      }
    },

    setSpeechSettings(rate, pitch) {
      if (typeof rate === 'number') this.rate = Math.max(0.5, Math.min(1.5, rate));
      if (typeof pitch === 'number') this.pitch = Math.max(0.5, Math.min(1.6, pitch));
    },

    setPronunciationMode(mode) {
      if (mode === 'native' || mode === 'homophone') {
        this.pronunciationMode = mode;
      }
    },

    _getSymbolTtsText(item) {
      if (!item) return '';
      return this.pronunciationMode === 'native' ? item.symbol : item.ttsChar;
    },

    initVoices() {
      if (!('speechSynthesis' in window)) return;
      const load = () => {
        try {
          const list = window.speechSynthesis.getVoices() || [];
          this.voices = list;
          this.preferredVoice =
            list.find((v) => v.lang && v.lang.toLowerCase() === 'zh-tw') ||
            list.find((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('zh-hant')) ||
            list.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
            null;
        } catch (e) {
          this.preferredVoice = null;
        }
      };
      load();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = load;
      }
    },

    // ============ Web Audio API 合成音效 ============

    _ensureCtx() {
      if (this.muted) return null;
      this.unlockAudio();
      return this.ctx;
    },

    _tone(freq, startOffset, duration, volume, type, slideToFreq) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + (startOffset || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (typeof slideToFreq === 'number') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    },

    playPop() {
      this._tone(420, 0, 0.09, 0.14, 'sine', 640);
    },

    playCrayonTick() {
      const now = performance.now();
      if (now - this.lastTickAt < 95) return;
      this.lastTickAt = now;
      const freq = 660 + Math.random() * 240;
      this._tone(freq, 0, 0.045, 0.035, 'triangle', freq * 1.12);
    },

    playStrokeDone(strokeIdx) {
      // 五聲音階上揚音（C5, D5, E5, G5, A5, C6）
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const base = notes[(strokeIdx || 0) % notes.length];
      this._tone(base, 0, 0.16, 0.16, 'triangle');
      this._tone(base * 1.25, 0.07, 0.22, 0.14, 'sine');
    },

    playFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        this._tone(f, i * 0.09, i === notes.length - 1 ? 0.45 : 0.2, 0.17, 'triangle');
      });
      this._tone(1318.5, 0.34, 0.42, 0.11, 'sine');
    },

    playCorrect() {
      this._tone(587.33, 0, 0.13, 0.16, 'triangle');
      this._tone(880.0, 0.11, 0.3, 0.18, 'triangle');
      this._tone(1174.66, 0.22, 0.28, 0.1, 'sine');
    },

    playRetry() {
      // 溫柔不刺耳的「嘟咚」提醒
      this._tone(340, 0, 0.12, 0.1, 'sine', 290);
      this._tone(270, 0.11, 0.18, 0.09, 'sine', 240);
    },

    playSticker() {
      const freqs = [783.99, 1046.5, 1318.5, 1567.98];
      freqs.forEach((f, i) => {
        this._tone(f, i * 0.055, 0.22, 0.1, 'sine');
      });
    },

    // ============ IndexedDB 家長錄音儲存 ============

    initDB() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve, reject) => {
        if (!window.indexedDB) {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = (ev) => {
          const db = ev.target.result;
          this.refreshRecordingKeys(db).then(() => resolve(db)).catch(() => resolve(db));
        };
        req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
      });
      return this.dbPromise;
    },

    refreshRecordingKeys(dbInstance) {
      return new Promise((resolve) => {
        const exec = (db) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const req = store.getAllKeys();
            req.onsuccess = () => {
              this.recordingKeys = new Set(req.result || []);
              resolve(Array.from(this.recordingKeys));
            };
            req.onerror = () => resolve([]);
          } catch (e) {
            resolve([]);
          }
        };
        if (dbInstance) {
          exec(dbInstance);
        } else {
          this.initDB().then(exec).catch(() => resolve([]));
        }
      });
    },

    hasRecording(key) {
      return this.recordingKeys.has(key);
    },

    async saveRecording(key, blob) {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(blob, key);
        tx.oncomplete = () => {
          this.recordingKeys.add(key);
          resolve(true);
        };
        tx.onerror = () => reject(tx.error);
      });
    },

    async getRecording(key) {
      try {
        const db = await this.initDB();
        return await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch (e) {
        return null;
      }
    },

    async deleteRecording(key) {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => {
          this.recordingKeys.delete(key);
          resolve(true);
        };
        tx.onerror = () => reject(tx.error);
      });
    },

    async clearAllRecordings() {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => {
          this.recordingKeys.clear();
          resolve(true);
        };
        tx.onerror = () => reject(tx.error);
      });
    },

    async listRecordingKeys() {
      return this.refreshRecordingKeys();
    },

    // ============ 語音播放（家長錄音 → 外部檔案 → 內建 TTS） ============

    stopSpeech() {
      this.speakToken += 1;
      if (this.activeAudio) {
        try {
          this.activeAudio.pause();
          this.activeAudio.currentTime = 0;
        } catch (e) { /* ignore */ }
        this.activeAudio = null;
      }
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (e) { /* ignore */ }
      }
    },

    _playBlob(blob, token) {
      return new Promise((resolve) => {
        if (!blob || token !== this.speakToken) {
          resolve(false);
          return;
        }
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        this.activeAudio = audio;
        const cleanup = () => {
          URL.revokeObjectURL(url);
          if (this.activeAudio === audio) this.activeAudio = null;
        };
        audio.onended = () => {
          cleanup();
          resolve(true);
        };
        audio.onerror = () => {
          cleanup();
          resolve(false);
        };
        audio.play().catch(() => {
          cleanup();
          resolve(false);
        });
      });
    },

    _playFileUrl(fileUrl, token) {
      return new Promise((resolve) => {
        if (!fileUrl || token !== this.speakToken) {
          resolve(false);
          return;
        }
        const audio = new Audio(fileUrl);
        this.activeAudio = audio;
        audio.onended = () => {
          if (this.activeAudio === audio) this.activeAudio = null;
          resolve(true);
        };
        audio.onerror = () => {
          if (this.activeAudio === audio) this.activeAudio = null;
          resolve(false);
        };
        audio.play().catch(() => {
          if (this.activeAudio === audio) this.activeAudio = null;
          resolve(false);
        });
      });
    },

    _speakTTS(text, token, opts) {
      return new Promise((resolve) => {
        if (this.muted || !text || !('speechSynthesis' in window) || token !== this.speakToken) {
          resolve(false);
          return;
        }
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'zh-TW';
          if (this.preferredVoice) utter.voice = this.preferredVoice;
          utter.rate = (opts && typeof opts.rate === 'number') ? opts.rate : this.rate;
          utter.pitch = (opts && typeof opts.pitch === 'number') ? opts.pitch : this.pitch;
          utter.volume = 1;
          utter.onend = () => resolve(true);
          utter.onerror = () => resolve(false);
          window.speechSynthesis.speak(utter);
        } catch (e) {
          resolve(false);
        }
      });
    },

    async _playClipOrTTS(key, fallbackText, token, opts) {
      if (this.muted || token !== this.speakToken) return false;

      // 1. 家長錄音室（IndexedDB）
      if (this.recordingKeys.has(key)) {
        const blob = await this.getRecording(key);
        if (blob && token === this.speakToken) {
          const ok = await this._playBlob(blob, token);
          if (ok) return true;
        }
      }

      // 2. audio/ 資料夾自訂音檔清單（避免空資料夾產生 404）
      const customMap = window.CUSTOM_AUDIO_FILES || {};
      if (key && customMap[key] && token === this.speakToken) {
        const fileName = customMap[key];
        const ok = await this._playFileUrl(`audio/${fileName}`, token);
        if (ok) return true;
      }

      // 3. 瀏覽器內建語音（zh-TW）
      return this._speakTTS(fallbackText, token, opts);
    },

    async speakSymbol(item) {
      if (!item || this.muted) return;
      this.stopSpeech();
      const token = this.speakToken;
      await this._playClipOrTTS(item.id, this._getSymbolTtsText(item), token, {
        rate: Math.max(0.6, this.rate - 0.04),
        pitch: this.pitch
      });
    },

    async speakWord(item) {
      if (!item || this.muted) return;
      this.stopSpeech();
      const token = this.speakToken;
      await this._playClipOrTTS(`${item.id}_word`, item.word, token, {
        rate: this.rate,
        pitch: this.pitch
      });
    },

    async speakSymbolAndWord(item) {
      if (!item || this.muted) return;
      this.stopSpeech();
      const token = this.speakToken;
      const hasRec = this.recordingKeys.has(item.id);
      const hasWordRec = this.recordingKeys.has(`${item.id}_word`);
      const customMap = window.CUSTOM_AUDIO_FILES || {};
      const hasCustom = Boolean(customMap[item.id] || customMap[`${item.id}_word`]);

      const symText = this._getSymbolTtsText(item);
      if (!hasRec && !hasWordRec && !hasCustom) {
        // 全部走內建語音時，一次唸出「ㄅ，包子」最順暢自然
        await this._speakTTS(`${symText}，${item.word}`, token);
        return;
      }

      await this._playClipOrTTS(item.id, symText, token);
      if (token !== this.speakToken) return;
      await new Promise((r) => setTimeout(r, 180));
      if (token !== this.speakToken) return;
      await this._playClipOrTTS(`${item.id}_word`, item.word, token);
    },

    async speakPraise() {
      if (this.muted) return;
      this.stopSpeech();
      const token = this.speakToken;
      const phrases = window.PRAISE_PHRASES || [{ id: 'praise_1', text: '寶貝好棒！' }];
      const picked = phrases[Math.floor(Math.random() * phrases.length)];
      await this._playClipOrTTS(picked.id, picked.text, token, {
        rate: Math.min(1.15, this.rate + 0.08),
        pitch: Math.min(1.35, this.pitch + 0.08)
      });
    },

    async speakText(text) {
      if (!text || this.muted) return;
      this.stopSpeech();
      const token = this.speakToken;
      await this._speakTTS(text, token);
    },

    async playRecording(key) {
      const blob = await this.getRecording(key);
      if (!blob) return false;
      this.stopSpeech();
      const token = this.speakToken;
      return this._playBlob(blob, token);
    },

    // ============ 麥克風錄音（家長錄音室） ============

    canRecord() {
      return Boolean(
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof window.MediaRecorder !== 'undefined'
      );
    },

    async startRecording() {
      if (!this.canRecord()) {
        throw new Error('此環境不支援麥克風錄音，請透過 HTTPS 或 localhost 網址開啟。');
      }
      this.stopSpeech();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordingStream = stream;
      this.recordingChunks = [];

      const mimeCandidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus'
      ];
      let chosenMime = '';
      for (const m of mimeCandidates) {
        if (window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m)) {
          chosenMime = m;
          break;
        }
      }
      this.recordingMime = chosenMime;
      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordingChunks.push(ev.data);
      };

      this.mediaRecorder = recorder;
      this.isRecording = true;
      recorder.start();
    },

    stopRecording() {
      return new Promise((resolve) => {
        if (!this.mediaRecorder || !this.isRecording) {
          resolve(null);
          return;
        }
        const recorder = this.mediaRecorder;
        recorder.onstop = () => {
          const type = recorder.mimeType || this.recordingMime || 'audio/webm';
          const blob = new Blob(this.recordingChunks, { type });
          this.recordingChunks = [];
          this.isRecording = false;
          this.mediaRecorder = null;
          if (this.recordingStream) {
            this.recordingStream.getTracks().forEach((t) => t.stop());
            this.recordingStream = null;
          }
          resolve(blob.size > 0 ? blob : null);
        };
        try {
          recorder.stop();
        } catch (e) {
          this.isRecording = false;
          resolve(null);
        }
      });
    },

    cancelRecording() {
      if (this.mediaRecorder && this.isRecording) {
        try {
          this.mediaRecorder.onstop = null;
          this.mediaRecorder.stop();
        } catch (e) { /* ignore */ }
      }
      this.isRecording = false;
      this.mediaRecorder = null;
      this.recordingChunks = [];
      if (this.recordingStream) {
        this.recordingStream.getTracks().forEach((t) => t.stop());
        this.recordingStream = null;
      }
    },

    // ============ 備份匯出 / 匯入（JSON Base64） ============

    _blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    },

    _dataUrlToBlob(dataUrl) {
      const parts = dataUrl.split(',');
      const mimeMatch = parts[0].match(/:(.*?);/);
      const mime = mimeMatch ? mimeMatch[1] : 'audio/webm';
      const binary = atob(parts[1]);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    },

    async exportBackup() {
      const keys = await this.listRecordingKeys();
      const clips = {};
      for (const k of keys) {
        const blob = await this.getRecording(k);
        if (blob) {
          clips[k] = await this._blobToDataUrl(blob);
        }
      }
      return JSON.stringify({
        app: 'bopomofo-playground',
        version: 1,
        exportedAt: new Date().toISOString(),
        clips
      });
    },

    async importBackup(jsonText) {
      const data = JSON.parse(jsonText);
      if (!data || typeof data !== 'object' || !data.clips) {
        throw new Error('備份檔案格式不正確');
      }
      const entries = Object.entries(data.clips);
      let count = 0;
      for (const [key, dataUrl] of entries) {
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:audio/')) {
          const blob = this._dataUrlToBlob(dataUrl);
          await this.saveRecording(key, blob);
          count += 1;
        }
      }
      return count;
    }
  };

  window.SoundEngine = SoundEngine;
})();
