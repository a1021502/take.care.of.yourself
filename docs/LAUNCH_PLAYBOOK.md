# Safe Space 平安空間 — 商業發行與實機測試操作手冊（v4.5.0）

這份手冊整理了將 **Safe Space v4.5.0** 從「已完成的完整程式碼」推進到「正式收費上架（NT$290 買斷／機構授權）與諮商所合作」的 4 個具體實作步驟。

---

## 步驟一：5 分鐘部署零知識 E2EE 雲端同步後端（Cloudflare Workers + KV）

伺服器程式碼已位於 `server/e2ee-sync-worker.js`（內建定時比對權杖驗證、Payload 上限、HTTP `409 Conflict` 防跨裝置覆蓋鎖，且永遠只收存本機 AES-256-GCM 密文）。

> **Windows 開發者快捷指令**：專案已內建一鍵部署腳本 `server/deploy.ps1`，會自動建立 KV、更新 `wrangler.toml`、先部署 Worker 再寫入 `SYNC_TOKEN`（避免 Cloudflare 首次寫入 Secret 時出現 Error 10007）：
> ```powershell
> .\server\deploy.ps1
> ```

若採手動步驟部署（務必先 `wrangler deploy` 再執行 `wrangler secret put`）：

```bash
cd server
npm install -g wrangler
wrangler login
wrangler kv namespace create SAFE_VAULTS
# 複製 wrangler.toml.example -> wrangler.toml，貼上剛取得的 KV id
cp wrangler.toml.example wrangler.toml
# 1. 先首次部署 Worker（讓 Cloudflare 建立目標腳本）
wrangler deploy
# 2. 再設定伺服器存取權杖（建議設定；寫入後會自動生效）
wrangler secret put SYNC_TOKEN
```

部署完成後，將取得的 `https://safe-space-e2ee-sync.<你的子域>.workers.dev` 填入 App 內「設定 → 零知識加密雲端同步」，即可跨手機／平板安全加密同步。

---

## 步驟二：建立自有精選毛孩動圖 CDN（Cloudflare R2）

1. 準備 100–200 張經授權（CC0 / 自拍 / 合作攝影師）的高畫質毛孩照片（`.webp`）與短循環動圖（`.gif` / `.webp`），依物種資料夾放入 `assets/pet-cdn/<species>/`。
2. 上傳至 Cloudflare R2 Public Bucket（例如 `https://media.yourdomain.com/pets/`），或保留本機靜態路徑 `./assets/pet-cdn`。
3. 執行內建生成器自動產出 `js/data/animals-cdn-manifest.json`：
   ```bash
   node tools/build_pet_cdn_manifest.mjs --dir=./assets/pet-cdn --base-url=https://media.yourdomain.com/pets
   ```
   開啟毛孩療癒「安心精選模式」即可 100% 零離題秒開！

---

## 步驟三：使用 Capacitor 打包 iOS TestFlight 與 Google Play 內測

專案已備妥 `capacitor.config.json`（指向乾淨的 `./www` 建置目錄）、`tools/build_native_www.mjs`、`package.json`、`privacy.html` 與 `js/core/native-bridge.js`（自動接通 FaceID/指紋、未來信本地推播、iOS Haptics 與桌面小工具快照）。

```bash
# 1. 安裝 Capacitor 原生外掛相依
npm install

# 2. 產出乾淨的執行包至 ./www（自動排除 server/、docs/、tools/ 與單檔測試包）
npm run build:www

# 3. 首次初始化原生專案（僅需執行一次）
npx cap add ios
npx cap add android

# 4. 同步並開啟 Xcode / Android Studio（cap:ios 與 cap:android 會先自動重跑 build:www）
npm run cap:ios
npm run cap:android
```

上架前檢核：
- 在 iOS `Info.plist` 補上 `NSFaceIDUsageDescription`、`NSMicrophoneUsageDescription` 與 `NSPhotoLibraryAddUsageDescription`（完整文案見 `docs/STORE_LISTING_KIT.md`），並於商店後台填入部署後的 `privacy.html` 網址。
- 執行 `npm run validate`、`node server/test_worker.mjs` 與 `npm run qa:visual` 確認 0 語法錯、0 本地 404、0 水平溢出。

---

## 步驟四：發放機構團體授權碼與 14 天真實用戶盲測

使用內建 CLI 鑄造含 FNV Base-36 雙碼校驗的正式授權碼：

```bash
# 為合作心理諮商所產生 10 組團體授權碼
node tools/gen_license_code.mjs CLINIC 10

# 為大專院校心輔中心產生 20 組公益授權碼
node tools/gen_license_code.mjs CAMPUS 20

# 驗證任一授權碼是否合法
node tools/gen_license_code.mjs --verify CLINIC-XXXX-XXXX
```

### 14 天封測回饋追蹤重點（建議 15–30 位用戶 + 2–3 位心理師）
1. **第 1 天印象**：是否不用看說明就知道情緒緊繃時要點哪裡？（驗證 1 秒導流成效）
2. **第 7 天留存**：最常重複點開的前 3 個角落是哪幾個？麵糰短箋是否帶來溫暖陪伴感？
3. **第 14 天付費意願訪談（Van Westendorp 問法）**：「如果這套工具買斷一次永久使用（免訂閱、不追蹤、含諮商整理單），你覺得多少錢『超值』？多少錢『合理』？多少錢『太貴』？」
