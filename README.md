# Angular Material CSS Analyzer Chrome Extension

這是一個 Google Chrome 擴展程式，用於分析 Angular Material 元件的 CSS 自定義屬性（CSS Variables）。

## 功能特點

- 自動偵測 `<example-viewer>` 內的 Angular Material 元件
- 滑鼠懸停時高亮顯示 `mat-` 開頭的元件
- 分析並提取該元件使用的 CSS 自定義屬性
- 以友好的工具提示框顯示分析結果
- 支援多欄佈局和滾動捲軸
- 響應式設計，適配不同螢幕尺寸

## 安裝方式

1. 開啟 Chrome 瀏覽器
2. 前往 `chrome://extensions/`
3. 開啟右上角的「開發者模式」
4. 點擊「載入未封裝項目」
5. 選擇此專案資料夾

## 使用方法

1. 前往包含 Angular Material 元件的網頁
2. 將滑鼠懸停在 `<example-viewer>` 標籤內的 Material 元件上
3. 元件會被高亮顯示，並彈出工具提示框
4. 工具提示框會顯示：
   - 目標 class 名稱
   - CSS 屬性名稱
   - 使用的 CSS 變數（以 `--mat` 開頭）
   - 備用值（fallback）

## 檔案結構

```
├── manifest.json     # Chrome 擴展配置檔案
├── content.js        # 主要功能腳本
├── styles.css        # 樣式表
└── README.md         # 說明文件
```

## 技術特點

- 使用 Chrome Extension Manifest V3
- 純 JavaScript 實作，無外部相依性
- 支援事件冒泡阻止，精確選定目標元件
- 智能工具提示定位，避免超出畫面邊界
- 延遲隱藏機制，方便使用者操作

## 相容性

- 支援 Chrome 88+ 版本
- 適用於所有包含 Angular Material 元件的網頁