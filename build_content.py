"""Build original on-domain reading guides and useful, local-only exercises."""
from pathlib import Path
import html,json,re

DAY='2026-12-24'
E=lambda s:html.escape(s,quote=True)
GUIDES=[
dict(id='before-sharing',title='一則消息，怎麼讀到值得轉傳？',category='閱讀方法',summary='把一句聳動標題拆成可核對的主張，找回日期、來源與尚未知道的事。附一張轉傳前檢核表。',sections=[
('先問：我準備轉傳的是哪一句？',[
'看到令人驚訝的消息，我們很容易先決定「這件事很重要」，然後才回頭找證據。可以把順序倒過來：先寫下一句自己準備告訴別人的話，再逐項檢查這句話有哪些部分需要來源。檢查的單位是主張，不是整篇文章帶來的感覺。',
'例如「某個工具停用了，所以整個服務從此消失」至少有三個問題：被停用的是哪個版本、停用是否有期限、範圍是內部測試還是所有使用者。即使第一件事正確，也不會自動讓後面兩件事成立。這裡是示意情境，不影射特定服務。']),
('把四個日期分開寫',[
'事件發生日、報導發布日、文章更新日，以及你今天看到的日期，可能完全不同。先把它們抄在一起，常能發現「剛剛看到」其實是「很早以前發生」。如果原始來源有時區，也把時區保留下來，別把跨日當成不同事件。',
'更新日期也不等於事情在那一天又發生了一次。它可能只是補上說明、修正數字或新增回應。閱讀更新版時，最好問「究竟改了哪一句」，而不只看頁面頂端的新日期。']),
('找得到來源，還要看來源在說什麼',[
'把來源分成原始紀錄、轉述報導、評論與推測。原始紀錄可能是公告、完整報告或會議文件；報導可能補上訪問和背景；評論則提出解讀。這不是說原始來源永遠正確，而是讓你知道每一句話站在哪一層。',
'兩篇文章都提到同一件事，不一定是兩份獨立證據。如果它們引用同一段公告，只是同一份資料被轉述兩次。需要確認的細節，應回到完整上下文，而不是用連結數量投票。']),
('替不知道的部分留一個位置',[
'閱讀筆記可以分成「來源明確寫出」「我對它的理解」「目前無法確認」三欄。把不確定寫清楚，比補上一個很像答案的猜測更有用。例如「查到一段測試紀錄」和「已證明產品全面可用」，就是不同層級的句子。',
'轉傳前，試著做一個小刪減：拿掉你最想加入、卻找不到直接依據的那一句。如果刪掉後整篇沒有原本那麼驚人，也許正是它需要被刪掉的原因。你仍然可以表達意見，只要讓讀者知道那是你的判斷。']),
('把更正做成讀者找得到的紀錄',[
'如果已經分享，後來才發現資料不完整，不必偷偷把原文改得像從沒錯過。保留簡短更正：原先寫了什麼、目前改成什麼、為什麼改。若只是補充背景，也明說是補充，不要讓讀者把新資料和舊主張混在一起。',
'下面的檢核表只幫你整理閱讀步驟，不會替一則消息判定真偽。任何一格還沒完成，都可以先保存連結，晚一點再分享。是否轉傳，不需要靠搶快證明。'])],tool='checklist'),
dict(id='a-word-is-a-lens',title='熟悉的事有了名字，然後呢？',category='詞彙與生活',summary='名詞是一個觀察入口。先記下具體情境，再問定義、反例與界線，避免用一個詞代替完整理解。',sections=[
('先保留事情原本的樣子',[
'假設你在會議裡一直沒有發言。有人說你「缺乏自信」，也有人說你「正在觀察」。兩個標籤都可能讓人點頭，但真正看得見的事只有：你沒有發言。原因還需要問。這個例子提醒我們，描述與解釋不是同一件事。',
'開始認識一個詞之前，先用不含該詞的句子記錄情境：什麼時間、誰做了什麼、哪一段對話讓你停住。這份描述以後還能拿來檢查定義；如果只留下標籤，就很難知道自己到底想理解什麼。']),
('把定義翻回自己的話',[
'讀到一段解釋後，先把原文蓋起來，用自己的話說一次，再找一個例子。如果只能逐字背誦，卻想不出它和相近概念哪裡不同，可以先回到具體情境，不必急著把名詞記進收藏。',
'接著問：「要有什麼條件，我才會使用這個詞？」把必要條件寫成一句話。例如一個描述互動的詞，可能需要看見前後往來，而不能只憑一張截圖判斷。不同詞有不同的條件，不能把這個問題省略。']),
('找一個很像、卻不算的例子',[
'比起一直找支持自己的例子，試著找一個反例：看起來很像，但少了某個關鍵條件。如果怎麼想都覺得所有事情都能套用，可能是你把概念放得太寬，也可能是手上的定義還不夠清楚。',
'可以做一張小卡：左側寫「符合的情境」，右側寫「相似但不一定符合的情境」。重點不是抓別人用錯詞，而是讓自己知道什麼時候應該停下來，多問一個問題。']),
('給同一件事兩種可能的解釋',[
'回到會議的例子，沒有發言也可能因為題目不熟、已在文字文件回覆，或根本沒有被分配到說話時間。列出替代解釋，不是要保證每種都成立，而是避免把第一個浮現的故事當成唯一答案。',
'名詞很適合幫我們提出新問題，卻不適合直接代替對一個人的完整判斷。尤其碰到健康、人格或他人動機時，一個生活片段不足以支撐診斷；可以談自己的感受和可觀察行為，不必替對方宣布答案。']),
('把學到的詞變成下一次行動',[
'最後把卡片補上一句：「下次遇到類似情境，我會先問什麼？」可能是確認一段話的完整上下文、詢問對方原意，或先試一個很小的調整。這比只增加一個可以拿來辯論的詞更接近日常使用。',
'本站的詞彙網站把情境、揭曉與三幕解說分開，正是希望閱讀者先想到自己的經驗，再進入定義。你也可以沿用下面這張筆記模板；內容只留在本頁，不會自動存檔或送出。'])],tool='notes'),
dict(id='observe-before-clicking',title='找碴之前，先把「不一樣」說清楚',category='觀察與遊戲',summary='從整體構圖走到細節，用可描述的差異代替隨手亂點。附找碴閱讀練習，不揭露正式關卡答案。',sections=[
('先看整個房間，不急著點',[
'兩張圖一出現，最吸引注意的常是最亮的燈、最大的窗，或最熟悉的物件。這些地方值得看，但不必立刻猜答案。先確認兩圖是不是同一個視角，並找幾個對齊點，例如桌邊、窗框或床腳。',
'對齊的目的，是避免把整張圖的位置差異誤當成題目。本站圖片關卡讓兩個場景維持相同構圖，真正的差異落在選定物件附近；立體關卡則要先讓視角穩定，再比較你正在看的位置。']),
('把畫面切成你記得住的區域',[
'你可以先看左上，再看右上，接著看下半部；也可以沿著桌子、床鋪、層架逐一走。選哪一種順序都可以，重點是知道自己已經看過哪裡，而不是在整張圖上不停跳來跳去。',
'如果房間裡的物件很密，先找固定的邊界，再把一小排物件當成一組。一組檢查完，就把目光移到下一組。這是一種遊戲策略，不是本站已證明能改善特定能力的訓練療程。']),
('把差異寫成一句可以核對的話',[
'「這邊怪怪的」還不是明確的描述。試著說成「左側架子第二層的罐子，在另一張圖少了一個把手」，讓別人只看你的句子，也知道該比較哪一個物件。',
'接著分辨改變的是顏色、形狀、數量、方向，還是有沒有出現。這些只是整理線索的方式，不表示每一關一定各有一種，也不保證差異都藏在特別顯眼的位置。']),
('限時和點錯規則怎麼用',[
'目前正式房間以一分鐘為限，圖片準備完成後第一次點圖或操作場景才開始倒數，剩十五秒有紅框提醒。點錯五次會重新開始，因此一直點整張圖，可能比停下來比較更快失去進度。',
'如果使用線索或查看答案，目的可以改成理解題目如何設計，不必把每一次操作都當成成績。重玩時也可以換一個掃描順序，看看自己是否更容易說清楚每一處差異。各關仍以頁面實際說明為準。']),
('畫面看不清楚，先處理閱讀條件',[
'手機採上下兩張完整圖片，方便各自放大；桌機則能把兩張並排比較。放大後記得用同一個參照物找回位置，不要只比單一色塊。畫面尚未載入完成時，先等提示消失再開始。',
'如果看起來有差異卻一直無法選取，請記下關卡網址、裝置與物件位置，透過本站聯絡入口回報。比起只說「壞掉了」，這些資訊更能幫助重現問題。下面的練習只示範如何寫位置與差異，不包含任何正式關卡的答案。'])],tool='observation'),
dict(id='turn-a-question-into-data',title='資料題先寫成中文，再寫成程式',category='程式與資料',summary='用四筆明確標示的虛構資料，練習選欄位、處理空值與解釋圖表。附可修改資料、立即計算的小工坊。',sections=[
('先定義你要算的那一年',[
'「每年有幾部作品」聽起來很清楚，但還缺少一個規則：哪一個年份？發行年和上架年是兩個欄位，同一部作品可能在不同年份被算進去。程式不會替我們決定問題想問的是哪一個。',
'先把規格改寫成一小段中文：「我要依上架年分組，計算有上架年資料的作品筆數。沒有上架年就略過，並另外回報略過幾筆。」這段話已經包含輸入、分組、空值處理與輸出，比直接開始寫迴圈更容易對答案。']),
('拿四筆例子，先用手算一次',[
'下面的小工坊使用本站製作的虛構片名，完全不是影視平台的實際片單。預設四筆資料中，有兩筆在 2021 上架、一筆在 2022 上架，另一筆沒有上架年。因此依上架年計算時，應得到三筆納入、一筆略過。',
'改成發行年時，四筆各落在 2019、2020、2021、2022，全部都能納入。資料沒變，問題換了，答案就會變；這不一定是程式壞掉，而是你選的欄位代表不同意義。']),
('把中文步驟對應到程式結構',[
'「每讀到一筆」可以對應迴圈，「沒有年份就略過」對應條件判斷，「把那一年加一」對應一個以年份當鍵的計數容器。最後把年份排序輸出，才是把結果整理成讀者容易看的形式。',
'這裡的重點不是某一種語法比較漂亮，而是每一行是否對得回你剛才寫的規則。若規則寫得含糊，換一套程式語言也不會自動解決；反過來說，規則夠明確時，同一個方法可以用在不同工具裡。']),
('數字之外，也保留沒被算到的資料',[
'圖表只畫成功分組的筆數，很容易讓人以為所有資料都被使用了。因此工具同時列出總筆數、納入筆數和略過筆數。遇到無效年份，工具會指出哪一列需要修正，而不是悄悄把它變成零。',
'再做一個簡單的檢查：納入筆數加上略過筆數，應該等於總筆數；各年份的數量加總，應該等於納入筆數。這兩個相等關係不能證明資料完全正確，卻能幫你抓到一些漏算或重複計數。']),
('再往下一步：重現同一個答案',[
'修改一個年份，預測哪一欄會增加、哪一欄會減少，再按計算。接著試著拿掉一個年份，看看略過筆數是否跟著改變。這種先預測、再執行、最後解釋差異的方式，能讓你逐步建立自己的檢查習慣。',
'本頁工具在瀏覽器以 JavaScript 做同一個分組計算，並不是雲端 Python 執行器；下方另附 Python 寫法供練習。輸入只在本頁處理，不會上傳或自動保存。不要把練習資料的數字解讀成真實市場統計。'])],tool='data')]

