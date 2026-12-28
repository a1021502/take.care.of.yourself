# Safe Space 平安空間 — GitHub Pages 部署與上線檢核（v4.4）

本指南適用於將 **Safe Space v4.4** 透過 GitHub Pages（或 Cloudflare Pages）發布為公開 HTTPS 網站與可離線安裝的手機 PWA。

## 1. 確認發佈目錄結構

請確保發佈分支（例如 `main`）的根目錄直接包含下列核心檔案與資料夾（請勿把專案外層再包一層子資料夾）：

```text
YOUR-REPOSITORY/
├─ .github/workflows/ci.yml
├─ index.html
├─ landing.html
├─ privacy.html
├─ manifest.webmanifest
├─ sw.js
├─ css/
│  ├─ core.css
│  ├─ layout.css
│  ├─ overlays.css
│  ├─ print.css
│  └─ features/         # 14 支按需懶載入樣式表
├─ js/
│  ├─ app.js
│  ├─ core/             # 核心模組（storage, router, sanctuary-hub, privacy-lock 等）
│  ├─ data/             # JSON 題庫與雙語詞庫（zh-TW.json / en.json）
│  └─ features/         # 14 支按需懶載入功能模組與子模組
├─ images/
│  ├─ icon-dough.svg / icon-192.png / icon-512.png
│  ├─ animals/          # 離線毛孩照片
│  └─ tarot/            # 78 張塔羅牌圖檔
└─ tools/
   └─ validate.mjs
```

> 根目錄已內建 `.gitignore`，會自動忽略 `node_modules/`、`www/`、`server/wrangler.toml` 與本機測試暫存檔，避免不慎提交敏感設定或建置產物。

## 2. 推送前在本機跑完 CI 檢核

```powershell
node tools/validate.mjs
node server/test_worker.mjs
node tools/build_native_www.mjs
node tools/visual_qa.mjs
```

推送至 `main` 後，`.github/workflows/ci.yml` 也會在雲端自動重跑以上全部驗證。

## 3. 開啟 GitHub Pages

1. 進入 GitHub repository 的 `Settings` → `Pages`。
2. `Build and deployment` → `Source` 選擇 `Deploy from a branch`。
3. 設定 `Branch: main`、`Folder: /(root)`，點選 `Save`。
4. 等待 GitHub Pages 建置完成後，開啟 `https://<你的帳號>.github.io/<repository>/`。

## 4. 上線後實機檢核清單

1. **啟動與首頁**：確認首頁 4 顆即時導流按鈕、6 顆心情鈕與 14 張功能卡正常顯示，手機寬度下無水平捲動。
2. **懶載入與離線 PWA**：點開數間角落（特別是塔羅指引洗牌展開、呼吸練習、自我照顧卡），確認無 404，並測試加入手機主畫面後離線開啟。
3. **隱私密碼鎖與緊急 SOS**：設定 4 碼 PIN 鎖定後，點選無密碼緊急 SOS，確認僅顯示即時安頓與呼吸工具（不外洩個人聯絡人與暖心信件）。
4. **雙語與深淺模式**：在設定切換繁中／英文、淺色／暖深夜模式、字級縮放與「情緒安全房間管理」，確認排版清晰不裁切。
5. **宣傳頁與隱私頁**：確認 `./landing.html` 與 `./privacy.html` 連結皆可正常開啟且符合深淺主題。

## 5. 常見排障

- **畫面沒有樣式或按鈕無反應**：GitHub Pages 區分大小寫，請以瀏覽器 DevTools Network 確認 `./css/core.css`、`./css/layout.css`、`./css/overlays.css`、`./js/app.js` 與 `./js/data/*.json` 皆回傳 HTTP `200`。
- **更新後手機還看到舊版**：因啟用 Service Worker 離線快取，重新整理兩次或關閉所有分頁重開即可載入新版本（每次版本更新請同步遞增 `sw.js` 中的 `CACHE_NAME`）。
