/* 星球 1「每日限動圖」雲端版（2026-12-22 改版）：
   GitHub 儲存庫＋Claude 雲端對話＋Hugging Face FLUX.1 schnell 生圖＋每日雲端排程推播到手機。
   上方選項（新聞範圍、帳號、配色、風格、投票貼紙、排程天數與時間）會改指令 1～3。
   做法照 YoYi 在 yoyi-daily-finance 的每日財經排程（工具/flux生圖.sh）。
   學員選的內容只存在自己的瀏覽器（localStorage），不會傳出去。 */
const MN_KEY='kehe-ai-orbit-morning';
const MN_TOPICS=['台股','美股','全球財經','聯準會與利率','匯率','原物料與黃金','基金','台灣升息降息','勞保與勞退','房地產'];
const MN_COLORS=['米白','黑色','金色','藍色'];
const MN_STYLES=['簡約','高質感','華麗','樸素'];
const MN_DAYS=['一','二','三','四','五','六','日'];
const MN_REPO='ai-daily-news';
const MN_HF_SVGS=["<svg class=\"hf\" viewBox=\"0 0 680 280\" role=\"img\" aria-label=\"Hugging Face 設定頁：左邊 Access Tokens，右邊 Create new token 按鈕\">\n<rect class=\"bg\" width=\"680\" height=\"280\" rx=\"10\"/><rect class=\"bar\" width=\"680\" height=\"44\" rx=\"10\"/><line class=\"ln\" x1=\"0\" y1=\"44\" x2=\"680\" y2=\"44\"/>\n<text class=\"t\" x=\"18\" y=\"28\" font-size=\"15\" font-weight=\"700\">🤗 Hugging Face</text><circle cx=\"636\" cy=\"24\" r=\"12\" fill=\"#c7d2fe\"/>\n<rect x=\"619\" y=\"7\" width=\"34\" height=\"34\" rx=\"17\" class=\"ring\"/><circle class=\"dot\" cx=\"653\" cy=\"11\" r=\"9\"/><text class=\"dott\" x=\"649\" y=\"15\" font-size=\"11\">1</text>\n<line class=\"ln\" x1=\"190\" y1=\"44\" x2=\"190\" y2=\"280\"/>\n<text class=\"d\" x=\"20\" y=\"74\" font-size=\"13\">Profile</text><text class=\"d\" x=\"20\" y=\"102\" font-size=\"13\">Account</text><text class=\"d\" x=\"20\" y=\"130\" font-size=\"13\">Notifications</text>\n<rect class=\"sel\" x=\"10\" y=\"142\" width=\"170\" height=\"28\" rx=\"6\"/><text class=\"t\" x=\"20\" y=\"161\" font-size=\"13\" font-weight=\"700\">Access Tokens</text>\n<rect x=\"8\" y=\"140\" width=\"174\" height=\"32\" rx=\"7\" class=\"ring\"/><circle class=\"dot\" cx=\"182\" cy=\"142\" r=\"9\"/><text class=\"dott\" x=\"178\" y=\"146\" font-size=\"11\">2</text>\n<text class=\"d\" x=\"20\" y=\"190\" font-size=\"13\">Billing</text>\n<text class=\"t\" x=\"214\" y=\"80\" font-size=\"18\" font-weight=\"700\">Access Tokens</text>\n<text class=\"d\" x=\"214\" y=\"104\" font-size=\"12\">User Access Tokens</text>\n<rect class=\"btn\" x=\"214\" y=\"124\" width=\"170\" height=\"34\" rx=\"8\"/><text class=\"btnt\" x=\"232\" y=\"146\" font-size=\"13\">+ Create new token</text>\n<rect x=\"210\" y=\"120\" width=\"178\" height=\"42\" rx=\"10\" class=\"ring\"/><circle class=\"dot\" cx=\"388\" cy=\"122\" r=\"9\"/><text class=\"dott\" x=\"384\" y=\"126\" font-size=\"11\">3</text>\n</svg>", "<svg class=\"hf\" viewBox=\"0 0 680 230\" role=\"img\" aria-label=\"建立金鑰頁面：選 Read，填名稱，按 Create token\">\n<rect class=\"bg\" width=\"680\" height=\"230\" rx=\"10\"/>\n<text class=\"t\" x=\"24\" y=\"40\" font-size=\"17\" font-weight=\"700\">Create new Access Token</text>\n<text class=\"d\" x=\"24\" y=\"72\" font-size=\"12\">Token type</text>\n<rect x=\"24\" y=\"82\" width=\"300\" height=\"34\" rx=\"8\" fill=\"#f3f4f6\"/>\n<text class=\"d\" x=\"40\" y=\"104\" font-size=\"13\">Fine-grained</text>\n<rect x=\"130\" y=\"86\" width=\"80\" height=\"26\" rx=\"6\" fill=\"#fff\" stroke=\"#d1d5db\"/><text class=\"t\" x=\"153\" y=\"104\" font-size=\"13\" font-weight=\"700\">Read</text>\n<text class=\"d\" x=\"240\" y=\"104\" font-size=\"13\">Write</text>\n<rect x=\"126\" y=\"82\" width=\"88\" height=\"34\" rx=\"8\" class=\"ring\"/><circle class=\"dot\" cx=\"214\" cy=\"84\" r=\"9\"/><text class=\"dott\" x=\"210\" y=\"88\" font-size=\"11\">4</text>\n<text class=\"d\" x=\"24\" y=\"146\" font-size=\"12\">Token name</text>\n<rect x=\"24\" y=\"154\" width=\"300\" height=\"32\" rx=\"6\" fill=\"#fff\" stroke=\"#d1d5db\"/><text class=\"t\" x=\"36\" y=\"175\" font-size=\"13\">claude</text>\n<rect class=\"btn\" x=\"520\" y=\"174\" width=\"130\" height=\"34\" rx=\"8\"/><text class=\"btnt\" x=\"543\" y=\"196\" font-size=\"13\">Create token</text>\n<rect x=\"516\" y=\"170\" width=\"138\" height=\"42\" rx=\"10\" class=\"ring\"/><circle class=\"dot\" cx=\"654\" cy=\"172\" r=\"9\"/><text class=\"dott\" x=\"650\" y=\"176\" font-size=\"11\">5</text>\n</svg>"];
let mn={topics:MN_TOPICS.slice(),brand:'',colors:['米白','金色'],style:'簡約',vote:'yes',days:['一','二','三','四','五'],time:'07:30'};
try{Object.assign(mn,JSON.parse(localStorage.getItem(MN_KEY)||'{}')||{})}catch{}
function mnSave(){try{localStorage.setItem(MN_KEY,JSON.stringify(mn))}catch{}}

