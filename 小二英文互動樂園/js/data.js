/**
 * 小二英文 5-Skills 互動樂園 — 全學年 12 單元課程資料（120 核心單字・36 組對話・自然發音・STEAM 思考挑戰）
 * 參考架構：TEAMMS Student Book 2（5 Skills + CLIL）× 台灣國小低年級（康軒 / 翰林通用核心）
 */
(function () {
  window.G2_ENGLISH_UNITS = [
    // ==================== 上學期（Unit 1–6） ====================
    {
      id: 'u01', semester: 1, number: 1,
      title: 'Greetings & Classroom', zhTitle: '問候與教室',
      themeTag: '校園生活', icon: '🎒', accent: '#4F46E5', cardBg: '#EEF2FF',
      phonics: {
        pattern: 'Short a', title: '短母音 a', tip: '嘴巴張大唸「ㄝ」音，像 apple 的開頭。',
        samples: [
          { word: 'bag', split: 'b · a · g', zh: '書包', emoji: '🎒' },
          { word: 'map', split: 'm · a · p', zh: '地圖', emoji: '🗺️' },
          { word: 'cap', split: 'c · a · p', zh: '鴨舌帽', emoji: '🧢' },
          { word: 'cat', split: 'c · a · t', zh: '貓咪', emoji: '🐱' }
        ]
      },
      words: [
        { id: 'u01_book', word: 'book', zh: '書本', phonics: 'b · oo · k', emoji: '📘', example: 'Open your book.', exampleZh: '打開你的書本。' },
        { id: 'u01_pencil', word: 'pencil', zh: '鉛筆', phonics: 'pen · cil', emoji: '✏️', example: 'I have a yellow pencil.', exampleZh: '我有一支黃色鉛筆。' },
        { id: 'u01_eraser', word: 'eraser', zh: '橡皮擦', phonics: 'e · ra · ser', emoji: '🧽', example: 'Pass me the eraser.', exampleZh: '請把橡皮擦遞給我。' },
        { id: 'u01_ruler', word: 'ruler', zh: '尺', phonics: 'ru · ler', emoji: '📏', example: 'It is a long ruler.', exampleZh: '這是一把長尺。' },
        { id: 'u01_bag', word: 'bag', zh: '書包', phonics: 'b · a · g', emoji: '🎒', example: 'My bag is heavy.', exampleZh: '我的書包好重。' },
        { id: 'u01_desk', word: 'desk', zh: '書桌', phonics: 'd · e · sk', emoji: '🪵', example: 'Put it on the desk.', exampleZh: '把它放在書桌上。' },
        { id: 'u01_chair', word: 'chair', zh: '椅子', phonics: 'ch · air', emoji: '🪑', example: 'Sit on your chair.', exampleZh: '坐在你的椅子上。' },
        { id: 'u01_marker', word: 'marker', zh: '白板筆/麥克筆', phonics: 'mar · ker', emoji: '🖊️', example: 'Use a blue marker.', exampleZh: '用一支藍色的筆。' },
        { id: 'u01_crayon', word: 'crayon', zh: '蠟筆', phonics: 'cray · on', emoji: '🖍️', example: 'I draw with a crayon.', exampleZh: '我用蠟筆畫畫。' },
        { id: 'u01_teacher', word: 'teacher', zh: '老師', phonics: 'tea · cher', emoji: '👩‍🏫', example: 'Good morning, teacher!', exampleZh: '老師早安！' }
      ],
      dialogues: [
        { q: 'How are you today?', qZh: '你今天好嗎？', a: "I'm great, thank you!", aZh: '我很好，謝謝你！', grammarTip: '問候語：How are you? → I\'m fine / great / good.' },
        { q: "What's this?", qZh: '這是什麼？', a: "It's a ruler.", aZh: '它是一把尺。', grammarTip: '單數物品用 It\'s a / an + 單字。' },
        { q: 'May I borrow your eraser?', qZh: '我可以借你的橡皮擦嗎？', a: 'Sure! Here you are.', aZh: '當然！給你。', grammarTip: '禮貌借東西用 May I borrow...?' }
      ],
      thinking: {
        badge: 'TEAMMS Thinking・分類邏輯',
        prompt: 'Which one does NOT belong in a pencil case?',
        promptZh: '哪一樣通常不會放進鉛筆盒裡？',
        options: ['pencil', 'eraser', 'chair', 'ruler'],
        answerIndex: 2,
        explanation: 'chair（椅子）太大了，不會放進鉛筆盒！其他三樣都是文具。'
      }
    },
    {
      id: 'u02', semester: 1, number: 2,
      title: 'Colors & Shapes', zhTitle: '色彩與幾何',
      themeTag: 'Art & Math', icon: '🎨', accent: '#DB2777', cardBg: '#FDF2F8',
      phonics: {
        pattern: 'Short e', title: '短母音 e', tip: '嘴角微微笑、口型比 a 小一點，唸短促的「ㄝ」。',
        samples: [
          { word: 'red', split: 'r · e · d', zh: '紅色', emoji: '🔴' },
          { word: 'pen', split: 'p · e · n', zh: '原子筆', emoji: '🖊️' },
          { word: 'bed', split: 'b · e · d', zh: '床', emoji: '🛏️' },
          { word: 'egg', split: 'e · gg', zh: '雞蛋', emoji: '🥚' }
        ]
      },
      words: [
        { id: 'u02_red', word: 'red', zh: '紅色', phonics: 'r · e · d', emoji: '🔴', example: 'The apple is red.', exampleZh: '這顆蘋果是紅色的。' },
        { id: 'u02_blue', word: 'blue', zh: '藍色', phonics: 'bl · ue', emoji: '🔵', example: 'The sky is blue.', exampleZh: '天空是藍色的。' },
        { id: 'u02_yellow', word: 'yellow', zh: '黃色', phonics: 'yel · low', emoji: '🟡', example: 'I like yellow stars.', exampleZh: '我喜歡黃色星星。' },
        { id: 'u02_green', word: 'green', zh: '綠色', phonics: 'gr · ee · n', emoji: '🟢', example: 'The frog is green.', exampleZh: '青蛙是綠色的。' },
        { id: 'u02_orange', word: 'orange', zh: '橘色', phonics: 'or · ange', emoji: '🟠', example: 'Red and yellow make orange.', exampleZh: '紅色加黃色會變成橘色。' },
        { id: 'u02_purple', word: 'purple', zh: '紫色', phonics: 'pur · ple', emoji: '🟣', example: 'I have a purple hat.', exampleZh: '我有一頂紫色的帽子。' },
        { id: 'u02_pink', word: 'pink', zh: '粉紅色', phonics: 'p · i · nk', emoji: '🩷', example: 'She wears a pink bow.', exampleZh: '她戴著粉紅色蝴蝶結。' },
        { id: 'u02_circle', word: 'circle', zh: '圓形', phonics: 'cir · cle', emoji: '⭕', example: 'A clock is a circle.', exampleZh: '時鐘是圓形的。' },
        { id: 'u02_square', word: 'square', zh: '正方形', phonics: 'squ · are', emoji: '🟥', example: 'A square has four equal sides.', exampleZh: '正方形有四條一樣長的邊。' },
        { id: 'u02_triangle', word: 'triangle', zh: '三角形', phonics: 'tri · an · gle', emoji: '🔺', example: 'A triangle has three sides.', exampleZh: '三角形有三條邊。' }
      ],
      dialogues: [
        { q: 'What color is it?', qZh: '它是什麼顏色？', a: "It's purple!", aZh: '它是紫色的！', grammarTip: '詢問顏色：What color is + 單數物品?' },
        { q: 'What shape is the pizza slice?', qZh: '這片披薩是什麼形狀？', a: "It's a triangle.", aZh: '它是三角形。', grammarTip: 'shape 是形狀的意思。' },
        { q: 'What do red and blue make?', qZh: '紅色加藍色會變成什麼顏色？', a: 'They make purple!', aZh: '它們會變成紫色！', grammarTip: 'Art 混色：red + yellow = orange, blue + yellow = green.' }
      ],
      thinking: {
        badge: 'TEAMMS Math・幾何推理',
        prompt: 'Which shape has 3 sides?',
        promptZh: '哪一種形狀有 3 條邊？',
        options: ['circle', 'square', 'triangle', 'desk'],
        answerIndex: 2,
        explanation: 'tri- 代表「三」，所以 triangle（三角形）有 3 條邊與 3 個角！'
      }
    },
    {
      id: 'u03', semester: 1, number: 3,
      title: 'Family & Friends', zhTitle: '家人與朋友',
      themeTag: '家庭人際', icon: '👨‍👩‍👧‍👦', accent: '#D97706', cardBg: '#FFFBEB',
      phonics: {
        pattern: 'Short i', title: '短母音 i', tip: '聲音短又輕快，像 sit 和 six 的中間音。',
        samples: [
          { word: 'six', split: 's · i · x', zh: '六', emoji: '6️⃣' },
          { word: 'pig', split: 'p · i · g', zh: '小豬', emoji: '🐷' },
          { word: 'kid', split: 'k · i · d', zh: '小孩', emoji: '🧒' },
          { word: 'big', split: 'b · i · g', zh: '大的', emoji: '🐘' }
        ]
      },
      words: [
        { id: 'u03_father', word: 'father', zh: '爸爸', phonics: 'fa · ther', emoji: '👨', example: 'My father is tall.', exampleZh: '我爸爸很高。' },
        { id: 'u03_mother', word: 'mother', zh: '媽媽', phonics: 'mo · ther', emoji: '👩', example: 'I love my mother.', exampleZh: '我愛我的媽媽。' },
        { id: 'u03_brother', word: 'brother', zh: '哥哥/弟弟', phonics: 'bro · ther', emoji: '👦', example: 'He is my brother.', exampleZh: '他是我的兄弟。' },
        { id: 'u03_sister', word: 'sister', zh: '姊姊/妹妹', phonics: 'sis · ter', emoji: '👧', example: 'My sister plays piano.', exampleZh: '我的姊妹會彈鋼琴。' },
        { id: 'u03_grandpa', word: 'grandpa', zh: '爺爺/外公', phonics: 'grand · pa', emoji: '👴', example: 'Grandpa tells fun stories.', exampleZh: '爺爺會說有趣的故事。' },
        { id: 'u03_grandma', word: 'grandma', zh: '奶奶/外婆', phonics: 'grand · ma', emoji: '👵', example: 'Grandma makes yummy soup.', exampleZh: '奶奶煮很好喝的湯。' },
        { id: 'u03_baby', word: 'baby', zh: '寶寶', phonics: 'ba · by', emoji: '👶', example: 'The baby is sleeping.', exampleZh: '寶寶正在睡覺。' },
        { id: 'u03_friend', word: 'friend', zh: '朋友', phonics: 'fr · iend', emoji: '🧑‍🤝‍🧑', example: 'You are my best friend.', exampleZh: '你是我最好的朋友。' },
        { id: 'u03_boy', word: 'boy', zh: '男孩', phonics: 'b · oy', emoji: '🧒', example: 'The boy is happy.', exampleZh: '這個男孩很開心。' },
        { id: 'u03_girl', word: 'girl', zh: '女孩', phonics: 'g · ir · l', emoji: '👧', example: 'The girl is reading.', exampleZh: '這個女孩在看書。' }
      ],
      dialogues: [
        { q: 'Who is she?', qZh: '她是誰？', a: "She's my sister.", aZh: '她是我的妹妹。', grammarTip: '女生用 she，男生用 he！' },
        { q: 'Who is he?', qZh: '他是誰？', a: "He's my grandpa.", aZh: '他是我的爺爺。', grammarTip: 'Who 專門用來問「誰」。' },
        { q: 'Is she your friend?', qZh: '她是你的朋友嗎？', a: 'Yes, she is!', aZh: '是的，她是！', grammarTip: '肯定簡答：Yes, she is. / 否定：No, she isn\'t.' }
      ],
      thinking: {
        badge: 'TEAMMS Thinking・家庭樹',
        prompt: "Your father's mother is your ___.",
        promptZh: '爸爸的媽媽是你的誰呢？',
        options: ['sister', 'grandma', 'grandpa', 'baby'],
        answerIndex: 1,
        explanation: 'father\'s mother（爸爸的媽媽）就是 grandma（奶奶）！'
      }
    },
    {
      id: 'u04', semester: 1, number: 4,
      title: 'My Body & Senses', zhTitle: '身體與五官',
      themeTag: 'Science', icon: '👀', accent: '#0D9488', cardBg: '#F0FDFA',
      phonics: {
        pattern: 'Short o', title: '短母音 o', tip: '嘴巴呈圓形往下開，唸短音「ㄚ/喔」之間，像 hot。',
        samples: [
          { word: 'dog', split: 'd · o · g', zh: '狗狗', emoji: '🐶' },
          { word: 'hot', split: 'h · o · t', zh: '熱的', emoji: '🔥' },
          { word: 'box', split: 'b · o · x', zh: '盒子', emoji: '📦' },
          { word: 'top', split: 't · o · p', zh: '陀螺/頂端', emoji: '🔝' }
        ]
      },
      words: [
        { id: 'u04_head', word: 'head', zh: '頭', phonics: 'h · ea · d', emoji: '🙂', example: 'Touch your head.', exampleZh: '摸摸你的頭。' },
        { id: 'u04_eye', word: 'eye', zh: '眼睛', phonics: 'e · y · e', emoji: '👁️', example: 'I see with my eyes.', exampleZh: '我用眼睛看。' },
        { id: 'u04_ear', word: 'ear', zh: '耳朵', phonics: 'e · ar', emoji: '👂', example: 'I hear music with my ears.', exampleZh: '我用耳朵聽音樂。' },
        { id: 'u04_nose', word: 'nose', zh: '鼻子', phonics: 'n · o · se', emoji: '👃', example: 'I smell flowers with my nose.', exampleZh: '我用鼻子聞花香。' },
        { id: 'u04_mouth', word: 'mouth', zh: '嘴巴', phonics: 'm · ou · th', emoji: '👄', example: 'Open your mouth.', exampleZh: '張開你的嘴巴。' },
        { id: 'u04_hand', word: 'hand', zh: '手', phonics: 'h · a · nd', emoji: '✋', example: 'Wash your hands.', exampleZh: '洗洗你的手。' },
        { id: 'u04_arm', word: 'arm', zh: '手臂', phonics: 'ar · m', emoji: '💪', example: 'Raise your arm.', exampleZh: '舉起你的手臂。' },
        { id: 'u04_leg', word: 'leg', zh: '腿', phonics: 'l · e · g', emoji: '🦵', example: 'My legs are strong.', exampleZh: '我的腿很有力。' },
        { id: 'u04_foot', word: 'foot', zh: '腳（複數 feet）', phonics: 'f · oo · t', emoji: '🦶', example: 'Tap your foot.', exampleZh: '輕輕踏腳。' },
        { id: 'u04_tooth', word: 'tooth', zh: '牙齒（複數 teeth）', phonics: 't · oo · th', emoji: '🦷', example: 'Brush your teeth every day.', exampleZh: '每天都要刷牙。' }
      ],
      dialogues: [
        { q: 'How many eyes do you have?', qZh: '你有幾隻眼睛？', a: 'I have two eyes.', aZh: '我有兩隻眼睛。', grammarTip: '兩隻以上記得加 s（two eyes, two ears）。' },
        { q: 'What do you use to smell?', qZh: '你用什麼來聞味道？', a: 'I use my nose.', aZh: '我用我的鼻子。', grammarTip: '五感動詞：see 看 / hear 聽 / smell 聞 / taste 嚐。' },
        { q: 'Touch your ears!', qZh: '摸摸你的耳朵！', a: 'Okay! Here are my ears.', aZh: '好的！這就是我的耳朵。', grammarTip: '複數「這些是」用 Here are...。' }
      ],
      thinking: {
        badge: 'TEAMMS Science・五感配對',
        prompt: 'We listen to a song with our ___.',
        promptZh: '我們用哪個部位聽歌曲呢？',
        options: ['nose', 'ears', 'feet', 'teeth'],
        answerIndex: 1,
        explanation: '聽聲音（listen / hear）要靠 ears（耳朵）！'
      }
    },
    {
      id: 'u05', semester: 1, number: 5,
      title: 'Animals & Nature', zhTitle: '動物與能力',
      themeTag: 'Science', icon: '🦁', accent: '#15803D', cardBg: '#F0FDF4',
      phonics: {
        pattern: 'Short u', title: '短母音 u', tip: '嘴巴微放鬆發出短促的「ㄚ」，像 sun 和 run。',
        samples: [
          { word: 'sun', split: 's · u · n', zh: '太陽', emoji: '☀️' },
          { word: 'cup', split: 'c · u · p', zh: '杯子', emoji: '🥤' },
          { word: 'bug', split: 'b · u · g', zh: '小蟲', emoji: '🐞' },
          { word: 'run', split: 'r · u · n', zh: '跑步', emoji: '🏃' }
        ]
      },
      words: [
        { id: 'u05_dog', word: 'dog', zh: '狗狗', phonics: 'd · o · g', emoji: '🐶', example: 'The dog can run fast.', exampleZh: '狗狗可以跑很快。' },
        { id: 'u05_cat', word: 'cat', zh: '貓咪', phonics: 'c · a · t', emoji: '🐱', example: 'The cat likes to nap.', exampleZh: '貓咪喜歡打瞌睡。' },
        { id: 'u05_bird', word: 'bird', zh: '小鳥', phonics: 'b · ir · d', emoji: '🐦', example: 'A bird can fly high.', exampleZh: '小鳥可以飛很高。' },
        { id: 'u05_fish', word: 'fish', zh: '魚', phonics: 'f · i · sh', emoji: '🐟', example: 'The fish swims in water.', exampleZh: '魚在水裡游泳。' },
        { id: 'u05_rabbit', word: 'rabbit', zh: '兔子', phonics: 'rab · bit', emoji: '🐰', example: 'A rabbit has long ears.', exampleZh: '兔子有長長的耳朵。' },
        { id: 'u05_tiger', word: 'tiger', zh: '老虎', phonics: 'ti · ger', emoji: '🐯', example: 'The tiger has stripes.', exampleZh: '老虎身上有條紋。' },
        { id: 'u05_lion', word: 'lion', zh: '獅子', phonics: 'li · on', emoji: '🦁', example: 'The lion is strong.', exampleZh: '獅子很強壯。' },
        { id: 'u05_elephant', word: 'elephant', zh: '大象', phonics: 'el · e · phant', emoji: '🐘', example: 'An elephant has a long trunk.', exampleZh: '大象有長長的鼻子。' },
        { id: 'u05_monkey', word: 'monkey', zh: '猴子', phonics: 'mon · key', emoji: '🐒', example: 'The monkey climbs trees.', exampleZh: '猴子會爬樹。' },
        { id: 'u05_frog', word: 'frog', zh: '青蛙', phonics: 'fr · o · g', emoji: '🐸', example: 'The frog can jump far.', exampleZh: '青蛙可以跳很遠。' }
      ],
      dialogues: [
        { q: 'Can a bird fly?', qZh: '小鳥會飛嗎？', a: 'Yes, it can!', aZh: '會，牠會飛！', grammarTip: 'can 表「會／能夠」，後面直接加原形動詞。' },
        { q: 'Can a fish climb trees?', qZh: '魚會爬樹嗎？', a: "No, it can't. It can swim.", aZh: '不會，但牠會游泳。', grammarTip: 'can\'t 是 cannot 的縮寫。' },
        { q: 'What animal do you see?', qZh: '你看到什麼動物？', a: 'I see an elephant!', aZh: '我看到一隻大象！', grammarTip: '母音開頭（a, e, i, o, u）前面用 an。' }
      ],
      thinking: {
        badge: 'TEAMMS Science・棲地分類',
        prompt: 'Which animal lives mainly in the water?',
        promptZh: '哪一種動物主要生活在水裡？',
        options: ['lion', 'fish', 'monkey', 'bird'],
        answerIndex: 1,
        explanation: 'fish（魚）用鰓呼吸，生活在水裡！'
      }
    },
    {
      id: 'u06', semester: 1, number: 6,
      title: 'Food & Drinks', zhTitle: '美食與點心',
      themeTag: '生活飲食', icon: '🍎', accent: '#EA580C', cardBg: '#FFF7ED',
      phonics: {
        pattern: 'ch / sh', title: '雙子音 ch 與 sh', tip: 'ch 像火車「ㄑ」、sh 像叫人安靜的「噓～」。',
        samples: [
          { word: 'fish', split: 'f · i · sh', zh: '魚', emoji: '🐟' },
          { word: 'ship', split: 'sh · i · p', zh: '大船', emoji: '🚢' },
          { word: 'chip', split: 'ch · i · p', zh: '洋芋片', emoji: '🍟' },
          { word: 'chin', split: 'ch · i · n', zh: '下巴', emoji: '😊' }
        ]
      },
      words: [
        { id: 'u06_apple', word: 'apple', zh: '蘋果', phonics: 'ap · ple', emoji: '🍎', example: 'I eat an apple a day.', exampleZh: '我每天吃一顆蘋果。' },
        { id: 'u06_banana', word: 'banana', zh: '香蕉', phonics: 'ba · na · na', emoji: '🍌', example: 'Monkeys love bananas.', exampleZh: '猴子很喜歡香蕉。' },
        { id: 'u06_bread', word: 'bread', zh: '麵包', phonics: 'br · ea · d', emoji: '🍞', example: 'I like warm bread.', exampleZh: '我喜歡溫熱的麵包。' },
        { id: 'u06_cake', word: 'cake', zh: '蛋糕', phonics: 'c · a · ke', emoji: '🍰', example: 'Happy birthday! Have some cake.', exampleZh: '生日快樂！吃點蛋糕。' },
        { id: 'u06_egg', word: 'egg', zh: '雞蛋', phonics: 'e · gg', emoji: '🥚', example: 'I have an egg for breakfast.', exampleZh: '我早餐吃一顆蛋。' },
        { id: 'u06_milk', word: 'milk', zh: '牛奶', phonics: 'm · i · lk', emoji: '🥛', example: 'Drink your milk.', exampleZh: '把牛奶喝掉。' },
        { id: 'u06_juice', word: 'juice', zh: '果汁', phonics: 'j · ui · ce', emoji: '🧃', example: 'Orange juice is sweet.', exampleZh: '柳橙汁甜甜的。' },
        { id: 'u06_water', word: 'water', zh: '水', phonics: 'wa · ter', emoji: '💧', example: 'Please drink more water.', exampleZh: '請多喝水。' },
        { id: 'u06_rice', word: 'rice', zh: '白飯', phonics: 'r · i · ce', emoji: '🍚', example: 'We eat rice for dinner.', exampleZh: '我們晚餐吃白飯。' },
        { id: 'u06_pizza', word: 'pizza', zh: '披薩', phonics: 'piz · za', emoji: '🍕', example: 'Yum! Cheese pizza.', exampleZh: '好吃！起司披薩。' }
      ],
      dialogues: [
        { q: 'Do you like milk?', qZh: '你喜歡牛奶嗎？', a: 'Yes, I do!', aZh: '是的，我喜歡！', grammarTip: '喜好問句：Do you like...? → Yes, I do. / No, I don\'t.' },
        { q: 'What do you want to eat?', qZh: '你想吃什麼？', a: 'I want some pizza, please.', aZh: '我想要一些披薩，謝謝。', grammarTip: '點餐加上 please 更有禮貌！' },
        { q: "I'm thirsty!", qZh: '我口渴了！', a: 'Here is some water.', aZh: '這裡有一些水。', grammarTip: 'hungry 是肚子餓，thirsty 是口渴。' }
      ],
      thinking: {
        badge: 'TEAMMS Thinking・食物與飲品',
        prompt: 'Which one do you DRINK (not eat)?',
        promptZh: '哪一樣是用「喝」的（不是用吃的）？',
        options: ['bread', 'cake', 'juice', 'pizza'],
        answerIndex: 2,
        explanation: 'juice（果汁）是液體飲品，要用 drink（喝）！'
      }
    },

    // ==================== 下學期（Unit 7–12） ====================
    {
      id: 'u07', semester: 2, number: 7,
      title: 'Actions & Abilities', zhTitle: '動作與才藝',
      themeTag: '運動生活', icon: '🏃', accent: '#2563EB', cardBg: '#EFF6FF',
      phonics: {
        pattern: 'th / wh', title: '雙子音 th 與 wh', tip: 'th 舌尖輕碰門牙吹氣；wh 在疑問詞裡常唸「ㄨ」。',
        samples: [
          { word: 'thin', split: 'th · i · n', zh: '瘦的', emoji: '📏' },
          { word: 'this', split: 'th · i · s', zh: '這個', emoji: '👇' },
          { word: 'what', split: 'wh · a · t', zh: '什麼', emoji: '❓' },
          { word: 'when', split: 'wh · e · n', zh: '什麼時候', emoji: '⏰' }
        ]
      },
      words: [
        { id: 'u07_run', word: 'run', zh: '跑步', phonics: 'r · u · n', emoji: '🏃', example: 'I can run in the park.', exampleZh: '我可以在公園跑步。' },
        { id: 'u07_jump', word: 'jump', zh: '跳', phonics: 'j · u · mp', emoji: '🦘', example: 'Jump up high!', exampleZh: '跳高高！' },
        { id: 'u07_swim', word: 'swim', zh: '游泳', phonics: 'sw · i · m', emoji: '🏊', example: 'I swim in summer.', exampleZh: '我在夏天游泳。' },
        { id: 'u07_sing', word: 'sing', zh: '唱歌', phonics: 's · i · ng', emoji: '🎤', example: 'Let us sing a song.', exampleZh: '我們來唱一首歌。' },
        { id: 'u07_dance', word: 'dance', zh: '跳舞', phonics: 'd · an · ce', emoji: '💃', example: 'She loves to dance.', exampleZh: '她很喜歡跳舞。' },
        { id: 'u07_read', word: 'read', zh: '閱讀', phonics: 'r · ea · d', emoji: '📖', example: 'I read books at night.', exampleZh: '我晚上看書。' },
        { id: 'u07_write', word: 'write', zh: '寫字', phonics: 'wr · i · te', emoji: '✍️', example: 'Write your name here.', exampleZh: '在這裡寫你的名字。' },
        { id: 'u07_draw', word: 'draw', zh: '畫畫', phonics: 'dr · aw', emoji: '🎨', example: 'I can draw a rainbow.', exampleZh: '我會畫彩虹。' },
        { id: 'u07_cook', word: 'cook', zh: '煮飯', phonics: 'c · oo · k', emoji: '🍳', example: 'Dad can cook yummy noodles.', exampleZh: '爸爸會煮好吃的麵。' },
        { id: 'u07_sleep', word: 'sleep', zh: '睡覺', phonics: 'sl · ee · p', emoji: '😴', example: 'Time to sleep now.', exampleZh: '現在是睡覺時間囉。' }
      ],
      dialogues: [
        { q: 'What can you do?', qZh: '你會做什麼？', a: 'I can sing and dance!', aZh: '我會唱歌和跳舞！', grammarTip: '兩個動詞用 and 連接起來。' },
        { q: 'What are you doing?', qZh: '你正在做什麼？', a: 'I am reading a book.', aZh: '我正在看書。', grammarTip: '正在進行的動作：be 動詞 + V-ing。' },
        { q: "Let's jump together!", qZh: '我們一起跳吧！', a: 'Great idea!', aZh: '好主意！', grammarTip: 'Let\'s 用來邀請別人一起做事。' }
      ],
      thinking: {
        badge: 'TEAMMS Thinking・動作情境',
        prompt: 'What do you do when you are very sleepy at night?',
        promptZh: '晚上很想睡的時候你會做什麼？',
        options: ['jump', 'sleep', 'run', 'cook'],
        answerIndex: 1,
        explanation: 'sleepy（想睡覺）的時候要去 sleep（睡覺）！'
      }
    },
    {
      id: 'u08', semester: 2, number: 8,
      title: 'Weather & Seasons', zhTitle: '天氣與四季',
      themeTag: 'Science', icon: '⛅', accent: '#0284C7', cardBg: '#F0F9FF',
      phonics: {
        pattern: 'a_e', title: '長母音 a_e（魔法 e）', tip: '字尾的 e 不發音，會讓前面的 a 唸出字母本音 /eɪ/！',
        samples: [
          { word: 'cake', split: 'c · a_e · k', zh: '蛋糕', emoji: '🎂' },
          { word: 'lake', split: 'l · a_e · k', zh: '湖泊', emoji: '🏞️' },
          { word: 'rain', split: 'r · ai · n', zh: '雨', emoji: '🌧️' },
          { word: 'game', split: 'g · a_e · m', zh: '遊戲', emoji: '🎮' }
        ]
      },
      words: [
        { id: 'u08_sunny', word: 'sunny', zh: '晴朗的', phonics: 'sun · ny', emoji: '☀️', example: 'It is sunny today.', exampleZh: '今天天氣晴朗。' },
        { id: 'u08_rainy', word: 'rainy', zh: '下雨的', phonics: 'rain · y', emoji: '🌧️', example: 'Take an umbrella on rainy days.', exampleZh: '下雨天要帶雨傘。' },
        { id: 'u08_cloudy', word: 'cloudy', zh: '多雲的', phonics: 'cloud · y', emoji: '☁️', example: 'The sky is cloudy.', exampleZh: '天空很多雲。' },
        { id: 'u08_windy', word: 'windy', zh: '刮風的', phonics: 'wind · y', emoji: '💨', example: 'It is a windy day for kites.', exampleZh: '風很大很適合放風箏。' },
        { id: 'u08_snowy', word: 'snowy', zh: '下雪的', phonics: 'snow · y', emoji: '❄️', example: 'Winter is snowy in Japan.', exampleZh: '日本的冬天會下雪。' },
        { id: 'u08_hot', word: 'hot', zh: '炎熱的', phonics: 'h · o · t', emoji: '🥵', example: 'Summer is very hot.', exampleZh: '夏天非常熱。' },
        { id: 'u08_cold', word: 'cold', zh: '寒冷的', phonics: 'c · o · ld', emoji: '🥶', example: 'Wear a coat when it is cold.', exampleZh: '冷的時候要穿外套。' },
        { id: 'u08_warm', word: 'warm', zh: '溫暖的', phonics: 'w · ar · m', emoji: '🌼', example: 'Spring feels warm and nice.', exampleZh: '春天感覺很溫暖舒服。' },
        { id: 'u08_spring', word: 'spring', zh: '春天', phonics: 'spr · i · ng', emoji: '🌸', example: 'Flowers bloom in spring.', exampleZh: '花朵在春天盛開。' },
        { id: 'u08_winter', word: 'winter', zh: '冬天', phonics: 'win · ter', emoji: '☃️', example: 'We drink hot soup in winter.', exampleZh: '我們在冬天喝熱湯。' }
      ],
      dialogues: [
        { q: "How's the weather today?", qZh: '今天天氣怎麼樣？', a: "It's sunny and warm!", aZh: '今天又晴朗又溫暖！', grammarTip: '詢問天氣：How\'s the weather? / What\'s the weather like?' },
        { q: 'Is it rainy outside?', qZh: '外面在下雨嗎？', a: "Yes, it is. Bring an umbrella.", aZh: '是的，記得帶雨傘。', grammarTip: '描述天氣的主詞常用 It。' },
        { q: 'What season do you like?', qZh: '你喜歡什麼季節？', a: 'I like spring!', aZh: '我喜歡春天！', grammarTip: '在某個季節裡用介系詞 in（in spring, in winter）。' }
      ],
      thinking: {
        badge: 'TEAMMS Science・天氣觀察',
        prompt: 'What weather is BEST for flying a kite?',
        promptZh: '哪一種天氣最適合放風箏？',
        options: ['rainy', 'windy', 'snowy', 'cold'],
        answerIndex: 1,
        explanation: '風箏需要風力才能飛起來，所以 windy（有風的）最適合！'
      }
    },
    {
      id: 'u09', semester: 2, number: 9,
      title: 'Clothes & Style', zhTitle: '服裝穿搭',
      themeTag: '日常穿搭', icon: '👕', accent: '#9333EA', cardBg: '#FAF5FF',
      phonics: {
        pattern: 'i_e', title: '長母音 i_e（魔法 e）', tip: '字尾 e 不發音，把前面的 i 變成字母本音 /aɪ/！',
        samples: [
          { word: 'kite', split: 'k · i_e · t', zh: '風箏', emoji: '🪁' },
          { word: 'bike', split: 'b · i_e · k', zh: '腳踏車', emoji: '🚲' },
          { word: 'nine', split: 'n · i_e · n', zh: '九', emoji: '9️⃣' },
          { word: 'time', split: 't · i_e · m', zh: '時間', emoji: '⏰' }
        ]
      },
      words: [
        { id: 'u09_shirt', word: 'shirt', zh: '襯衫/上衣', phonics: 'sh · ir · t', emoji: '👕', example: 'My shirt is clean.', exampleZh: '我的上衣很乾淨。' },
        { id: 'u09_dress', word: 'dress', zh: '洋裝', phonics: 'dr · e · ss', emoji: '👗', example: 'She wears a pretty dress.', exampleZh: '她穿了一件漂亮的洋裝。' },
        { id: 'u09_skirt', word: 'skirt', zh: '裙子', phonics: 'sk · ir · t', emoji: '🩰', example: 'The skirt is pink.', exampleZh: '這件裙子是粉紅色的。' },
        { id: 'u09_pants', word: 'pants', zh: '長褲', phonics: 'p · a · nts', emoji: '👖', example: 'Put on your pants.', exampleZh: '穿上你的長褲。' },
        { id: 'u09_shorts', word: 'shorts', zh: '短褲', phonics: 'sh · or · ts', emoji: '🩳', example: 'I wear shorts in summer.', exampleZh: '我夏天穿短褲。' },
        { id: 'u09_coat', word: 'coat', zh: '外套', phonics: 'c · oa · t', emoji: '🧥', example: 'Zip up your coat.', exampleZh: '把外套拉鍊拉好。' },
        { id: 'u09_hat', word: 'hat', zh: '帽子', phonics: 'h · a · t', emoji: '👒', example: 'This hat blocks the sun.', exampleZh: '這頂帽子可以遮太陽。' },
        { id: 'u09_shoes', word: 'shoes', zh: '鞋子', phonics: 'sh · oe · s', emoji: '👟', example: 'Tie your shoes.', exampleZh: '把鞋帶綁好。' },
        { id: 'u09_socks', word: 'socks', zh: '襪子', phonics: 's · o · cks', emoji: '🧦', example: 'I need two white socks.', exampleZh: '我需要一雙白襪子。' },
        { id: 'u09_glasses', word: 'glasses', zh: '眼鏡', phonics: 'gl · ass · es', emoji: '👓', example: 'Dad wears glasses to read.', exampleZh: '爸爸戴眼鏡看書。' }
      ],
      dialogues: [
        { q: 'What are you wearing?', qZh: '你穿著什麼衣服？', a: 'I am wearing a red shirt.', aZh: '我穿著一件紅色上衣。', grammarTip: '「正穿著」用 be 動詞 + wearing。' },
        { q: 'Are these your shoes?', qZh: '這是你的鞋子嗎？', a: 'Yes, they are.', aZh: '是的，它們是。', grammarTip: '成雙的鞋子／襪子／長褲要用複數 they are！' },
        { q: "It's cold outside!", qZh: '外面好冷！', a: 'Put on your coat and hat.', aZh: '穿上你的外套跟帽子。', grammarTip: 'Put on = 穿上；Take off = 脫下。' }
      ],
      thinking: {
        badge: 'TEAMMS Thinking・天氣穿搭',
        prompt: 'What should you wear on a VERY cold, snowy day?',
        promptZh: '非常冷又下雪的日子，你應該穿什麼？',
        options: ['shorts', 'coat', 'skirt', 'glasses'],
        answerIndex: 1,
        explanation: '冬天寒冷下雪時要穿 coat（厚外套）保暖！'
      }
    },
    {
      id: 'u10', semester: 2, number: 10,
      title: 'My Home & Rooms', zhTitle: '我的家與空間',
      themeTag: 'Engineering', icon: '🏠', accent: '#B45309', cardBg: '#FFFBEB',
      phonics: {
        pattern: 'o_e', title: '長母音 o_e（魔法 e）', tip: '字尾 e 不發音，前面的 o 唸出字母本音 /oʊ/！',
        samples: [
          { word: 'home', split: 'h · o_e · m', zh: '家', emoji: '🏠' },
          { word: 'nose', split: 'n · o_e · s', zh: '鼻子', emoji: '👃' },
          { word: 'bone', split: 'b · o_e · n', zh: '骨頭', emoji: '🦴' },
          { word: 'rope', split: 'r · o_e · p', zh: '繩子', emoji: '🪢' }
        ]
      },
      words: [
        { id: 'u10_bedroom', word: 'bedroom', zh: '臥室', phonics: 'bed · room', emoji: '🛏️', example: 'I sleep in my bedroom.', exampleZh: '我在臥室睡覺。' },
        { id: 'u10_kitchen', word: 'kitchen', zh: '廚房', phonics: 'kit · chen', emoji: '🍳', example: 'Mom is in the kitchen.', exampleZh: '媽媽在廚房裡。' },
        { id: 'u10_bathroom', word: 'bathroom', zh: '浴室', phonics: 'bath · room', emoji: '🛁', example: 'Wash your face in the bathroom.', exampleZh: '在浴室洗臉。' },
        { id: 'u10_sofa', word: 'sofa', zh: '沙發', phonics: 'so · fa', emoji: '🛋️', example: 'Sit on the soft sofa.', exampleZh: '坐在軟軟的沙發上。' },
        { id: 'u10_bed', word: 'bed', zh: '床', phonics: 'b · e · d', emoji: '🛌', example: 'Make your bed every morning.', exampleZh: '每天早上整理床鋪。' },
        { id: 'u10_table', word: 'table', zh: '餐桌', phonics: 'ta · ble', emoji: '🍽️', example: 'Dinner is on the table.', exampleZh: '晚餐在餐桌上了。' },
        { id: 'u10_lamp', word: 'lamp', zh: '檯燈', phonics: 'l · a · mp', emoji: '💡', example: 'Turn on the lamp to read.', exampleZh: '打開檯燈看書。' },
        { id: 'u10_clock', word: 'clock', zh: '時鐘', phonics: 'cl · o · ck', emoji: '🕰️', example: 'Look at the clock.', exampleZh: '看看時鐘。' },
        { id: 'u10_door', word: 'door', zh: '門', phonics: 'd · oor', emoji: '🚪', example: 'Please close the door.', exampleZh: '請把門關上。' },
        { id: 'u10_window', word: 'window', zh: '窗戶', phonics: 'win · dow', emoji: '🪟', example: 'Open the window for fresh air.', exampleZh: '開窗讓新鮮空氣進來。' }
      ],
      dialogues: [
        { q: 'Where is your mom?', qZh: '你媽媽在哪裡？', a: "She's in the kitchen.", aZh: '她在廚房裡。', grammarTip: '詢問位置：Where is...? 回答用 in / on / under。' },
        { q: 'Where is the cat?', qZh: '貓咪在哪裡？', a: 'It is under the table.', aZh: '牠在餐桌下面。', grammarTip: '方位介系詞：in 在裡面 / on 在上面 / under 在下面。' },
        { q: 'What time is it?', qZh: '現在幾點了？', a: "It's eight o'clock!", aZh: '現在八點整！', grammarTip: '整點時間用 o\'clock。' }
      ],
      thinking: {
        badge: 'TEAMMS Engineering・空間機能',
        prompt: 'In which room do we usually cook dinner?',
        promptZh: '我們通常在哪一間房間煮晚餐？',
        options: ['bedroom', 'kitchen', 'bathroom', 'sofa'],
        answerIndex: 1,
        explanation: 'kitchen（廚房）有爐台與冰箱，是煮飯的地方！'
      }
    },
    {
      id: 'u11', semester: 2, number: 11,
      title: 'Vehicles & Places', zhTitle: '交通與城市',
      themeTag: 'Technology', icon: '🚄', accent: '#0891B2', cardBg: '#ECFEFF',
      phonics: {
        pattern: 'ee / ea', title: '長母音 ee 與 ea', tip: '兩個母音走在一起，常常唸長音「一」/iː/！',
        samples: [
          { word: 'bee', split: 'b · ee', zh: '蜜蜂', emoji: '🐝' },
          { word: 'tree', split: 'tr · ee', zh: '大樹', emoji: '🌳' },
          { word: 'read', split: 'r · ea · d', zh: '閱讀', emoji: '📖' },
          { word: 'sea', split: 's · ea', zh: '大海', emoji: '🌊' }
        ]
      },
      words: [
        { id: 'u11_car', word: 'car', zh: '汽車', phonics: 'c · ar', emoji: '🚗', example: 'Dad drives a blue car.', exampleZh: '爸爸開藍色的汽車。' },
        { id: 'u11_bus', word: 'bus', zh: '公車', phonics: 'b · u · s', emoji: '🚌', example: 'We take the bus to school.', exampleZh: '我們搭公車上學。' },
        { id: 'u11_bike', word: 'bike', zh: '腳踏車', phonics: 'b · i_e · k', emoji: '🚲', example: 'I can ride my bike.', exampleZh: '我會騎腳踏車。' },
        { id: 'u11_train', word: 'train', zh: '火車', phonics: 'tr · ai · n', emoji: '🚂', example: 'The train runs on tracks.', exampleZh: '火車在鐵軌上跑。' },
        { id: 'u11_plane', word: 'plane', zh: '飛機', phonics: 'pl · a_e · n', emoji: '✈️', example: 'The plane flies in the sky.', exampleZh: '飛機在天空中飛。' },
        { id: 'u11_ship', word: 'ship', zh: '輪船', phonics: 'sh · i · p', emoji: '🚢', example: 'The ship sails on the sea.', exampleZh: '輪船在海上航行。' },
        { id: 'u11_school', word: 'school', zh: '學校', phonics: 'sch · oo · l', emoji: '🏫', example: 'I learn at school.', exampleZh: '我在學校學習。' },
        { id: 'u11_park', word: 'park', zh: '公園', phonics: 'p · ar · k', emoji: '🏞️', example: 'Let us play in the park.', exampleZh: '我們去公園玩吧。' },
        { id: 'u11_zoo', word: 'zoo', zh: '動物園', phonics: 'z · oo', emoji: '🦒', example: 'We see lions at the zoo.', exampleZh: '我們在動物園看到獅子。' },
        { id: 'u11_library', word: 'library', zh: '圖書館', phonics: 'li · bra · ry', emoji: '📚', example: 'Be quiet in the library.', exampleZh: '在圖書館要保持安靜。' }
      ],
      dialogues: [
        { q: 'How do you go to school?', qZh: '你怎麼去上學？', a: 'I go to school by bus.', aZh: '我搭公車去上學。', grammarTip: '搭乘交通工具用 by + 交通工具（by bus, by car）。' },
        { q: 'Where are you going?', qZh: '你要去哪裡？', a: "I'm going to the library.", aZh: '我要去圖書館。', grammarTip: '前往某地：go to the + 地點。' },
        { q: 'Which goes in the sky?', qZh: '哪一種交通工具在天上飛？', a: 'The plane does!', aZh: '是飛機！', grammarTip: '陸海空分類：car (land), ship (water), plane (sky).' }
      ],
      thinking: {
        badge: 'TEAMMS Tech・陸海空分類',
        prompt: 'Which vehicle travels across the ocean?',
        promptZh: '哪一種交通工具在海上航行？',
        options: ['train', 'bike', 'ship', 'bus'],
        answerIndex: 2,
        explanation: 'ship（輪船）是在海上（ocean / sea）航行的交通工具！'
      }
    },
    {
      id: 'u12', semester: 2, number: 12,
      title: 'Music, Toys & Hobbies', zhTitle: '音樂與玩具',
      themeTag: 'Music & Art', icon: '🎵', accent: '#E11D48', cardBg: '#FFF1F2',
      phonics: {
        pattern: 'oo', title: '雙母音 oo', tip: '長音 oo 唸「嗚」（zoo, moon）；短音 oo 較輕短（book, cook）。',
        samples: [
          { word: 'zoo', split: 'z · oo', zh: '動物園', emoji: '🦒' },
          { word: 'moon', split: 'm · oo · n', zh: '月亮', emoji: '🌙' },
          { word: 'book', split: 'b · oo · k', zh: '書本', emoji: '📘' },
          { word: 'cook', split: 'c · oo · k', zh: '煮飯', emoji: '🍳' }
        ]
      },
      words: [
        { id: 'u12_piano', word: 'piano', zh: '鋼琴', phonics: 'pi · a · no', emoji: '🎹', example: 'I play the piano every day.', exampleZh: '我每天都彈鋼琴。' },
        { id: 'u12_guitar', word: 'guitar', zh: '吉他', phonics: 'gui · tar', emoji: '🎸', example: 'The guitar sounds great.', exampleZh: '這把吉他聲音真好聽。' },
        { id: 'u12_drum', word: 'drum', zh: '鼓', phonics: 'dr · u · m', emoji: '🥁', example: 'Beat the drum softly.', exampleZh: '輕輕地敲鼓。' },
        { id: 'u12_violin', word: 'violin', zh: '小提琴', phonics: 'vi · o · lin', emoji: '🎻', example: 'She plays the violin well.', exampleZh: '她小提琴拉得很好。' },
        { id: 'u12_ball', word: 'ball', zh: '球', phonics: 'b · all', emoji: '⚽', example: 'Kick the soccer ball!', exampleZh: '踢足球！' },
        { id: 'u12_kite', word: 'kite', zh: '風箏', phonics: 'k · i_e · t', emoji: '🪁', example: 'Look at my colorful kite.', exampleZh: '看我的彩色風箏。' },
        { id: 'u12_robot', word: 'robot', zh: '機器人', phonics: 'ro · bot', emoji: '🤖', example: 'I built a cool robot.', exampleZh: '我組了一隻酷機器人。' },
        { id: 'u12_puzzle', word: 'puzzle', zh: '拼圖', phonics: 'puz · zle', emoji: '🧩', example: 'Let us solve this puzzle.', exampleZh: '我們一起解開這幅拼圖。' },
        { id: 'u12_doll', word: 'doll', zh: '娃娃', phonics: 'd · o · ll', emoji: '🪆', example: 'She hugs her little doll.', exampleZh: '她抱著她的小娃娃。' },
        { id: 'u12_game', word: 'game', zh: '遊戲', phonics: 'g · a_e · m', emoji: '🎮', example: 'This board game is fun!', exampleZh: '這個桌遊好好玩！' }
      ],
      dialogues: [
        { q: 'Do you play the piano?', qZh: '你有在彈鋼琴嗎？', a: 'Yes, I do! I love music.', aZh: '有喔！我好喜歡音樂。', grammarTip: '演奏樂器記得加 the（play the piano / guitar / drum）！' },
        { q: "What's your favorite toy?", qZh: '你最喜歡的玩具是什麼？', a: 'My favorite toy is my robot.', aZh: '我最喜歡的玩具是機器人。', grammarTip: 'favorite = 最喜歡的。' },
        { q: 'Do you want to play a game?', qZh: '你想玩遊戲嗎？', a: "Yes, let's play!", aZh: '好啊，一起玩吧！', grammarTip: '運動或遊戲不加 the（play ball / play a game）。' }
      ],
      thinking: {
        badge: 'TEAMMS Music・樂器分類',
        prompt: 'Which one is a musical instrument you can beat?',
        promptZh: '哪一種是用來敲擊的樂器？',
        options: ['piano', 'drum', 'kite', 'puzzle'],
        answerIndex: 1,
        explanation: 'drum（鼓）是打擊樂器，可以用鼓棒敲擊發出節奏！'
      }
    }
  ];

  // 快速建立單字索引表
  const allWords = [];
  window.G2_ENGLISH_UNITS.forEach((u) => {
    u.words.forEach((w, idx) => {
      allWords.push({ ...w, unitId: u.id, unitNumber: u.number, semester: u.semester, wordIndex: idx, accent: u.accent, cardBg: u.cardBg });
    });
  });
  window.G2_ALL_WORDS = allWords;

  // 逐字自然發音規則（依優先順序比對每個單字）
  const PHONICS_RULES = [
    {
      pattern: 'oo', title: '雙母音 oo', tip: '長音 oo 唸「嗚」（zoo, moon）；短音 oo 較輕短（book, cook）。',
      words: ['book', 'cook', 'foot', 'tooth', 'school', 'zoo', 'bedroom', 'bathroom'],
      samples: [
        { word: 'book', split: 'b · oo · k', zh: '書本', emoji: '📘' },
        { word: 'cook', split: 'c · oo · k', zh: '煮飯', emoji: '🍳' },
        { word: 'zoo', split: 'z · oo', zh: '動物園', emoji: '🦒' },
        { word: 'moon', split: 'm · oo · n', zh: '月亮', emoji: '🌙' }
      ]
    },
    {
      pattern: 'ee / ea', title: '長母音 ee / ea', tip: '兩個母音走在一起，常唸長音「一」/iː/，像 tree 和 read。',
      words: ['green', 'sleep', 'teacher', 'read', 'ear'],
      samples: [
        { word: 'tree', split: 'tr · ee', zh: '大樹', emoji: '🌳' },
        { word: 'bee', split: 'b · ee', zh: '蜜蜂', emoji: '🐝' },
        { word: 'read', split: 'r · ea · d', zh: '閱讀', emoji: '📖' },
        { word: 'sea', split: 's · ea', zh: '大海', emoji: '🌊' }
      ]
    },
    {
      pattern: 'ea (short)', title: '短音 ea', tip: '少數 ea 會唸短母音「ㄝ」/e/，像 head 和 bread！',
      words: ['head', 'bread'],
      samples: [
        { word: 'head', split: 'h · ea · d', zh: '頭', emoji: '🙂' },
        { word: 'bread', split: 'br · ea · d', zh: '麵包', emoji: '🍞' },
        { word: 'bed', split: 'b · e · d', zh: '床', emoji: '🛏️' },
        { word: 'red', split: 'r · e · d', zh: '紅色', emoji: '🔴' }
      ]
    },
    {
      pattern: 'ch', title: '雙子音 ch', tip: 'c 和 h 合起來唸「ㄑ」，像火車啟動的聲音！',
      words: ['chair', 'kitchen'],
      samples: [
        { word: 'chair', split: 'ch · air', zh: '椅子', emoji: '🪑' },
        { word: 'chip', split: 'ch · i · p', zh: '洋芋片', emoji: '🍟' },
        { word: 'chin', split: 'ch · i · n', zh: '下巴', emoji: '😊' },
        { word: 'chicken', split: 'ch · i · cken', zh: '小雞', emoji: '🐔' }
      ]
    },
    {
      pattern: 'sh', title: '雙子音 sh', tip: 's 和 h 合起來像叫人安靜的「噓～」音。',
      words: ['fish', 'shirt', 'shorts', 'shoes', 'ship'],
      samples: [
        { word: 'ship', split: 'sh · i · p', zh: '輪船', emoji: '🚢' },
        { word: 'fish', split: 'f · i · sh', zh: '魚', emoji: '🐟' },
        { word: 'shop', split: 'sh · o · p', zh: '商店', emoji: '🏪' },
        { word: 'shoe', split: 'sh · oe', zh: '鞋子', emoji: '👟' }
      ]
    },
    {
      pattern: 'th', title: '雙子音 th', tip: '舌尖輕碰門牙吹氣（thin, bath）或微震動（this, mother）。',
      words: ['father', 'mother', 'brother'],
      samples: [
        { word: 'this', split: 'th · i · s', zh: '這個', emoji: '👇' },
        { word: 'thin', split: 'th · i · n', zh: '瘦的', emoji: '📏' },
        { word: 'math', split: 'm · a · th', zh: '數學', emoji: '➕' },
        { word: 'bath', split: 'b · a · th', zh: '洗澡', emoji: '🛁' }
      ]
    },
    {
      pattern: 'ph', title: '雙子音 ph', tip: 'p 和 h 牽手時，常發「ㄈ」/f/ 的聲音，像 elephant！',
      words: ['elephant'],
      samples: [
        { word: 'phone', split: 'ph · o_e · n', zh: '電話', emoji: '📱' },
        { word: 'photo', split: 'ph · o · to', zh: '照片', emoji: '📷' },
        { word: 'elephant', split: 'el · e · phant', zh: '大象', emoji: '🐘' },
        { word: 'dolphin', split: 'dol · ph · in', zh: '海豚', emoji: '🐬' }
      ]
    },
    {
      pattern: 'ai / ay', title: '長母音 ai / ay', tip: 'ai（字中）與 ay（字尾）都唸長母音「ㄟ」/eɪ/。',
      words: ['rainy', 'train', 'crayon'],
      samples: [
        { word: 'rain', split: 'r · ai · n', zh: '雨', emoji: '🌧️' },
        { word: 'train', split: 'tr · ai · n', zh: '火車', emoji: '🚂' },
        { word: 'play', split: 'pl · ay', zh: '玩耍', emoji: '🎮' },
        { word: 'day', split: 'd · ay', zh: '一天', emoji: '☀️' }
      ]
    },
    {
      pattern: 'ow (long)', title: '長母音 ow', tip: 'ow 在字尾常唸長音「ㄡ」/oʊ/，像 snow 和 window！',
      words: ['yellow', 'snowy', 'window'],
      samples: [
        { word: 'snow', split: 'sn · ow', zh: '雪', emoji: '❄️' },
        { word: 'window', split: 'win · dow', zh: '窗戶', emoji: '🪟' },
        { word: 'slow', split: 'sl · ow', zh: '慢的', emoji: '🐢' },
        { word: 'bowl', split: 'b · ow · l', zh: '碗', emoji: '🥣' }
      ]
    },
    {
      pattern: 'ou / ow', title: '雙母音 ou / ow', tip: '嘴巴從「ㄚ」滑向「ㄨ」唸 /aʊ/，像 cloud 和 house！',
      words: ['cloudy', 'mouth'],
      samples: [
        { word: 'cloud', split: 'cl · ou · d', zh: '雲朵', emoji: '☁️' },
        { word: 'house', split: 'h · ou · se', zh: '房子', emoji: '🏠' },
        { word: 'mouth', split: 'm · ou · th', zh: '嘴巴', emoji: '👄' },
        { word: 'cow', split: 'c · ow', zh: '乳牛', emoji: '🐮' }
      ]
    },
    {
      pattern: 'a_e / a', title: '長母音 a_e（魔法 e）', tip: '字尾 e 不發音或開音節時，讓 a 唸字母本音 /eɪ/！',
      words: ['cake', 'game', 'plane', 'table', 'square', 'eraser', 'baby'],
      samples: [
        { word: 'cake', split: 'c · a_e · k', zh: '蛋糕', emoji: '🎂' },
        { word: 'game', split: 'g · a_e · m', zh: '遊戲', emoji: '🎮' },
        { word: 'lake', split: 'l · a_e · k', zh: '湖泊', emoji: '🏞️' },
        { word: 'plane', split: 'pl · a_e · n', zh: '飛機', emoji: '✈️' }
      ]
    },
    {
      pattern: 'i_e', title: '長母音 i_e（魔法 e）', tip: '字尾 e 不發音，把前面的 i 變成字母本音 /aɪ/！',
      words: ['bike', 'kite', 'rice', 'write'],
      samples: [
        { word: 'kite', split: 'k · i_e · t', zh: '風箏', emoji: '🪁' },
        { word: 'bike', split: 'b · i_e · k', zh: '腳踏車', emoji: '🚲' },
        { word: 'nine', split: 'n · i_e · n', zh: '九', emoji: '9️⃣' },
        { word: 'time', split: 't · i_e · m', zh: '時間', emoji: '⏰' }
      ]
    },
    {
      pattern: 'Long i', title: '長母音 i', tip: '這裡的 i / eye 唸字母本音「ㄞ」/aɪ/，記得拉長一點。',
      words: ['eye', 'triangle', 'library', 'lion', 'violin'],
      samples: [
        { word: 'lion', split: 'li · on', zh: '獅子', emoji: '🦁' },
        { word: 'kite', split: 'k · i_e · t', zh: '風箏', emoji: '🪁' },
        { word: 'eye', split: 'e · y · e', zh: '眼睛', emoji: '👁️' },
        { word: 'hi', split: 'h · i', zh: '嗨', emoji: '👋' }
      ]
    },
    {
      pattern: 'o_e / oa', title: '長母音 o_e / oa', tip: 'o_e、oa 或開音節 o 都常唸字母本音「ㄡ」/oʊ/！',
      words: ['nose', 'coat', 'sofa', 'cold', 'robot'],
      samples: [
        { word: 'home', split: 'h · o_e · m', zh: '家', emoji: '🏠' },
        { word: 'nose', split: 'n · o_e · s', zh: '鼻子', emoji: '👃' },
        { word: 'coat', split: 'c · oa · t', zh: '外套', emoji: '🧥' },
        { word: 'boat', split: 'b · oa · t', zh: '小船', emoji: '⛵' }
      ]
    },
    {
      pattern: 'ar', title: 'r 控制母音 ar', tip: 'a 碰到 r 會唸像「阿～爾」/ɑːr/，像汽車 car！',
      words: ['car', 'park', 'marker', 'arm', 'guitar'],
      samples: [
        { word: 'car', split: 'c · ar', zh: '汽車', emoji: '🚗' },
        { word: 'park', split: 'p · ar · k', zh: '公園', emoji: '🏞️' },
        { word: 'star', split: 'st · ar', zh: '星星', emoji: '⭐' },
        { word: 'arm', split: 'ar · m', zh: '手臂', emoji: '💪' }
      ]
    },
    {
      pattern: 'er / ir / ur', title: 'r 控制母音 er / ir / ur', tip: 'er、ir、ur 都會唸輕輕的捲舌「ㄦ」音 /ɜːr/ 或 /ər/。',
      words: ['ruler', 'tiger', 'sister', 'water', 'winter', 'bird', 'skirt', 'girl', 'circle', 'purple'],
      samples: [
        { word: 'bird', split: 'b · ir · d', zh: '小鳥', emoji: '🐦' },
        { word: 'girl', split: 'g · ir · l', zh: '女孩', emoji: '👧' },
        { word: 'ruler', split: 'ru · ler', zh: '尺', emoji: '📏' },
        { word: 'purple', split: 'pur · ple', zh: '紫色', emoji: '🟣' }
      ]
    },
    {
      pattern: 'or', title: 'r 控制母音 or', tip: 'o 碰到 r 常唸圓唇的「喔爾」/ɔːr/（warm 也是這個音喔）。',
      words: ['door', 'orange', 'warm'],
      samples: [
        { word: 'door', split: 'd · oor', zh: '門', emoji: '🚪' },
        { word: 'fork', split: 'f · or · k', zh: '叉子', emoji: '🍴' },
        { word: 'corn', split: 'c · or · n', zh: '玉米', emoji: '🌽' },
        { word: 'orange', split: 'or · ange', zh: '橘色', emoji: '🟠' }
      ]
    },
    {
      pattern: 'oy / oi', title: '雙母音 oy / oi', tip: '從「喔」滑向「一」唸 /ɔɪ/，像 boy 和 toy！',
      words: ['boy'],
      samples: [
        { word: 'boy', split: 'b · oy', zh: '男孩', emoji: '🧒' },
        { word: 'toy', split: 't · oy', zh: '玩具', emoji: '🧸' },
        { word: 'joy', split: 'j · oy', zh: '喜悅', emoji: '😄' },
        { word: 'coin', split: 'c · oi · n', zh: '硬幣', emoji: '🪙' }
      ]
    },
    {
      pattern: 'aw / all', title: '母音組合 aw / all', tip: 'aw 和 all（以及 doll）都唸圓唇長音 /ɔː/ 或 /ɑː/。',
      words: ['draw', 'ball', 'doll'],
      samples: [
        { word: 'draw', split: 'dr · aw', zh: '畫畫', emoji: '🎨' },
        { word: 'saw', split: 's · aw', zh: '看見(過去式)', emoji: '👀' },
        { word: 'ball', split: 'b · all', zh: '球', emoji: '⚽' },
        { word: 'tall', split: 't · all', zh: '高的', emoji: '🦒' }
      ]
    },
    {
      pattern: 'ue / ui', title: '長母音 ue / ui', tip: 'ue 和 ui 在一起時，常唸長音「嗚」/uː/！',
      words: ['juice', 'blue'],
      samples: [
        { word: 'blue', split: 'bl · ue', zh: '藍色', emoji: '🔵' },
        { word: 'glue', split: 'gl · ue', zh: '膠水', emoji: '🧴' },
        { word: 'juice', split: 'j · ui · ce', zh: '果汁', emoji: '🧃' },
        { word: 'fruit', split: 'fr · ui · t', zh: '水果', emoji: '🍓' }
      ]
    },
    {
      pattern: 'Short a', title: '短母音 a', tip: '嘴巴張大唸「ㄝ」音，像 apple 和 bag。',
      words: ['bag', 'cat', 'apple', 'hat', 'pants', 'hand', 'lamp', 'rabbit', 'banana', 'grandma', 'grandpa', 'dance', 'glasses', 'piano', 'pizza'],
      samples: [
        { word: 'bag', split: 'b · a · g', zh: '書包', emoji: '🎒' },
        { word: 'cat', split: 'c · a · t', zh: '貓咪', emoji: '🐱' },
        { word: 'hat', split: 'h · a · t', zh: '帽子', emoji: '👒' },
        { word: 'map', split: 'm · a · p', zh: '地圖', emoji: '🗺️' }
      ]
    },
    {
      pattern: 'Short e', title: '短母音 e', tip: '嘴角微微笑、口型比 a 小一點，唸短促的「ㄝ」。',
      words: ['red', 'desk', 'bed', 'leg', 'egg', 'pencil', 'friend', 'dress'],
      samples: [
        { word: 'red', split: 'r · e · d', zh: '紅色', emoji: '🔴' },
        { word: 'bed', split: 'b · e · d', zh: '床', emoji: '🛏️' },
        { word: 'egg', split: 'e · gg', zh: '雞蛋', emoji: '🥚' },
        { word: 'pen', split: 'p · e · n', zh: '原子筆', emoji: '🖊️' }
      ]
    },
    {
      pattern: 'Short i', title: '短母音 i', tip: '聲音短又輕快，像 six 和 milk 的中間音。',
      words: ['pink', 'milk', 'swim', 'sing', 'big', 'six', 'kid', 'pig', 'spring', 'windy'],
      samples: [
        { word: 'six', split: 's · i · x', zh: '六', emoji: '6️⃣' },
        { word: 'pig', split: 'p · i · g', zh: '小豬', emoji: '🐷' },
        { word: 'milk', split: 'm · i · lk', zh: '牛奶', emoji: '🥛' },
        { word: 'swim', split: 'sw · i · m', zh: '游泳', emoji: '🏊' }
      ]
    },
    {
      pattern: 'Short o', title: '短母音 o', tip: '嘴巴呈圓形往下開，唸短音「ㄚ/喔」之間，像 hot。',
      words: ['dog', 'frog', 'hot', 'clock', 'socks', 'box', 'top', 'monkey'],
      samples: [
        { word: 'dog', split: 'd · o · g', zh: '狗狗', emoji: '🐶' },
        { word: 'hot', split: 'h · o · t', zh: '熱的', emoji: '🔥' },
        { word: 'box', split: 'b · o · x', zh: '盒子', emoji: '📦' },
        { word: 'socks', split: 's · o · cks', zh: '襪子', emoji: '🧦' }
      ]
    },
    {
      pattern: 'Short u', title: '短母音 u', tip: '嘴巴微放鬆發出短促的「ㄚ」，像 sun 和 run。',
      words: ['sun', 'sunny', 'run', 'jump', 'drum', 'bus', 'puzzle', 'duck', 'cup'],
      samples: [
        { word: 'sun', split: 's · u · n', zh: '太陽', emoji: '☀️' },
        { word: 'run', split: 'r · u · n', zh: '跑步', emoji: '🏃' },
        { word: 'bus', split: 'b · u · s', zh: '公車', emoji: '🚌' },
        { word: 'cup', split: 'c · u · p', zh: '杯子', emoji: '🥤' }
      ]
    }
  ];

  const WORD_PHONICS_MAP = {};
  PHONICS_RULES.forEach((rule) => {
    rule.words.forEach((w) => {
      WORD_PHONICS_MAP[w.toLowerCase()] = {
        pattern: rule.pattern,
        title: rule.title,
        tip: rule.tip,
        samples: rule.samples
      };
    });
  });

  window.getWordPhonics = function (wordObj, unit) {
    const key = wordObj && wordObj.word ? String(wordObj.word).trim().toLowerCase() : '';
    if (key && WORD_PHONICS_MAP[key]) return WORD_PHONICS_MAP[key];
    return unit && unit.phonics ? unit.phonics : PHONICS_RULES[PHONICS_RULES.length - 1];
  };
})();