def tool_markup(kind):
 if kind=='checklist':return '''<section class="practice" aria-labelledby="practice-title"><p class="label">試著做一次</p><h2 id="practice-title">轉傳前的四格筆記</h2><p>勾選你已實際完成的步驟；結果只回報完成度，不判定消息真偽。</p><form id="source-check"><label><input type="checkbox"> 我能指出需要核對的具體主張</label><label><input type="checkbox"> 我已分清事件、發布與更新日期</label><label><input type="checkbox"> 我已讀過直接來源及完整上下文</label><label><input type="checkbox"> 我已標出仍無法確認的部分</label><button type="submit">整理檢核結果</button></form><p id="check-result" role="status">尚未計算，請依照實際閱讀情形勾選。</p></section>'''
 if kind=='notes':return '''<section class="practice"><h2>你的詞彙觀察卡</h2><p>複製這個順序，寫進自己的筆記。這個欄位不會送出或自動儲存。</p><label for="word-note">情境 → 定義 → 反例 → 替代解釋 → 下一次要問的問題</label><textarea id="word-note" rows="8" maxlength="5000" placeholder="先用不含名詞的一句話，描述發生了什麼。"></textarea><p class="small">離開或重新整理頁面可能清除內容，需要保留時請自行複製。</p></section>'''
 if kind=='observation':return '''<section class="practice"><h2>一個不含答案的描述練習</h2><p>假設兩張練習圖的「桌子右側」有一個杯子，A 的把手朝左，B 的把手朝右。這是虛構例子，不對應正式關卡。</p><details><summary>哪一句比較能讓別人核對？</summary><p>「杯子怪怪的」只表達感覺；「桌子右側的杯子，把手方向由左改成右」指出位置、物件與變化。先把這三件事說清楚，再決定點哪裡。</p></details><p><a href="https://room.tooooodayistheday.com/">到正式房間試一次觀察方法 →</a></p></section>'''
 return '''<section class="practice"><p class="label">資料提問小工坊</p><h2>改一個年份，看看答案怎麼變</h2><p>四筆虛構資料；欄位依序為片名、發行年、上架年。可改內容，不要加入個人或機密資料。</p><label for="sample-data">CSV 練習資料</label><textarea id="sample-data" rows="7" maxlength="10000" spellcheck="false">title,release_year,added_year
海邊練習曲,2019,2021
屋頂的光,2021,2021
路口的雨,2020,2022
慢慢走回家,2022,</textarea><label for="year-field">我要按哪一年分組？</label><select id="year-field"><option value="added_year">上架年 added_year</option><option value="release_year">發行年 release_year</option></select><button id="calculate" type="button">算出結果</button><p id="data-status" role="status">預設：按上架年會得到 2021 年兩筆、2022 年一筆，略過一筆。</p><div id="data-result" aria-label="年份計算結果"></div><details><summary>對應的 Python 寫法</summary><pre><code>counts = {}
skipped = 0
for row in rows:
    year = row["added_year"].strip()
    if not year:
        skipped += 1
        continue
    # 先驗證 year 是四位數年份，再執行計數
    counts[year] = counts.get(year, 0) + 1
for year in sorted(counts):
    print(year, counts[year])
print("略過", skipped, "筆")</code></pre><p>這段示範假設 rows 已由 CSV 讀入，且年份已驗證；它不是處理所有真實資料的完整程式。</p></details></section>'''

