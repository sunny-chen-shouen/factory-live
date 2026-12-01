# Factory LIVE 最終獨立驗收 Checkpoint

更新：2026-12-01（Asia/Taipei）。課堂：12/4 14:25–14:55。

## 恢復工作入口

本輪基準：main fe54b0ad277af402581f81a559e8b98049a93f56；v2.4。驗收分支 final-acceptance-20261201。正式前端在必要驗收完成前不變；不改 IT、GT 或核心經濟學／教學設計。

## 階段 1：現況理解（已完成）

- 讀取最新 tree、近期 12 筆 commits、CLASSROOM_REPORT_ZH、CLASSROOM_SOP_ZH、QA_ACCEPTANCE、official_timing.json、fast_timing.json 與維護來源／測試。
- GitHub Actions run 46490695487：main fe54b0ad，Pages completed/success。此為部署紀錄，並非本輪操作驗收。
- 正式流程：報到、30 秒暖身、4 次各 30 秒試產、三輪各 60 秒生產；p2/w6/F12；前兩輪各攤租金12，第三輪退出0。三人組跳過四人試產；本組提交／更正，決策自動儲存。歷史流程與資料保留。
- 原始計時：14 個模擬 API clients，fast 339.4s，official 770.8s；都有完成 snapshot 及預期 rejection，不代表真人串環／收件／討論時間。
- Google Docs 已讀所有 tabs。新版分頁 t.mufqogipa26u 內容對應 v2.4 SOP，另有部署紀錄；t.0 舊版保留且明示不用。新版仍明確列實體斷網、手機各階段與精確 1920×1080 為待驗。

## 階段 2：獨立驗收（進行中）

- 正重新執行既有本機測試。
- 待：正式網址完整三端操作、手機各階段、14 組投影、網路恢復、決策及產量、最終 CSV。
- 任何修正必須附重現與重驗；模擬、瀏覽器操作及真人測試分開記錄。

## 階段 3：凍結與交接（待完成）

- 待本輪測試結果、剩餘人工事項與 Claude 獨立複查說明。
- 舊 TA README／PS Slide 2 的過時實體規則仍需另行同步；未取得／修改，不能宣稱完成。
- 人工必留：正式秒數串環產量、耗材／起始環、收件速度、教室 Wi-Fi／熱點／投影／音效、12/4 13:30 至少三位 TA 複驗。
