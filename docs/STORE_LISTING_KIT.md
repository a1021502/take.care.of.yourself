# Safe Space 平安空間 — App Store & Google Play 上架素材與審查備忘包

> 本文件提供 Apple App Store Connect 與 Google Play Console 可直接貼上的雙語上架文案、隱私標籤（Privacy Nutrition Label / Data Safety）、權限說明文案（`Info.plist`）、截圖分鏡與審查說明（App Review Notes）。
> 上架前請確認已透過 `npm run build:www` 與 `npm run cap:sync` 同步乾淨的 `./www` 執行包至 `ios/` 與 `android/`，並檢查 `capacitor.config.json` 與正式部署之 `privacy.html` 隱私權政策網址。

---

## 1. 繁體中文上架文案（zh-TW — App Store / Google Play 主要語系）

### App 名稱（30 字元上限）
- **Apple App Store (zh-Hant)**：`平安空間 — 溫柔自我照顧與呼吸練習`（17 字）
- **Google Play (zh-TW)**：`平安空間 Safe Space：自我照顧與療癒角落`（27 字）

### 副標題 / 簡短說明
- **Apple Subtitle（30 字元上限）**：`離線情緒急救、DBT 自我照顧卡與呼吸引導`（20 字）
- **Google Play Short Description（80 字元上限）**：`為焦慮與疲憊打造的零廣告離線療癒角落：1 秒接地急救、語音呼吸、DBT 自我照顧卡、解壓小物與麵糰夥伴，所有心事只留在你的手機。`（65 字）

### 宣傳文字（Apple Promotional Text，170 字元上限，免審核可隨時更新）
```
喘不過氣的時候，不需要先註冊、也不必看廣告。打開平安空間，1 秒進入呼吸引導、接地練習或 DBT 自我照顧卡；全新支援字體無障礙放大、溫柔語音引導與端對端加密備份，讓心事安全留在你身邊。
```

### 完整介紹（App Store & Google Play Description）
```
在焦慮湧上、思緒打結、或深夜怎麼也睡不著的時候，你值得一個沒有通知轟炸、沒有演算法推播、也不會要求你先辦帳號的安靜角落。

「平安空間 Safe Space」是一款以「零追蹤、全離線、高溫暖度」為核心理念打造的自我照顧工具箱。從打開畫面的第一秒開始，一隻安靜的白色麵糰精靈就會陪在你身邊，陪你把此刻的情緒慢慢安放下來。

【打開即用的 1 秒情緒急救】
- 首頁內建「急需穩定」1 秒快速分流列：胸口緊・先呼吸、思緒忙・輸送帶、放一邊・煩惱罐、想被陪・找麵糰，點一下直達對應工具。
- 內建一鍵 1925 安心專線、1980 張老師、1995 生命線與 988（英文）緊急資源入口，不藏在深層選單裡。

【14 座溫柔互動房間】
1. 呼吸練習與語音引導：4-7-8、方塊呼吸、嘆息呼吸等多種節奏，支援真人語音包與自錄親人/個人語音，搭配自動閃避的背景白噪音。
2. DBT 自我照顧卡：忠實整理辯證行為治療（DBT）日常正念、痛苦耐受、情緒調節與人際效能練習，支援互動翻牌、筆記收藏與實體卡片感操作。
3. 5-4-3-2-1 接地引導與思緒航線：依情緒主題切換沉浸視覺場景，陪你一步步回到當下。
4. 煩惱請出門：把卡在腦海的念頭外化成可挑選或手繪的小怪獸，溫柔送走它。
5. 念頭輸送帶與煩惱寄放盒：把反覆打轉的念頭放上輸送帶目送離開，或封存到未來的某個時間。
6. 給未來的信：寫給未來自己的悄悄話，可排程本機提醒通知，在約定的那天送回手中。
7. 觸覺舒壓小物屋：溫潤色系的舒壓泡泡、多口味 Q 麵糰、靜心枯山水與磁力珠，讓不安的手指有地方放。
8. 情緒塗鴉與色彩釋放：不評價好壞的自由畫布，把說不出口的感受畫成線條與色塊。
9. 毛孩療癒與麵糰養成館：療癒毛孩相冊加上陪伴式麵糰精靈養成，慢慢長出獨一無二的日常陪伴。
10. 微小行動與玻璃瓶花園：記錄每一個微小卻值得肯定的自我照顧行動，在全螢幕玻璃瓶裡收集植物與擺飾。
11. 療癒八音盒金句、笑話急轉彎、塔羅心靈圖書館與解答之書：在不想講大道理的日子，給你一點輕鬆與微笑。

【為隱私與長久使用而設計】
- 100% 本機優先（Local-First）：所有日記、塗鴉、錄音、給未來的信與情緒記錄都只存在你的裝置裡，不需登入帳號、無追蹤器、無廣告。
- 隱私鎖保護：支援 4 位數 PIN 碼與生物辨識（Face ID / Touch ID）上鎖。
- 加密時光膠囊備份（.safebox）：透過瀏覽器原生 WebCrypto AES-256-GCM 密碼加密，完整打包照片、塗鴉與錄音，換手機也能無痛帶走。
- 專業友善與無障礙：支援 100% / 112% / 122% 閱讀字體放大、深夜暗色模式、減少動態效果（Reduced Motion），並支援心理諮商所與大專院校心輔中心公益授權碼啟用。

【重要提醒】
平安空間是一款日常自我照顧與情緒舒緩輔助工具，並非醫療器材，亦無法取代專業醫師或心理師的診斷與治療。若您正處於急性危機或有自傷念頭，請立即點擊畫面中的緊急求助按鈕或撥打 1925（台灣安心專線）。
```

