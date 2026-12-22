/* 星球 1「每日限動圖」：上方選項（新聞範圍、帳號、配色、風格、投票貼紙），指令 1、指令 2 會跟著換。
   學員選的內容只存在自己的瀏覽器（localStorage），不會傳出去。 */
const MN_KEY='kehe-ai-orbit-morning';
const MN_TOPICS=['台股','美股','全球財經','聯準會與利率','匯率','原物料與黃金','基金','台灣升息降息','勞保與勞退','房地產'];
const MN_COLORS=['米白','黑色','金色','藍色'];
const MN_STYLES=['簡約','高質感','華麗','樸素'];
const MN_DAYS=['一','二','三','四','五','六','日'];
let mn={topics:MN_TOPICS.slice(),brand:'',colors:['米白','金色'],style:'簡約',vote:'yes',days:['一','二','三','四','五'],time:'07:30'};
try{Object.assign(mn,JSON.parse(localStorage.getItem(MN_KEY)||'{}')||{})}catch{}
function mnSave(){try{localStorage.setItem(MN_KEY,JSON.stringify(mn))}catch{}}

function mnPrompts(){
  const topics=(mn.topics.length?MN_TOPICS.filter(t=>mn.topics.includes(t)):MN_TOPICS).join('、');
  const brand=(mn.brand||'').trim()||'【你的 IG 帳號或品牌名稱】';
  const colors=(mn.colors.length?MN_COLORS.filter(c=>mn.colors.includes(c)):['米白','金色']).join('、');
  const vote=mn.vote==='yes';
  const spec='・9:16 直式，1080 × 1920 像素，存成 PNG\n'+
'・圖上要有：醒目的大標、一段精簡的白話說明、日期和新聞來源，右下角放「'+brand+'」\n'+
'・配色：'+colors+'；風格：'+mn.style+'\n'+
(vote?'・中間偏下留一塊空白，讓我在 IG 放投票貼紙\n':'')+
'・用台灣繁體中文，字要大，手機上看得清楚，中文不能出現亂碼或方框\n'+
'・只用新聞裡查得到的數字，不要自己加';
  const news='請上網搜尋過去 24 小時的財經新聞，範圍是：'+topics+'。只要是和財經有關的重點新聞都可以。\n'+
'挑出最重要的 3 則，編號 1、2、3，每則寫：\n'+
'1. 一句話標題\n'+
'2. 50 字以內的白話說明，讓沒有財經背景的人也看得懂\n'+
'3. 一句和生活理財有關的小提醒\n'+
'4. 新聞來源網址和日期'+
(vote?'\n5. 1 題可以放在 IG 限動投票的互動問題，選項 2 個':'');
  const p1=news+'\n\n'+
'列完後先停下來，用選擇題問我要用第幾則。\n\n'+
'我選好之後，把那一則做成一張 IG 限時動態圖片，讓我可以直接下載：\n'+spec+'\n'+
'做好後把圖片給我下載，再列出圖上的數字和來源，讓我核對。\n\n'+
'查不到的資訊不要自己推測。不要推薦個股，也不要預測漲跌。';
  const ds=MN_DAYS.filter(d=>(mn.days||[]).includes(d));
  let when;
  if(!ds.length||ds.length===7)when='每天';
  else if(ds.join('')==='一二三四五')when='每週一到五';
  else if(ds.join('')==='六日')when='每週六、日';
  else when='每週'+ds.join('、');
  const [hh,mm]=(mn.time||'07:30').split(':').map(Number);
  const ap=hh<12?'早上':hh<18?'下午':'晚上';const h12=hh%12===0?12:hh%12;
  const clock=ap+' '+h12+':'+String(mm||0).padStart(2,'0');
  const p2='幫我建立一個排程任務：'+when+clock+'。\n'+
'任務內容：\n'+news+'\n'+
'每天的開場角度要不同，不要重複前一天的寫法。查不到的資訊不要自己推測。不要推薦個股，也不要預測漲跌。\n'+
'整理好之後通知我。我回覆要用第幾則時，照下面的規格做成 IG 限時動態圖片給我下載：\n'+spec;
  return [{name:'指令 1｜今日晨報＋限動圖',text:p1},{name:'指令 2｜設定每日排程',text:p2}];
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
  <p class="subtle-note">排程的天數和時間只會改指令 2<br>你填的內容只存在你自己的瀏覽器，不會傳出去</p>
</section>`;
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
