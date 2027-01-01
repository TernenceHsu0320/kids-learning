/**
 * 小二英文 5-Skills 互動樂園 — S Pen 四線格英文手寫習字板
 * 透明墨水層 + destination-out 橡皮擦（只擦筆跡，不傷四線格與淡色單字底稿）
 */
(function () {
  class WordPad {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.inkCanvas = document.createElement('canvas');
      this.opts = opts || {};

      this.word = 'book';
      this.showGuide = true;
      this.color = '#1E3A8A';
      this.tool = 'pen'; // 'pen' | 'eraser'
      this.sPenOnly = false;
      this.strokes = [];
      this.currentStroke = null;
      this.cssW = 560;
      this.cssH = 260;

      this._bind();
      this.resize();
    }

    _bind() {
      this._onDown = (e) => {
        if (this.sPenOnly && e.pointerType === 'touch') {
          if (this.opts.onPalmIgnored) this.opts.onPalmIgnored();
          return;
        }
        e.preventDefault();
        try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
        this.currentStroke = { tool: this.tool, color: this.color, points: [this._pos(e)] };
        this.render();
      };
      this._onMove = (e) => {
        if (!this.currentStroke) return;
        if (this.sPenOnly && e.pointerType === 'touch') return;
        e.preventDefault();
        this.currentStroke.points.push(this._pos(e));
        this.render();
      };
      this._onUp = () => {
        if (!this.currentStroke) return;
        this.strokes.push(this.currentStroke);
        this.currentStroke = null;
        this.render();
      };
      this._onResize = () => this.resize();

      this.canvas.addEventListener('pointerdown', this._onDown);
      this.canvas.addEventListener('pointermove', this._onMove);
      this.canvas.addEventListener('pointerup', this._onUp);
      this.canvas.addEventListener('pointercancel', this._onUp);
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      window.addEventListener('resize', this._onResize);

      if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(this.canvas.parentElement);
      }
    }

    _pos(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        p: typeof e.pressure === 'number' && e.pressure > 0 ? e.pressure : 0.5
      };
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.cssW = rect.width;
      this.cssH = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.inkCanvas.width = this.canvas.width;
      this.inkCanvas.height = this.canvas.height;
      this.render();
    }

    setWord(word, clearInk = true) {
      this.word = word || '';
      if (clearInk) this.strokes = [];
      this.render();
    }

    setShowGuide(flag) {
      this.showGuide = Boolean(flag);
      this.render();
    }

    setColor(c) {
      this.color = c || '#1E3A8A';
      this.tool = 'pen';
    }

    setTool(t) {
      this.tool = t === 'eraser' ? 'eraser' : 'pen';
    }

    setSPenOnly(flag) {
      this.sPenOnly = Boolean(flag);
    }

    undo() {
      if (this.strokes.length > 0) {
        this.strokes.pop();
        this.render();
      }
    }

    clear() {
      this.strokes = [];
      this.currentStroke = null;
      this.render();
    }

    render() {
      const ctx = this.ctx;
      const w = this.cssW;
      const h = this.cssH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 暖白紙底
      ctx.fillStyle = '#FFFEFA';
      ctx.fillRect(0, 0, w, h);

      // 四線格繪製工具（單行或雙行句子共用）
      const drawFourLines = (yTop, yMid, yBase, yDesc) => {
        const drawLine = (y, color, lw, dash) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = lw;
          if (dash) ctx.setLineDash(dash);
          ctx.beginPath();
          ctx.moveTo(14, y);
          ctx.lineTo(w - 14, y);
          ctx.stroke();
          ctx.restore();
        };
        drawLine(yTop, '#C7DDF6', 2, null);
        drawLine(yMid, '#B8D0EC', 1.8, [9, 7]);
        drawLine(yBase, '#F2AAB8', 2.5, null);
        drawLine(yDesc, '#E2D9C8', 1.6, [7, 7]);
      };

      const splitIntoTwoLines = (text) => {
        const words = text.trim().split(/\s+/);
        if (words.length < 2) return [text];
        const mid = text.length / 2;
        let bestIdx = 1;
        let bestDiff = Infinity;
        for (let i = 1; i < words.length; i += 1) {
          const left = words.slice(0, i).join(' ');
          const diff = Math.abs(left.length - mid);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestIdx = i;
          }
        }
        return [words.slice(0, bestIdx).join(' '), words.slice(bestIdx).join(' ')];
      };

      const useTwoRows = Boolean(this.word && this.word.includes(' ') && this.word.length > 16);

      if (useTwoRows) {
        const rows = [
          { yTop: h * 0.11, yMid: h * 0.24, yBase: h * 0.37, yDesc: h * 0.45 },
          { yTop: h * 0.56, yMid: h * 0.69, yBase: h * 0.82, yDesc: h * 0.90 }
        ];
        rows.forEach((r) => drawFourLines(r.yTop, r.yMid, r.yBase, r.yDesc));

        if (this.showGuide && this.word) {
          const lines = splitIntoTwoLines(this.word);
          const maxLen = Math.max(1, ...lines.map((ln) => ln.length));
          const maxFontByH = (rows[0].yBase - rows[0].yTop) * 1.32;
          const maxFontByW = (w - 44) / (maxLen * 0.56);
          const fontSize = Math.max(22, Math.min(maxFontByH, maxFontByW, 68));
          ctx.save();
          ctx.font = `700 ${Math.round(fontSize)}px "Segoe UI", "Trebuchet MS", "Noto Sans TC", sans-serif`;
          ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          lines.forEach((ln, idx) => {
            if (rows[idx]) ctx.fillText(ln, w / 2, rows[idx].yBase);
          });
          ctx.restore();
        }
      } else {
        // 單行四線格（頂線 22%、中線 47%、底線 72%、下伸線 89%）
        const yTop = h * 0.22;
        const yMid = h * 0.47;
        const yBase = h * 0.72;
        const yDesc = h * 0.89;
        drawFourLines(yTop, yMid, yBase, yDesc);

        // 淡色單字或短句描寫底稿
        if (this.showGuide && this.word) {
          const len = Math.max(1, this.word.length);
          const maxFontByH = (yBase - yTop) * 1.38;
          const maxFontByW = (w - 48) / (len * 0.60);
          const fontSize = Math.max(28, Math.min(maxFontByH, maxFontByW, 132));
          ctx.save();
          ctx.font = `700 ${Math.round(fontSize)}px "Segoe UI", "Trebuchet MS", "Noto Sans TC", sans-serif`;
          ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(this.word, w / 2, yBase);
          ctx.restore();
        }
      }

      // 透明墨水層
      const ictx = this.inkCanvas.getContext('2d');
      ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ictx.clearRect(0, 0, w, h);
      ictx.lineCap = 'round';
      ictx.lineJoin = 'round';

      const drawStroke = (s) => {
        if (!s || !s.points || !s.points.length) return;
        ictx.save();
        if (s.tool === 'eraser') {
          ictx.globalCompositeOperation = 'destination-out';
          ictx.strokeStyle = 'rgba(0,0,0,1)';
          ictx.fillStyle = 'rgba(0,0,0,1)';
        } else {
          ictx.globalCompositeOperation = 'source-over';
          ictx.strokeStyle = s.color;
          ictx.fillStyle = s.color;
        }
        if (s.points.length === 1) {
          const p = s.points[0];
          ictx.beginPath();
          ictx.arc(p.x, p.y, s.tool === 'eraser' ? 12 : 2.1, 0, Math.PI * 2);
          ictx.fill();
          ictx.restore();
          return;
        }
        for (let i = 1; i < s.points.length; i += 1) {
          const p0 = s.points[i - 1];
          const p1 = s.points[i];
          ictx.lineWidth = s.tool === 'eraser'
            ? 24
            : Math.max(2, Math.min(6.4, 2.3 + (p1.p || 0.5) * 3.0));
          ictx.beginPath();
          ictx.moveTo(p0.x, p0.y);
          ictx.lineTo(p1.x, p1.y);
          ictx.stroke();
        }
        ictx.restore();
      };

      for (const s of this.strokes) drawStroke(s);
      if (this.currentStroke) drawStroke(this.currentStroke);

      ctx.drawImage(this.inkCanvas, 0, 0, w, h);
      ctx.restore();
    }
  }

  window.WordPad = WordPad;
})();
