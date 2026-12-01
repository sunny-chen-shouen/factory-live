# Factory LIVE｜12/4 新版 SOP 與中英講稿

2026/12/1 更新；新版技術及瀏覽器流程驗收通過；真人串環及教室設備仍待複驗

技術驗收：既有測試、198 項新版 SQL／模型斷言、84 個中英文階段畫面與 13 個 RPC 契約均通過。正式後端已套用向下相容的 004–006 migration。14 家模擬工廠快速完整 API 測試 5:39.4、正式 30／30／60 秒完整測試 12:50.8，皆通過。另已用實際瀏覽器從報到走到三輪、最終結果與 CSV 下載，確認三端同步、0／更正、N/A、續租未選人數阻擋、續租 0 人、重整恢復及 TA 更正一致。這些不能取代 14 組真人串環與收件的時間驗收。

以此分頁作新版操作稿；「11/30 舊版」只保留作紀錄，其中鄰桌驗收、Lock、退出預測、主繩綁環及材料數量均不得沿用。IT／GT 題目、解答、數字、配分及教學架構維持原稿。Claude 的合作交接依守恩指示留待起床後，本輪未宣稱已經 Claude 複查。

## 一、當天固定設定及分工

12/4（五）14:25–14:55，最多 14 家工廠，每家 3–4 人，每桌一支代表手機。守恩主持及操作教師台；瑞家協助主持、計時、技術與數據紀錄；伯熏、祥霖、妍昕巡場。當天依實到桌數分配巡場區域，不為了四人試產而借人。

預設英文，可切換中文。暖身 30 秒、不計分；1／2／3／4 人試產各 30 秒；正式三輪各 60 秒。p＝2，w＝6，F＝12。第一份租約預付 24 涵蓋前兩輪，每輪利潤只各列租金 12，不再額外扣一次 24。前兩輪可調人數或停工；第三輪續租另付 12，退出該輪利潤 0。工資按每輪實際雇用人數計。

時間與市場參數在測試場可由 Tools／工具調整；須在試產開始前設定好時間。試產開始後秒數鎖定；決策開始後市場參數鎖定。正式課堂使用固定預設，不採用自動推薦參數。

## 二、最終實體規則

每家工廠每班只有一條鏈，從提供的一個起始環開始，將新增橡皮筋依序串接成單一長鏈，類似橡皮筋跳繩；不是把獨立橡皮筋環綁在另一條主繩上。起始環是固定投入，不計入產量。每條成功接上的新增橡皮筋算一單位。

只有當班受雇工人可以碰橡皮筋、遞送材料或加工；未受雇者不可協助。鈴響立即停止並放手。之後輕提起始環，只計仍完整連在該鏈上的新增橡皮筋。未完成、斷裂、鬆脫或未連到起始環者不計。

各組自行計數及回報，巡場 TA 監督並裁定。每班結束收走成品，不拆解重用；下一班重新從起始環開始。橡皮筋庫存、每桌需求量、起始環提供方式及收件速度均由守恩實體測試確認，尚無已驗證數量。

## 三、下次快速彩排流程（週五 13:30，至少三位 TA，15 分鐘）

這次是 11/30 試跑後的複驗，不再把今晚當成尚未發生。11/30 多人試跑已確認顯示同步及資料正確；每班 10 秒時完整流程仍約 30 分鐘。新版必須另行確認精簡效果。

彩排前：確認正式網址顯示新版版本號；另建測試場次，不動正式班級或舊場次。在 Tools 把暖身、試產、生產均設為 5 秒。先 Open projector／開投影畫面，再用自己的手機掃 QR 當學生。其餘人分別查看教師台、投影與另一支學生手機。需要負載時補模擬工廠到 14 家，混合三、四人。

0–3 分鐘：建立場次、掃碼、選桌號及 3／4 人；確認工廠名一致、沒有正常 Leave 按鈕。學生重新整理一次，應回到原身分。

3–8 分鐘：暖身及四次試產；三人組第四次顯示 N/A 且不用回報。分別測空白不可送、0 可送、Submit 後更正及 TA 代填。

8–12 分鐘：市場及三輪。第一、二輪安排一組停工；第三輪安排退出、續租但未選人數、續租 0 人、續租生產。快速連點不同人數，檢查最後選擇與 Saved；尚未完成前投影只顯示完成狀態。

