# 天氣 OpenData App 專案說明

這是一個使用 Vue 3 + Ionic + Vue Router + Pinia 製作的行動裝置風格範例專案，搭配 `server/` 內的 Node.js API Server，提供中央氣象署 OpenData 天氣預報與關注城市 CRUD 功能。

## 專案功能

- 以 Vue + Ionic 建立跨平台介面
- 使用 Vue Router 做頁面切換與分頁導覽
- 使用 Pinia 管理關注城市資料狀態
- 使用 REST API 進行查詢、新增、修改、刪除
- 內建獨立的 API Server，負責代理中央氣象署 OpenData 與儲存關注城市

## 啟動方式

### 前端

在專案根目錄執行：

```bash
npm start
```

這會啟動 Vite 前端，預設網址為 `http://localhost:5173/`。

### 後端

進入 `server/` 資料夾後執行：

```bash
npm start
```

這會啟動 API Server，預設網址為 `http://localhost:3001/`。

如果要抓取中央氣象署真實資料，請先設定環境變數 `CWA_AUTHORIZATION`。

## 檔案與資料夾用途

### 根目錄

- `package.json`：前端專案腳本與依賴設定，包含前端啟動、建置、測試指令。
- `package-lock.json`：套件版本鎖定檔。
- `vite.config.ts`：Vite 設定，包含別名與測試相關設定。
- `tsconfig.json`：前端 TypeScript 編譯設定。
- `tsconfig.node.json`：Node/Vite 設定用的 TypeScript 編譯設定。
- `index.html`：Vite 入口 HTML。
- `capacitor.config.ts`：Capacitor 設定，供跨平台打包使用。
- `ionic.config.json`：Ionic 專案設定。
- `cypress.config.ts`：Cypress 端對端測試設定。

### `src/`

- `src/main.ts`：Vue 應用程式入口，負責註冊 Ionic、Pinia、Router 與全域樣式。
- `src/App.vue`：最上層根元件，負責掛載路由出口。
- `src/router/index.ts`：頁面路由設定，包含 Dashboard、Forecast、Favorites、About。
- `src/services/api.ts`：前端 API 呼叫封裝，集中處理對後端天氣 REST API 的請求。
- `src/stores/notes.ts`：Pinia 狀態管理，負責關注城市資料的讀取與 CRUD。
- `src/theme/global.css`：全域樣式，統一整體視覺。
- `src/theme/variables.css`：Ionic 主題變數設定。
- `src/views/HomePage.vue`：首頁 / Dashboard，提供導覽入口。
- `src/views/OpenDataPage.vue`：天氣預報頁面，顯示各縣市預報並可加入關注。
- `src/views/RecordsPage.vue`：關注城市管理頁面，可新增與移除資料。
- `src/views/AboutPage.vue`：天氣 App 介紹頁面。
- `src/views/TabsLayout.vue`：底部分頁導覽版型，負責顯示 tab bar。
- `src/vite-env.d.ts`：Vite 與環境變數型別宣告。

### `server/`

- `server/api-server.js`：Node.js API Server 主要程式，提供 `/api/health`、`/api/weather/forecast`、`/api/weather/summary`、`/api/weather/favorites` 等 REST API，並可代理中央氣象署 OpenData。
- `server/package.json`：後端啟動腳本設定，讓你可以在 `server/` 內直接使用 `npm start`。
- `server/data/favorites.json`：關注城市資料儲存檔，新增、修改、刪除後會寫回這裡。

### `public/`

- `public/favicon.png`：網站圖示。

### `tests/`

- `tests/unit/`：單元測試。
- `tests/e2e/`：端對端測試設定、fixture 與測試案例。

## API 簡介

- `GET /api/health`：健康檢查。
- `GET /api/weather/forecast`：取得天氣預報資料。
- `GET /api/weather/summary`：取得摘要資訊。
- `GET /api/weather/favorites`：取得關注城市清單。
- `POST /api/weather/favorites`：新增關注城市。
- `PUT /api/weather/favorites/:id`：更新關注城市。
- `DELETE /api/weather/favorites/:id`：刪除關注城市。

## 備註

- 專案目前的前端與後端是分開啟動的。
- 若要同時開啟，也可以分別開兩個終端機執行前端與後端 `npm start`。