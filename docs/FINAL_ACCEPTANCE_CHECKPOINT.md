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

### 階段 2 中途 checkpoint

- 本機 npm ci / npm test 全通過（含 198 SQL/model assertions、84 雙語畫面、13 RPC 契約）。
- 正式網址新建隔離 QA 房 JXK2；1 桌手動操作（Apple、3 人）+ 13 個內建模擬工廠，共 14 桌、49 人。正式 30/30/60 秒，未跳過倒數。
- 390×844：報到、重整身分恢復、暖身、試產倒數、空白阻擋、提交 0、更正為3、下一班輸入5未提交重整仍保留、第三班輸入6、第四班 N/A 已確認。
- 1920×1080：用 DOM innerWidth/innerHeight 交叉確認真實 viewport；14 組試產投影 scrollWidth=1920 / scrollHeight=1080，無裁切。原始截圖待整理入 docs/qa/final/。
- 待繼續房 JXK2：四人試產後 → Market → 三輪 → 最終資料與 CSV。
- 發現並修正（未部署）：未回報生產的 CSV 工資輸出 undefined，改為 MISSING；教師台生產中錯誤等待指令，改為生產指令，暫停顯示 Paused。新增斷言先重現 CSV 失敗，再修正並通過 classroom_ui_test。
- 尚未實體斷網；目前瀏覽器控制只有 viewport、沒有斷網控制，不能把注入失敗／重整當成實體斷網。

- 原連線瀏覽器在 JXK2 試產完成後有兩次控制逾時，未推進到市場。改用獨立瀏覽器另建 HG9E，1 桌手動＋13 模擬、49 人，暖身5秒、試產30秒、生產60秒，正在第四試產。不可將此房記為正式30/30/60完整驗收。
- 新14組正式30/30/60秒 API 獨立測試已啟動；輸出另存 docs/qa/final/official_timing.json，不覆寫舊證據。未完成前不標PASS。
- 手機及1920截圖已建立 GitHub blobs，待納入驗收分支 tree。
- 程式修正與中途紀錄已透過 GitHub connector 保存至41e562f（本機git push無認證；未改成匿名或擴權）。
