/**
 * 小二英文 5-Skills 互動樂園 — TEAMMS STEM 2: Venus Book 能力拓展資料
 * 對應上傳目錄（Lessons 1–12，pp. 1–48）與 9 大官方科學探究技能（Science Process Skills）
 * 36 個互動任務涵蓋：分類（classify）、圖表判讀（data）、步驟排序（sequence）、預測推論（predict）
 */
(function () {
  window.G2_STEM_SKILLS = {
    observing: { en: 'Observing', zh: '觀察', icon: '👀', color: '#0284C7', bg: '#E0F2FE' },
    classifying: { en: 'Classifying', zh: '分類', icon: '🗂️', color: '#7C3AED', bg: '#EDE9FE' },
    comparing: { en: 'Comparing & Contrasting', zh: '比較與對照', icon: '⚖️', color: '#EA580C', bg: '#FFEDD5' },
    generalizing: { en: 'Generalizing', zh: '歸納', icon: '🧩', color: '#0D9488', bg: '#CCFBF1' },
    inferring: { en: 'Inferring', zh: '推論', icon: '🔍', color: '#4F46E5', bg: '#EEF2FF' },
    predicting: { en: 'Predicting', zh: '預測', icon: '🔮', color: '#DB2777', bg: '#FCE7F3' },
    hypothesis: { en: 'Making a Hypothesis', zh: '提出假設', icon: '🧪', color: '#059669', bg: '#D1FAE5' },
    data: { en: 'Interpreting & Organizing Data', zh: '解讀與整理資料', icon: '📊', color: '#D97706', bg: '#FEF3C7' },
    conclusions: { en: 'Drawing Conclusions', zh: '下結論', icon: '💡', color: '#B91C1C', bg: '#FEE2E2' }
  };

  window.G2_STEM_LESSONS = [
    // ==================== Lesson 1 (u01) ====================
    {
      unitId: 'u01', lesson: 1, pages: 'p. 1–4', semester: 1,
      icon: '🎒', titleEn: 'Classroom & Supplies', titleZh: '教室物品與分類',
      accent: '#4F46E5', cardBg: '#EEF2FF',
      skills: ['classifying', 'generalizing', 'data'],
      missions: [
        {
          id: 'l01_m1', skill: 'classifying', type: 'classify',
          promptEn: 'Sort the classroom items into the two groups.',
          promptZh: '把教室裡的物品分成「文具」和「家具」兩組。',
          bins: [
            { id: 'a', labelEn: 'School Supplies', labelZh: '文具', emoji: '✏️' },
            { id: 'b', labelEn: 'Classroom Furniture', labelZh: '家具', emoji: '🪑' }
          ],
          items: [
            { id: 'l01_i1', labelEn: 'pencil', labelZh: '鉛筆', emoji: '✏️', bin: 'a' },
            { id: 'l01_i2', labelEn: 'ruler', labelZh: '尺', emoji: '📏', bin: 'a' },
            { id: 'l01_i3', labelEn: 'eraser', labelZh: '橡皮擦', emoji: '🧽', bin: 'a' },
            { id: 'l01_i4', labelEn: 'desk', labelZh: '書桌', emoji: '🪵', bin: 'b' },
            { id: 'l01_i5', labelEn: 'chair', labelZh: '椅子', emoji: '🪑', bin: 'b' },
            { id: 'l01_i6', labelEn: 'clock', labelZh: '時鐘', emoji: '🕰️', bin: 'b' }
          ],
          explanationEn: 'Pencils, rulers, and erasers fit in your bag. Desks, chairs, and clocks stay in the room!',
          explanationZh: '鉛筆、尺、橡皮擦是可以放進鉛筆盒／書包的文具；書桌、椅子、時鐘是教室裡的大型設備／家具。'
        },
        {
          id: 'l01_m2', skill: 'data', type: 'data',
          promptEn: 'Look at the chart. Which school tool is the MOST popular?',
          promptZh: '看圖表，哪一種學習用品最受歡迎？',
          chartTitleEn: 'Favorite School Tools',
          chartTitleZh: '最喜歡的文具調查（票數）',
          unitLabel: 'votes',
          bars: [
            { label: 'pencil', emoji: '✏️', value: 5, color: '#4F46E5' },
            { label: 'crayon', emoji: '🖍️', value: 3, color: '#EC4899' },
            { label: 'book', emoji: '📘', value: 4, color: '#0D9488' },
            { label: 'ruler', emoji: '📏', value: 2, color: '#F59E0B' }
          ],
          options: [
            { labelEn: 'pencil', labelZh: '鉛筆', emoji: '✏️' },
            { labelEn: 'crayon', labelZh: '蠟筆', emoji: '🖍️' },
            { labelEn: 'book', labelZh: '書本', emoji: '📘' },
            { labelEn: 'ruler', labelZh: '尺', emoji: '📏' }
          ],
          answerIndex: 0,
          explanationEn: 'Pencil has 5 votes, the tallest bar in the chart!',
          explanationZh: 'pencil 有 5 票，是長條圖裡最高的一根！'
        },
        {
          id: 'l01_m3', skill: 'generalizing', type: 'predict',
          promptEn: 'Pencil, crayon, and marker can all ___.',
          promptZh: '鉛筆、蠟筆和麥克筆都可以用來做什麼？',
          clueEmoji: '✏️ 🖍️ 🖊️',
          clueEn: 'Find what all three items have in common.',
          clueZh: '找出這三樣物品的共同功能（歸納）。',
          options: [
            { labelEn: 'write or draw', labelZh: '寫字或畫畫', emoji: '🎨' },
            { labelEn: 'cut paper', labelZh: '剪紙', emoji: '✂️' },
            { labelEn: 'tell time', labelZh: '看時間', emoji: '⏰' },
            { labelEn: 'hold water', labelZh: '裝水', emoji: '🥤' }
          ],
          answerIndex: 0,
          explanationEn: 'All three are tools we use to write or draw on paper.',
          explanationZh: '這三種都是用來在紙上寫字或畫畫的工具。'
        }
      ]
    },

    // ==================== Lesson 2 (u02) ====================
    {
      unitId: 'u02', lesson: 2, pages: 'p. 5–8', semester: 1,
      icon: '🎨', titleEn: 'Colors, Shapes & Patterns', titleZh: '色彩、形狀與規律',
      accent: '#DB2777', cardBg: '#FDF2F8',
      skills: ['generalizing', 'inferring'],
      missions: [
        {
          id: 'l02_m1', skill: 'generalizing', type: 'predict',
          promptEn: 'A triangle has 3 sides. A square has 4 sides. Which shape has NO straight sides?',
          promptZh: '三角形有 3 條邊，正方形有 4 條邊，哪個形狀「沒有」直線邊？',
          clueEmoji: '🔺 🟥 ❓',
          clueEn: 'Compare the sides of each shape.',
          clueZh: '觀察每一種形狀的邊。',
          options: [
            { labelEn: 'circle', labelZh: '圓形', emoji: '⭕' },
            { labelEn: 'square', labelZh: '正方形', emoji: '🟥' },
            { labelEn: 'triangle', labelZh: '三角形', emoji: '🔺' },
            { labelEn: 'desk', labelZh: '書桌', emoji: '🪵' }
          ],
          answerIndex: 0,
          explanationEn: 'A circle is round all the way, with no straight sides or corners.',
          explanationZh: '圓形是圓圓的弧線，沒有直線邊也沒有角！'
        },
        {
          id: 'l02_m2', skill: 'generalizing', type: 'classify',
          promptEn: 'Sort these everyday objects by their shape.',
          promptZh: '依照外型把生活物品分成「圓形」和「四邊形」。',
          bins: [
            { id: 'a', labelEn: 'Round / Circle', labelZh: '圓形', emoji: '⭕' },
            { id: 'b', labelEn: '4 Sides', labelZh: '四邊形', emoji: '🟥' }
          ],
          items: [
            { id: 'l02_i1', labelEn: 'clock', labelZh: '時鐘', emoji: '🕰️', bin: 'a' },
            { id: 'l02_i2', labelEn: 'sun', labelZh: '太陽', emoji: '☀️', bin: 'a' },
            { id: 'l02_i3', labelEn: 'pizza', labelZh: '大披薩', emoji: '🍕', bin: 'a' },
            { id: 'l02_i4', labelEn: 'book', labelZh: '書本', emoji: '📘', bin: 'b' },
            { id: 'l02_i5', labelEn: 'desk', labelZh: '桌面', emoji: '🪵', bin: 'b' },
            { id: 'l02_i6', labelEn: 'window', labelZh: '窗戶', emoji: '🪟', bin: 'b' }
          ],
          explanationEn: 'Clocks, the sun, and whole pizzas are round. Books, desks, and windows have 4 sides.',
          explanationZh: '時鐘、太陽、整片披薩是圓形；書本、桌面、窗戶有 4 條直邊！'
        },
        {
          id: 'l02_m3', skill: 'inferring', type: 'predict',
          promptEn: 'The teacher mixes blue and yellow paint. What color will she get?',
          promptZh: '老師把藍色和黃色顏料混在一起，會變成什麼顏色？',
          clueEmoji: '🔵 + 🟡 = ❓',
          clueEn: 'Use what you know about mixing colors!',
          clueZh: '想想看美術課的混色小魔法。',
          options: [
            { labelEn: 'green', labelZh: '綠色', emoji: '🟢' },
            { labelEn: 'pink', labelZh: '粉紅色', emoji: '🩷' },
            { labelEn: 'orange', labelZh: '橘色', emoji: '🟠' },
            { labelEn: 'purple', labelZh: '紫色', emoji: '🟣' }
          ],
          answerIndex: 0,
          explanationEn: 'Blue + yellow makes green! Just like leaves and grass.',
          explanationZh: '藍色加黃色會變成綠色，就像草地和樹葉一樣！'
        }
      ]
    },

    // ==================== Lesson 3 (u03) ====================
    {
      unitId: 'u03', lesson: 3, pages: 'p. 9–12', semester: 1,
      icon: '🍔', titleEn: 'Food Layers & Healthy Choices', titleZh: '食物來源與營養層次',
      accent: '#D97706', cardBg: '#FFFBEB',
      skills: ['generalizing', 'data'],
      missions: [
        {
          id: 'l03_m1', skill: 'generalizing', type: 'classify',
          promptEn: 'Where does each food come from? Sort them into two groups.',
          promptZh: '這些食物來自哪裡呢？分成「植物類」和「動物類」。',
          bins: [
            { id: 'a', labelEn: 'From Plants', labelZh: '植物類', emoji: '🌱' },
            { id: 'b', labelEn: 'From Animals', labelZh: '動物類', emoji: '🐮' }
          ],
          items: [
            { id: 'l03_i1', labelEn: 'apple', labelZh: '蘋果', emoji: '🍎', bin: 'a' },
            { id: 'l03_i2', labelEn: 'bread', labelZh: '麵包(小麥)', emoji: '🍞', bin: 'a' },
            { id: 'l03_i3', labelEn: 'banana', labelZh: '香蕉', emoji: '🍌', bin: 'a' },
            { id: 'l03_i4', labelEn: 'egg', labelZh: '雞蛋', emoji: '🥚', bin: 'b' },
            { id: 'l03_i5', labelEn: 'milk', labelZh: '牛奶', emoji: '🥛', bin: 'b' },
            { id: 'l03_i6', labelEn: 'fish', labelZh: '魚肉', emoji: '🐟', bin: 'b' }
          ],
          explanationEn: 'Fruits and wheat bread come from plants. Eggs, milk, and fish come from animals.',
          explanationZh: '水果和小麥做的麵包來自植物；雞蛋、牛奶、魚肉來自動物。'
        },
        {
          id: 'l03_m2', skill: 'data', type: 'data',
          promptEn: 'How many MORE kids like pizza than bread?',
          promptZh: '看圖表：喜歡披薩的小朋友比喜歡麵包的多幾人？',
          chartTitleEn: 'Favorite Lunch Survey',
          chartTitleZh: '最喜歡的午餐調查（人數）',
          unitLabel: 'kids',
          bars: [
            { label: 'pizza', emoji: '🍕', value: 6, color: '#EA580C' },
            { label: 'burger', emoji: '🍔', value: 4, color: '#D97706' },
            { label: 'rice', emoji: '🍚', value: 5, color: '#0D9488' },
            { label: 'bread', emoji: '🍞', value: 2, color: '#64748B' }
          ],
          options: [
            { labelEn: '4', labelZh: '多 4 人（6 − 2）', emoji: '4️⃣' },
            { labelEn: '2', labelZh: '多 2 人', emoji: '2️⃣' },
            { labelEn: '3', labelZh: '多 3 人', emoji: '3️⃣' },
            { labelEn: '8', labelZh: '8 人', emoji: '8️⃣' }
          ],
          answerIndex: 0,
          explanationEn: '6 kids like pizza and 2 like bread. 6 − 2 = 4 more kids!',
          explanationZh: '喜歡披薩有 6 人，喜歡麵包有 2 人，6 − 2 = 4，多了 4 人！'
        },
        {
          id: 'l03_m3', skill: 'data', type: 'sequence',
          promptEn: 'Put the steps for making a healthy burger in the right order.',
          promptZh: '把製作健康漢堡的步驟排成正確順序。',
          steps: [
            { id: 'l03_s1', textEn: 'Wash your hands', textZh: '先洗乾淨雙手', emoji: '🧼' },
            { id: 'l03_s2', textEn: 'Put bread on the plate', textZh: '把麵包放在盤子上', emoji: '🍞' },
            { id: 'l03_s3', textEn: 'Add veggies and egg', textZh: '放上蔬菜與煎蛋', emoji: '🥬' },
            { id: 'l03_s4', textEn: 'Enjoy your meal!', textZh: '開心地享用美味漢堡！', emoji: '🍔' }
          ],
          explanationEn: 'Always wash your hands first, build the layers, then enjoy!',
          explanationZh: '做食物的第一步一定是先洗手，再依序鋪上食材喔。'
        }
      ]
    },

    // ==================== Lesson 4 (u04) ====================
    {
      unitId: 'u04', lesson: 4, pages: 'p. 13–16', semester: 1,
      icon: '🥛', titleEn: 'Milk, Water & Five Senses', titleZh: '飲品溫度與物質狀態',
      accent: '#0D9488', cardBg: '#F0FDFA',
      skills: ['inferring', 'generalizing', 'hypothesis'],
      missions: [
        {
          id: 'l04_m1', skill: 'hypothesis', type: 'predict',
          promptEn: 'If you put ice cubes in warm milk, what will happen?',
          promptZh: '提出假設：如果你把冰塊放進溫牛奶裡，會發生什麼事？',
          clueEmoji: '🧊 + 🥛 = ❓',
          clueEn: 'Think about hot and cold!',
          clueZh: '想想冷和熱遇在一起的變化。',
          options: [
            { labelEn: 'The milk gets cold and the ice melts.', labelZh: '牛奶變涼、冰塊融化', emoji: '❄️' },
            { labelEn: 'The milk starts to boil.', labelZh: '牛奶會沸騰', emoji: '🔥' },
            { labelEn: 'The ice grows bigger.', labelZh: '冰塊會變大', emoji: '📈' },
            { labelEn: 'Nothing changes at all.', labelZh: '完全不會改變', emoji: '😐' }
          ],
          answerIndex: 0,
          explanationEn: 'Ice absorbs heat from the warm milk, so the milk cools down and the ice melts.',
          explanationZh: '冰塊會吸收溫牛奶的熱度，所以牛奶變冰涼，冰塊也會慢慢融化！'
        },
        {
          id: 'l04_m2', skill: 'generalizing', type: 'classify',
          promptEn: 'Sort these items into Liquid or Solid.',
          promptZh: '把這些物品分成「液體」和「固體」。',
          bins: [
            { id: 'a', labelEn: 'Liquid', labelZh: '液體（會流動）', emoji: '💧' },
            { id: 'b', labelEn: 'Solid', labelZh: '固體（形狀固定）', emoji: '🧱' }
          ],
          items: [
            { id: 'l04_i1', labelEn: 'milk', labelZh: '牛奶', emoji: '🥛', bin: 'a' },
            { id: 'l04_i2', labelEn: 'water', labelZh: '水', emoji: '💧', bin: 'a' },
            { id: 'l04_i3', labelEn: 'juice', labelZh: '果汁', emoji: '🧃', bin: 'a' },
            { id: 'l04_i4', labelEn: 'apple', labelZh: '蘋果', emoji: '🍎', bin: 'b' },
            { id: 'l04_i5', labelEn: 'bread', labelZh: '麵包', emoji: '🍞', bin: 'b' },
            { id: 'l04_i6', labelEn: 'cup', labelZh: '杯子', emoji: '🥤', bin: 'b' }
          ],
          explanationEn: 'Milk, water, and juice flow and take the shape of their cup—they are liquids!',
          explanationZh: '牛奶、水、果汁會流動並跟著杯子變形，屬於液體；蘋果、麵包、杯子是固體。'
        },
        {
          id: 'l04_m3', skill: 'inferring', type: 'predict',
          promptEn: 'Mom and Maya drink cold milk after running. Why?',
          promptZh: '媽媽和瑪雅跑完步馬上喝冰牛奶，推測原因可能是？',
          clueEmoji: '🏃 💧 🥛',
          clueEn: 'How does your body feel after running?',
          clueZh: '想想你跑完步後的身體感覺。',
          options: [
            { labelEn: 'They feel hot and thirsty.', labelZh: '她們覺得又熱又口渴', emoji: '🥵' },
            { labelEn: 'They feel very cold.', labelZh: '她們覺得很冷', emoji: '🥶' },
            { labelEn: 'They want to go to sleep.', labelZh: '她們想睡覺了', emoji: '😴' },
            { labelEn: 'They are drawing a picture.', labelZh: '她們正在畫畫', emoji: '🎨' }
          ],
          answerIndex: 0,
          explanationEn: 'After running, our body gets warm and loses water, so we feel hot and thirsty!',
          explanationZh: '跑步後身體會發熱、流汗，所以會覺得又熱又口渴，想喝冰涼的飲料！'
        }
      ]
    },

    // ==================== Lesson 5 (u05) ====================
    {
      unitId: 'u05', lesson: 5, pages: 'p. 17–20', semester: 1,
      icon: '⛵', titleEn: 'Boats, Water & Habitats', titleZh: '浮沉實驗與水陸棲地',
      accent: '#15803D', cardBg: '#F0FDF4',
      skills: ['inferring', 'classifying'],
      missions: [
        {
          id: 'l05_m1', skill: 'classifying', type: 'classify',
          promptEn: 'Which things float on water, and which ones sink?',
          promptZh: '猜猜看！這些東西放進水裡會「浮起來」還是「沉下去」？',
          bins: [
            { id: 'a', labelEn: 'Float on Water', labelZh: '會浮起來', emoji: '⛵' },
            { id: 'b', labelEn: 'Sink in Water', labelZh: '會沉下去', emoji: '⬇️' }
          ],
          items: [
            { id: 'l05_i1', labelEn: 'boat', labelZh: '木船', emoji: '⛵', bin: 'a' },
            { id: 'l05_i2', labelEn: 'leaf', labelZh: '樹葉', emoji: '🍃', bin: 'a' },
            { id: 'l05_i3', labelEn: 'wood block', labelZh: '木頭積木', emoji: '🪵', bin: 'a' },
            { id: 'l05_i4', labelEn: 'rock', labelZh: '石頭', emoji: '🪨', bin: 'b' },
            { id: 'l05_i5', labelEn: 'coin', labelZh: '硬幣', emoji: '🪙', bin: 'b' },
            { id: 'l05_i6', labelEn: 'metal key', labelZh: '金屬鑰匙', emoji: '🔑', bin: 'b' }
          ],
          explanationEn: 'Light leaves and hollow/wood objects float. Heavy rocks and metal objects sink.',
          explanationZh: '樹葉、木頭和船體結構會浮在水面；石頭、硬幣、鑰匙等重金屬會沉下去！'
        },
        {
          id: 'l05_m2', skill: 'classifying', type: 'classify',
          promptEn: 'Sort these animals by where they live.',
          promptZh: '依生活環境把動物分成「水中動物」和「陸地動物」。',
          bins: [
            { id: 'a', labelEn: 'Lives in Water', labelZh: '水中動物', emoji: '🌊' },
            { id: 'b', labelEn: 'Lives on Land', labelZh: '陸地動物', emoji: '🌳' }
          ],
          items: [
            { id: 'l05_i7', labelEn: 'fish', labelZh: '魚', emoji: '🐟', bin: 'a' },
            { id: 'l05_i8', labelEn: 'whale', labelZh: '鯨魚', emoji: '🐋', bin: 'a' },
            { id: 'l05_i9', labelEn: 'octopus', labelZh: '章魚', emoji: '🐙', bin: 'a' },
            { id: 'l05_i10', labelEn: 'lion', labelZh: '獅子', emoji: '🦁', bin: 'b' },
            { id: 'l05_i11', labelEn: 'rabbit', labelZh: '兔子', emoji: '🐰', bin: 'b' },
            { id: 'l05_i12', labelEn: 'dog', labelZh: '狗狗', emoji: '🐶', bin: 'b' }
          ],
          explanationEn: 'Fish, whales, and octopuses live in the water. Lions, rabbits, and dogs live on land.',
          explanationZh: '魚、鯨魚、章魚主要生活在水裡；獅子、兔子、狗狗生活在陸地上。'
        },
        {
          id: 'l05_m3', skill: 'inferring', type: 'predict',
          promptEn: 'A boat sails on top, and a fish swims inside. What do both need?',
          promptZh: '船在上面航行、魚在裡面游泳，牠們兩者都離不開什麼？',
          clueEmoji: '⛵ + 🐟 = ❓',
          clueEn: 'Think about the place they share.',
          clueZh: '想想牠們共同所在的環境。',
          options: [
            { labelEn: 'water', labelZh: '水', emoji: '💧' },
            { labelEn: 'sand', labelZh: '沙子', emoji: '🏖️' },
            { labelEn: 'snow', labelZh: '雪', emoji: '❄️' },
            { labelEn: 'fire', labelZh: '火', emoji: '🔥' }
          ],
          answerIndex: 0,
          explanationEn: 'Both a sailing boat and a swimming fish need water!',
          explanationZh: '航行的船和游泳的魚都需要「水」（water）！'
        }
      ]
    },

    // ==================== Lesson 6 (u06) ====================
    {
      unitId: 'u06', lesson: 6, pages: 'p. 21–24', semester: 1,
      icon: '😴', titleEn: 'Body Signals & Healthy Habits', titleZh: '身體訊號與睡眠習慣',
      accent: '#EA580C', cardBg: '#FFF7ED',
      skills: ['data', 'conclusions', 'predicting', 'inferring'],
      missions: [
        {
          id: 'l06_m1', skill: 'inferring', type: 'predict',
          promptEn: 'The girl is yawning and rubbing her eyes. How does she feel?',
          promptZh: '小女孩一直打哈欠又揉眼睛，你推論她現在怎麼了？',
          clueEmoji: '🥱 👀',
          clueEn: 'Observe her body signals.',
          clueZh: '觀察她的表情與動作線索。',
          options: [
            { labelEn: 'She is sleepy.', labelZh: '她想睡覺了', emoji: '😴' },
            { labelEn: 'She is very angry.', labelZh: '她非常生氣', emoji: '😡' },
            { labelEn: 'She is freezing cold.', labelZh: '她冷到發抖', emoji: '🥶' },
            { labelEn: 'She wants to run a race.', labelZh: '她想去賽跑', emoji: '🏃' }
          ],
          answerIndex: 0,
          explanationEn: 'Yawning and rubbing eyes are body signals that say it is time to rest!',
          explanationZh: '打哈欠和揉眼睛都是身體在提醒「該休息睡覺囉」的訊號！'
        },
        {
          id: 'l06_m2', skill: 'data', type: 'data',
          promptEn: 'Who got the MOST sleep last night?',
          promptZh: '看睡眠紀錄圖表，誰昨晚睡得最久？',
          chartTitleEn: 'Hours of Sleep',
          chartTitleZh: '睡眠時間調查（小時）',
          unitLabel: 'hrs',
          bars: [
            { label: 'Amy', emoji: '👧', value: 10, color: '#0D9488' },
            { label: 'Ben', emoji: '👦', value: 6, color: '#64748B' },
            { label: 'Mia', emoji: '👩', value: 9, color: '#4F46E5' },
            { label: 'Leo', emoji: '🧒', value: 5, color: '#EA580C' }
          ],
          options: [
            { labelEn: 'Amy', labelZh: 'Amy（10 小時）', emoji: '👧' },
            { labelEn: 'Ben', labelZh: 'Ben（6 小時）', emoji: '👦' },
            { labelEn: 'Mia', labelZh: 'Mia（9 小時）', emoji: '👩' },
            { labelEn: 'Leo', labelZh: 'Leo（5 小時）', emoji: '🧒' }
          ],
          answerIndex: 0,
          explanationEn: 'Amy slept 10 hours—the longest bar and a great healthy habit for kids!',
          explanationZh: 'Amy 睡了 10 小時，是最高的一條，對成長中小朋友非常健康！'
        },
        {
          id: 'l06_m3', skill: 'predicting', type: 'sequence',
          promptEn: 'Put this healthy bedtime routine in order.',
          promptZh: '把健康的睡前作息排成正確順序。',
          steps: [
            { id: 'l06_s1', textEn: 'Eat dinner', textZh: '吃晚餐', emoji: '🍽️' },
            { id: 'l06_s2', textEn: 'Brush your teeth', textZh: '刷牙清潔牙齒', emoji: '🪥' },
            { id: 'l06_s3', textEn: 'Read a storybook', textZh: '閱讀故事書', emoji: '📖' },
            { id: 'l06_s4', textEn: 'Go to sleep', textZh: '關燈睡覺', emoji: '😴' }
          ],
          explanationEn: 'Eating dinner, brushing teeth, reading quietly, and sleeping helps your body rest well.',
          explanationZh: '吃飽晚餐→刷牙→安靜看書→睡覺，是最健康的睡前流程！'
        }
      ]
    },

    // ==================== Lesson 7 (u07) ====================
    {
      unitId: 'u07', lesson: 7, pages: 'p. 25–28', semester: 2,
      icon: '🍎', titleEn: 'Fruit Market & Plant Growth', titleZh: '蔬果市場與植物生長',
      accent: '#2563EB', cardBg: '#EFF6FF',
      skills: ['generalizing', 'classifying', 'observing', 'predicting'],
      missions: [
        {
          id: 'l07_m1', skill: 'classifying', type: 'classify',
          promptEn: 'Sort the market items into Fruits and Other Foods.',
          promptZh: '幫忙整理市場籃子！分成「水果」和「其他食物」。',
          bins: [
            { id: 'a', labelEn: 'Fruits', labelZh: '水果', emoji: '🍎' },
            { id: 'b', labelEn: 'Other Foods', labelZh: '其他食物', emoji: '🍞' }
          ],
          items: [
            { id: 'l07_i1', labelEn: 'apple', labelZh: '蘋果', emoji: '🍎', bin: 'a' },
            { id: 'l07_i2', labelEn: 'banana', labelZh: '香蕉', emoji: '🍌', bin: 'a' },
            { id: 'l07_i3', labelEn: 'orange', labelZh: '橘子', emoji: '🍊', bin: 'a' },
            { id: 'l07_i4', labelEn: 'grape', labelZh: '葡萄', emoji: '🍇', bin: 'a' },
            { id: 'l07_i5', labelEn: 'bread', labelZh: '麵包', emoji: '🍞', bin: 'b' },
            { id: 'l07_i6', labelEn: 'egg', labelZh: '雞蛋', emoji: '🥚', bin: 'b' }
          ],
          explanationEn: 'Apples, bananas, oranges, and grapes all grow on plants as sweet fruits!',
          explanationZh: '蘋果、香蕉、橘子和葡萄都是植物結出的水果。'
        },
        {
          id: 'l07_m2', skill: 'observing', type: 'predict',
          promptEn: 'Look closely: apples are red and sweet; lemons are yellow and ___.',
          promptZh: '仔細觀察與比較：蘋果紅紅甜甜的，那檸檬是黃黃而且___的？',
          clueEmoji: '🍎 (sweet)  |  🍋 ( ? )',
          clueEn: 'Observe and compare their taste!',
          clueZh: '回想一下檸檬的味道。',
          options: [
            { labelEn: 'sour', labelZh: '酸的', emoji: '🍋' },
            { labelEn: 'salty', labelZh: '鹹的', emoji: '🧂' },
            { labelEn: 'spicy', labelZh: '辣的', emoji: '🌶️' },
            { labelEn: 'hard like rock', labelZh: '像石頭一樣硬', emoji: '🪨' }
          ],
          answerIndex: 0,
          explanationEn: 'Lemons are bright yellow and taste very sour!',
          explanationZh: '檸檬外表鮮黃，吃起來是酸酸的（sour）！'
        },
        {
          id: 'l07_m3', skill: 'predicting', type: 'sequence',
          promptEn: 'Put the steps of how a fruit tree grows in order.',
          promptZh: '把果樹的生長過程排成正確順序。',
          steps: [
            { id: 'l07_s1', textEn: 'Plant a seed', textZh: '種下種子', emoji: '🌱' },
            { id: 'l07_s2', textEn: 'Give water and sunlight', textZh: '澆水並曬太陽', emoji: '☀️' },
            { id: 'l07_s3', textEn: 'A small tree grows', textZh: '長成小樹苗', emoji: '🌳' },
            { id: 'l07_s4', textEn: 'Pick ripe fruit', textZh: '採收成熟的水果', emoji: '🍎' }
          ],
          explanationEn: 'A seed needs water and sunlight to grow into a tree and make fruit.',
          explanationZh: '種子需要水和陽光，才會長成大樹並結出果實！'
        }
      ]
    },

    // ==================== Lesson 8 (u08) ====================
    {
      unitId: 'u08', lesson: 8, pages: 'p. 29–32', semester: 2,
      icon: '🤖', titleEn: 'Robots, Machines & Living Things', titleZh: '機器人、非生物與生物',
      accent: '#0284C7', cardBg: '#F0F9FF',
      skills: ['conclusions', 'data', 'comparing', 'inferring'],
      missions: [
        {
          id: 'l08_m1', skill: 'comparing', type: 'classify',
          promptEn: 'Compare and sort: which are Living Things, and which are Machines / Non-living?',
          promptZh: '比較看看！分成「生物」與「機器／非生物」。',
          bins: [
            { id: 'a', labelEn: 'Living Things', labelZh: '生物（會長大）', emoji: '🌱' },
            { id: 'b', labelEn: 'Machines / Non-living', labelZh: '機器／非生物', emoji: '🤖' }
          ],
          items: [
            { id: 'l08_i1', labelEn: 'dog', labelZh: '狗狗', emoji: '🐶', bin: 'a' },
            { id: 'l08_i2', labelEn: 'bird', labelZh: '小鳥', emoji: '🐦', bin: 'a' },
            { id: 'l08_i3', labelEn: 'tree', labelZh: '大樹', emoji: '🌳', bin: 'a' },
            { id: 'l08_i4', labelEn: 'robot', labelZh: '機器人', emoji: '🤖', bin: 'b' },
            { id: 'l08_i5', labelEn: 'car', labelZh: '汽車', emoji: '🚗', bin: 'b' },
            { id: 'l08_i6', labelEn: 'clock', labelZh: '時鐘', emoji: '🕰️', bin: 'b' }
          ],
          explanationEn: 'Dogs, birds, and trees grow and need food or water. Robots, cars, and clocks are made by people.',
          explanationZh: '狗、鳥、大樹都會生長並需要食物或水；機器人、汽車、時鐘是人類製造的機器。'
        },
        {
          id: 'l08_m2', skill: 'data', type: 'data',
          promptEn: 'Which robot can work the LONGEST on one battery?',
          promptZh: '看電力圖表，哪一台機器人充一次電可以工作最久？',
          chartTitleEn: 'Robot Battery Hours',
          chartTitleZh: '機器人電池續航力（小時）',
          unitLabel: 'hrs',
          bars: [
            { label: 'Red Bot', emoji: '🔴', value: 8, color: '#DC2626' },
            { label: 'Blue Bot', emoji: '🔵', value: 5, color: '#2563EB' },
            { label: 'Green Bot', emoji: '🟢', value: 10, color: '#16A34A' },
            { label: 'Yellow Bot', emoji: '🟡', value: 4, color: '#D97706' }
          ],
          options: [
            { labelEn: 'Green Bot', labelZh: '綠機器人（10 小時）', emoji: '🟢' },
            { labelEn: 'Red Bot', labelZh: '紅機器人（8 小時）', emoji: '🔴' },
            { labelEn: 'Blue Bot', labelZh: '藍機器人（5 小時）', emoji: '🔵' },
            { labelEn: 'Yellow Bot', labelZh: '黃機器人（4 小時）', emoji: '🟡' }
          ],
          answerIndex: 0,
          explanationEn: 'Green Bot runs for 10 hours, longer than all the other robots!',
          explanationZh: 'Green Bot 可以跑 10 小時，是所有機器人裡最久的！'
        },
        {
          id: 'l08_m3', skill: 'conclusions', type: 'predict',
          promptEn: 'A robot can walk and beep, but it cannot grow or eat food. So a robot is ___.',
          promptZh: '機器人會走路和嗶嗶叫，但它不會長大也不吃飯，所以機器人是___。',
          clueEmoji: '🤖 ≠ 🐶',
          clueEn: 'Draw a conclusion from the facts.',
          clueZh: '根據上面的事實下一個結論。',
          options: [
            { labelEn: 'not alive', labelZh: '非生物（沒有生命）', emoji: '⚙️' },
            { labelEn: 'a baby animal', labelZh: '小動物', emoji: '🐾' },
            { labelEn: 'a kind of plant', labelZh: '一種植物', emoji: '🌿' },
            { labelEn: 'a fruit', labelZh: '一種水果', emoji: '🍎' }
          ],
          answerIndex: 0,
          explanationEn: 'Living things grow and need food/water. Robots do not, so they are not alive!',
          explanationZh: '真正的生物會長大、需要水分與養分，機器人不會，所以牠屬於非生物！'
        }
      ]
    },

    // ==================== Lesson 9 (u09) ====================
    {
      unitId: 'u09', lesson: 9, pages: 'p. 33–36', semester: 2,
      icon: '🏫', titleEn: 'Class Survey & Number Patterns', titleZh: '班級投票與數字規律',
      accent: '#9333EA', cardBg: '#FAF5FF',
      skills: ['data', 'observing', 'conclusions'],
      missions: [
        {
          id: 'l09_m1', skill: 'data', type: 'data',
          promptEn: 'Which subject got the MOST raised hands in class?',
          promptZh: '看班級舉手投票圖表，哪一科獲得最多票？',
          chartTitleEn: 'Favorite Class Subject',
          chartTitleZh: '最喜歡的科目投票（票數）',
          unitLabel: 'votes',
          bars: [
            { label: 'Math', emoji: '➕', value: 7, color: '#4F46E5' },
            { label: 'Art', emoji: '🎨', value: 5, color: '#DB2777' },
            { label: 'Music', emoji: '🎵', value: 6, color: '#D97706' },
            { label: 'Science', emoji: '🔬', value: 8, color: '#0D9488' }
          ],
          options: [
            { labelEn: 'Science', labelZh: '自然科學（8 票）', emoji: '🔬' },
            { labelEn: 'Math', labelZh: '數學（7 票）', emoji: '➕' },
            { labelEn: 'Music', labelZh: '音樂（6 票）', emoji: '🎵' },
            { labelEn: 'Art', labelZh: '美術（5 票）', emoji: '🎨' }
          ],
          answerIndex: 0,
          explanationEn: 'Science got 8 votes—the highest score in the survey!',
          explanationZh: 'Science 得到 8 票，是全班最多人舉手的科目！'
        },
        {
          id: 'l09_m2', skill: 'observing', type: 'predict',
          promptEn: 'Look at the chalkboard pattern: 3, 6, 9, 12, ___',
          promptZh: '觀察黑板上的數字規律，下一個數字應該是？',
          clueEmoji: '🧑‍🏫 3 · 6 · 9 · 12 · ❓',
          clueEn: 'Each number goes up by 3!',
          clueZh: '看看前後兩個數字之間差多少？',
          options: [
            { labelEn: '15', labelZh: '15（每次加 3）', emoji: '✅' },
            { labelEn: '14', labelZh: '14', emoji: '🔢' },
            { labelEn: '13', labelZh: '13', emoji: '🔢' },
            { labelEn: '18', labelZh: '18', emoji: '🔢' }
          ],
          answerIndex: 0,
          explanationEn: 'We add 3 each time (3×1, 3×2, 3×3, 3×4, 3×5 = 15)!',
          explanationZh: '每往右一格就加 3，12 + 3 = 15！'
        },
        {
          id: 'l09_m3', skill: 'conclusions', type: 'predict',
          promptEn: '8 kids walk to school and 4 kids take the bus. How many kids in total?',
          promptZh: '8 個小朋友走路來上學，4 個搭公車，總共有幾個小朋友？',
          clueEmoji: '🚶 ×8  +  🚌 ×4  = ❓',
          clueEn: 'Put the two groups together.',
          clueZh: '把兩組人數加在一起算出結論。',
          options: [
            { labelEn: '12 kids', labelZh: '12 人（8 + 4）', emoji: '🎉' },
            { labelEn: '10 kids', labelZh: '10 人', emoji: '🔢' },
            { labelEn: '4 kids', labelZh: '4 人', emoji: '🔢' },
            { labelEn: '14 kids', labelZh: '14 人', emoji: '🔢' }
          ],
          answerIndex: 0,
          explanationEn: '8 + 4 = 12 kids in total!',
          explanationZh: '8 + 4 = 12，總共有 12 位小朋友！'
        }
      ]
    },

    // ==================== Lesson 10 (u10) ====================
    {
      unitId: 'u10', lesson: 10, pages: 'p. 37–40', semester: 2,
      icon: '🎠', titleEn: 'Playground Forces & Motion', titleZh: '遊戲場的力與運動',
      accent: '#B45309', cardBg: '#FFFBEB',
      skills: ['comparing', 'generalizing', 'predicting', 'hypothesis'],
      missions: [
        {
          id: 'l10_m1', skill: 'comparing', type: 'classify',
          promptEn: 'Compare the actions: is it a Push or a Pull?',
          promptZh: '比較看看這些動作是「推力」還是「拉力」？',
          bins: [
            { id: 'a', labelEn: 'Push', labelZh: '推（遠離自己）', emoji: '🫸' },
            { id: 'b', labelEn: 'Pull', labelZh: '拉（靠近自己）', emoji: '🫷' }
          ],
          items: [
            { id: 'l10_i1', labelEn: 'spin a merry-go-round', labelZh: '推動旋轉盤', emoji: '🎠', bin: 'a' },
            { id: 'l10_i2', labelEn: 'kick a ball', labelZh: '踢球出去', emoji: '⚽', bin: 'a' },
            { id: 'l10_i3', labelEn: 'close a door', labelZh: '往前關門', emoji: '🚪', bin: 'a' },
            { id: 'l10_i4', labelEn: 'pull a wagon', labelZh: '拉小拖車', emoji: '🛒', bin: 'b' },
            { id: 'l10_i5', labelEn: 'tug a kite string', labelZh: '拉風箏線', emoji: '🪁', bin: 'b' },
            { id: 'l10_i6', labelEn: 'open a drawer', labelZh: '拉開抽屜', emoji: '🗄️', bin: 'b' }
          ],
          explanationEn: 'A push moves things away from you. A pull brings things closer to you!',
          explanationZh: '把東西推離自己是 Push（推）；把東西拉近自己是 Pull（拉）！'
        },
        {
          id: 'l10_m2', skill: 'hypothesis', type: 'predict',
          promptEn: 'If you push the merry-go-round harder, what will happen?',
          promptZh: '提出假設：如果你更用力推旋轉盤，會發生什麼事？',
          clueEmoji: '💪 + 🎠 = ❓',
          clueEn: 'Think about big force vs. small force.',
          clueZh: '比較用力推跟輕輕推的差別。',
          options: [
            { labelEn: 'It will spin faster.', labelZh: '它會轉得更快', emoji: '💨' },
            { labelEn: 'It will turn into a tree.', labelZh: '它會變成一棵樹', emoji: '🌳' },
            { labelEn: 'It will stop right away.', labelZh: '它會立刻停下來', emoji: '🛑' },
            { labelEn: 'It will jump into the sky.', labelZh: '它會飛上天空', emoji: '🚀' }
          ],
          answerIndex: 0,
          explanationEn: 'A stronger push gives more force, so the merry-go-round spins faster!',
          explanationZh: '力氣越大，施力越強，旋轉盤就會轉得越快！'
        },
        {
          id: 'l10_m3', skill: 'predicting', type: 'predict',
          promptEn: 'Which one is easier to push on the playground?',
          promptZh: '預測看看：哪一個在操場上比較容易推動？',
          clueEmoji: '⚽ vs. 🚗 vs. 🪨',
          clueEn: 'Compare light objects and heavy objects.',
          clueZh: '想想輕的東西和重的東西哪個好推。',
          options: [
            { labelEn: 'a light soccer ball', labelZh: '輕輕的足球', emoji: '⚽' },
            { labelEn: 'a heavy car', labelZh: '重重的汽車', emoji: '🚗' },
            { labelEn: 'a huge rock', labelZh: '超級大石頭', emoji: '🪨' },
            { labelEn: 'a brick wall', labelZh: '磚頭牆壁', emoji: '🧱' }
          ],
          answerIndex: 0,
          explanationEn: 'Light objects need less force to move, so a soccer ball is easiest to push!',
          explanationZh: '越輕的物體越省力，所以足球最容易推動。'
        }
      ]
    },

    // ==================== Lesson 11 (u11) ====================
    {
      unitId: 'u11', lesson: 11, pages: 'p. 41–44', semester: 2,
      icon: '📄', titleEn: 'Paper Stacks & Recycling', titleZh: '紙張回收與資源比較',
      accent: '#0891B2', cardBg: '#ECFEFF',
      skills: ['inferring', 'data', 'conclusions', 'comparing'],
      missions: [
        {
          id: 'l11_m1', skill: 'data', type: 'data',
          promptEn: 'Which day had the BIGGEST stack of recycled paper?',
          promptZh: '看回收紀錄圖表，星期幾收集的廢紙疊得最高？',
          chartTitleEn: 'Recycled Paper Stacks',
          chartTitleZh: '回收紙疊高度（疊）',
          unitLabel: 'stacks',
          bars: [
            { label: 'Mon', emoji: '📄', value: 3, color: '#64748B' },
            { label: 'Tue', emoji: '📄', value: 5, color: '#0284C7' },
            { label: 'Wed', emoji: '📄', value: 4, color: '#0D9488' },
            { label: 'Thu', emoji: '📄', value: 7, color: '#059669' }
          ],
          options: [
            { labelEn: 'Thu', labelZh: '星期四（7 疊）', emoji: '📅' },
            { labelEn: 'Tue', labelZh: '星期二（5 疊）', emoji: '📅' },
            { labelEn: 'Wed', labelZh: '星期三（4 疊）', emoji: '📅' },
            { labelEn: 'Mon', labelZh: '星期一（3 疊）', emoji: '📅' }
          ],
          answerIndex: 0,
          explanationEn: 'Thursday has 7 stacks, the tallest bar in the chart!',
          explanationZh: '星期四收集了 7 疊，是四天之中最高的一天！'
        },
        {
          id: 'l11_m2', skill: 'comparing', type: 'classify',
          promptEn: 'Sort these objects: Made of Paper vs. Not Paper.',
          promptZh: '分辨材質！哪些是「紙做的」，哪些「不是紙做的」？',
          bins: [
            { id: 'a', labelEn: 'Made of Paper', labelZh: '紙做的（紙類回收）', emoji: '📄' },
            { id: 'b', labelEn: 'Not Paper', labelZh: '不是紙做的', emoji: '🥄' }
          ],
          items: [
            { id: 'l11_i1', labelEn: 'book', labelZh: '書本', emoji: '📘', bin: 'a' },
            { id: 'l11_i2', labelEn: 'newspaper', labelZh: '報紙', emoji: '📰', bin: 'a' },
            { id: 'l11_i3', labelEn: 'cardboard box', labelZh: '紙箱', emoji: '📦', bin: 'a' },
            { id: 'l11_i4', labelEn: 'glass cup', labelZh: '玻璃杯', emoji: '🥛', bin: 'b' },
            { id: 'l11_i5', labelEn: 'metal spoon', labelZh: '鐵湯匙', emoji: '🥄', bin: 'b' },
            { id: 'l11_i6', labelEn: 'rubber ball', labelZh: '橡膠球', emoji: '🏀', bin: 'b' }
          ],
          explanationEn: 'Books, newspapers, and cardboard boxes are made from paper fiber.',
          explanationZh: '書本、報紙、紙箱都是紙纖維做的，可以放進紙類回收喔！'
        },
        {
          id: 'l11_m3', skill: 'conclusions', type: 'predict',
          promptEn: 'Paper comes from trees. When we recycle paper, we help save ___.',
          promptZh: '紙張是由樹木做成的。當我們回收再利用紙張時，可以幫助拯救___？',
          clueEmoji: '📄 ♻️ ❓',
          clueEn: 'Connect paper back to where it comes from.',
          clueZh: '想想紙張的來源是大自然裡的什麼。',
          options: [
            { labelEn: 'trees', labelZh: '樹木（森林）', emoji: '🌳' },
            { labelEn: 'rocks', labelZh: '石頭', emoji: '🪨' },
            { labelEn: 'clouds', labelZh: '雲朵', emoji: '☁️' },
            { labelEn: 'robots', labelZh: '機器人', emoji: '🤖' }
          ],
          answerIndex: 0,
          explanationEn: 'Recycling paper means fewer trees need to be cut down!',
          explanationZh: '做好紙類回收，就能少砍很多樹，一起保護森林！'
        }
      ]
    },

    // ==================== Lesson 12 (u12) ====================
    {
      unitId: 'u12', lesson: 12, pages: 'p. 45–48', semester: 2,
      icon: '🪁', titleEn: 'Rainbow Kite & Wind', titleZh: '彩虹風箏與風力觀測',
      accent: '#E11D48', cardBg: '#FFF1F2',
      skills: ['data', 'hypothesis', 'observing'],
      missions: [
        {
          id: 'l12_m1', skill: 'data', type: 'data',
          promptEn: 'Which day is BEST to fly a rainbow kite?',
          promptZh: '看一週風速觀測圖，哪一天最適合放彩虹風箏？',
          chartTitleEn: 'Weekly Wind Speed',
          chartTitleZh: '每週風速紀錄（級）',
          unitLabel: 'level',
          bars: [
            { label: 'Mon', emoji: '🍃', value: 2, color: '#94A3B8' },
            { label: 'Tue', emoji: '💨', value: 8, color: '#0284C7' },
            { label: 'Wed', emoji: '😌', value: 1, color: '#CBD5E1' },
            { label: 'Thu', emoji: '🌬️', value: 5, color: '#0D9488' }
          ],
          options: [
            { labelEn: 'Tue', labelZh: '星期二（風速 8）', emoji: '💨' },
            { labelEn: 'Mon', labelZh: '星期一（風速 2）', emoji: '🍃' },
            { labelEn: 'Wed', labelZh: '星期三（風速 1）', emoji: '😌' },
            { labelEn: 'Thu', labelZh: '星期四（風速 5）', emoji: '🌬️' }
          ],
          answerIndex: 0,
          explanationEn: 'Tuesday has the strongest wind (level 8), making it the best day to lift the kite high!',
          explanationZh: '星期二風力最強（8 級），最容易把彩虹風箏吹上天！'
        },
        {
          id: 'l12_m2', skill: 'hypothesis', type: 'predict',
          promptEn: 'If the wind stops blowing completely, what will happen to the kite?',
          promptZh: '提出假設：如果風完全停下來了，天上的風箏會怎麼樣？',
          clueEmoji: '🪁 + (no wind) = ❓',
          clueEn: 'What keeps a kite up in the air?',
          clueZh: '想想風箏是靠什麼力量飛在空中的。',
          options: [
            { labelEn: 'It will come down.', labelZh: '它會慢慢掉下來', emoji: '⬇️' },
            { labelEn: 'It will fly to the moon.', labelZh: '它會飛去月球', emoji: '🌙' },
            { labelEn: 'It will swim underwater.', labelZh: '它會游進水裡', emoji: '🏊' },
            { labelEn: 'It will turn into rain.', labelZh: '它會變成雨水', emoji: '🌧️' }
          ],
          answerIndex: 0,
          explanationEn: 'Kites need moving air (wind) to stay up. Without wind, gravity pulls it back down!',
          explanationZh: '風箏需要風的力量才能停留在空中；沒風時，重力會把它拉回地面。'
        },
        {
          id: 'l12_m3', skill: 'observing', type: 'sequence',
          promptEn: 'Put the steps for flying a kite safely in order.',
          promptZh: '把安全放風箏的步驟排成正確順序。',
          steps: [
            { id: 'l12_s1', textEn: 'Check for a windy day', textZh: '先觀察有沒有風', emoji: '💨' },
            { id: 'l12_s2', textEn: 'Go to an open park', textZh: '到空曠的公園', emoji: '🏞️' },
            { id: 'l12_s3', textEn: 'Hold the string and run', textZh: '握好風箏線迎風跑', emoji: '🏃' },
            { id: 'l12_s4', textEn: 'Watch the kite fly high!', textZh: '觀察風箏高高飛起！', emoji: '🪁' }
          ],
          explanationEn: 'Check the wind, find an open space away from wires, run into the wind, and watch it soar!',
          explanationZh: '確認天氣→選空曠安全地點→拉線起跑→觀察風箏飛翔，是最棒的小小科學家步驟！'
        }
      ]
    }
  ];
})();
