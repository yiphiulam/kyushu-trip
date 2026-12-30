# 北九州 10 天 9 夜｜行程手冊（Kyushu Trip）

本專案用於整理「北九州 10 天 9 夜（4 位成人）」的行程、交通、住宿、行前清單，並透過腳本將原始資料脫敏後產出單一自包含的行動裝置友善靜態網頁，發布至 GitHub Pages 方便旅途中隨時查閱。

## 專案結構

```text
.
├── .github/workflows/pages.yml   # GitHub Actions 自動部署 outputs/web 至 GitHub Pages
├── AGENTS.md                     # 專案協作規範與工作流程說明
├── outputs/
│   ├── 行前與行李清單.md          # 行前準備與行李檢查清單
│   └── web/
│       ├── index.html            # 脫敏後的單一自包含行程手冊網頁
│       └── .nojekyll             # 停用 GitHub Pages 的 Jekyll 處理
└── work/
    ├── build_trip.mjs            # 行程 Excel 建置主腳本
    ├── build_web.py              # 讀取 Excel、執行脫敏檢查並產出靜態網頁
    ├── web_template.html         # 靜態網頁版型
    ├── places.json               # 地點與景點資料
    └── publish_gh_pages.bat      # Windows 一鍵產出並推送至 GitHub Pages 的腳本
```

## 隱私與檔案保護

- 原始 Excel（`outputs/*.xlsx`、`work/*.xlsx`）與 PDF 等敏感財務檔案已列入 `.gitignore`，不會提交至 GitHub。
- `work/build_web.py` 在建置網頁時會自動進行欄位脫敏與關鍵字守門檢查，未通過檢查將中止產出。

## 更新與發布方式

### 1. 透過本 Repo 的 GitHub Actions 自動部署（推薦）

1. 在本機更新行程後，執行：
   ```bash
   python work/build_web.py
   ```
2. 確認產出的 `outputs/web/index.html` 無誤後，提交並推送至 `main` 分支。
3. `.github/workflows/pages.yml` 會自動將 `outputs/web` 部署至 GitHub Pages（亦可於 GitHub Actions 頁面手動觸發 `workflow_dispatch`）。

### 2. 使用 Windows 批次檔發布

執行 `work/publish_gh_pages.bat`，腳本會依序重新產生脫敏網頁，並將 `outputs/web` 推送至設定好的 GitHub Pages 倉庫。
