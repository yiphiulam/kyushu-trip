# 北九州 10 天 9 夜｜互動行程手冊（Kyushu Trip）

🌐 **線上公開網頁（Netlify，已上線）**：https://yiphiulam-kyushu-trip.netlify.app  
🌐 **Netlify（已上線可直接分享給旅伴）：https://yiphiulam-kyushu-trip.netlify.app
📦 **GitHub 專案頁面**：https://github.com/yiphiulam/kyushu-trip  
📄 **備用連結（GitHub Pages）**：https://yiphiulam.github.io/kyushu-trip/

本專案為「北九州 10 天 9 夜（2027/1/4–1/13｜4 位成人）」打造的行動裝置優先（Mobile-First）互動行程手冊，從行程試算表產出脫敏後的單一自包含靜態網頁，並整合互動路線地圖、行程行事曆提醒匯出、旅伴許願池與伴手禮採買清單。

## 主要功能

- **🗺 全部 10 天＋1/6 櫻島備案互動動畫地圖（Leaflet）**
  - 內建全部 10 天（1/4–1/13）與 **1/6 鹿兒島＋櫻島備案** 的路線標記與經緯度（已透過日本國土地理院門牌與反向地理編碼驗證）。
  - 支援 **▶ 播放當日路線**（平滑 `flyTo` 巡航、脈衝高亮標記與資訊氣泡）、**上一站／下一站**、**Google 地圖導航**、**日期下拉切換**，以及三種免費免 API Key 的日本國土地理院底圖（日本淡色／日本標準／衛星實景）。
  - **雙向連動**：電腦版左右 50/50 雙欄（Split View）下，點擊地圖標記或自動播放時左側行程卡片自動捲動至中央並金黃高亮；點擊左側行程卡片則平滑飛往右側地圖對應點位。
- **📱 行動裝置優先響應式設計**
  - 電腦版（`>= 1024px`）採用精簡單行頂部導覽列與左右雙欄版面；手機版（`< 1024px`）提供底部固定導覽列、單行橫向日期膠囊、可摺疊「住宿 & 行李」摘要，以及右下角懸浮 **🗺 地圖 ↔ 📋 列表** 全螢幕切換按鈕。
  - 緊湊型時間軸（Compact Timeline）搭配 `44×44px` 好按圖示按鈕與單行可點擊步行／自駕導航連接線。
- **📅 行程時間提醒匯出（`.ics` 行事曆）**
  - 支援匯出單日、1/6 櫻島備案或全部 10 天為標準 RFC 5545 `.ics` 檔（固定日本時區 `Asia/Tokyo` UTC+9），每筆行程自動附上開始前 15 分鐘通知（`VALARM -PT15M`）與 Google 地圖連結，可直接匯入 iPhone 行事曆與 Google 日曆。
- **✨ 旅伴許願池 & 🛍 伴手禮快速新增**
  - 支援於網頁直接新增想去的景點／美食（自動定位並顯示紫色星號 `★` 於地圖）以及採買品項（即時重算日圓／台幣總額並保存於 `localStorage`）。
  - 附帶 [work/google_apps_script.gs](work/google_apps_script.gs)，部署為 Google Apps Script Web App 後即可多人即時寫入並同步至 Google 試算表。

## 專案結構

```text
.
├── .github/workflows/pages.yml   # GitHub Actions 自動部署 outputs/web 至 GitHub Pages
├── netlify.toml                  # Netlify 部署設定（publish = "outputs/web"）
├── AGENTS.md                     # 專案協作規範與工作流程說明
├── README.md                     # 專案說明與公開網頁連結
├── outputs/
│   ├── 行前與行李清單.md          # 行前準備與行李檢查清單
│   └── web/
│       ├── index.html            # 脫敏後的單一自包含互動行程手冊網頁
│       └── .nojekyll             # 停用 GitHub Pages 的 Jekyll 處理
└── work/
    ├── build_trip.mjs            # 行程 Excel 建置主腳本
    ├── build_web.py              # 讀取 Excel、執行脫敏檢查並產出靜態網頁
    ├── web_template.html         # 互動網頁版型（Leaflet 地圖、時間軸、.ics、許願與採買）
    ├── places.json               # 地點與景點資料
    ├── google_apps_script.gs     # Google 試算表雙向同步用 Apps Script 後端程式碼
    └── publish_gh_pages.bat      # Windows 一鍵產出並推送至 GitHub Pages 的腳本
```

## 隱私與檔案保護

- 原始 Excel（`outputs/*.xlsx`、`work/*.xlsx`）與 PDF 等敏感財務檔案已列入 `.gitignore`，不會提交至 GitHub。
- `work/build_web.py` 在建置網頁時會自動進行欄位脫敏與關鍵字守門檢查，未通過檢查將中止產出。

## 更新與發布方式

1. 更新 `work/web_template.html` 或執行 `python work/build_web.py` 產生最新 `outputs/web/index.html`。
2. 推送至 `main` 分支後，GitHub Actions（`Deploy GitHub Pages`）會自動部署 `outputs/web` 至 https://yiphiulam.github.io/kyushu-trip/。
3. 若為首次啟用，請至 Repo 的 **Settings → Pages → Source** 確認已選擇 **GitHub Actions**（或改選 `gh-pages` 分支發布）。
