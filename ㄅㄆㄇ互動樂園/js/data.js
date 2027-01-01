/**
 * ㄅㄆㄇ 互動樂園 — 37 個注音符號資料與模組註冊表
 * 採用台灣幼稚園教學順序：聲母(21) → 介音(3) → 韻母(13)
 */
(function () {
  const PALETTE = [
    { cardBg: '#FFE8D6', accent: '#E86A33', badgeBg: '#FFD5B5' }, // 暖蜜桃
    { cardBg: '#EDE0FF', accent: '#7B52AB', badgeBg: '#DEC8FF' }, // 柔薰衣草
    { cardBg: '#FFE0EC', accent: '#D94A7B', badgeBg: '#FFC4DA' }, // 櫻花粉
    { cardBg: '#DCF0FF', accent: '#2579B8', badgeBg: '#BBE2FF' }, // 天空藍
    { cardBg: '#DFF7EA', accent: '#1F8F5F', badgeBg: '#BEEFD5' }, // 薄荷綠
    { cardBg: '#FFF4CC', accent: '#C48400', badgeBg: '#FFE894' }, // 奶油黃
    { cardBg: '#FFE5E0', accent: '#D94848', badgeBg: '#FFC8BE' }, // 珊瑚橘
    { cardBg: '#E2ECFF', accent: '#3B63C4', badgeBg: '#C6D8FF' }  // 晴空靛
  ];

  const RAW_ITEMS = [
    // 聲母 21
    { id: '01_b', symbol: 'ㄅ', group: 'initials', ttsChar: '玻', word: '包子', category: '美食', emoji: '🥟' },
    { id: '02_p', symbol: 'ㄆ', group: 'initials', ttsChar: '坡', word: '葡萄', category: '水果', emoji: '🍇' },
    { id: '03_m', symbol: 'ㄇ', group: 'initials', ttsChar: '摸', word: '貓咪', category: '動物', emoji: '🐱' },
    { id: '04_f', symbol: 'ㄈ', group: 'initials', ttsChar: '佛', word: '飛機', category: '交通', emoji: '✈️' },
    { id: '05_d', symbol: 'ㄉ', group: 'initials', ttsChar: '德', word: '大象', category: '動物', emoji: '🐘' },
    { id: '06_t', symbol: 'ㄊ', group: 'initials', ttsChar: '特', word: '兔子', category: '動物', emoji: '🐰' },
    { id: '07_n', symbol: 'ㄋ', group: 'initials', ttsChar: '呢', word: '牛奶', category: '飲品', emoji: '🥛' },
    { id: '08_l', symbol: 'ㄌ', group: 'initials', ttsChar: '勒', word: '輪船', category: '交通', emoji: '🚢' },
    { id: '09_g', symbol: 'ㄍ', group: 'initials', ttsChar: '哥', word: '狗狗', category: '動物', emoji: '🐶' },
    { id: '10_k', symbol: 'ㄎ', group: 'initials', ttsChar: '科', word: '恐龍', category: '動物', emoji: '🦕' },
    { id: '11_h', symbol: 'ㄏ', group: 'initials', ttsChar: '喝', word: '蝴蝶', category: '昆蟲', emoji: '🦋' },
    { id: '12_j', symbol: 'ㄐ', group: 'initials', ttsChar: '基', word: '吉他', category: '樂器', emoji: '🎸' },
    { id: '13_q', symbol: 'ㄑ', group: 'initials', ttsChar: '七', word: '氣球', category: '玩具', emoji: '🎈' },
    { id: '14_x', symbol: 'ㄒ', group: 'initials', ttsChar: '西', word: '西瓜', category: '水果', emoji: '🍉' },
    { id: '15_zh', symbol: 'ㄓ', group: 'initials', ttsChar: '知', word: '豬豬', category: '動物', emoji: '🐷' },
    { id: '16_ch', symbol: 'ㄔ', group: 'initials', ttsChar: '吃', word: '長頸鹿', category: '動物', emoji: '🦒' },
    { id: '17_sh', symbol: 'ㄕ', group: 'initials', ttsChar: '師', word: '獅子', category: '動物', emoji: '🦁' },
    { id: '18_r', symbol: 'ㄖ', group: 'initials', ttsChar: '日', word: '熱狗', category: '美食', emoji: '🌭' },
    { id: '19_z', symbol: 'ㄗ', group: 'initials', ttsChar: '資', word: '足球', category: '運動', emoji: '⚽' },
    { id: '20_c', symbol: 'ㄘ', group: 'initials', ttsChar: '疵', word: '草莓', category: '水果', emoji: '🍓' },
    { id: '21_s', symbol: 'ㄙ', group: 'initials', ttsChar: '思', word: '松鼠', category: '動物', emoji: '🐿️' },
    // 介音 3
    { id: '22_i', symbol: 'ㄧ', group: 'medials', ttsChar: '衣', word: '衣服', category: '日常', emoji: '👕' },
    { id: '23_u', symbol: 'ㄨ', group: 'medials', ttsChar: '屋', word: '烏龜', category: '動物', emoji: '🐢' },
    { id: '24_yu', symbol: 'ㄩ', group: 'medials', ttsChar: '迂', word: '雨傘', category: '日常', emoji: '☂️' },
    // 韻母 13
    { id: '25_a', symbol: 'ㄚ', group: 'finals', ttsChar: '啊', word: '鴨子', category: '動物', emoji: '🦆' },
    { id: '26_o', symbol: 'ㄛ', group: 'finals', ttsChar: '喔', word: '蝸牛', category: '昆蟲', emoji: '🐌' },
    { id: '27_e', symbol: 'ㄜ', group: 'finals', ttsChar: '婀', word: '企鵝', category: '動物', emoji: '🐧' },
    { id: '28_eh', symbol: 'ㄝ', group: 'finals', ttsChar: '耶', word: '葉子', category: '自然', emoji: '🍃' },
    { id: '29_ai', symbol: 'ㄞ', group: 'finals', ttsChar: '哀', word: '愛心', category: '圖案', emoji: '❤️' },
    { id: '30_ei', symbol: 'ㄟ', group: 'finals', ttsChar: '欸', word: '貝殼', category: '自然', emoji: '🐚' },
    { id: '31_ao', symbol: 'ㄠ', group: 'finals', ttsChar: '凹', word: '櫻桃', category: '水果', emoji: '🍒' },
    { id: '32_ou', symbol: 'ㄡ', group: 'finals', ttsChar: '歐', word: '猴子', category: '動物', emoji: '🐒' },
    { id: '33_an', symbol: 'ㄢ', group: 'finals', ttsChar: '安', word: '蛋糕', category: '美食', emoji: '🎂' },
    { id: '34_en', symbol: 'ㄣ', group: 'finals', ttsChar: '恩', word: '森林', category: '自然', emoji: '🌲' },
    { id: '35_ang', symbol: 'ㄤ', group: 'finals', ttsChar: '骯', word: '糖果', category: '美食', emoji: '🍬' },
    { id: '36_eng', symbol: 'ㄥ', group: 'finals', ttsChar: '嗡', word: '蜜蜂', category: '昆蟲', emoji: '🐝' },
    { id: '37_er', symbol: 'ㄦ', group: 'finals', ttsChar: '兒', word: '耳朵', category: '身體', emoji: '👂' }
  ];

  window.BOPOMOFO_DATA = RAW_ITEMS.map((item, idx) => {
    const pal = PALETTE[idx % PALETTE.length];
    return {
      ...item,
      index: idx,
      cardBg: pal.cardBg,
      accent: pal.accent,
      badgeBg: pal.badgeBg
    };
  });

  window.BOPOMOFO_GROUPS = [
    { key: 'initials', label: '聲母（ㄅ～ㄙ）', color: '#E86A33' },
    { key: 'medials', label: '介音（ㄧ ㄨ ㄩ）', color: '#1F8F5F' },
    { key: 'finals', label: '韻母（ㄚ～ㄦ）', color: '#2579B8' }
  ];

  window.PRAISE_PHRASES = [
    { id: 'praise_1', text: '寶貝好棒！' },
    { id: 'praise_2', text: '寫得超漂亮的！' },
    { id: 'praise_3', text: '哇，得到一張貼紙囉！' }
  ];

  // 未來擴充模組註冊表（預留 ABC）
  window.APP_MODULES = {
    zhuyin: {
      id: 'zhuyin',
      title: 'ㄅㄆㄇ 互動樂園',
      shortTitle: 'ㄅㄆㄇ',
      enabled: true,
      dataKey: 'BOPOMOFO_DATA',
      strokesKey: 'BOPOMOFO_STROKES'
    },
    abc: {
      id: 'abc',
      title: 'ABC 互動樂園',
      shortTitle: 'ABC',
      enabled: false,
      comingSoon: true
    }
  };
})();
