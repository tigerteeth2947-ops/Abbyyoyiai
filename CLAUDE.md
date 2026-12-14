# AI 星際實作課（可賀團隊）：修改須知

## 這是什麼
- 可賀團隊 AI 組（Abby & YoYi）的 AI 實戰課教學網站，2027/01/07 上課用。
- 2026-12-07 從 ChatGPT 版（kehe-ai-orbit-2027.compassionateaccordion1.chatgpt.site）原封搬過來，之後在這裡陸續微調。
- 純靜態網站，沒有建置步驟：直接改檔案，GitHub Pages 會自動更新。

## 已定案（使用者 2026-12-14）
- 講者：YoYi 全部主講，Abby 台下輔助。
- 暫時**不**連到 YoYi AI 教室（yoyifinance.github.io/ai-classroom）和 IG，不導流。
- 星球 3（客戶管理）要改成 YoYi AI 教室課程 01 的**雲端版**（Claude 電腦版＋Google Drive／Sheets 連接器＋CLAUDE.md＋定期提醒），不是每次重貼表格的版本。
- Claude 畫面位置以課程 01 已用截圖確認的為準：設定＝左下角帳號名稱右邊的小齒輪；連接器＝設定 → 自訂 → 外掛程式 → 搜尋服務名稱 → 新增；排程＝主畫面左邊選單「排程任務」。
- 方案價格（Claude Pro US$20／月、ChatGPT Plus NT$690／月）2026-12-14 查過，上課前一週再查一次。

## 檔案
- index.html：頁面骨架（頁首選單、主視覺、星圖、結尾）。
- content.js：課程文字內容（方案、準備清單、四顆星球的任務、提示詞）。**改文字大多改這裡。**
- app.js、journey.js：互動邏輯（星圖、發射動畫、進度、筆記下載）。進度和筆記存在學員自己的瀏覽器（localStorage）。
- style.css、layout.css、course.css、journey.css、restart.css：樣式。

## 兩人共用的規則
- Abby 和 YoYi 都會用 Claude 改這個 repo。每次開工前先拉最新版本（git pull），改完就 commit＋push，不要累積很多天才推。
- 一次只改一件事，commit 訊息用中文寫清楚改了什麼。
- 盡量分工改不同區塊；遇到衝突時保留雙方的修改，不確定就問人，不要直接覆蓋對方的內容。

## 內容注意
- 課堂練習一律用模擬資料，網站上不放真實客戶個資。
- YoYi 是保險經紀人：文字不寫「投資建議」，不推薦特定保單、基金、個股，不暗示保證收益。
- 工具（ChatGPT、Claude 等）的方案名稱和價格常變動，改到這些內容時要提醒查證最新資訊。
