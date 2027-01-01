/**
 * ABC 互動樂園 — 26 個英文字母資料（含生活單字、中文提示與多元主題）
 */
(function () {
  const PALETTE = [
    { cardBg: '#FFE8D6', accent: '#E86A33', badgeBg: '#FFD5B5' },
    { cardBg: '#DCF0FF', accent: '#2579B8', badgeBg: '#BBE2FF' },
    { cardBg: '#DFF7EA', accent: '#1F8F5F', badgeBg: '#BEEFD5' },
    { cardBg: '#EDE0FF', accent: '#7B52AB', badgeBg: '#DEC8FF' },
    { cardBg: '#FFE0EC', accent: '#D94A7B', badgeBg: '#FFC4DA' },
    { cardBg: '#FFF4CC', accent: '#C48400', badgeBg: '#FFE894' },
    { cardBg: '#FFE5E0', accent: '#D94848', badgeBg: '#FFC8BE' },
    { cardBg: '#E2ECFF', accent: '#3B63C4', badgeBg: '#C6D8FF' }
  ];

  const RAW_ITEMS = [
    { id: '01_a', upper: 'A', lower: 'a', word: 'Apple', zhWord: '蘋果', category: '水果', emoji: '🍎' },
    { id: '02_b', upper: 'B', lower: 'b', word: 'Bear', zhWord: '熊熊', category: '動物', emoji: '🐻' },
    { id: '03_c', upper: 'C', lower: 'c', word: 'Cat', zhWord: '貓咪', category: '動物', emoji: '🐱' },
    { id: '04_d', upper: 'D', lower: 'd', word: 'Dog', zhWord: '狗狗', category: '動物', emoji: '🐶' },
    { id: '05_e', upper: 'E', lower: 'e', word: 'Elephant', zhWord: '大象', category: '動物', emoji: '🐘' },
    { id: '06_f', upper: 'F', lower: 'f', word: 'Fish', zhWord: '小魚', category: '動物', emoji: '🐟' },
    { id: '07_g', upper: 'G', lower: 'g', word: 'Grape', zhWord: '葡萄', category: '水果', emoji: '🍇' },
    { id: '08_h', upper: 'H', lower: 'h', word: 'Hat', zhWord: '帽子', category: '日常', emoji: '👒' },
    { id: '09_i', upper: 'I', lower: 'i', word: 'Ice Cream', zhWord: '冰淇淋', category: '美食', emoji: '🍦' },
    { id: '10_j', upper: 'J', lower: 'j', word: 'Juice', zhWord: '果汁', category: '飲品', emoji: '🧃' },
    { id: '11_k', upper: 'K', lower: 'k', word: 'Kite', zhWord: '風箏', category: '玩具', emoji: '🪁' },
    { id: '12_l', upper: 'L', lower: 'l', word: 'Lion', zhWord: '獅子', category: '動物', emoji: '🦁' },
    { id: '13_m', upper: 'M', lower: 'm', word: 'Monkey', zhWord: '猴子', category: '動物', emoji: '🐒' },
    { id: '14_n', upper: 'N', lower: 'n', word: 'Nest', zhWord: '鳥巢', category: '自然', emoji: '🪺' },
    { id: '15_o', upper: 'O', lower: 'o', word: 'Orange', zhWord: '橘子', category: '水果', emoji: '🍊' },
    { id: '16_p', upper: 'P', lower: 'p', word: 'Panda', zhWord: '熊貓', category: '動物', emoji: '🐼' },
    { id: '17_q', upper: 'Q', lower: 'q', word: 'Queen', zhWord: '皇后', category: '角色', emoji: '👑' },
    { id: '18_r', upper: 'R', lower: 'r', word: 'Rabbit', zhWord: '兔子', category: '動物', emoji: '🐰' },
    { id: '19_s', upper: 'S', lower: 's', word: 'Sun', zhWord: '太陽', category: '自然', emoji: '☀️' },
    { id: '20_t', upper: 'T', lower: 't', word: 'Train', zhWord: '火車', category: '交通', emoji: '🚂' },
    { id: '21_u', upper: 'U', lower: 'u', word: 'Umbrella', zhWord: '雨傘', category: '日常', emoji: '☂️' },
    { id: '22_v', upper: 'V', lower: 'v', word: 'Violin', zhWord: '小提琴', category: '樂器', emoji: '🎻' },
    { id: '23_w', upper: 'W', lower: 'w', word: 'Whale', zhWord: '鯨魚', category: '動物', emoji: '🐳' },
    { id: '24_x', upper: 'X', lower: 'x', word: 'Xylophone', zhWord: '木琴', category: '樂器', emoji: '🎶' },
    { id: '25_y', upper: 'Y', lower: 'y', word: 'Yo-yo', zhWord: '溜溜球', category: '玩具', emoji: '🪀' },
    { id: '26_z', upper: 'Z', lower: 'z', word: 'Zebra', zhWord: '斑馬', category: '動物', emoji: '🦓' }
  ];

  window.ABC_DATA = RAW_ITEMS.map((item, idx) => {
    const pal = PALETTE[idx % PALETTE.length];
    return {
      ...item,
      index: idx,
      symbol: item.upper,
      cardBg: pal.cardBg,
      accent: pal.accent,
      badgeBg: pal.badgeBg
    };
  });

  window.ABC_PRAISE = [
    { id: 'praise_1', text: 'Good job!' },
    { id: 'praise_2', text: 'You did it!' },
    { id: 'praise_3', text: 'Awesome!' }
  ];
})();