function mnPrompts(){
  const topics=(mn.topics.length?MN_TOPICS.filter(t=>mn.topics.includes(t)):MN_TOPICS).join('、');
  const brand=(mn.brand||'').trim()||'【你的 IG 帳號或品牌名稱】';
  const colors=(mn.colors.length?MN_COLORS.filter(c=>mn.colors.includes(c)):['米白','金色']).join('、');
  const vote=mn.vote==='yes';
  const ds=MN_DAYS.filter(d=>(mn.days||[]).includes(d));
  let when;
  if(!ds.length||ds.length===7)when='每天';
  else if(ds.join('')==='一二三四五')when='每週一到五';
  else if(ds.join('')==='六日')when='每週六、日';
  else when='每週'+ds.join('、');
  const [hh,mm]=(mn.time||'07:30').split(':').map(Number);
  const ap=hh<12?'早上':hh<18?'下午':'晚上';const h12=hh%12===0?12:hh%12;
  const clock='台灣時間'+ap+' '+h12+':'+String(mm||0).padStart(2,'0');

  const news='上網搜尋過去 24 小時的財經新聞，範圍是：'+topics+'。只要是和財經有關的重點新聞都可以。\n'+
'挑出最重要的 3 則，編號 1、2、3，每則寫：\n'+
'1. 一句話標題\n'+
'2. 50 字以內的白話說明，讓沒有財經背景的人也看得懂\n'+
'3. 一句和生活理財有關的小提醒\n'+
'4. 新聞來源網址和日期'+
(vote?'\n5. 1 題可以放在 IG 限動投票的互動問題，選項 2 個':'');
  const spec='・先用英文寫生圖提示詞：畫面和這則新聞的產業或地點有關（例如公司大樓、城市夜景、工廠），寫實新聞照片風格，一定要加上 no people, no cars, no text, no signs\n'+
'・用「工具/AI生圖.sh」生成背景圖（768 × 1152）。生好後自己看一次：主題對不對、有沒有亂碼的招牌字，有就改提示詞重生，最多 3 次\n'+
'・把背景放大到 1080 × 1920（9:16 直式）當底，加一層深色漸層讓字看得清楚\n'+
'・圖上要有：醒目的大標、一段精簡的白話說明、日期和新聞來源，右下角放「'+brand+'」，角落小字標「圖片：AI 生成示意」\n'+
'・配色：'+colors+'；風格：'+mn.style+'\n'+
(vote?'・中間偏下留一塊空白，讓我在 IG 放投票貼紙\n':'')+
'・用台灣繁體中文，字要大，手機上看得清楚，中文不能出現亂碼或方框\n'+
'・只用新聞裡查得到的數字，不要自己加\n'+
'・存成 PNG，放在「限動圖」資料夾，檔名用日期，commit 並 push\n'+
'・把圖片直接傳到這個對話裡，讓我在手機上也能看到、存下來\n'+
'・生圖失敗的話告訴我原因，不要自己換成網路上的照片';

  const p1='這個對話是在雲端跑的。請幫我把「AI 生圖做限動圖」需要的東西設定好：\n\n'+
'1. 我要用 Hugging Face 的 FLUX.1 schnell 免費生圖（可以商用）。做法：把英文提示詞用 POST 送到 https://black-forest-labs-flux-1-schnell.hf.space/gradio_api/call/infer ，內容是 {"data":[提示詞, 0, true, 寬, 高, 4]}；拿到 event_id 後，到同一個網址後面加上「/event_id」等結果，從 complete 事件裡取出圖片網址，下載存檔。每次呼叫都要帶我的 Hugging Face 金鑰（Authorization: Bearer 金鑰）。\n'+
'2. 雲端的網路有白名單，生圖網站要先加進去。需要開放網路、或需要我的金鑰時，請用跳出確認視窗、安全輸入表單的方式讓我處理。不要叫我把金鑰貼在對話裡，也不要把金鑰寫進任何檔案、CLAUDE.md 或印出來。\n'+
'3. 在這個儲存庫建立「工具/AI生圖.sh」，把第 1 點的做法寫成小工具（用法：提示詞、輸出檔名、寬、高）。再建立「限動圖」資料夾放成品。\n'+
'4. 生一張測試圖，提示詞是「Taipei 101 skyline at dusk, blue hour, realistic photo, no people, no text」，把圖片直接傳到這個對話讓我看。\n'+
'5. 把小工具的用法寫進 CLAUDE.md（不含金鑰），然後 commit、push。\n\n'+
'做完用三行告訴我做了什麼。如果哪一步一定要我自己到設定裡按，一步一步教我。';

  const p2='請'+news+'\n\n'+
'列完後先停下來，用選擇題問我要用第幾則。\n\n'+
'我選好之後，把那一則做成一張 IG 限時動態圖片：\n'+spec+'\n\n'+
'做好後再列出圖上的數字和來源，讓我核對。\n'+
'查不到的資訊不要自己推測。不要推薦個股，也不要預測漲跌。';

  const p3='幫我建一個 Claude 雲端排程（電腦關機也要能跑），每次都在這個儲存庫、這個雲端環境跑，才用得到生圖小工具和金鑰。\n\n'+
'時間：'+when+clock+'。\n\n'+
'每次執行時：\n'+
'1. '+news+'\n'+
'每天的開場角度要不同，不要重複前一天的寫法。查不到的資訊不要自己推測。不要推薦個股，也不要預測漲跌。\n'+
'2. 整理好之後發一則手機推播：先用 ToolSearch 查詢 select:PushNotification 載入工具，再呼叫 PushNotification，status 用 "proactive"，訊息寫「今日晨報：3 則新聞整理好了，回覆編號就幫你做限動圖」，後面附 3 則的標題。\n'+
'3. 然後停下來等我回覆。我回覆要用第幾則時，照下面的規格做成 IG 限時動態圖片：\n'+spec+'\n\n'+
'建好後，另外設一個 1 分鐘後執行一次的測試推播（只跑一次），訊息寫「今日晨報：測試成功」。我會先離開 Claude 畫面、把手機鎖屏，等 1～2 分鐘看有沒有收到。\n'+
'如果排程建不起來，一步一步教我到 claude.ai/code/routines 怎麼設定。\n'+
'最後把這個排程的名稱、時間和內容寫進 CLAUDE.md，commit、push。';
  return [{name:'指令 1｜設定 AI 生圖（只做一次）',text:p1},{name:'指令 2｜今日晨報＋AI 限動圖',text:p2},{name:'指令 3｜設定每日排程＋手機推播',text:p3}];
}

