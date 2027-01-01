/**
 * 數字 1~100 互動樂園 — 0~9 標準筆順座標與多位數自動排版引擎
 */
(function () {
  window.DIGIT_STROKES = {
    '0': [
      [[50, 18], [36, 22], [27, 35], [25, 50], [27, 65], [36, 78], [50, 82], [64, 78], [73, 65], [75, 50], [73, 35], [64, 22], [50, 18]]
    ],
    '1': [
      [[38, 30], [54, 18], [54, 82]]
    ],
    '2': [
      [[27, 34], [32, 24], [43, 18], [57, 18], [68, 24], [72, 34], [69, 45], [56, 57], [26, 82], [75, 82]]
    ],
    '3': [
      [[28, 28], [35, 20], [49, 18], [63, 21], [70, 31], [67, 42], [55, 48], [44, 49]],
      [[48, 49], [60, 51], [71, 58], [72, 69], [64, 78], [49, 82], [35, 80], [27, 72]]
    ],
    '4': [
      [[60, 18], [24, 62], [78, 62]],
      [[60, 18], [60, 82]]
    ],
    '5': [
      [[70, 18], [32, 18], [29, 48]],
      [[29, 48], [42, 42], [57, 43], [69, 50], [73, 62], [69, 73], [57, 81], [41, 82], [28, 75]]
    ],
    '6': [
      [[66, 22], [56, 18], [43, 22], [32, 34], [26, 52], [27, 68], [36, 79], [50, 82], [64, 78], [72, 67], [71, 55], [61, 47], [46, 46], [33, 52], [27, 62]]
    ],
    '7': [
      [[26, 18], [74, 18], [40, 82]]
    ],
    '8': [
      [[50, 48], [37, 44], [30, 35], [32, 24], [43, 18], [57, 18], [68, 24], [70, 35], [63, 44], [50, 48], [35, 53], [27, 63], [29, 74], [40, 81], [50, 82], [60, 81], [71, 74], [73, 63], [65, 53], [50, 48]]
    ],
    '9': [
      [[70, 40], [64, 49], [50, 53], [36, 49], [28, 39], [29, 28], [39, 20], [52, 18], [65, 22], [72, 33], [70, 52], [62, 69], [48, 79], [34, 82]]
    ]
  };

  /**
   * 將 1 / 2 / 3 位數字串排版至 0..100 畫板座標空間，維持自然長寬比不變形
   */
  window.getNumberStrokes = function (numStr) {
    const str = String(numStr);
    const digits = str.split('');
    const len = digits.length;
    const strokes = [];

    if (len === 1) {
      const ds = window.DIGIT_STROKES[digits[0]] || [];
      ds.forEach((s) => strokes.push(s.map((p) => [p[0], p[1]])));
      return { strokes, strokeWidth: 28, guideLines: [] };
    }

    if (len === 2) {
      const slotW = 48;
      const scaleX = 0.62;
      const scaleY = 0.78;
      const offsetY = 11;
      const startX = [4, 52];
      digits.forEach((d, idx) => {
        const ds = window.DIGIT_STROKES[d] || [];
        const cx = startX[idx] + slotW / 2;
        ds.forEach((s) => {
          strokes.push(s.map((p) => [
            cx + (p[0] - 50) * scaleX,
            p[1] * scaleY + offsetY
          ]));
        });
      });
      return { strokes, strokeWidth: 21, guideLines: [50] };
    }

    // 3 位數（例如 100）
    const slotW = 32;
    const scaleX = 0.44;
    const scaleY = 0.60;
    const offsetY = 20;
    const startX = [2, 34, 66];
    digits.forEach((d, idx) => {
      const ds = window.DIGIT_STROKES[d] || [];
      const cx = startX[idx] + slotW / 2;
      ds.forEach((s) => {
        strokes.push(s.map((p) => [
          cx + (p[0] - 50) * scaleX,
          p[1] * scaleY + offsetY
        ]));
      });
    });
    return { strokes, strokeWidth: 15, guideLines: [34, 66] };
  };
})();