12–15 分鐘：最終頁截圖、CSV 匯出、重整教師台；比對數據，確認 TA 都能用英文說清規則。這 15 分鐘是快速操作驗收，不取代正式秒數及實體串接計時。若當時新版尚未部署，不能把舊版試跑記為新版通過。

## 四、當天守恩 step by step（新版操作稿）

課前：確認 Wi-Fi／熱點、筆電電源、投影延伸模式及聲音。正式場次使用 30／30／60 秒；確認 p2／w6／F12、14 桌名單，清楚區分正式與測試房號。準備每桌桌號牌、材料容器、成品收件容器、紙筆及離線記錄表；實際數量經實測後再請行政助理採買。

14:25–14:28 報到：首頁 Teacher / TA console／教師／助教台 → Create and enter／建立並進入。教師密碼只交給助教，不投影、不寫進學生文件。按 Open projector／開投影畫面。房號在投影右上角 Room，報到區也有四碼大字；掃不到 QR 可從首頁學生入口輸入房號。每桌只用一支手機，依桌號選工廠並填實到 3／4 人。

14:28–14:29:30 暖身：固定控制區 Next · Practice／下一步 · 暖身 → Start shift · 30s／開始班次 · 30s。暖身全組可練，不記產量與利潤。鈴響示範提起起始環、計數、收走成品。

14:29:30–14:35:30 試產：Next · Trial runs → Start trial · 1 worker · 30s，之後依序 Start trial · 2／3／4 workers · 30s。每次等有資格工廠 Submit 完成後再開始下一班；三人組自動跳過四人班。數字回報更正後會更新；教師應看 Complete 已完成數及 Waiting for 尚未完成清單，不需進行鄰桌配對。

14:35:30–14:36 市場：Next · Market → 確認 p＝2／w＝6／F＝12 → Publish market & start decisions／公布市場並進入第一輪。直接使用預設；此時不講最佳人數、沉沒成本結論或續租答案。

14:36–14:39:30 第一輪：手機點雇用人數，自動儲存；0＝停工。教師等全部有效決策，Next 進入生產才鎖定。Start shift · 60s → 鈴響 → 本組計數 → Submit。教師等應回報者完成，Next 到實際結果，簡短確認後 Next 到第二輪決策。停工仍列本輪租金 −12。

14:39:30–14:43 第二輪：看前輪實測後重新選人數，重複第一輪操作。仍在原租約，不另扣預付款；本輪工資重新計算。

14:43–14:47 第三輪：手機選 Renew lease／續租或 Exit／退出。續租後再選雇用人數；只選續租尚未選人數不算完成，續租 0 人有效。退出者不用填人數及產量，利潤 0。教師進入生產後，Start shift · 60s，只有續租且雇用人數大於 0 的工廠生產並 Submit。

14:47–14:50 最終結果及保留資料：Next 到最終結果。請學生截圖：桌號／工廠名、四次原始試產及正式產量估計、三輪雇用人數／實際產量／利潤、第三輪租約選擇、累計利潤及 p／w／F。瑞家 Export CSV／匯出 CSV，保存第一、二輪各自虧損但生產家數、第三輪續租／退出／未完成家數及可討論案例。

14:50–14:55 保留現場緩衝。這份是 25 分鐘目標配置，不是已量得的實際時間。正式班次本身合計 5 分 30 秒；另有每班準備倒數、討論、計數及收件。

## 五、需要唸的話（中英對照；現場只唸英文）

### 開場與報到

中文：每桌是一家工廠，請只用一支手機掃碼。依桌號選工廠，填今天實際出席的三人或四人。加入後不用重複報到。

English: Each table is one factory. Please use one phone per factory to scan the code. Choose your table and enter whether three or four students are present. Once you are in, you do not need to join again.

### 實體生產規則

中文：每班只有一條生產鏈，從提供的起始環開始，把橡皮筋依序串上去。起始環不計分。只有受雇工人能碰材料，包括遞送橡皮筋。

English: Each factory has one production chain per shift. Start with the ring we provide, and link new rubber bands in sequence. The starting ring does not count. Only hired workers may touch the materials, including passing rubber bands.

中文：鈴響立即放手。輕提起始環，只數仍完整連上的新增橡皮筋；斷裂、鬆脫、沒完成或沒接上的都不算。本組在 TA 監督下計數，用手機按 Submit；不用交換桌子驗收。每班結束收走成品，下一班重新開始。