### 關鍵字（Apple Keywords — 100 字元上限，半形逗號分隔無空白）
```
自我照顧,焦慮,呼吸練習,DBT,正念,情緒日記,紓壓,失眠,助眠,心理健康,冥想,接地練習,減壓小物,諮商,療癒,離線日記,白噪音,情緒紀錄
```
（約 75 字元）

---

## 2. English Store Listing Copy (en-US — Secondary / Global Locale)

### App Name (30 chars max)
- **Apple App Store (en-US)**: `Safe Space: Calm & DBT Tools` (28 chars)
- **Google Play (en-US)**: `Safe Space: Calm & DBT` (22 chars)

### Subtitle / Short Description
- **Apple Subtitle (30 chars max)**: `Offline Self-Care & Breathing` (29 chars)
- **Google Play Short Description (80 chars max)**: `A calm, ad-free offline sanctuary for anxiety relief, breathing, DBT & journaling.` (82 -> trim to 79 chars):
  `Ad-free offline sanctuary for anxiety relief, guided breathing, DBT & self-care.` (80 chars)

### Promotional Text (Apple — 170 chars max)
```
When anxiety spikes, you should not have to sign up or watch an ad. Open Safe Space for 1-tap grounding, guided breathing, DBT cards, and tactile calm — 100% private.
```

### Full Description (en-US)
```
When anxiety feels overwhelming, thoughts will not slow down, or 2 AM feels too quiet, you deserve a calm corner with no accounts, no ads, no trackers, and no pushy streaks.

Safe Space is a local-first, bilingual self-care sanctuary designed with clinical warmth and handcrafted visuals. A quiet little dough spirit greets you from the first tap and stays beside you across 14 gentle, interactive rooms.

1-SECOND GROUNDING WHEN IT MATTERS MOST
- Instant Home Triage Strip: jump straight to guided breathing, Thought Conveyor, Worry Jar, or your Dough companion in one tap.
- Always-reachable crisis support links (988 Lifeline / 1925 Taiwan Helpline) with zero buried menus.

14 INTERACTIVE SELF-CARE ROOMS
- Guided Breathing & Voice Studio: 4-7-8, box breathing, and physiological sigh with optional calm voice countdowns, custom voice recording, and auto-ducking ambient soundscapes.
- DBT Self-Care Skill Cards: faithful everyday practice cards for Mindfulness, Distress Tolerance, Emotion Regulation, and Interpersonal Effectiveness.
- Grounding & Thought Voyages: themed visual journeys that guide racing thoughts back to the present.
- Worry Externalizer & Conveyor Belt: shape worries into harmless hand-drawn doodles or send looping thoughts down a gentle conveyor belt.
- Letters to Your Future Self: seal notes with scheduled local notifications for days ahead.
- Tactile Calm Toys: warm-toned pop bubbles, kneadable dough, zen sand garden, and magnetic marbles for restless hands.
- Freehand Mood Canvas, Tiny-Steps Terrarium, Pet Sanctuary & Dough Nursery, Music-Box Quotes, Joke Buddies, Tarot Reflection & Book of Answers.

PRIVATE BY ARCHITECTURE
- 100% Offline & Local-First: every journal entry, drawing, and voice note stays on your device. Zero ads, zero analytics, zero mandatory cloud accounts.
- App Lock: protect your sanctuary with a PIN or Face ID / Touch ID.
- Encrypted Backup (.safebox): AES-256-GCM password-encrypted backups keep your full media safe when switching phones.
- Accessible & Clinic-Friendly: 100% / 112% / 122% readable font scaling, warm dark mode, reduced-motion support, and offline supporter/clinic redemption codes.

DISCLAIMER
Safe Space is a general wellness and self-care companion, not a medical device, and does not provide clinical diagnosis or emergency medical treatment. If you are in crisis, please call 988 (US/Canada), 1925 (Taiwan), or your local emergency number.
```

