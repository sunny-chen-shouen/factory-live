# Factory LIVE｜最終獨立驗收 Checkpoint

更新：2026/12/1（Asia/Taipei）。請先讀 FINAL_ACCEPTANCE_ZH.md；不要從頭重做。

## 現在狀態

- 正式 main：fe54b0ad277af402581f81a559e8b98049a93f56，v2.4。Pages原成功部署不變。
- 候選版：final-acceptance-20261201，v2.4.1；程式／bundle commit f85bf7c6fbbad03049f2a8bcc9e3a3f875eb0038。只有兩處前端修正，未改IT／GT、SQL、核心模型或教學。
- 生產發布遭自動審核拒絕：本輪正式秒數API測試第三輪網路逾時，仍有必要人工檢查。未繞過；候選版保留供PR審閱，尚未部署。
- 回滾點：pre-final-acceptance-20261201 = fe54b0ad；原pre-classroom-20261201 = b009c6a。

## 階段成果

1. 現況理解完成：最新來源／12筆近期commits／三份既有交付／兩份原始計時JSON／Google Docs全部分頁均已讀。
2. 獨立驗收已完成的範圍：本機完整npm test重跑通過；正式網址HG9E完成14桌三端三輪與CSV下載，42個輪次Python獨立公式核對通過；Apple−4/−12/−12合計−28，續租11／退出3／缺決策0。1桌手動＋13bots，5/30/60秒，不是14組真人。
3. 手機390×844：JXK2報到、暖身、試產、0／更正、草稿重整、N/A；1920×1080試產投影無裁切。有四張截圖。原連線瀏覽器反覆逾時，後半手機畫面及最終1920仍待驗；JXK2以API推進至market作手機補驗準備後停止，沒有假裝完成。
4. 新14組正式30/30/60 API測試完成前兩輪，在第三輪30秒RPC timeout中斷：INCOMPLETE；原舊770.8s／339.4s完整證據未覆寫。詳final/official_attempt.*。
5. 修正：CSV中斷產量時工資undefined→MISSING；教師生產／暫停指令正確。先重現失敗，再加斷言修正；完整suite通過。來源與兩份bundle一致。
6. Google Docs新版已新增「九、12/1 新窗口最終獨立驗收補充」，readback確認；舊版保留。報告及Claude交接文件已寫好。Claude本人未複查。

## 恢復時只做剩餘項目

- 實體斷網／恢復（環境無控制，DevTools政策阻擋未繞過）；手機市場／決策／結果／最終長頁；最終1920排名。
- 真人串環正式秒數／耗材／起始環／計數收件；教室網路／投影／音效；12/4 13:30至少3TA複驗。
- 舊TA README與PS Slide2過時規則尚未同步。
- 不要未經確認就部署；有新的完整必要驗收證據或使用者明確批准後，再處理候選PR／Pages及部署後smoke。

證據：docs/qa/final/；報告：docs/FINAL_ACCEPTANCE_ZH.md；複查交接：docs/CLAUDE_INDEPENDENT_REVIEW_ZH.md。不要把模擬、注入失敗或桌面學生端等同真人／實體斷網／完整手機驗收。
