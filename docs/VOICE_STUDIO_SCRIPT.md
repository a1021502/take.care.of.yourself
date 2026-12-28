# Safe Space 平安空間 — 真人溫柔語音包錄音棚腳本（v4.5.0）

> [!NOTE]
> 本腳本直接對應 [voice-pack-manifest.json](../js/data/voice-pack-manifest.json) 與 [audio.js](../js/core/audio.js) 第二層載入器，並可直接使用內建瀏覽器錄音棚 [voice-pack-recorder.html](../tools/voice-pack-recorder.html) 逐軌錄製、試聽與一鍵匯出設定檔。將音檔放入 `assets/audio/voice/zh-TW/` 與 `assets/audio/voice/en/` 並於 `voice-pack-manifest.json` 填入檔名，**無需修改任何一行程式碼**即可全站啟用（播報時會自動將背景音樂柔降 35%）。

---

## 一、錄音規格建議（高CP值小巧清晰）
- **語氣指導**：像坐在溫暖微光茶室裡陪伴好朋友——吐字輕柔、略帶氣音、尾音自然放下，**避免廣播腔、推銷腔或急促節奏**。
- **格式與音量**：單聲道（Mono）、`44.1 kHz`，**優先推薦 `.m4a`（AAC 96 kbps，iOS Safari 與 Android Chrome 全平台原生相容）**，亦支援 `.mp3`（96–128 kbps）；若以 Chrome 錄音棚錄得 `.webm`，可使用工具頁內附之 `ffmpeg` 指令批次轉成 `.m4a`。目標響度 `-16 LUFS`，前後保留約 `0.08s` 靜音防爆音。
- **總容量預估**：雙語共 36 軌（每語系 18 軌：6 句呼吸階段引導 + 1–12 秒倒數）全數錄完合計約 **700 KB – 1.2 MB**，非常適合包進原生 App 或離線快取。

---

## 二、錄音清單（每語系 18 軌，繁體中文 `zh-TW` / 英文 `en` 共 36 軌）

| 檔名鍵值 (`key`) | 建議檔名 | 繁體中文台詞（溫柔緩慢） | English Script (Warm & Unhurried) | 建議時長 |
| :--- | :--- | :--- | :--- | :-: |
| `inhale` | `inhale.m4a` | 「輕輕地……吸氣」 | "Gently… breathe in." | 1.4s |
| `inhale2` | `inhale2.m4a` | 「再輕輕補吸一口」 | "One more gentle top-up breath." | 1.4s |
| `hold` | `hold.m4a` | 「柔和地停留一下」 | "Hold softly." | 1.3s |
| `exhale` | `exhale.m4a` | 「慢慢地……長長吐氣」 | "Slowly… let it all out." | 1.8s |
| `rest` | `rest.m4a` | 「微微放鬆」 | "Soft pause." | 1.1s |
| `done` | `done.m4a` | 「這輪呼吸完成了，謝謝你好好照顧自己。」 | "Well done. Thank you for taking this gentle pause." | 3.2s |
| `n1` | `n1.m4a` | 「一」 | "One." | 0.6s |
| `n2` | `n2.m4a` | 「二」 | "Two." | 0.6s |
| `n3` | `n3.m4a` | 「三」 | "Three." | 0.6s |
| `n4` | `n4.m4a` | 「四」 | "Four." | 0.6s |
| `n5` | `n5.m4a` | 「五」 | "Five." | 0.6s |
| `n6` | `n6.m4a` | 「六」 | "Six." | 0.6s |
| `n7` | `n7.m4a` | 「七」 | "Seven." | 0.6s |
| `n8` | `n8.m4a` | 「八」 | "Eight." | 0.6s |
| `n9` | `n9.m4a` | 「九」 | "Nine." | 0.6s |
| `n10` | `n10.m4a` | 「十」 | "Ten." | 0.6s |
| `n11` | `n11.m4a` | 「十一」 | "Eleven." | 0.7s |
| `n12` | `n12.m4a` | 「十二」 | "Twelve." | 0.7s |

---

## 三、零程式碼接線步驟
1. 在瀏覽器開啟 `tools/voice-pack-recorder.html` 逐句錄製，或以外部錄音設備錄製後放入：
   - `assets/audio/voice/zh-TW/inhale.m4a` ... `n12.m4a`
   - `assets/audio/voice/en/inhale.m4a` ... `n12.m4a`
2. 開啟 `js/data/voice-pack-manifest.json`（或直接覆蓋錄音棚匯出的設定檔），將 `clips["zh-TW"]` 與 `clips["en"]` 填入對應檔名：
   ```json
   "clips": {
     "zh-TW": { "inhale": "inhale.m4a", "inhale2": "inhale2.m4a", "hold": "hold.m4a", "exhale": "exhale.m4a", "rest": "rest.m4a", "done": "done.m4a" },
     "en": { "inhale": "inhale.m4a", "inhale2": "inhale2.m4a", "hold": "hold.m4a", "exhale": "exhale.m4a", "rest": "rest.m4a", "done": "done.m4a" }
   }
   ```
3. 執行 `npm run validate` 確認無誤即可上線！使用者同時仍可在 App 內的「語音棚」錄製或匯入自己的聲音覆蓋任一段引導。
