/**
 * 數字 1~100 互動樂園 — 完整 1~100 中文 / 英文讀音與點數圖示資料
 */
(function () {
  const PALETTE = [
    { cardBg: '#DFF7EA', accent: '#1F8F5F', badgeBg: '#BEEFD5' },
    { cardBg: '#FFE8D6', accent: '#E86A33', badgeBg: '#FFD5B5' },
    { cardBg: '#DCF0FF', accent: '#2579B8', badgeBg: '#BBE2FF' },
    { cardBg: '#FFF4CC', accent: '#C48400', badgeBg: '#FFE894' },
    { cardBg: '#FFE0EC', accent: '#D94A7B', badgeBg: '#FFC4DA' },
    { cardBg: '#EDE0FF', accent: '#7B52AB', badgeBg: '#DEC8FF' },
    { cardBg: '#FFE5E0', accent: '#D94848', badgeBg: '#FFC8BE' },
    { cardBg: '#E2ECFF', accent: '#3B63C4', badgeBg: '#C6D8FF' }
  ];

  const COUNT_THEMES = [
    { emoji: '🍎', name: '蘋果' },
    { emoji: '🐥', name: '小雞' },
    { emoji: '🍓', name: '草莓' },
    { emoji: '🦋', name: '蝴蝶' },
    { emoji: '⭐', name: '星星' },
    { emoji: '🍩', name: '甜甜圈' },
    { emoji: '🎈', name: '氣球' },
    { emoji: '🐠', name: '小魚' },
    { emoji: '🌸', name: '花朵' },
    { emoji: '🐝', name: '蜜蜂' }
  ];

  const ZH_DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function toZh(n) {
    if (n === 100) return '一百';
    if (n <= 9) return ZH_DIGITS[n];
    if (n === 10) return '十';
    if (n < 20) return '十' + ZH_DIGITS[n % 10];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return ZH_DIGITS[t] + '十' + (o > 0 ? ZH_DIGITS[o] : '');
  }

  function toEn(n) {
    if (n === 100) return 'One hundred';
    if (n < 20) return EN_ONES[n];
    const t = Math.floor(n / 10);
    const o = n % 10;
    return EN_TENS[t] + (o > 0 ? '-' + EN_ONES[o].toLowerCase() : '');
  }

  const list = [];
  for (let n = 1; n <= 100; n += 1) {
    const pal = PALETTE[(n - 1) % PALETTE.length];
    const theme = COUNT_THEMES[(n - 1) % COUNT_THEMES.length];
    list.push({
      id: `num_${String(n).padStart(3, '0')}`,
      index: n - 1,
      value: n,
      symbol: String(n),
      zhText: toZh(n),
      enText: toEn(n),
      tens: Math.floor(n / 10),
      ones: n % 10,
      emoji: theme.emoji,
      itemName: theme.name,
      cardBg: pal.cardBg,
      accent: pal.accent,
      badgeBg: pal.badgeBg
    });
  }

  window.NUMBERS_DATA = list;

  window.NUMBER_RANGES = [
    { max: 10, label: '1–10' },
    { max: 20, label: '1–20' },
    { max: 50, label: '1–50' },
    { max: 100, label: '1–100' }
  ];

  window.NUM_PRAISE_ZH = [
    { id: 'praise_1', text: '寶貝好棒！' },
    { id: 'praise_2', text: '數得真清楚！' },
    { id: 'praise_3', text: '哇，得到一張貼紙囉！' }
  ];

  window.NUM_PRAISE_EN = [
    { id: 'praise_en_1', text: 'Great job!' },
    { id: 'praise_en_2', text: 'Awesome counting!' },
    { id: 'praise_en_3', text: 'You got a sticker!' }
  ];
})();