function mnChips(name,opts,isOn,type){return `<div class="s0-seg">${opts.map(o=>`<label><input type="${type}" name="mn-${name}" value="${o}" ${isOn(o)?'checked':''}><span>${o}</span></label>`).join('')}</div>`}
function morningPickerHtml(){
  return `<section class="s0-setup">
  <h4>先選這幾項，下面的指令會自動換成你的版本</h4>
  <div class="s0-row"><b>新聞範圍（可複選）</b>${mnChips('topics',MN_TOPICS,t=>mn.topics.includes(t),'checkbox')}</div>
  <div class="s0-fields"><label><span>你的 IG 帳號或品牌名稱</span><input type="text" id="mn-brand" placeholder="例如：@yoyi_finance" autocomplete="off"></label></div>
  <div class="s0-row"><b>配色（可複選）</b>${mnChips('colors',MN_COLORS,c=>mn.colors.includes(c),'checkbox')}</div>
  <div class="s0-row"><b>風格</b>${mnChips('style',MN_STYLES,s=>s===mn.style,'radio')}</div>
  <div class="s0-row"><b>IG 投票貼紙</b><div class="s0-seg"><label><input type="radio" name="mn-vote" value="yes" ${mn.vote==='yes'?'checked':''}><span>圖上留空間放投票</span></label><label><input type="radio" name="mn-vote" value="no" ${mn.vote!=='yes'?'checked':''}><span>不用</span></label></div></div>
  <div class="s0-row"><b>每日排程：哪幾天</b>${mnChips('days',MN_DAYS,d=>(mn.days||[]).includes(d),'checkbox')}</div>
  <div class="s0-fields"><label><span>每日排程：幾點</span><input type="time" id="mn-time" step="300"></label></div>
  <p class="subtle-note">你填的內容只存在你自己的瀏覽器，不會傳出去</p>
</section>`;
}
const mnShot=t=>`<p class="mn-shot">截圖待補：${t}</p>`;
const mnImg=(src,alt,cap)=>`<figure class="mn-fig"><img src="${src}" alt="${alt}" loading="lazy"><figcaption>${cap}</figcaption></figure>`;
const mnSelf='<span class="s0-tag self">自己按</span>',mnAi='<span class="s0-tag ai">交給 AI</span>';
const mnTrb=(q,a)=>`<details class="s0-trb"><summary>${q}</summary><div>${a}</div></details>`;

