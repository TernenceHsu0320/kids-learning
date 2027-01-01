/**
 * 數字 1~100 互動樂園 — 中英文雙語發音引擎與家長錄音室（IndexedDB）
 */
(function () {
  const DB_NAME = 'numbers_parent_audio';
  const DB_VERSION = 1;
  const STORE_NAME = 'clips';

  const SoundEngine = {
    ctx: null,
    zhVoice: null,
    enVoice: null,
    rate: 0.85,
    pitch: 1.05,
    langMode: 'zh', // 'zh' | 'en'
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
        if (options.langMode === 'en' || options.langMode === 'zh') this.langMode = options.langMode;
      }
      this.initVoices();
      this.initDB().catch(() => {});
    },

    unlockAudio() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch (e) {}
    },

    setSpeechSettings(rate, pitch) {
      if (typeof rate === 'number') this.rate = Math.max(0.5, Math.min(1.5, rate));
      if (typeof pitch === 'number') this.pitch = Math.max(0.5, Math.min(1.6, pitch));
    },

    setLangMode(mode) {
      this.langMode = mode === 'en' ? 'en' : 'zh';
    },

    initVoices() {
      if (!('speechSynthesis' in window)) return;
      const load = () => {
        try {
          const list = window.speechSynthesis.getVoices() || [];
          this.zhVoice =
            list.find((v) => v.lang && v.lang.toLowerCase() === 'zh-tw') ||
            list.find((v) => v.lang && v.lang.toLowerCase().startsWith('zh')) ||
            null;
          this.enVoice =
            list.find((v) => v.lang && v.lang.toLowerCase() === 'en-us') ||
            list.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
            null;
        } catch (e) {}
      };
      load();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = load;
      }
    },

    _tone(freq, startOffset, duration, volume, type, slideToFreq) {
      if (this.muted) return;
      this.unlockAudio();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + (startOffset || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (typeof slideToFreq === 'number') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    },

    playPop() { this._tone(460, 0, 0.08, 0.14, 'sine', 680); },
    playCountPop(n) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.5, 1567.98];
      const f = notes[(Math.max(1, n) - 1) % notes.length];
      this._tone(f, 0, 0.12, 0.14, 'triangle');
    },
    playCrayonTick() {
      const now = performance.now();
      if (now - this.lastTickAt < 95) return;
      this.lastTickAt = now;
      const freq = 660 + Math.random() * 240;
      this._tone(freq, 0, 0.045, 0.035, 'triangle', freq * 1.12);
    },
    playStrokeDone(strokeIdx) {
      const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const base = notes[(strokeIdx || 0) % notes.length];
      this._tone(base, 0, 0.16, 0.16, 'triangle');
      this._tone(base * 1.25, 0.07, 0.22, 0.14, 'sine');
    },
    playFanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, i * 0.09, i === 3 ? 0.45 : 0.2, 0.17, 'triangle');
      });
    },
    playCorrect() {
      this._tone(587.33, 0, 0.13, 0.16, 'triangle');
      this._tone(880.0, 0.11, 0.3, 0.18, 'triangle');
    },
    playRetry() {
      this._tone(340, 0, 0.12, 0.1, 'sine', 290);
      this._tone(270, 0.11, 0.18, 0.09, 'sine', 240);
    },
    playSticker() {
      [783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => this._tone(f, i * 0.055, 0.22, 0.1, 'sine'));
    },

    // ============ IndexedDB 家長錄音 ============
    initDB() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve, reject) => {
        if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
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
            const req = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAllKeys();
            req.onsuccess = () => {
              this.recordingKeys = new Set(req.result || []);
              resolve(Array.from(this.recordingKeys));
            };
            req.onerror = () => resolve([]);
          } catch (e) { resolve([]); }
        };
        if (dbInstance) exec(dbInstance);
        else this.initDB().then(exec).catch(() => resolve([]));
      });
    },

    hasRecording(key) { return this.recordingKeys.has(key); },

    async saveRecording(key, blob) {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(blob, key);
        tx.oncomplete = () => { this.recordingKeys.add(key); resolve(true); };
        tx.onerror = () => reject(tx.error);
      });
    },

    async getRecording(key) {
      try {
        const db = await this.initDB();
        return await new Promise((resolve) => {
          const req = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch (e) { return null; }
    },

    async deleteRecording(key) {
      const db = await this.initDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(key);
        tx.oncomplete = () => { this.recordingKeys.delete(key); resolve(true); };
        tx.onerror = () => reject(tx.error);
      });
    },

    async listRecordingKeys() { return this.refreshRecordingKeys(); },

    stopSpeech() {
      this.speakToken += 1;
      if (this.activeAudio) {
        try { this.activeAudio.pause(); this.activeAudio.currentTime = 0; } catch (e) {}
        this.activeAudio = null;
      }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    },

    _playBlob(blob, token) {
      return new Promise((resolve) => {
        if (!blob || token !== this.speakToken) { resolve(false); return; }
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        this.activeAudio = audio;
        const cleanup = () => { URL.revokeObjectURL(url); if (this.activeAudio === audio) this.activeAudio = null; };
        audio.onended = () => { cleanup(); resolve(true); };
        audio.onerror = () => { cleanup(); resolve(false); };
        audio.play().catch(() => { cleanup(); resolve(false); });
      });
    },

    _speakTTS(text, lang, token, opts) {
      return new Promise((resolve) => {
        if (this.muted || !text || !('speechSynthesis' in window) || token !== this.speakToken) { resolve(false); return; }
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = lang || 'zh-TW';
          const v = utter.lang.startsWith('en') ? this.enVoice : this.zhVoice;
          if (v) utter.voice = v;
          utter.rate = (opts && typeof opts.rate === 'number') ? opts.rate : this.rate;
          utter.pitch = (opts && typeof opts.pitch === 'number') ? opts.pitch : this.pitch;
          utter.volume = 1;
          utter.onend = () => resolve(true);
          utter.onerror = () => resolve(false);
          window.speechSynthesis.speak(utter);
        } catch (e) { resolve(false); }
      });
    },

    async speakNumber(item, overrideLang) {
      if (!item || this.muted) return;
      const lang = overrideLang || this.langMode;
      this.stopSpeech();
      const token = this.speakToken;
      const key = lang === 'en' ? `${item.id}_en` : item.id;
      if (this.recordingKeys.has(key)) {
        const blob = await this.getRecording(key);
        if (blob && token === this.speakToken && await this._playBlob(blob, token)) return;
      }
      const text = lang === 'en' ? item.enText : item.zhText;
      await this._speakTTS(text, lang === 'en' ? 'en-US' : 'zh-TW', token);
    },

    async speakCountValue(n) {
      const data = window.NUMBERS_DATA || [];
      const item = data[n - 1];
      if (!item) return;
      this.playCountPop(n);
      this.stopSpeech();
      const text = this.langMode === 'en' ? item.enText : item.zhText;
      await this._speakTTS(text, this.langMode === 'en' ? 'en-US' : 'zh-TW', this.speakToken, {
        rate: Math.min(1.15, this.rate + 0.08)
      });
    },

    async speakPraise() {
      if (this.muted) return;
      this.stopSpeech();
      const list = this.langMode === 'en' ? window.NUM_PRAISE_EN : window.NUM_PRAISE_ZH;
      const picked = list[Math.floor(Math.random() * list.length)];
      if (this.recordingKeys.has(picked.id)) {
        const blob = await this.getRecording(picked.id);
        if (blob && await this._playBlob(blob, this.speakToken)) return;
      }
      await this._speakTTS(picked.text, this.langMode === 'en' ? 'en-US' : 'zh-TW', this.speakToken, {
        rate: Math.min(1.15, this.rate + 0.08),
        pitch: Math.min(1.3, this.pitch + 0.08)
      });
    },

    async speakText(text, lang) {
      if (!text || this.muted) return;
      this.stopSpeech();
      await this._speakTTS(text, lang || 'zh-TW', this.speakToken);
    },

    async playRecording(key) {
      const blob = await this.getRecording(key);
      if (!blob) return false;
      this.stopSpeech();
      return this._playBlob(blob, this.speakToken);
    },

    canRecord() {
      return Boolean(
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof window.MediaRecorder !== 'undefined'
      );
    },

    async startRecording() {
      if (!this.canRecord()) throw new Error('此環境不支援麥克風錄音，請透過 HTTPS 或 localhost 網址開啟。');
      this.stopSpeech();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordingStream = stream;
      this.recordingChunks = [];
      const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      this.recordingMime = mimes.find((m) => window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m)) || '';
      const recorder = this.recordingMime ? new MediaRecorder(stream, { mimeType: this.recordingMime }) : new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) this.recordingChunks.push(ev.data); };
      this.mediaRecorder = recorder;
      this.isRecording = true;
      recorder.start();
    },

    stopRecording() {
      return new Promise((resolve) => {
        if (!this.mediaRecorder || !this.isRecording) { resolve(null); return; }
        const recorder = this.mediaRecorder;
        recorder.onstop = () => {
          const blob = new Blob(this.recordingChunks, { type: recorder.mimeType || this.recordingMime || 'audio/webm' });
          this.recordingChunks = [];
          this.isRecording = false;
          this.mediaRecorder = null;
          if (this.recordingStream) {
            this.recordingStream.getTracks().forEach((t) => t.stop());
            this.recordingStream = null;
          }
          resolve(blob.size > 0 ? blob : null);
        };
        try { recorder.stop(); } catch (e) { this.isRecording = false; resolve(null); }
      });
    },

    cancelRecording() {
      if (this.mediaRecorder && this.isRecording) {
        try { this.mediaRecorder.onstop = null; this.mediaRecorder.stop(); } catch (e) {}
      }
      this.isRecording = false;
      this.mediaRecorder = null;
      this.recordingChunks = [];
      if (this.recordingStream) {
        this.recordingStream.getTracks().forEach((t) => t.stop());
        this.recordingStream = null;
      }
    },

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
      const binary = atob(parts[1]);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      return new Blob([bytes], { type: mimeMatch ? mimeMatch[1] : 'audio/webm' });
    },

    async exportBackup() {
      const keys = await this.listRecordingKeys();
      const clips = {};
      for (const k of keys) {
        const blob = await this.getRecording(k);
        if (blob) clips[k] = await this._blobToDataUrl(blob);
      }
      return JSON.stringify({ app: 'numbers100-playground', version: 1, exportedAt: new Date().toISOString(), clips });
    },

    async importBackup(jsonText) {
      const data = JSON.parse(jsonText);
      if (!data || !data.clips) throw new Error('備份檔案格式不正確');
      let count = 0;
      for (const [k, url] of Object.entries(data.clips)) {
        if (typeof url === 'string' && url.startsWith('data:audio/')) {
          await this.saveRecording(k, this._dataUrlToBlob(url));
          count += 1;
        }
      }
      return count;
    }
  };

  window.SoundEngine = SoundEngine;
})();
