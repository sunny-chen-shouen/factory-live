# Claude 獨立複查（2026/12/1）— review/claude-20261201

基準：origin/final-acceptance-20261201 @ 970b011（v2.4.1 候選）。未改 main、未合併 PR #2、未部署、未寫正式資料庫、未動 IT/GT。

## 修正（v2.4.2-rc）
| # | 嚴重度 | 問題 | 修正 | 驗證 |
|---|---|---|---|---|
| R1 | P1 | 暫停會使 flow_epoch+1，FL.render 以 code:phase:epoch 判斷是否保留展開面板 → 暫停後「例外處理」與「TA 代填」面板全部收起；Resume 藏在收起的面板內 | Pause/Resume 移到固定控制區（暫停時 Resume 為主按鈕，鈴響後隱藏）；面板改以 code:phase:role 保留；vpause 在班次結束後忽略 | classroom_ui_test 新斷言：v2.4.1 FAIL（pause is a main command），新版 PASS；Playwright 截圖 13_host_paused.png |
| R2 | P2 | 教師寫入逾時（30s AbortError）但伺服器已提交時，畫面停在舊階段直到下次輪詢；主持人易重按 | FL.run 失敗後立即重新抓 snapshot（不重送寫入） | npm test 全過；伺服器 epoch/順序防護不變 |
| R3 | P2 | 360px 手機「Stop · 0」按鈕斷成兩行不對齊 | 改為大字 0＋小字 Stop | 04_decide_r1_stop_360.png |
| R4 | P2 | 1920×1080 最終排名字小、下方留白 | ≥1600×1000 投影放大 28px、工廠名靠左粗體 | 11_projector_final_1920.png，14 列無捲動（scrollHeight 1080） |

## 測試
- `cd src/test && npm test`：ALL PASSED（含新斷言）。
- 視窗模擬（非實體手機、模擬工廠非真人；LocalApi mock，非正式後端）：14 家、30/30/60 秒設定、以時鐘位移跳過等待。360/390/430 市場、R1 空白/已存/停工、R3 續租/退出、生產倒數、R1 結果、最終頁；1920×1080 最終排名；教師暫停畫面。頁面錯誤 0。
- 缺交 1 家時正常前進被拒（teams_pending）；TA 代填後可前進。
- CSV 14 列以獨立 Python 重算 Revenue/Wages/Rent/Profit/Total 與 60s 估計、N/A：0 不一致（final.csv）。
- 正式後端 14 家 30/30/60：本環境 shell 無法連 Supabase，未重跑 → INCOMPLETE（沿用前一輪：official_timing.json PASS 12:50.8；official_attempt R3 RPC 逾時）。

## 未能存取
- 舊 TA 資料包 README、PS session Slides：Drive 搜尋未找到，未閱讀。