function morningStageHtml(m){
  const pc=i=>promptCard(m.prompts[i],i);
  return `<section class="lesson-box s0-step"><h4>做好之後，每天會變成這樣</h4>
<div class="mn-flow"><span>每天早上 Claude 在雲端自動找新聞</span><b>→</b><span>手機收到推播：3 則新聞</span><b>→</b><span>回覆「2」</span><b>→</b><span>AI 生背景、做好限動圖</span><b>→</b><span>圖片出現在對話裡，存下來發 IG</span></div>
<p>全部在雲端跑，<b>電腦關機也沒關係</b><br>設定要用電腦做一次，之後每天用手機就好</p>
<img class="mn-sample" src="images/ai-image-sample.jpg" alt="左邊是 AI 生成的台北 101 夜景背景，右邊是疊上新聞標題和數字的限動圖">
<p class="subtle-note">左：AI 生成的背景　右：疊上文字後的限動圖（講師的實際成品）</p>
</section>

${morningPickerHtml()}

<section class="lesson-box s0-step"><h4>1　註冊 GitHub ${mnSelf}</h4>
<p>雲端的 Claude 要有一個「工作資料夾」才能每天自己跑<br>這個資料夾放在 GitHub（一個免費的雲端資料夾服務）</p>
<ol><li>打開 <a href="https://github.com/signup" target="_blank" rel="noopener">github.com/signup</a></li><li>填電子郵件、密碼、使用者名稱（英文和數字）<br>國家選台灣</li><li>按「建立帳戶」</li><li>到信箱輸入驗證碼，完成註冊</li></ol>
<p class="subtle-note">也可以按最上面的「繼續使用 Google」，用 Google 帳號直接註冊</p>
${mnImg('images/m1-github-signup.png','GitHub 註冊頁：電子郵件、密碼、使用者名稱、建立帳戶','① 電子郵件　② 密碼（至少 8 個字，要有數字和小寫英文）　③ 使用者名稱　④ 建立帳戶')}
</section>

<section class="lesson-box s0-step"><h4>2　建一個 GitHub 儲存庫 ${mnSelf}</h4>
<p>「儲存庫」就是 GitHub 上的一個資料夾<br>限動圖和生圖小工具都會放在這裡</p>
<ol><li>打開 <a href="https://github.com/new" target="_blank" rel="noopener">github.com/new</a></li><li>Repository name 打「${MN_REPO}」</li><li>Choose visibility 選「<b>Private</b>」（只有你自己看得到）</li><li>Add README 打開成「<b>On</b>」（一定要打開，空的儲存庫 Claude 打不開）</li><li>按右下角綠色的「Create repository」</li></ol>
${mnImg('images/m1-github-new-repo.png?v=2','GitHub 建立儲存庫頁：名稱 ai-daily-news、Private、Add README 打開、Create repository','① 名稱打 ai-daily-news　② 選 Private　③ Add README 打開　④ Create repository')}
</section>

<section class="lesson-box s0-step"><h4>3　讓 Claude 連上 GitHub ${mnSelf}</h4>
<ol><li>Claude 桌面版點左上角「&lt;/&gt;」切到 Code →「＋ 新增」</li><li>輸入框下面的「環境」選「雲端」底下的環境<br>（第一次用會請你連接 GitHub）</li><li>跳到 GitHub 時按「Authorize」授權</li><li>接著安裝 Claude 的 GitHub App<br>「Repository access」選「Only select repositories」<br>按「Select repositories」→ 點「${MN_REPO}」<br>確認下面出現「${MN_REPO}」，按綠色按鈕（第一次是「Install」，之後修改是「Save」）</li></ol>
${mnShot('Code 環境選單選「雲端」的畫面')}
${mnShot('第一次連接 GitHub、授權的畫面')}
${mnImg('images/m1-github-app-select.png','Repository access：選 Only select repositories，按 Select repositories，點 ai-daily-news','① Only select repositories　② Select repositories　③ 點 ai-daily-news')}
${mnImg('images/m1-github-app-save.png','下面出現 ai-daily-news 後按綠色按鈕','④ 確認出現 ai-daily-news　⑤ 按綠色按鈕（第一次是 Install）')}
<p class="subtle-note">之後想再開放或拿掉儲存庫<br>到 github.com/settings/installations → Claude →「Configure」就能改</p>
<p class="subtle-note">只開放「${MN_REPO}」這一個儲存庫給 Claude<br>範圍比較小，比較安全</p>
</section>

<section class="lesson-box s0-step"><h4>4　註冊 Hugging Face，拿一把金鑰 ${mnSelf}</h4>
<p>Hugging Face 是免費的 AI 生圖服務<br>金鑰就像一把鑰匙，讓 Claude 用你的免費額度生圖</p>
<ol><li>打開 <a href="https://huggingface.co/join" target="_blank" rel="noopener">huggingface.co/join</a>，用 Email 註冊</li><li>到信箱點確認信的連結<br><b>沒點確認信，拿不到金鑰</b></li></ol>
<div class="s0-ms"><p>登入後點右上角頭像 →「Settings」<br>左邊點「Access Tokens」→「+ Create new token」</p>${MN_HF_SVGS[0]}<p class="subtle-note">示意圖，實際畫面以 Hugging Face 網站為準</p></div>
<div class="s0-ms"><p>上面選「<b>Read</b>」（只能讀取，比較安全）<br>名稱隨便取，例如「claude」→「Create token」</p>${MN_HF_SVGS[1]}</div>
<p>跳出來的 <b>hf_</b> 開頭那串就是金鑰<br>按「Copy」複製起來，先貼到記事本<br><b>這個視窗關掉就看不到了</b></p>
${mnShot('Hugging Face 跳出金鑰、Copy 按鈕的畫面')}
<div class="safety"><b>金鑰像密碼一樣</b><br>不要傳給別人、不要貼到群組，也不要貼在 Claude 的對話裡<br>下一步 Claude 會跳出專用的輸入框讓你填<br>不小心外流的話，回到 Access Tokens 把它刪掉，再建一把新的</div>
</section>

<section class="lesson-box s0-step"><h4>5　開一個雲端對話，設定 AI 生圖 ${mnAi}</h4>
<p>Code →「＋ 新增」→ 環境選「雲端」<br>儲存庫選「${MN_REPO}」<br>把指令 1 貼到輸入框，按 Enter</p>
${mnShot('新增雲端對話時選儲存庫 ai-daily-news 的畫面')}
${pc(0)}
<p><b>過程中會跳出兩個視窗</b></p>
<ol><li><b>開放網路（白名單）</b><br>雲端的 Claude 只能連到允許的網站<br>它會請你允許 Hugging Face 的網址<br>確認網址是 hf.space 或 huggingface.co，按「允許」</li><li><b>輸入金鑰</b><br>跳出輸入框時，貼上第 4 步複製的 hf_ 金鑰，按儲存</li></ol>
${mnShot('Claude 請你允許開放網路的確認視窗')}
${mnShot('Claude 跳出的金鑰輸入框')}
<p class="subtle-note">看到台北 101 的測試圖出現在對話裡<br>就代表生圖設定成功了</p>
</section>

<section class="lesson-box s0-step"><h4>6　今天先做一張 ${mnAi}</h4>
<p>在同一個對話貼上指令 2<br>它列出 3 則新聞後<br>點開來源網址核對數字，再點選要用第幾則</p>
${pc(1)}
<p class="subtle-note">圖片出來後<br>核對圖上的數字和來源<br>不滿意就直接說，例如「標題再大一點」「背景換成夜景」</p>
</section>

<section class="lesson-box s0-step"><h4>7　設定每日排程＋手機推播 ${mnAi}</h4>
<p>先把手機的通知打開：<br>手機 Claude App 左上角選單 → 左下角頭像 → 設定 → 通知，全部打開</p>
<p>再到同一個對話貼上指令 3<br>它會設一個 1 分鐘後的測試推播<br>先離開 Claude 畫面、把手機鎖屏，等 1～2 分鐘</p>
${pc(2)}
<p class="subtle-note">收到「今日晨報：測試成功」就完成了<br>排程可以在主畫面左邊的「排程任務」看到</p>
${mnShot('排程任務清單裡出現每日晨報排程的畫面')}
</section>

<section class="lesson-box s0-step"><h4>之後每天怎麼用（手機就好）</h4>
<ol><li>早上收到推播「今日晨報：3 則新聞整理好了」</li><li>點推播打開對話，點開來源核對</li><li>回覆要用的編號，例如「2」</li><li>等它生圖、做好限動圖，圖片會出現在對話裡</li><li>把圖片存到手機相簿，發 IG 限動，加上投票貼紙</li></ol>
${mnShot('手機收到推播的畫面')}
${mnShot('手機對話裡出現限動圖、存到相簿的畫面')}
</section>

<section class="lesson-box s0-step"><h4>遇到問題</h4>
${mnTrb('生圖出現 403、CONNECT tunnel failed？','<p>代表生圖網站被雲端的白名單擋住<br>跟它說「生圖網站被擋了，幫我把 hf.space 加進白名單」<br>跳出確認視窗時按允許</p>')}
${mnTrb('出現 error、data: null，生不出來？','<p>① 今天的免費額度用完了（大約每天 5 分鐘運算時間），隔天再試<br>② 金鑰沒設定好，跟它說「幫我重新設定 Hugging Face 金鑰」<br>③ 那個時段太多人在用，等 30 秒再試</p>')}
${mnTrb('招牌、看板上有奇怪的字？','<p>AI 生圖很常這樣<br>跟它說「重生一張，不要任何文字和招牌」<br>還是有的話，請它把有字的地方裁掉或用漸層蓋掉</p>')}
${mnTrb('沒收到推播？','<p>手機開著 Claude App 的時候推播不會跳出來<br>先離開 App、鎖屏再等<br>還是沒有的話，檢查手機的「設定 → 通知 → Claude」有沒有允許</p>')}
${mnTrb('選單裡找不到「雲端」環境？','<p>要先完成第 3 步連接 GitHub<br>還是沒有的話，舉手請助教協助</p>')}
</section>
<div class="safety"><b>小提醒：</b>${safe(m.tip)}</div>`;
}

function morningBind(m){
  const refresh=()=>{mnSave();m.prompts=mnPrompts();document.querySelectorAll('#lessonContent .promptcard pre').forEach((pre,i)=>{if(m.prompts[i])pre.innerHTML=highlight(m.prompts[i].text)})};
  const multi=(name,key)=>document.querySelectorAll(`input[name="mn-${name}"]`).forEach(c=>c.onchange=()=>{mn[key]=[...document.querySelectorAll(`input[name="mn-${name}"]:checked`)].map(x=>x.value);refresh()});
  multi('topics','topics');multi('colors','colors');multi('days','days');
  document.querySelectorAll('input[name="mn-style"]').forEach(r=>r.onchange=()=>{mn.style=r.value;refresh()});
  document.querySelectorAll('input[name="mn-vote"]').forEach(r=>r.onchange=()=>{mn.vote=r.value;refresh()});
  const tm=document.getElementById('mn-time');if(tm){tm.value=mn.time||'07:30';tm.oninput=()=>{if(tm.value){mn.time=tm.value;refresh()}}}
  const b=document.getElementById('mn-brand');if(b){b.value=mn.brand||'';b.oninput=()=>{mn.brand=b.value;refresh()}}
}