def build(root):
 root=Path(root);meta={}
 for i,row in enumerate(GUIDES):
  route='read/'+row['id']+'.html'
  toc=''.join(f'<li><a href="#step-{j}">{E(title)}</a></li>' for j,(title,_) in enumerate(row['sections'],1))
  prose=''.join(f'<section id="step-{j}"><h2>{E(title)}</h2>'+''.join('<p>'+E(p)+'</p>' for p in paragraphs)+'</section>' for j,(title,paragraphs) in enumerate(row['sections'],1))
  adjacent='<nav class="adjacent" aria-label="上一篇與下一篇">'
  if i:adjacent+=f'<a href="{GUIDES[i-1]["id"]}.html">← 上一篇：{E(GUIDES[i-1]["title"])}</a>'
  if i+1<len(GUIDES):adjacent+=f'<a href="{GUIDES[i+1]["id"]}.html">下一篇：{E(GUIDES[i+1]["title"])} →</a>'
  adjacent+='</nav>'
  body=f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(row['title'])}｜日常的非常好奇</title><meta name="description" content="{E(row['summary'])}"><link rel="stylesheet" href="../content.css"><script src="../analytics.js?v=1" defer></script><script src="../content-tools.js" defer></script></head><body><a class="skip" href="#article">跳到正文</a><header><a class="brand" href="../">日常的非常好奇</a><nav aria-label="主要導覽"><a href="../reading.html">閱讀方法與練習</a><a href="../#websites">八個主題網站</a><a href="../editorial.html">編輯說明</a></nav></header><main><article id="article"><p class="label">{E(row['category'])} / 原創方法筆記</p><h1>{E(row['title'])}</h1><p class="intro">{E(row['summary'])}</p><p class="meta">編輯製作：日常的非常好奇 · <time datetime="{DAY}">{DAY}</time><br>AI 協作撰寫與製作；本文的生活情境與資料範例為明確標示的自編練習。</p><nav class="toc" aria-label="本文目錄"><h2>這篇會讀到</h2><ol>{toc}</ol></nav>{prose}{tool_markup(row['tool'])}<section class="boundary"><h2>本文的使用範圍</h2><p>這是一份閱讀與操作方法，不是對特定人物、案件或產品的事實認定。示意例子不是真實研究結果。若發現工具、文字或連結錯誤，請附上頁面網址，從<a href="../publisher.html">聯絡入口</a>告訴我們。</p><p>關聯閱讀：<a href="../reading.html">回到完整閱讀目錄</a> · <a href="../editorial.html">來源、更正與 AI 協作方式</a></p></section></article>{adjacent}</main><footer><a href="../">回首頁</a><a href="../publisher.html">關於與聯絡</a><a href="../privacy.html">隱私權</a><span>© 2026 日常的非常好奇</span></footer><noscript><p class="noscript">文章及筆記仍可閱讀；即時計算與檢核結果需要 JavaScript。</p></noscript></body></html>'''
  p=root/route;p.parent.mkdir(exist_ok=True);p.write_bytes(body.encode('utf8'))
  meta[route]={'datePublished':DAY,'dateModified':DAY,'description':row['summary'],'articleSection':row['category']}
 cards=''.join(f'<article class="reading-card"><p class="label">{E(row["category"])} / {i:02}</p><h3><a href="read/{row["id"]}.html">{E(row["title"])}</a></h3><p>{E(row["summary"])}</p><a class="read-more" href="read/{row["id"]}.html">讀這篇與練習 →</a></article>' for i,row in enumerate(GUIDES,1))
 block=f'''<!-- ORIGINAL-READING-START --><section id="original-reading" class="original-reading"><div class="reading-heading"><p class="kicker">READ, TRY, AND EXPLAIN</p><h2>先在這裡讀一篇，<br>把好奇變成自己的方法。</h2><p>四份原創方法筆記，搭配可以實際操作的閱讀檢核、筆記與資料練習。閱讀不必先跳到別站，也不用註冊。</p></div><div class="original-grid">{cards}</div><p><a href="reading.html">閱讀完整目錄 →</a></p></section><!-- ORIGINAL-READING-END -->'''
 p=root/'index.html';s=p.read_text('utf8')
 if '<!-- ORIGINAL-READING-START -->' in s:s=re.sub(r'<!-- ORIGINAL-READING-START -->.*?<!-- ORIGINAL-READING-END -->',lambda m:block,s,flags=re.S)
 else:s=s.replace('<section id="websites"',block+'<section id="websites"',1)
 if block not in s:raise ValueError('Reading block insertion failed')
 p.write_bytes(s.encode('utf8'))
 index=f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>閱讀方法與練習｜日常的非常好奇</title><link rel="stylesheet" href="content.css"><script src="analytics.js?v=1" defer></script></head><body><header><a class="brand" href="./">日常的非常好奇</a><nav aria-label="主要導覽"><a href="#reading-list">完整目錄</a><a href="editorial.html">編輯說明</a><a href="publisher.html">關於與聯絡</a></nav></header><main class="wide"><p class="label">ORIGINAL READING</p><h1>閱讀方法與練習</h1><p class="intro">從閱讀消息、理解詞彙、觀察畫面，到定義資料問題。每篇都提供一個可以帶走的方法；範例與事實整理分開標示。</p><div id="reading-list" class="original-grid">{cards}</div><p>想照順序閱讀，可以從第一篇開始，沿著文末的上一篇與下一篇前進；也可以依今天的問題選一篇。</p><p><a href="./#websites">八個主題網站 →</a></p></main><footer><a href="./">首頁</a><a href="editorial.html">編輯與更正</a><a href="privacy.html">隱私權</a></footer></body></html>'''
 (root/'reading.html').write_bytes(index.encode('utf8'))
 return meta

if __name__=='__main__':print(json.dumps(build(Path(__file__).resolve().parent),ensure_ascii=False))
