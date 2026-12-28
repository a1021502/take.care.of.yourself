# Safe Space 平安空間（v4.5.0 模組化離線 PWA + 跨平台原生封裝版）

零前端打包依賴（Zero-Build）、純原生 HTML / CSS / JavaScript 打造的本機優先自我照顧溫室，支援 GitHub Pages / Cloudflare Pages 靜態部署、手機離線 PWA 安裝、Capacitor 原生封裝（`www/`）、Cloudflare Workers 零知識 AES-256-GCM 雲端同步與 GitHub Actions 全自動品質驗證。

## 核心特色

- **14 間零雷同自我照顧角落**：涵蓋正統 DBT 39 技自我照顧卡（含完整 `FAST-F` 保持公平）、78 張雙語塔羅指引、解答之書、療癒八音盒金句、5 條敘事心靈深潛問句、24+ 位笑友茶樓配對聊天室、12 物種毛孩療癒館與麵糰養成館、120 種微行動生態瓶、潮汐呼吸與語音棚、6 合 1 紓壓機關箱、情緒藝術白板、ACT 念頭輸送帶、三層煩惱託管罐與 1 秒直達安全網 SOS。
- **本機隱私與安全架構**：100% 本機 `localStorage` 優先、零第三方分析追蹤、PBKDF2-SHA256 隱私密碼鎖（含失敗指數退避鎖定與安全隔離的無密碼 SOS 沙盒）、零知識 AES-256-GCM 跨裝置加密同步（含 per-vault 持有權金鑰與樂觀併發控制 `409 Conflict`）。
- **個人化洞見與諮商前整理**：跨週「心情 × 活動 × 舒緩度」配對洞察、週節奏變化、1 分鐘諮商前重點 Markdown / 列印 PDF 整理單，以及「情緒安全房間管理」（可隱藏不想看到的單一房間，急難 SOS 永不隱藏）。
- **無障礙與多語系品質**：完整繁體中文／英文雙語介面（`zh-TW.json` / `en.json`）、WCAG 2.2 AA 明暗對比度、焦點堆疊鎖定（Focus Trap Stack）、`prefers-reduced-motion` 省電降動效，以及全倉零彩色 Emoji（全手繪 SVG）。

## 專案目錄結構

```text
safe-space/
├─ .github/workflows/ci.yml      # GitHub Actions CI（驗證、Worker 測試、www 建置、行動裝置視覺 QA）
├─ index.html                    # 主應用程式（嚴格零 inline style / script / onclick）
├─ landing.html                  # 雙語產品介紹頁（支援明暗自動切換）
├─ privacy.html                  # 隱私權政策、網路邊界與非醫療聲明
├─ manifest.webmanifest / sw.js  # PWA 清單與離線 Service Worker（支援 iOS Range 206 音訊）
├─ capacitor.config.json         # Capacitor 原生 App 組態（指向 ./www）
├─ css/
│  ├─ core.css / layout.css / overlays.css / print.css
│  └─ features/                  # 14 支嚴格作用域隔離功能樣式表（按需懶載入）
├─ js/
│  ├─ app.js                     # 首頁導流、搜尋、隱藏房間過濾、設定與 PWA 註冊
│  ├─ core/                      # storage / data-loader / i18n / state / feature-registry /
│  │                             # native-bridge / audio / motion-fx / canvas-export / onboarding /
│  │                             # pet / router / sanctuary-hub / privacy-lock / cloud-sync / membership
│  ├─ data/                      # 11 份外部化 JSON 題庫 + locales/zh-TW.json & en.json
│  └─ features/                  # 14 支主功能模組 + jokes / clicker / animals 子模組
├─ server/
│  ├─ package.json               # 宣告 ESM 模組模式以消除 Node 警告
│  ├─ e2ee-sync-worker.js        # Cloudflare Workers + KV 零知識密文同步伺服器（強制 X-Vault-Key 驗證與密鑰輪替）
│  ├─ test_worker.mjs            # 15 項 Worker 安全、金鑰輪替與併發整合測試
│  └─ deploy.ps1                 # Windows 一鍵部署腳本
├─ tools/
│  ├─ validate.mjs               # 語法、JSON Schema、CSS 隔離、零 Emoji 與資產完整性檢查
│  ├─ visual_qa.mjs              # 無頭行動裝置視覺回歸 QA（390px/360px、122% 字級、塔羅洗牌 E2E、privacy.html 明暗）
│  ├─ build_native_www.mjs       # 產生乾淨的 Capacitor ./www 執行包
│  ├─ build_standalone.mjs       # 產生單檔離線整合版 safe-space-standalone.html
│  ├─ build_pet_cdn_manifest.mjs # 毛孩圖庫清單產生器
│  ├─ gen_license_code.mjs       # 團體授權碼工具
│  └─ voice-pack-recorder.html   # 瀏覽器真人呼吸引導語音錄音棚
└─ docs/                         # 上架手冊、語音錄製腳本與診所合作簡介
```

## 本地開發與完整測試

```powershell
# 啟動本地靜態伺服器
python -m http.server 8000

# 1. 靜態結構、語法、JSON Schema 與零 Emoji 驗證
node tools/validate.mjs

# 2. Cloudflare Worker 零知識同步安全測試
node server/test_worker.mjs

# 3. 建置乾淨的 Capacitor ./www 執行包
node tools/build_native_www.mjs

# 4. 真實無頭行動裝置視覺回歸 QA（390px / 360px / 122% 字級 / 雙語明暗 / 塔羅洗牌）
node tools/visual_qa.mjs
```

## 靜態部署

保留 `index.html`、`landing.html`、`privacy.html`、`manifest.webmanifest`、`sw.js`、`css/`、`js/`、`images/` 於發佈根目錄，所有資源均使用 `./` 相對路徑，可直接部署至 GitHub Pages 或 Cloudflare Pages。詳細上架步驟請見 [GITHUB_SETUP.md](./GITHUB_SETUP.md) 與 [docs/LAUNCH_PLAYBOOK.md](./docs/LAUNCH_PLAYBOOK.md)。
