/*
 * Safe Space - Stage 1 feature module
 * Extracted from the original renderers object; behavior intentionally preserved.
 */

renderers.renderAnswerBook = (container) => {
    const isEn = () => Boolean(window.SafeI18n && window.SafeI18n.isEn());
    const L = window.SafeUI.L;

    // 1. 200+ Bilingual Inspirational Answers
const ab_answers = [
    // --- 正向肯定 (Action & Yes) ---
    "毫無疑問。<span class='ab-en'>Without a doubt.</span>",
    "這就是你想要的答案。<span class='ab-en'>This is the answer you seek.</span>",
    "放手去做。<span class='ab-en'>Just do it.</span>",
    "絕對是。<span class='ab-en'>Absolutely.</span>",
    "現在就是最佳時機。<span class='ab-en'>Now is the perfect time.</span>",
    "這是一個很棒的計畫。<span class='ab-en'>It is a great plan.</span>",
    "結果會讓你驚喜。<span class='ab-en'>The outcome will surprise you.</span>",
    "勇往直前。<span class='ab-en'>Go for it.</span>",
    "相信你的直覺。<span class='ab-en'>Trust your intuition.</span>",
    "是的，立刻。<span class='ab-en'>Yes, immediately.</span>",
    "這值得冒險。<span class='ab-en'>It is worth the risk.</span>",
    "你會成功的。<span class='ab-en'>You will succeed.</span>",
    "不要猶豫。<span class='ab-en'>Don't hesitate.</span>",
    "這將帶來好運。<span class='ab-en'>It will bring good luck.</span>",
    "全力以赴。<span class='ab-en'>Give it your all.</span>",
    "這是正確的方向。<span class='ab-en'>You are on the right path.</span>",
    "你的選擇是對的。<span class='ab-en'>Your choice is correct.</span>",
    "它會帶來快樂。<span class='ab-en'>It will bring joy.</span>",
    "保持樂觀。<span class='ab-en'>Stay optimistic.</span>",
    "去做就對了。<span class='ab-en'>Just go ahead.</span>",
    "你已經準備好了。<span class='ab-en'>You are ready.</span>",
    "這對你有利。<span class='ab-en'>The odds are in your favor.</span>",
    "這是一次千載難逢的機會。<span class='ab-en'>Once in a lifetime opportunity.</span>",
    "這件事會很順利。<span class='ab-en'>It will go smoothly.</span>",
    "盡力而為，必有回報。<span class='ab-en'>Do your best, and it will pay off.</span>",
    "你會得到支持。<span class='ab-en'>You will be supported.</span>",
    "情況正在好轉。<span class='ab-en'>Things are getting better.</span>",
    "相信你自己。<span class='ab-en'>Believe in yourself.</span>",
    "這是一條康莊大道。<span class='ab-en'>It is a promising path.</span>",
    "你會為此感到自豪。<span class='ab-en'>You will be proud of this.</span>",
    "現在開始。<span class='ab-en'>Start now.</span>",
    "別回頭。<span class='ab-en'>Don't look back.</span>",
    "你比想像中更強大。<span class='ab-en'>You are stronger than you think.</span>",
    "這是命運的安排。<span class='ab-en'>It is destiny.</span>",
    "去爭取。<span class='ab-en'>Fight for it.</span>",
    "接受這個挑戰。<span class='ab-en'>Accept the challenge.</span>",
    "你會喜歡結果的。<span class='ab-en'>You will love the result.</span>",
    "這一頁將是精彩的。<span class='ab-en'>This chapter will be amazing.</span>",
    "是的。<span class='ab-en'>Yes.</span>",
    "當然。<span class='ab-en'>Of course.</span>",

    // --- 溫柔煞車與停看聽 (Pause & Ground) ---
    "先停下來喘口氣。<span class='ab-en'>Pause and catch your breath first.</span>",
    "現在可以緩一緩。<span class='ab-en'>It is okay to hold back for now.</span>",
    "現在還不是最佳時機。<span class='ab-en'>Now is not quite the moment.</span>",
    "先留意隱藏的小細節。<span class='ab-en'>Look closely at the quiet details first.</span>",
    "你需要停下來休息。<span class='ab-en'>You deserve a gentle pause.</span>",
    "還不是時候。<span class='ab-en'>Not yet—give it space.</span>",
    "再多想一想也無妨。<span class='ab-en'>Take a little more time to reconsider.</span>",
    "也許有更溫柔的做法。<span class='ab-en'>There may be a kinder approach.</span>",
    "先別給結果太大壓力。<span class='ab-en'>Hold the outcome lightly.</span>",
    "暫時按兵不動會更安心。<span class='ab-en'>Holding steady feels safer right now.</span>",
    "請三思而後行。<span class='ab-en'>Think twice, softly.</span>",
    "試著換一條路繞看看。<span class='ab-en'>Try exploring another route.</span>",
    "先保護好自己的能量。<span class='ab-en'>Protect your energy first.</span>",
    "輕輕放下它。<span class='ab-en'>Let it go gently.</span>",
    "你的心力值得用在更暖的地方。<span class='ab-en'>Save your heart for what nourishes you.</span>",
    "先確認這是不是你真正想要的。<span class='ab-en'>Check if this truly aligns with you.</span>",
    "保持現狀也不錯。<span class='ab-en'>Staying as you are is okay too.</span>",
    "不要強求。<span class='ab-en'>Don't force it.</span>",
    "這件事還有變數，先觀察看看。<span class='ab-en'>Things are still shifting—observe first.</span>",
    "小心行事。<span class='ab-en'>Proceed with gentle care.</span>",
    "暫時擱置。<span class='ab-en'>Put it on hold for now.</span>",
    "另一個選項也許更貼近你的心。<span class='ab-en'>Another path may fit you better.</span>",
    "不要在疲憊時做決定。<span class='ab-en'>Don't decide while exhausted.</span>",
    "現在先不要。<span class='ab-en'>Not right now.</span>",
    "你需要更多資訊。<span class='ab-en'>Gather one more calm clue first.</span>",
    "這可能會分散你的專注。<span class='ab-en'>It might scatter your focus.</span>",
    "你有權力溫柔地說不。<span class='ab-en'>You are allowed to say no.</span>",
    "把時間留給讓心平靜的事。<span class='ab-en'>Spend your time on what brings peace.</span>",
    "先退一步看全局。<span class='ab-en'>Step back to see the wider picture.</span>",
    "這份重量不需要由你扛起。<span class='ab-en'>This weight does not belong to you.</span>",
    "拉開一點安全距離。<span class='ab-en'>Give yourself comfortable distance.</span>",
    "降低一點期待，反而更輕鬆。<span class='ab-en'>Softening expectations brings relief.</span>",
    "不要把所有標準都壓在自己身上。<span class='ab-en'>Don't carry every expectation alone.</span>",
    "這需要更多耐心與支持。<span class='ab-en'>This will take patience and support.</span>",
    "不要只看表面，聽聽內心的感受。<span class='ab-en'>Look past the surface and listen within.</span>",
    "也許有更適合你的風景。<span class='ab-en'>A better-fitting path awaits you.</span>",

    // --- 時間相關 (Timing) ---
    "等待。<span class='ab-en'>Wait.</span>",
    "耐心是關鍵。<span class='ab-en'>Patience is key.</span>",
    "一個月後。<span class='ab-en'>In a month.</span>",
    "明年。<span class='ab-en'>Next year.</span>",
    "明天再決定。<span class='ab-en'>Decide tomorrow.</span>",
    "很快。<span class='ab-en'>Very soon.</span>",
    "還需要一點時間。<span class='ab-en'>It needs more time.</span>",
    "時機尚未成熟。<span class='ab-en'>The time is not ripe.</span>",
    "現在太早了。<span class='ab-en'>Too early.</span>",
    "再等一等。<span class='ab-en'>Wait a little longer.</span>",
    "這需要時間發酵。<span class='ab-en'>Let it brew.</span>",
    "別急。<span class='ab-en'>No rush.</span>",
    "時間會證明一切。<span class='ab-en'>Time will tell.</span>",
    "你需要休息。<span class='ab-en'>You need rest.</span>",
    "這是一個漫長的過程。<span class='ab-en'>It is a long process.</span>",
    "不要急於求成。<span class='ab-en'>Don't rush success.</span>",
    "下週會有答案。<span class='ab-en'>Answer comes next week.</span>",
    "現在不是擔心的時刻。<span class='ab-en'>Not the time to worry.</span>",
    "幾年後你會感謝自己。<span class='ab-en'>You'll thank yourself later.</span>",
    "這件事急不來。<span class='ab-en'>It cannot be rushed.</span>",
    "在春天來臨之前。<span class='ab-en'>Before spring comes.</span>",
    "就在眼前。<span class='ab-en'>It is right in front of you.</span>",
    "這需要長期抗戰。<span class='ab-en'>It requires endurance.</span>",
    "放慢腳步。<span class='ab-en'>Slow down.</span>",
    "不要趕進度。<span class='ab-en'>Don't push the pace.</span>",
    "讓子彈飛一會兒。<span class='ab-en'>Let it unfold.</span>",
    "時間是最好的解藥。<span class='ab-en'>Time is the best healer.</span>",
    "時機稍縱即逝。<span class='ab-en'>Opportunity is fleeting.</span>",
    "你需要睡個好覺再來想。<span class='ab-en'>Sleep on it.</span>",
    "不要在這個週末做決定。<span class='ab-en'>Don't decide this weekend.</span>",
    "這週不適合。<span class='ab-en'>Not this week.</span>",
    "還有機會。<span class='ab-en'>There is still a chance.</span>",

    // --- 尋求外部資源 (External Help) ---
    "問問你最信任的那個人。<span class='ab-en'>Ask someone you truly trust.</span>",
    "聽從專家的建議。<span class='ab-en'>Listen to experts.</span>",
    "有人在暗中幫助你。<span class='ab-en'>Someone is helping you secretly.</span>",
    "這需要合作。<span class='ab-en'>Collaboration is needed.</span>",
    "你的朋友知道答案。<span class='ab-en'>Your friend knows.</span>",
    "尋求協助。<span class='ab-en'>Seek help.</span>",
    "不要獨自承擔。<span class='ab-en'>Don't bear it alone.</span>",
    "與人分享。<span class='ab-en'>Share it.</span>",
    "聽聽別人的意見。<span class='ab-en'>Listen to others.</span>",
    "觀察別人的做法。<span class='ab-en'>Observe others.</span>",
    "你需要一個夥伴。<span class='ab-en'>You need a partner.</span>",
    "信任你的導師。<span class='ab-en'>Trust your mentor.</span>",
    "這與某個你認識的人有關。<span class='ab-en'>It involves someone you know.</span>",
    "你會在對話中找到答案。<span class='ab-en'>Answer lies in conversation.</span>",
    "去讀書。<span class='ab-en'>Read a book.</span>",
    "注意路標。<span class='ab-en'>Watch the signs.</span>",
    "這需要團隊合作。<span class='ab-en'>Teamwork required.</span>",
    "接受別人的好意。<span class='ab-en'>Accept the kindness.</span>",
    "有人正在想念你。<span class='ab-en'>Someone is missing you.</span>",
    "去見見老朋友。<span class='ab-en'>See an old friend.</span>",
    "這取決於他人。<span class='ab-en'>It depends on others.</span>",
    "你忽略了某個人的感受。<span class='ab-en'>You ignored someone's feelings.</span>",
    "這與家庭有關。<span class='ab-en'>It is about family.</span>",
    "你需要陪伴。<span class='ab-en'>You need company.</span>",
    "這不是你一個人的事。<span class='ab-en'>It's not just about you.</span>",
    "去尋找指引。<span class='ab-en'>Seek guidance.</span>",
    "這需要溝通。<span class='ab-en'>Communication is needed.</span>",
    "這與一段關係有關。<span class='ab-en'>It's about a relationship.</span>",
    "你的對手會告訴你答案。<span class='ab-en'>Your rival holds the answer.</span>",
    "你需要專業建議。<span class='ab-en'>Get professional advice.</span>",
    "信任那個愛你的人。<span class='ab-en'>Trust the one who loves you.</span>",
    "這需要妥協。<span class='ab-en'>Compromise is needed.</span>",

    // --- 內在反思 (Reflection) ---
    "答案就在你心中。<span class='ab-en'>The answer is within you.</span>",
    "你其實已經知道答案了。<span class='ab-en'>You already know the answer.</span>",
    "誠實面對自己。<span class='ab-en'>Be honest with yourself.</span>",
    "這對你重要嗎？<span class='ab-en'>Is this important to you?</span>",
    "你在逃避什麼？<span class='ab-en'>What are you avoiding?</span>",
    "這真的讓你快樂嗎？<span class='ab-en'>Does this truly make you happy?</span>",
    "傾聽內在的聲音。<span class='ab-en'>Listen to your inner voice.</span>",
    "這與你的恐懼有關。<span class='ab-en'>It is related to your fear.</span>",
    "重新評估你的價值觀。<span class='ab-en'>Re-evaluate your values.</span>",
    "這只是一個過渡期。<span class='ab-en'>It is just a phase.</span>",
    "你在尋找安全感。<span class='ab-en'>You are seeking safety.</span>",
    "這與過去有關。<span class='ab-en'>It is about the past.</span>",
    "放下執念。<span class='ab-en'>Let go of attachment.</span>",
    "你需要原諒。<span class='ab-en'>You need to forgive.</span>",
    "這是一個學習的機會。<span class='ab-en'>It is a learning opportunity.</span>",
    "給真實的感受一點誠實的空間。<span class='ab-en'>Make honest room for how you truly feel.</span>",
    "先回到最核心的需求。<span class='ab-en'>Return to what matters most.</span>",
    "你的動機是什麼？<span class='ab-en'>What is your motive?</span>",
    "這與金錢無關。<span class='ab-en'>It is not about money.</span>",
    "專注於當下。<span class='ab-en'>Focus on the present.</span>",
    "這是一個考驗。<span class='ab-en'>It is a test.</span>",
    "你在重複舊的模式。<span class='ab-en'>You are repeating patterns.</span>",
    "這與你的童年有關。<span class='ab-en'>It relates to your childhood.</span>",
    "你需要療癒。<span class='ab-en'>You need healing.</span>",
    "這是一個信號。<span class='ab-en'>This is a sign.</span>",
    "改變你的觀點。<span class='ab-en'>Change your perspective.</span>",
    "這只是一個幻覺。<span class='ab-en'>It is just an illusion.</span>",
    "你需要勇氣。<span class='ab-en'>You need courage.</span>",
    "這與你的自尊有關。<span class='ab-en'>It is about your self-esteem.</span>",
    "你在尋找認同。<span class='ab-en'>You are seeking approval.</span>",
    "這是一個轉捩點。<span class='ab-en'>This is a turning point.</span>",
    "這與愛有關。<span class='ab-en'>It is about love.</span>",
    "你需要釋放情緒。<span class='ab-en'>Release your emotions.</span>",
    "這是一個循環。<span class='ab-en'>It is a cycle.</span>",
    "你在尋找意義。<span class='ab-en'>You are searching for meaning.</span>",
    "這與自由有關。<span class='ab-en'>It is about freedom.</span>",

    // --- 溫柔未知與當下微光 (Open & Grounding) ---
    "也許，帶著好奇看看。<span class='ab-en'>Maybe—stay curious.</span>",
    "這件事有許多層次。<span class='ab-en'>There are many gentle layers to this.</span>",
    "結果仍在慢慢展開。<span class='ab-en'>The story is still unfolding.</span>",
    "主動權一直在你手中。<span class='ab-en'>The choice gently rests with you.</span>",
    "保留一點留白的神秘。<span class='ab-en'>Let a little mystery breathe.</span>",
    "未知裡藏著溫柔的驚喜。<span class='ab-en'>Gentle surprises live in the unknown.</span>",
    "給自己一次小小的新嘗試。<span class='ab-en'>Allow yourself one tiny adventure.</span>",
    "好消息正在路上。<span class='ab-en'>A quiet surprise is on its way.</span>",
    "靜待水落石出。<span class='ab-en'>Clarity will arrive in its own time.</span>",
    "微小的好事就是奇蹟。<span class='ab-en'>Small kindnesses are quiet miracles.</span>",
    "這是一個全新的起點。<span class='ab-en'>This is a fresh beginning.</span>",
    "溫柔地為這一章畫下句點。<span class='ab-en'>Close this chapter with kindness.</span>",
    "允許自己慢慢走出舊節奏。<span class='ab-en'>You can step into a new rhythm.</span>",
    "這份心願值得被好好收藏。<span class='ab-en'>This wish deserves gentle care.</span>",
    "把它當作一場輕鬆的探索。<span class='ab-en'>Treat it like a light exploration.</span>",
    "這是一份偽裝成課題的禮物。<span class='ab-en'>A quiet gift wrapped in a question.</span>",
    "把不必要的重量輕輕放下。<span class='ab-en'>Set down what feels too heavy.</span>",
    "先照顧自己，再談責任。<span class='ab-en'>Care for yourself before obligations.</span>",
    "一步一步來，你接得住。<span class='ab-en'>One small step—you can handle this.</span>",
    "這是為你敞開的一扇小窗。<span class='ab-en'>A small window is opening for you.</span>",
    "放輕鬆，不必把它想得太沉重。<span class='ab-en'>Breathe easy—it need not be heavy.</span>",
    "微笑一下，世界會柔和許多。<span class='ab-en'>A soft smile softens the moment.</span>",
    "留心身體給你的溫柔提醒。<span class='ab-en'>Notice your body's quiet signal.</span>",
    "這會是一份溫暖的祝福。<span class='ab-en'>A quiet blessing is taking root.</span>",
    "每一次停留都是為了蓄積力量。<span class='ab-en'>Every pause gathers quiet strength.</span>",
    "給自己一個溫柔的小承諾。<span class='ab-en'>Make one gentle promise to yourself.</span>",
    "溫柔會帶你看見真相。<span class='ab-en'>Kindness will lead you to clarity.</span>",
    "也許只是一個小誤會，聊聊看吧。<span class='ab-en'>It may just be a small mix-up.</span>",
    "剛好的巧合正在發生。<span class='ab-en'>A gentle coincidence is aligning.</span>",
    "相信你正在走向屬於自己的光。<span class='ab-en'>Trust the light ahead of you.</span>",
    "換個角度看。<span class='ab-en'>Look from another angle.</span>",
    "一笑置之。<span class='ab-en'>Let yourself smile gently.</span>",
    "慢慢數到十。<span class='ab-en'>Count slowly to ten.</span>",
    "深呼吸。<span class='ab-en'>Take a deep breath.</span>",
    "看向窗外的天空。<span class='ab-en'>Look out the window for a moment.</span>",
    "整理一個小角落。<span class='ab-en'>Tidy one tiny corner.</span>",
    "喝杯溫開水。<span class='ab-en'>Drink a glass of warm water.</span>",
    "出去走五分鐘。<span class='ab-en'>Go for a five-minute walk.</span>",
    "把念頭寫下來。<span class='ab-en'>Write it down gently.</span>",
    "把它畫成一朵小雲。<span class='ab-en'>Sketch it out lightly.</span>",
    "哼一首喜歡的歌。<span class='ab-en'>Hum a comforting melody.</span>",
    "伸個大大的懶腰。<span class='ab-en'>Stretch your arms wide.</span>",
    "享受片刻的安靜。<span class='ab-en'>Rest in a quiet moment.</span>",
    "說出你真實的需要。<span class='ab-en'>Speak your honest need.</span>",
    "閉上眼睛休息三十秒。<span class='ab-en'>Close your eyes for thirty seconds.</span>",
    "張開雙手擁抱此刻。<span class='ab-en'>Open your arms to this moment.</span>",
    "沒事的，這會過去。<span class='ab-en'>It is okay—this will pass.</span>",
    "你的感受非常值得被重視。<span class='ab-en'>Your feelings truly matter.</span>",
    "把小煩惱縮小成一顆露珠。<span class='ab-en'>Shrink the worry to a dewdrop.</span>",
    "這件事對你的成長意義重大。<span class='ab-en'>This carries quiet meaning for you.</span>",
    "放寬心，沒必要太嚴肅。<span class='ab-en'>Lighten your shoulders a little.</span>",
    "溫柔而認真地對待它。<span class='ab-en'>Meet it with calm sincerity.</span>",
    "答案其實比想像中簡單。<span class='ab-en'>It is simpler than it looks.</span>",
    "慢慢走，難題也會一步步解開。<span class='ab-en'>Step by step, it will untangle.</span>",

    // --- 杜專屬彩蛋 (Easter Eggs) ---
    "如果奇蹟發生了...<span class='ab-en'>If a miracle happened...</span>",
    "試著外化這個問題。<span class='ab-en'>Externalize the problem.</span>",
    "你的例外經驗在哪裡？<span class='ab-en'>Where are your exceptions?</span>",
    "這是一個獨特結果。<span class='ab-en'>This is a unique outcome.</span>",
    "照顧好你的內在小孩。<span class='ab-en'>Care for your inner child.</span>",
    "這需要系統觀。<span class='ab-en'>Think systemically.</span>",
    "別忘了你的初衷。<span class='ab-en'>Remember why you started.</span>",
    "這也是一種複利效應。<span class='ab-en'>This is compound interest.</span>",
    "你的肌肉記得。<span class='ab-en'>Your muscles remember.</span>",
    "這需要刻意練習。<span class='ab-en'>It takes deliberate practice.</span>",
    "這是你的英雄之旅。<span class='ab-en'>This is your Hero's Journey.</span>",
    "你的故事由你改寫。<span class='ab-en'>Rewrite your story.</span>"
];
    // 2. 純離線 Web Audio 羊皮紙翻頁音效（零第三方外連、零延遲、100% 離線與隱私潔淨）
    let closeTimer = null;

    const playPaperTurn = (fast = false) => {
        if (!window.canPlaySfx || !window.canPlaySfx()) return;
        const ctx = window.getSafeAudioContext ? window.getSafeAudioContext() : null;
        const buf = window.getSharedNoiseBuffer ? window.getSharedNoiseBuffer(1.0) : null;
        if (!ctx || !buf) return;
        const now = ctx.currentTime;
        const dur = fast ? 0.16 : 0.28;
        // Layer 1: crisp parchment rustle sweep
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const f = ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(fast ? 1700 : 1050, now);
        f.frequency.exponentialRampToValueAtTime(fast ? 2600 : 2100, now + dur);
        f.Q.value = 1.5;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.12, now + 0.035);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(f); f.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now + dur + 0.02);

        // Layer 2: subtle warm page-settle shimmer when opening
        if (!fast && window.SafeAudio) {
            window.SafeAudio.tone({ freq: 528, endFreq: 660, type: 'sine', dur: 0.36, vol: 0.038, delay: 0.08 });
        }
    };

    // 3. 渲染 HTML (使用傳入的 container 參數，保持模組封裝性)
    container.innerHTML = `
        <div class="ab-container" id="ab-container">
            <div class="ab-prompt-row">
                <input type="text" id="ab-question-input" class="ab-question-input" maxlength="60" placeholder="${L('（選填）默念或寫下此刻心中的問題…', '(Optional) Whisper or type your question…')}" aria-label="${L('心中的問題', 'Your question')}">
            </div>

            <div class="ab-book" id="ab-book" role="button" tabindex="0" aria-expanded="false" aria-label="${L('解答之書：點擊或按 Enter 翻開揭示解答', 'The Book of Answers: Tap or press Enter to reveal an answer')}">
                <div class="ab-spine"><span class="ab-spine-text">THE BOOK OF ANSWERS</span></div>

                <div class="ab-cover-group">
                    <div class="ab-cover-front" id="ab-cover-front">
                        <div class="ab-shine"></div>
                        <div class="ab-star-icon">
                            <svg viewBox="0 0 100 100" fill="none" stroke="#c9a227" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M50 0 L50 10 M50 90 L50 100 M0 50 L10 50 M90 50 L100 50 M15 15 L22 22 M78 78 L85 85 M15 85 L22 78 M78 22 L85 15" stroke-opacity="0.6" stroke-width="1.5" />
                                <circle cx="50" cy="50" r="42" stroke-width="0.5" stroke-dasharray="2 2" />
                                <circle cx="50" cy="50" r="38" stroke-width="1.2" />
                                <path d="M50 18 L78 68 L22 68 Z" stroke-opacity="0.9" />
                                <path d="M50 82 L22 32 L78 32 Z" stroke-opacity="0.9" />
                                <path d="M35 50 Q50 35 65 50 Q50 65 35 50 Z" fill="rgba(201,162,39,0.1)" stroke-width="1.5"/>
                                <circle cx="50" cy="50" r="6" fill="#c9a227" stroke="none" />
                                <circle cx="50" cy="50" r="2" fill="#fff" stroke="none" />
                                <circle cx="50" cy="50" r="14" stroke-opacity="0.5" stroke-dasharray="1 3"/>
                            </svg>
                        </div>
                        <div class="ab-cover-title-en">The Book<br>of Answers</div>
                        <div class="ab-cover-title-zh">${L('默念問題 · 輕觸揭示', 'Hold your question<br>Tap to open')}</div>
                    </div>
                    <div class="ab-cover-back"></div>
                </div>

                <div class="ab-cover-exterior-back"></div>

                <div class="ab-pages">
                    <div class="ab-pages-top"></div>
                    <div class="ab-pages-bottom"></div>
                    <div class="ab-pages-right"></div>
                    
                    <div class="ab-content-box" id="ab-content-box">
                        <div class="ab-answer-text" id="ab-text" aria-live="polite">...</div>
                    </div>
                </div>
            </div>
            
            <div class="ab-footer-bar">
                <div class="ab-hint" id="ab-hint">${L('點擊書本翻頁', 'Tap the book to reveal')}</div>
                <button type="button" class="ab-export-btn" id="ab-save-png" style="display:none;">${window.SafeUI.ico('download', 13)}<span>${L('存成靈感書籤 PNG', 'Save Bookmark PNG')}</span></button>
            </div>
        </div>
    `;

    // 4. 變數
    const abContainer = container.querySelector('#ab-container');
    const book = container.querySelector('#ab-book');
    const textEl = container.querySelector('#ab-text');
    const contentBox = container.querySelector('#ab-content-box');
    const questionInput = container.querySelector('#ab-question-input');
    const hintEl = container.querySelector('#ab-hint');
    const savePngBtn = container.querySelector('#ab-save-png');
    let lastIndex = -1;
    let currentPair = { zh: '', en: '' };

    // --- A. 視差懸浮 & 動態光照（限制最大傾角避免寬螢幕翻轉過度） ---
    const handleParallax = (clientX, clientY) => {
        if (book.classList.contains('is-open') || window.SafeFX?.prefersReducedMotion?.()) return;

        const x = clientX - window.innerWidth / 2;
        const y = clientY - window.innerHeight / 2;

        const rotateY = Math.max(-42, Math.min(42, x / 7));
        const rotateX = Math.max(-20, Math.min(20, -y / 16));

        book.style.setProperty('--rY', rotateY.toFixed(2) + 'deg');
        book.style.setProperty('--rX', rotateX.toFixed(2) + 'deg');

        const rect = book.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            const lightX = ((clientX - rect.left) / rect.width) * 100;
            const lightY = ((clientY - rect.top) / rect.height) * 100;
            book.style.setProperty('--light-x', lightX + '%');
            book.style.setProperty('--light-y', lightY + '%');
        }
    };

    abContainer.addEventListener('mousemove', (e) => {
        handleParallax(e.clientX, e.clientY);
    });
    abContainer.addEventListener('mouseleave', () => {
        if (book.classList.contains('is-open')) return;
        book.style.setProperty('--rY', '0deg');
        book.style.setProperty('--rX', '0deg');
    });

    abContainer.addEventListener('touchmove', (e) => {
        if (book.classList.contains('is-open') || (e.target && e.target.closest && (e.target.closest('.ab-prompt-row') || e.target.closest('.ab-footer-bar')))) return;
        e.preventDefault();
        if (e.touches.length > 0) {
            handleParallax(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });

    // --- B. 互動邏輯 ---
    const playFlipSound = (fast = false) => {
        playPaperTurn(fast);
    };

    const exportAnswerBookmark = () => {
        if (!window.SafeCanvasExport || !currentPair.zh) return;
        const cv = document.createElement('canvas');
        cv.width = 760; cv.height = 1040;
        const ctx = cv.getContext('2d');
        window.SafeCanvasExport.drawFramedCard(ctx, cv.width, cv.height, {
            bg: '#151B29', borderColor: '#C9A227', borderWidth: 4, inset: 34, doubleFrame: true, doughTheme: 'dive'
        });
        ctx.fillStyle = '#E8CF84';
        ctx.font = '700 22px "Cinzel", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('THE BOOK OF ANSWERS · SAFE SPACE', 380, 128);

        const qVal = (questionInput?.value || '').trim();
        if (qVal) {
            ctx.fillStyle = 'rgba(240, 223, 168, 0.78)';
            ctx.font = '500 21px "Zen Maru Gothic", sans-serif';
            const qLines = window.SafeCanvasExport.wrapLines(ctx, L(`「${qVal}」`, `"${qVal}"`), 560).slice(0, 2);
            qLines.forEach((ln, i) => ctx.fillText(ln, 380, 245 + i * 34));
        }

        ctx.fillStyle = '#FDFBF7';
        ctx.font = isEn() ? '700 34px "Cinzel", Georgia, serif' : '700 42px "Noto Serif TC", serif';
        const mainText = isEn() ? currentPair.en : currentPair.zh;
        const subText = isEn() ? currentPair.zh : currentPair.en;
        const mainLines = window.SafeCanvasExport.wrapLines(ctx, mainText, 540).slice(0, 4);
        const startY = 455 - ((mainLines.length - 1) * 54) / 2;
        mainLines.forEach((ln, i) => ctx.fillText(ln, 380, startY + i * 54));

        const subStartY = Math.max(600, startY + mainLines.length * 54 + 34);
        ctx.fillStyle = '#D4B66A';
        ctx.font = isEn() ? '500 23px "Noto Serif TC", serif' : '500 21px "Cinzel", Georgia, serif';
        const subLines = window.SafeCanvasExport.wrapLines(ctx, subText, 520).slice(0, 4);
        subLines.forEach((ln, i) => ctx.fillText(ln, 380, Math.min(820, subStartY + i * 34)));

        const d = new Date();
        ctx.fillStyle = 'rgba(232, 207, 132, 0.78)';
        ctx.font = '500 18px "Zen Maru Gothic", sans-serif';
        ctx.fillText(`${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`, 380, 916);

        window.SafeCanvasExport.savePNG(cv, `safe-space-answer-${Date.now()}.png`, { title: L('解答之書靈感書籤', 'Answer Book Bookmark') });
    };
    if (savePngBtn) savePngBtn.onclick = (e) => { e.stopPropagation(); exportAnswerBookmark(); };

    const toggleBook = () => {
        window.triggerHaptic?.(20);

        if (book.classList.contains('is-open')) {
            // --- 關書 ---
            book.classList.remove('is-open');
            book.setAttribute('aria-expanded', 'false');
            book.style.setProperty('--rY', '0deg');
            book.style.setProperty('--rX', '0deg');
            if (hintEl) hintEl.textContent = L('點擊書本翻頁', 'Tap the book to reveal');
            if (savePngBtn) savePngBtn.style.display = 'none';
            playFlipSound(true);

            clearTimeout(closeTimer);
            closeTimer = setTimeout(() => {
                if (!book.classList.contains('is-open')) {
                    contentBox.classList.remove('ab-text-reveal');
                    textEl.innerHTML = '...';
                }
            }, 1800);

        } else {
            // --- 開書（取消殘留的關書清空計時器，避免快速重開時文字變回 "..."） ---
            clearTimeout(closeTimer);
            closeTimer = null;
            playFlipSound(false);

            let randomIndex;
            if (ab_answers.length > 1) {
                do { randomIndex = Math.floor(Math.random() * ab_answers.length); } while (randomIndex === lastIndex);
            } else { randomIndex = 0; }
            lastIndex = randomIndex;

            contentBox.classList.remove('ab-text-reveal');
            void contentBox.offsetWidth;
            const rawAns = ab_answers[randomIndex];
            const m = rawAns.match(/^(.*?)<span class='ab-en'>(.*?)<\/span>/);
            currentPair = m ? { zh: m[1].trim(), en: m[2].trim() } : { zh: rawAns, en: rawAns };
            if (isEn()) {
                textEl.innerHTML = m ? `${m[2]}<span class='ab-en ab-sub-zh'>${m[1]}</span>` : rawAns;
            } else {
                textEl.innerHTML = rawAns;
            }
            contentBox.classList.add('ab-text-reveal');
            book.classList.add('is-open');
            book.setAttribute('aria-expanded', 'true');
            if (hintEl) hintEl.textContent = L('點擊書本即可闔上', 'Tap the book to close');
            if (savePngBtn) savePngBtn.style.display = 'inline-flex';
            if (!book.dataset.dewGiven) {
                book.dataset.dewGiven = '1';
                window.SafeSanctuary?.recordActivity({ featureId: 'answer_book', labelZh: '解答之書靈感揭示', labelEn: 'Book of Answers Reveal', dewdrops: 1, silent: true });
            }
        }
    };

    book.addEventListener('click', toggleBook);
    book.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleBook();
        }
    });

    window.currentFeatureBack = () => {
        if (book.classList.contains('is-open')) { toggleBook(); return true; }
        return false;
    };

    window.currentFeatureCleanup = () => {
        clearTimeout(closeTimer);
        closeTimer = null;
    };
};