English: Hands off immediately at the bell. Lift the starting ring and count only the new bands that remain fully attached. Broken, loose, unfinished or disconnected bands do not count. Count your own output under TA supervision, then tap Submit on your phone. We will collect the finished chain after each shift, and you will start again next shift.

### 暖身與試產

中文：先練習三十秒，不計分。接著分別用一、二、三、四位工人試產三十秒。三人組跳過四人試產，不需要借人，也不用回報這一次。

English: First, we will practise for thirty seconds. Practice is unscored. Then we will run thirty-second trials with one, two, three and four workers. Three-person factories skip the four-worker trial. You do not need to borrow anyone or submit an output for that trial.

### 市場與決策

中文：每個產品售價二點，每位工人每輪工資六點，每輪租金十二點。第一份租約已預付二十四點，涵蓋前兩輪。你們每輪都可以重新選人數，選零人就是停工。

English: Each unit sells for two points. Each hired worker costs six points per round, and rent is twelve points per round. Your first lease has already been paid: twenty-four points covers rounds one and two. Choose how many workers to hire each round. Hiring zero means stopping production.

中文：點選就會儲存，請確認顯示 Saved。如果出現錯誤，按 Retry save。主持者進入生產前都可以改；請不要把試產換算的估計值當成正式產量。

English: Your choice saves automatically. Check that it says Saved. If saving fails, tap Retry save. You can change your choice until I move to production. The output estimated from trials is a planning estimate, not your actual scored output.

### 第三輪與結束

中文：現在原租約到期。第三輪請選續租或退出。續租要另付十二點，再選雇用人數；退出這輪不付租金，利潤零。請自行決定，理由我們留到後續討論。

English: Your original lease has now ended. For round three, choose Renew lease or Exit. Renewal costs another twelve points; then choose how many workers to hire. If you exit, you pay no rent and earn zero this round. Make your own decision. We will discuss your reasons later.

中文：請截圖保存最終畫面，GT 會使用你們的試產與正式生產資料。實際產量、估計值、N/A 及未完成是不同狀態，不要把它們都填成零。

English: Please take a screenshot of your final screen. You will use your trial and production data in the group task. Actual output, estimates, N/A and missing entries mean different things. Do not turn all of them into zero.

## 六、異常與超時備案

有人未完成：先看 Waiting for 清單，巡場 TA 到該桌確認。可在 Factories & data · TA／工廠與資料 · TA 代交決策或代填／修正產量。先確認紙上或實體數字，再輸入。不得為了讓進度變綠而把缺失填 0。

暫時斷線：請學生停止重複點選，從 Connection & check-in help → Reconnect；必要時重新整理，應恢復原身分。教師重新整理或用房號及教師密碼 Resume a session。若全班網路有問題，先暫停班次並切熱點；已送出資料以伺服器為準，未儲存資料用紙記錄。

學生選錯房間／工廠：收起的 Connection & check-in help 有 Change room / factory，二次確認後離開手機目前身分，伺服器紀錄保留。原手機保留私人恢復資訊；相同桌號不是任何新手機都能取回身分。換手機或清除瀏覽資料時，教師到 Tools → Restore a factory phone，選該桌並產生私人連結／QR，只交給該組，絕不可投影。

暫停：v2.4.2-rc 起，生產倒數或進行中時 Pause shift／Resume shift 直接在最上方固定控制區（暫停時 Resume shift 為主按鈕），不必再展開例外面板；鈴響後按鈕自動消失。v2.4／v2.4.1 正式版仍在 Exceptions & advanced controls 內，暫停後面板可能收起，需重新展開才能 Resume。

需要重跑：Exceptions & advanced controls 可 Restart current shift／Clear current shift。重跑及清除有二次確認，會清除目前班次產量；只在確實需要重做時使用，不可把它當作正常下一步。

時間超過目標：縮短主持重複說明及帳本停留，決策／回報並行，讓巡場 TA 同時收件；保留全部試產與 60 秒正式生產。不要靠省略必要輪次、填假數字或強制推進來補時間。若到 14:55 仍無法完成，清楚記錄未完成輪次並銜接 IT；不能宣稱完成完整遊戲。重大網站故障則保留已得實體／紙本資料，用既有標準工廠說明後進 IT，不修改 IT／GT 題目。

