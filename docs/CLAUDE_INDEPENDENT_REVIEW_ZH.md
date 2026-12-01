# Factory LIVE｜Claude 獨立複查交接

正式課堂：2026/12/4（五）14:25–14:55；目標為凍結穩定版本、準備主持。

Repository：https://github.com/sunny-chen-shouen/factory-live

正式網站：https://sunny-chen-shouen.github.io/factory-live/#/

## 複查範圍與限制

請先讀 `docs/FINAL_ACCEPTANCE_CHECKPOINT.md`、`docs/FINAL_ACCEPTANCE_ZH.md`，再讀 `CLASSROOM_SOP_ZH.md`、`QA_ACCEPTANCE.md`、`src/README.md`、`src/app/classroom.js`、`calc.js`、`api.js` 與 SQL 004–006。比較基準 fe54b0ad 與最終 main。

不要重建專案或重複已完成工作。不要修改 IT、GT、p2/w6/F12、三輪租約模型、實體規則或正式秒數。只回報可重現、可能卡課或導致錯誤資料的問題。若沒有阻擋問題，維持凍結。沒有實際跑的項目不得標 PASS。

本輪僅修兩處：未交產量的匯出工資欄由 `undefined` 改成 `MISSING`；教師台倒數進行中／暫停時改顯示對應指令。沒有改 SQL 或核心計算。測試證據在 `docs/qa/final/`；14 組 API clients 和內建 bots 都是模擬參與者。

## 建議獨立核對

1. 經濟學：利潤＝2q−6L−12；前兩輪各分攤12，不再扣預付24；停工−12，第三輪退出0、續租0人−12；累計只加完整輪次。原始試產與2倍估計分列，三人組第四班N/A，缺失不當成0。
2. 網站：14組混合3/4人；三輪決策／回報／更正／CSV；續租未選人數不能推進；快速改選最後一次為準；ACK前不顯示Saved；投影不提前透露個別決策。
3. 異常：真實手機關Wi-Fi／行動網路後選人數，確認Not saved；恢復後Retry save，教師端只計入真正儲存的選擇。已提交與未提交的產量分別重整；必要時教師私人恢復連結接手，不能新增重複工廠。
4. 版面：手機390/360/430的市場、三輪決策、停工、結果與最終完整資料仍需真人／可調viewport的瀏覽器補驗；1920×1080試產投影已有本輪截圖，最終14組排名要另補同尺寸檢查。
5. 主持：正常操作只有固定主按鈕；暫停後若進階面板收起，重新展開Exceptions & advanced controls，再按Resume shift。不可用Force next補資料，或以假0消除Waiting。

## 主持稿與仍待人工確認

Google Docs：https://docs.google.com/document/d/1N1eRcWhyk_j2_FHheWHyeGSoEupIMsE45zpdylOWAkQ/edit

只用新版分頁 `Factory LIVE｜12/4 新版 SOP 與中英講稿`；11/30舊版僅作歷史紀錄。新版的單一長鏈、起始環不計分、本組計數自報、TA裁定、正式30/30/60秒與三輪流程已與v2.4核對。本輪補充見文件中的最終驗收更新。

人工必留：正式秒數實體串環產量、每桌／全班耗材及起始環數量、每班收件速度、教室Wi-Fi／熱點／投影／音效、12/4 13:30至少三位TA的複驗。舊TA資料包的README與PS Slide 2過時規則仍待同步，不能宣稱本輪已改完。

## 回報格式

對每個問題提供：版本、房號（不含教師密碼／私人token）、角色及尺寸、最短操作步驟、預期／實際、是否影響課堂、最小修正建議。不要把預期的bad_L、teams_pending、stale_phase rejection當成未排除故障。不要公布任何私人恢復連結或把測試資料當真人結果。
