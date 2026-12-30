# 記人小抄

見面前 10 秒偷看的極簡人物小抄。純前端、Local-First PWA：零後端、零帳號、零追蹤，資料只存在你這台裝置的瀏覽器。

技術棧：Vite + React + TypeScript + Tailwind CSS 3 + lucide-react + vite-plugin-pwa。

## 本機啟動

```bash
npm install
npm run dev        # 開發，預設 http://localhost:5173
npm run build      # 型別檢查 + 打包到 dist/
npm run preview    # 預覽打包結果（可測試 PWA / 離線）
```

> Windows PowerShell 若出現「已停用指令碼執行」，請改用 `npm.cmd`，例如 `npm.cmd run dev`。

## 改名

App 名稱集中在 `src/config/appConfig.ts` 的 `APP_NAME`。PWA 安裝名稱另在 `vite.config.ts` 的 `manifest`，以及 `index.html` 的 `<title>` 與 `apple-mobile-web-app-title`。

## 在手機安裝測試

PWA 需要 HTTPS（`localhost` 除外），建議先部署（見下），再用手機開啟網址：

- **iPhone（Safari）**：點下方「分享」→「加入主畫面」。
- **Android（Chrome）**：右上選單 →「安裝應用程式」／「加到主畫面」。

安裝並開啟一次後，關閉網路也能使用。

## 免費部署

### Cloudflare Pages
1. 把專案推到 GitHub。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
3. Build command：`npm run build`；Build output directory：`dist`。
4. 部署完成後取得 `https://xxx.pages.dev`。

### Render（Static Site）
1. New → Static Site，連到 GitHub 專案。
2. Build Command：`npm install && npm run build`；Publish Directory：`dist`。

## 測試買斷牆

打開 `src/config/appConfig.ts`：

```ts
export const ENABLE_PAYWALL_MOCK = true; // 預設 false
```

設為 `true` 後，名單達 `FREE_LIMIT`（預設 5）人時，再「新增人物」會彈出「一次買斷 NT$100（模擬預覽）」提示；不會真的扣款。測完請改回 `false`。

## 資料與備份

- 資料存於 `localStorage`（含 `schemaVersion`），儲存層在 `src/storage/`，未來可換成 IndexedDB。
- 設定頁可匯出 JSON（完整備份）、CSV（Excel 可直接開，含 UTF-8 BOM），也可匯入 JSON（合併或覆蓋）。
- 解鎖碼只是防旁人誤開的輕量畫面遮罩，不是加密。
- 換手機或清除網站資料前，請先匯出 JSON 備份。