### Keywords (Apple en-US — 100 chars max)
```
anxiety,breathing,dbt,self care,grounding,calm,mindfulness,journal,offline,stress relief,relax,sleep
```
(100 chars exact)

---

## 3. 分類、分級與隱私標籤設定（Metadata & Privacy）

| 欄位 | Apple App Store Connect | Google Play Console |
|---|---|---|
| 主要分類 Primary Category | Health & Fitness（健康與健身） | Health & Fitness（健康與健身） |
| 次要分類 Secondary Category | Lifestyle（生活風格） | — |
| 年齡分級 Age Rating | `4+`（無暴力、無賭博、無不當內容） | `Everyone / 適合所有人`（IARC 問卷全否） |
| 隱私標籤 Privacy Label | **Data Not Collected（未收集任何資料）** | **No data collected / No data shared** |
| 隱私權政策網址 Privacy Policy URL | 填入部署後的 `https://<你的網域>/privacy.html?lang=en`（專案根目錄已內建雙語 `privacy.html`） | 填入部署後的 `https://<你的網域>/privacy.html` |
| 帳號刪除政策 Account Deletion | 不適用（無帳號註冊系統） | 勾選「App 不提供建立帳號功能」 |
| 健康聲明 Health Apps Declaration | — | 勾選「心理健康與行為健康 — 一般幸福感與自我管理輔助（非醫療診斷）」 |
| 內購 / 授權說明 | 若上架階段採「買斷付費 App（Paid App）」或「Apple IAP」，依實際定價設定；初期建議先採單次付費買斷或免費下載 + App Store IAP（備註：App Store 審查準則 3.1.1 規定數位功能解鎖須走 Apple IAP，機構線下公益配發碼須確認符合 Reader / Enterprise 或改以全功能免費下載 + IAP 贊助模式） | 同上，若使用 Google Play Billing 需串接正式 IAP SDK |

> **商店合規重要提示（上架前必讀）**：
> `js/core/membership.js` 中的序號驗證機制在 PWA / 網頁版與機構直接配發情境可自由運作；但若提交至 **Apple App Store**，依據 App Store Review Guidelines 3.1.1，iOS App 內不可將「外部購買的付費序號」作為解鎖數位功能的唯一付費入口。
> 建議上架策略（二選一）：
> 1. **最穩健首發策略**：App Store / Google Play 版本採用 **全功能核心免費 + 原生 IAP（或直接定價 NT$290 買斷 App）**，並在設定頁保留「機構／校園公益序號」僅用於非營利／心理諮商所免費合作方案（不導流外部付費網頁）。
> 2. **PWA 先行策略**：先透過自有網域 PWA + `landing.html` 與 15–20 位盲測者及 2–3 間合作諮商所完成驗證，再將確認後的定價接入 Capacitor 原生 IAP 後提交雙商店。

---

## 4. iOS `Info.plist` 與 Android 權限用途文案

在執行 `npx cap add ios` 後，請於 `ios/App/App/Info.plist` 加入以下用途說明字串（未填寫將被 App Store 自動退件）：