在仍有缺失時 Force next stage 只屬緊急例外，必須二次確認；未交數據保持 Missing，不能當成 0 或完整排名。

## 七、A2 七題回答草稿

### A2-1 材料、重用與主繩

每條成功串接的新增橡皮筋是一單位產出，起始環不計。只有單一鏈，沒有另外需要綁環的主繩。成品每班收走，不拆解重用。每桌耗用量、起始環與備品數量尚未實測；由守恩依正式 30／30／60 秒與收件流程測完後通知行政助理採買，不沿用每桌 100 條等舊估計。

### A2-2 合格定義

鈴響立即放手後，輕提起始環，只有仍完整連接在該鏈上的新增橡皮筋計分；未完成、斷裂、鬆脫、未接至起始環者不計。由巡場 TA 監督本組計數並裁定。無鄰桌回報或本桌二次確認。

### A2-3 QR 失敗與房號

投影右上 Room 有四碼房號，報到區亦有大型四碼。掃不到 QR 時到正式首頁的學生入口，手動輸入房號後選桌號／工廠及人數。房號及 QR 已在新版實際瀏覽器確認；使用手動輸入房號亦可進入報到。

### A2-4 超時可以省略什麼

正式規格不刪暖身、不少做試產、不縮短正式生產。可以縮短重複講解、展示帳本與等待單一組別的時間，改由 TA 分頭協助，同時收件與回報。正式流程不依賴系統推薦參數，因此不必等推薦分析。重設、強制跳過僅為例外，缺失仍標記 Missing。若仍超時，交代未完成範圍並準時銜接後續課程。

### A2-5 確切按鈕名稱

已核對按鈕：Create and enter；Open projector；Next · [stage]；Start shift · 30s／60s；Start trial · 1 worker／2–4 workers · 30s；Publish market & start decisions；手機 Submit／Submit correction；Saved／Saving…／Retry save；Renew lease／Exit；教師 Factories & data、Tools、Restore a factory phone、Export CSV、Exceptions & advanced controls。班次秒數依設定顯示，快速彩排會顯示彩排秒數。

### A2-6 誰選第三輪

由各桌代表在自己的手機選 Renew lease 或 Exit，自動儲存。續租再選人數，含 0 人；只選續租而未選人數不算完成。教師只在例外情況代交；退出不需報產量，該輪利潤 0。

### A2-7 時間是否通過試跑

已完成 14 家模擬工廠的真實時鐘測試，沒有修改資料庫時間或跳過倒數。快速 1／1／1 秒共 5:39.4；正式 30／30／60 秒共 12:50.8。正式各段：報到 17.1 秒、暖身 38.4 秒、四次試產 190.6 秒、市場 22.2 秒、R1 142.4 秒、R2 172.0 秒、R3 167.4 秒、最終資料 9.9 秒，另有跨階段例外驗證 10.8 秒。包含代理網路延遲與額外錯誤情境測試，不是人類討論、串環與收件時間。11/30 舊流程真人約 30 分鐘；新版 25 分鐘＋5 分鐘緩衝仍是目標，須週五真人複驗。

## 八、待同步修正及驗收紀錄

Game W13 factory/README.md：第 1、2、4 節的主繩／材料及鄰桌規則，第 3 節按鈕與時間，第 5 節參數推薦，第 6 節三人組及超時備案，第 7 節資料紀錄，第 8 節 A2 回答。主 README 第 1 節助教職責、第 4 節 Slide 2 規則及第 7 節相關檢核也需同步。

PS session Slides：Slide 2「The Factory Game: Rules」中的主繩綁環、鄰桌計數應改為單一串接鏈與 TA 監督自報；其他遊戲說明若出現 Lock／forecast 同步移除。本次未修改 IT／GT 題目或解答。

驗收記錄：正式後端完整快跑及正式秒數測試通過；實際瀏覽器三端完整流程與匯出通過，教師及投影於 1363×936 檢查；報到曾於 390×844 檢查。自動儲存失敗／重試及延遲請求已做自動化回歸。尚未做 14 組真人、實體斷網再連線及教室設備驗收；精確 1920×1080 投影版面亦未在本輪新環境重驗。正式部署狀態另見首段。

需要守恩親自確認：正式秒數實體串接產量、每桌與全班耗材量、收件分工速度、教室網路／投影／音效，以及 12/4 13:30 至少三位 TA 的真人複驗。
