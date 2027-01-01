/**
 * 小二英文 5-Skills 互動樂園 — 音效、英文 TTS（正常／慢速）與跟讀錄音（僅暫存平板記憶體，不上傳）
 */
(function () {
  const G2Audio = {
    ctx: null,
    enVoice: null,
    rate: 0.75,
    pitch: 0.95,
    muted: false,
    mediaRecorder: null,
    recordingStream: null,
    recordingChunks: [],
    isRecording: false,
    recordingKey: null,
    recordedBlobs: {}, // 僅存於本次瀏覽記憶體，不上傳網路
    activeAudio: null,

    init(opts) {
      if (opts) {
        if (typeof opts.rate === 'number') this.rate = opts.rate;
        if (typeof opts.pitch === 'number') this.pitch = opts.pitch;
      }
      this.initVoices();
    },

    setSettings(rate, pitch) {
      if (typeof rate === 'number') this.rate = Math.max(0.5, Math.min(1.25, rate));
      if (typeof pitch === 'number') this.pitch = Math.max(0.7, Math.min(1.4, pitch));
    },

    initVoices() {
      if (!('speechSynthesis' in window)) return;
      const load = () => {
        try {
          const list = window.speechSynthesis.getVoices() || [];
          this.enVoice =
            list.find((v) => v.lang && v.lang.toLowerCase() === 'en-us') ||
            list.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
            null;
        } catch (e) { this.enVoice = null; }
      };
      load();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = load;
      }
    },

    unlock() {
      try {
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch (e) {}
    },

    _tone(freq, offset, dur, vol, type, slideTo) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;
      const t = this.ctx.currentTime + (offset || 0);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (typeof slideTo === 'number') osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol || 0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },

    playPop() { this._tone(460, 0, 0.08, 0.12, 'sine', 660); },
    playTile() { this._tone(560, 0, 0.06, 0.10, 'triangle', 720); },
    playCorrect() {
      this._tone(523.25, 0, 0.12, 0.15, 'triangle');
      this._tone(659.25, 0.08, 0.12, 0.15, 'triangle');
      this._tone(783.99, 0.16, 0.25, 0.16, 'triangle');
    },
    playWrong() {
      this._tone(300, 0, 0.14, 0.12, 'sine', 240);
      this._tone(230, 0.12, 0.18, 0.10, 'sine', 195);
    },
    playFanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._tone(f, i * 0.085, i === 3 ? 0.42 : 0.18, 0.15, 'triangle');
      });
    },

    stop() {
      if (this.activeAudio) {
        try { this.activeAudio.pause(); this.activeAudio.currentTime = 0; } catch (e) {}
        this.activeAudio = null;
      }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    },

    speak(text, overrideRate) {
      if (!text || this.muted || !('speechSynthesis' in window)) return;
      this.stop();
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        if (this.enVoice) u.voice = this.enVoice;
        u.rate = typeof overrideRate === 'number' ? overrideRate : this.rate;
        u.pitch = this.pitch;
        u.volume = 1;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    },

    speakSlow(text) {
      this.speak(text, Math.max(0.5, Math.min(0.62, this.rate - 0.17)));
    },

    // ============ 口說跟讀錄音（記憶體暫存） ============
    canRecord() {
      return Boolean(
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof window.MediaRecorder !== 'undefined'
      );
    },

    hasClip(key) {
      return Boolean(this.recordedBlobs[key]);
    },

    getClipCount() {
      return Object.keys(this.recordedBlobs).length;
    },

    clearAllClips() {
      this.stop();
      this.cancelRecord();
      this.recordedBlobs = {};
    },

    async startRecord(key) {
      if (!this.canRecord()) {
        throw new Error('此環境無法開啟麥克風（請確認使用 https:// 網址並允許麥克風權限）。');
      }
      this.stop();
      if (this.isRecording) this.cancelRecord();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordingStream = stream;
      this.recordingChunks = [];
      const mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
      const chosen = mimes.find((m) => window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m)) || '';
      const recorder = chosen ? new MediaRecorder(stream, { mimeType: chosen }) : new MediaRecorder(stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordingChunks.push(ev.data);
      };
      this.mediaRecorder = recorder;
      this.recordingKey = key;
      this.isRecording = true;
      recorder.start();
    },

    stopRecord() {
      return new Promise((resolve) => {
        if (!this.mediaRecorder || !this.isRecording) { resolve(null); return; }
        const rec = this.mediaRecorder;
        const key = this.recordingKey;
        rec.onstop = () => {
          const blob = new Blob(this.recordingChunks, { type: rec.mimeType || 'audio/webm' });
          this.recordingChunks = [];
          this.isRecording = false;
          this.mediaRecorder = null;
          this.recordingKey = null;
          if (this.recordingStream) {
            this.recordingStream.getTracks().forEach((t) => t.stop());
            this.recordingStream = null;
          }
          if (blob.size > 0 && key) {
            this.recordedBlobs[key] = blob;
            resolve(blob);
          } else {
            resolve(null);
          }
        };
        try { rec.stop(); } catch (e) { this.isRecording = false; resolve(null); }
      });
    },

    cancelRecord() {
      if (this.mediaRecorder && this.isRecording) {
        try { this.mediaRecorder.onstop = null; this.mediaRecorder.stop(); } catch (e) {}
      }
      this.isRecording = false;
      this.mediaRecorder = null;
      this.recordingKey = null;
      this.recordingChunks = [];
      if (this.recordingStream) {
        this.recordingStream.getTracks().forEach((t) => t.stop());
        this.recordingStream = null;
      }
    },

    playClip(key) {
      const blob = this.recordedBlobs[key];
      if (!blob) return;
      this.stop();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      this.activeAudio = audio;
      audio.onended = () => { URL.revokeObjectURL(url); if (this.activeAudio === audio) this.activeAudio = null; };
      audio.onerror = () => { URL.revokeObjectURL(url); if (this.activeAudio === audio) this.activeAudio = null; };
      audio.play().catch(() => { URL.revokeObjectURL(url); });
    }
  };

  window.G2Audio = G2Audio;
})();