```xml
<key>NSFaceIDUsageDescription</key>
<string>用於解鎖您的平安空間隱私鎖，保護本機日記與情緒紀錄不被他人瀏覽。 / Used to unlock your Safe Space privacy lock and keep your local journal private.</string>

<key>NSMicrophoneUsageDescription</key>
<string>僅在您主動使用「呼吸語音錄製」功能錄製個人或親友引導語音時使用，錄音檔僅儲存於您的裝置本機，絕不上傳。 / Used only when you choose to record custom breathing voice cues, stored strictly on your device.</string>

<key>NSPhotoLibraryAddUsageDescription</key>
<string>用於將您製作的療癒金句書籤、情緒塗鴉或玻璃瓶明信片儲存至手機相簿。 / Used to save your healing quote cards, mood drawings, and terrarium postcards to your photo library.</string>

<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

> 關於 `ITSAppUsesNonExemptEncryption`：本應用僅使用系統內建標準 HTTPS / WebCrypto 進行個人資料保護備份，通常符合 Apple 加密豁免項目（確認填寫出口合規聲明時選擇「僅限標準加密演算法用於個人資料保護」）。

---

## 5. 商店截圖 6 連拍分鏡腳本（iPhone 6.9" 1320x2868 & Android 1080x1920）

| 張數 | 畫面來源 | 上方主標題（zh-TW） | 上方主標題（en-US） | 強調重點 |
|---|---|---|---|---|
| 1 | 首頁＋1 秒接地分流列＋麵糰夥伴 | 喘不過氣時，1 秒找到你的安靜角落 | Calm in One Tap, Zero Accounts | 首屏溫度、極簡無壓迫感 |
| 2 | 呼吸練習（4-7-8 展開＋語音引導列） | 跟著溫柔語音，把呼吸慢慢放慢 | Guided Breathing & Gentle Voice | 麵糰同步呼吸動畫、語音倒數 |
| 3 | DBT 自我照顧卡（金色光粒展開） | 把 DBT 自我照顧技巧，變成隨手卡片 | Everyday DBT Self-Care Cards | 專業可信度、溫潤手繪質感 |
| 4 | 舒壓小物屋（Q 麵糰／枯山水） | 讓焦慮的手指，有一個溫柔去處 | Tactile Calm for Restless Hands | 差異化互動趣味與細膩畫風 |
| 5 | 微小行動玻璃瓶（全螢幕花園） | 每個微小的努力，都值得被種下來 | Grow Your Tiny-Steps Terrarium | 長期回訪與正向累積感 |
| 6 | 設定與隱私鎖＋加密備份頁面 | 你的心事，只留在你自己的手機裡 | 100% Offline & AES-256 Encrypted | 隱私護城河、暗色模式、字體放大 |

---

## 6. Apple App Review & Google Play 審查員備忘錄（App Review Notes）

可直接複製貼上至 App Store Connect 的「App Review Information -> Notes」欄位：

```text
Dear App Review Team,

Thank you for reviewing Safe Space (平安空間). Here are a few helpful notes for testing:

1. No Account Required (100% Local-First):
   Safe Space works completely offline with no sign-up or login required. All user entries, drawings, and optional voice recordings are stored strictly on-device (IndexedDB / localStorage).

2. Wellness & Non-Medical Scope:
   Safe Space is a general wellness and self-care reflection tool inspired by everyday mindfulness and DBT psychoeducation. It is not a medical device and does not diagnose, treat, or replace professional healthcare. Built-in crisis helpline links (988 in English mode, 1925/1980/1995 in Traditional Chinese mode) are always accessible from the top-level emergency menu.

3. Permissions Used Only on Explicit User Action:
   - Microphone: Only requested if the user opens Breathing -> Voice Studio -> Record Custom Voice.
   - Face ID / Touch ID: Only requested if the user explicitly enables Privacy Lock in Settings.
   - Local Notifications: Only scheduled if the user creates a Future Letter with a scheduled reminder date.

4. Bilingual Testing:
   You can switch between Traditional Chinese (zh-TW) and English (en) anytime via Settings -> Language.

5. Optional Institutional/Demo Verification Code (if testing Settings -> Supporter/Clinic Code):
   Demo test code: CLINIC-WARM-2026 (unlocks institutional sanctuary badge offline; no external payment links or web checkout flows exist inside the iOS app).

Please feel free to reach out if you need any additional information.
```
