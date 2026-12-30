'use strict';
const $=id=>document.getElementById(id);
const profiles={
 dehydrate:{alias:'水泥棒',reaction:'脱水',clue:'水を奪い、二重結合やエーテル結合をつくる。',example:'アルコール → アルケン（分子内脱水）',sprite:[326,495,273,167]},
 hydrolyze:{alias:'水かけ別れさせ屋',reaction:'加水分解',clue:'水を使って結合を解き、結ばれた分子を別れさせる。',example:'エステル ＋ 水 → カルボン酸 ＋ アルコール',image:'hydrolysis-lawyer.png'},
 oxidize:{alias:'酸化刑事',reaction:'酸化',clue:'酸素を増やしたり、水素を減らしたりする。',example:'第一級アルコール → アルデヒド → カルボン酸',sprite:[930,495,270,167]},
 reduce:{alias:'水素配達人',reaction:'還元',clue:'水素を増やしたり、酸素を減らしたりして還元する。',example:'アルデヒド → 第一級アルコール／アルケン → アルカン（水素の付加）',sprite:[1237,495,274,167]},
 hydrate:{alias:'水の配達人',reaction:'水の付加',clue:'不飽和結合に水の成分 H と OH を付加する。',example:'エチレン → エタノール',tile:[0,0]},
 esterify:{alias:'結婚仲介人',reaction:'エステル化',clue:'カルボン酸とアルコールを結び、エステルをつくる。',example:'酢酸 ＋ エタノール → 酢酸エチル',tile:[1,0]},
 halogen:{alias:'ハロゲン双子',reaction:'ハロゲンの付加',clue:'不飽和結合にハロゲン原子を付加する。',example:'エチレン ＋ 臭素 → 1,2-ジブロモエタン',tile:[2,0]},
 substitute:{alias:'すり替え屋',reaction:'置換',clue:'分子の原子や原子団を別のものと交換する。',example:'メタン ＋ 塩素 → クロロメタン ＋ 塩化水素',tile:[0,1]},
 polymerize:{alias:'連結屋',reaction:'付加重合',clue:'多数の単量体の不飽和結合を開き、長い鎖にする。',example:'エチレン → ポリエチレン',tile:[1,1]},
 saponify:{alias:'石鹸婦人',reaction:'けん化',clue:'塩基でエステルを分解し、カルボン酸の塩をつくる。',example:'エステル ＋ NaOH → カルボン酸ナトリウム ＋ アルコール',tile:[2,1]},
 ...aromaticProfiles
};
// Brackets mark evidence after answering. A vertical bar separates formula lines.
function Q(id,culprit,before,after,bname,aname,hint,operation,explain,context){return {id,culprit,before,after,bname,aname,hint,operation,explain,context}}
const questions=[
Q(1,'dehydrate','CH₃–[CH₂–OH]','CH₂[＝]CH₂','エタノール','エチレン','酸素が消えて二重結合ができた。失われた小さな分子は？','濃硫酸・約170 ℃で加熱（分子内脱水）','水 H₂O が1分子取れ、炭素間に二重結合が生じる。'),
Q(2,'hydrate','CH₂[＝]CH₂','CH₃–CH₂–[OH]','エチレン','エタノール','炭素数は2のまま。二重結合が単結合になり、OH が現れた。','水を酸触媒のもとで付加','二重結合に水の成分 H と OH が付加する。'),
Q(3,'oxidize','CH₃–[CH₂–OH]','CH₃–[CHO]','エタノール','アセトアルデヒド','水素の数が2個減り、アルデヒド基ができた。','酸化銅(Ⅱ)などで穏やかに酸化','第一級アルコールの官能基が −CHO に変化する。'),
Q(4,'oxidize','CH₃–[CHO]','CH₃–[COOH]','アセトアルデヒド','酢酸','酸素が1個増えている。','酸化剤で酸化','アルデヒド基は酸化されてカルボキシ基になる。'),
Q(5,'esterify','CH₃–[COOH]|＋|CH₃–CH₂–[OH]','CH₃–[COO]–CH₂–CH₃','酢酸 ＋ エタノール','酢酸エチル','2種類の分子が1つに結合した。−COO− ができている。','酸触媒でエタノールと酢酸を反応させる','カルボン酸とアルコールからエステルと水が生じる。この場合はより具体的な「エステル化」を選ぶ。'),
Q(6,'hydrolyze','CH₃–[COO]–CH₂–CH₃','CH₃–[COOH]|＋|CH₃–CH₂–[OH]','酢酸エチル','酢酸 ＋ エタノール','エステルが酸とアルコールに分かれた。','水と酸触媒で加水分解','エステルに水が反応してカルボン酸とアルコールが生じる。遊離の酢酸が生成する点がけん化と異なる。'),
Q(7,'reduce','CH₃–[CHO]','CH₃–[CH₂–OH]','アセトアルデヒド','エタノール','水素が2個増えた。−CHO が −CH₂OH に変わった。','アルデヒドを還元','アルデヒドに水素が加わると第一級アルコールになる。'),
Q(8,'oxidize','CH₃–[CH(OH)]–CH₃','CH₃–[C(＝O)]–CH₃','2-プロパノール','アセトン','OH のついた炭素が両側の炭素と結合している。','第二級アルコールを酸化','第二級アルコールを酸化するとケトンができる。'),
Q(9,'reduce','CH₃–[C(＝O)]–CH₃','CH₃–[CH(OH)]–CH₃','アセトン','2-プロパノール','C＝O が C–OH に変わった。','ケトンを還元','ケトンを還元すると第二級アルコールとなる。'),
Q(10,'hydrate','CH₃–CH[＝]CH₂','CH₃–[CH(OH)]–CH₃','プロペン','2-プロパノール','炭素数は3のまま、OH が増え、二重結合が消えた。','酸触媒による水の付加','プロペンの水和では主に2-プロパノールが得られる。'),
Q(11,'halogen','CH₂[＝]CH₂','[Br]–CH₂–CH₂–[Br]','エチレン','1,2-ジブロモエタン','二重結合が単結合になり、Br が2個増えた。','臭素 Br₂ を付加','不飽和結合に臭素が付加する。'),
Q(12,'halogen','CH₃–CH[＝]CH₂','CH₃–CH[Br]–CH₂[Br]','プロペン','1,2-ジブロモプロパン','Br が2個増え、炭素数は変わらない。','臭素 Br₂ を付加','二重結合の両方の炭素にBrが結合する。'),
Q(13,'reduce','CH₂[＝]CH₂','CH₃–CH₃','エチレン','エタン','水素が2個増え、二重結合が消えた。','Niなどの触媒による水素の付加','アルケンに水素が付加し、アルカンになる。水素の付加は還元でもある。'),
Q(14,'reduce','HC[≡]CH','CH₂[＝]CH₂','アセチレン','エチレン','三重結合が二重結合になり、水素が増えた。','水素を部分的に付加','アセチレンを部分水素化するとエチレンが得られる。'),
Q(15,'dehydrate','CH₃–[CH(OH)]–CH₃','CH₃–CH[＝]CH₂','2-プロパノール','プロペン','OH が消え、二重結合ができた。','酸触媒による分子内脱水','アルコールから水が取れてアルケンになる。'),
Q(16,'dehydrate','2 CH₃–CH₂–[OH]','CH₃CH₂–[O]–CH₂CH₃','エタノール 2分子','ジエチルエーテル','2分子が結びつき、酸素1個が橋になった。','濃硫酸・約140 ℃で加熱（分子間脱水）','エタノール2分子から水1分子が取れ、エーテルが生じる。'),
Q(17,'esterify','CH₃–[COOH]|＋|CH₃–[OH]','CH₃–[COO]–CH₃','酢酸 ＋ メタノール','酢酸メチル','カルボキシ基とヒドロキシ基から新しい結合ができた。','酸触媒によるエステル化','酢酸とメタノールを反応させると酢酸メチルと水が生じる。'),
Q(18,'esterify','H–[COOH]|＋|CH₃CH₂–[OH]','H–[COO]–CH₂CH₃','ギ酸 ＋ エタノール','ギ酸エチル','−COOH を持つ分子と −OH を持つ分子が結合した。','酸触媒によるエステル化','ギ酸とエタノールからギ酸エチルが得られる。'),
Q(19,'hydrolyze','H–[COO]–CH₃','H–[COOH]|＋|CH₃–[OH]','ギ酸メチル','ギ酸 ＋ メタノール','エステルから2つの分子が生じた。','水と酸触媒で加水分解','水によってエステル結合が分解される。'),
Q(20,'saponify','CH₃–[COO]–CH₃','CH₃–[COONa]|＋|CH₃–OH','酢酸メチル','酢酸ナトリウム ＋ メタノール','カルボン酸そのものではなく、ナトリウム塩が生成している。','水酸化ナトリウム水溶液によるけん化','エステルの塩基性加水分解。選択肢ではより具体的な「けん化」を選ぶ。'),
Q(21,'saponify','CH₃–[COO]–CH₂CH₃','CH₃–[COONa]|＋|CH₃CH₂–OH','酢酸エチル','酢酸ナトリウム ＋ エタノール','反応後に Na が現れ、カルボン酸の塩とアルコールに分かれた。','水酸化ナトリウム水溶液によるけん化','水酸化ナトリウムとエステルが反応する。遊離の酢酸を生じる酸性加水分解と区別しよう。'),
Q(22,'substitute','CH₄','CH₃–[Cl]','メタン','クロロメタン','水素1個が塩素原子に取り替えられた。','光のもとで塩素による置換','メタンのHがClに置換され、塩化水素も生成する。'),
Q(23,'substitute','CH₃–CH₃','CH₃–CH₂–[Cl]','エタン','クロロエタン','二重結合はなく、Hの1つがClに変わった。','光のもとで塩素による置換','アルカンの水素原子が塩素原子に置き換わる。'),
Q(24,'polymerize','n CH₂[＝]CH₂','(–CH₂–CH₂–)ₙ','エチレン','ポリエチレン','同じ単位がたくさん連なった。小さな分子は脱離していない。','エチレンの付加重合','単量体の二重結合が開き、炭素鎖をつくる。'),
Q(25,'polymerize','n CH₂[＝]CH–CH₃','(–CH₂–CH(CH₃)–)ₙ','プロペン','ポリプロピレン','CH₃ の枝を残したまま、繰り返し構造になった。','プロペンの付加重合','二重結合が開いて多数のプロペン分子が連結する。'),
Q(26,'polymerize','n CH₂[＝]CH–Cl','(–CH₂–CH(Cl)–)ₙ','塩化ビニル','ポリ塩化ビニル','Cl の置換基が付いた単位が繰り返されている。','塩化ビニルの付加重合','単量体が二重結合を使って連結し、高分子になる。'),
Q(27,'oxidize','CH₃CH₂–[CH₂OH]','CH₃CH₂–[CHO]','1-プロパノール','プロパナール','水素が正味2個減り、末端の官能基が変わった。','第一級アルコールを穏やかに酸化','第一級アルコールの −CH₂OH が −CHO に変わる。'),
Q(28,'oxidize','CH₃CH₂–[CHO]','CH₃CH₂–[COOH]','プロパナール','プロピオン酸','炭素数は同じ。酸素原子が1個増加した。','アルデヒドを酸化','末端にカルボキシ基が生じる。'),
Q(29,'hydrate','HC[≡]CH','CH₃–[CHO]','アセチレン','アセトアルデヒド','炭素数は変わらず、正味 H₂O が加わった。','酸性条件・触媒によるアセチレンへの水の付加','まず不安定なビニルアルコールが生じ、アセトアルデヒドへ変化する。'),
Q(30,'halogen','CH₂[＝]CH₂','[Cl]–CH₂–CH₂–[Cl]','エチレン','1,2-ジクロロエタン','Cl が2個付き、二重結合が消えた。','塩素 Cl₂ の付加','二重結合をもつ分子に塩素が付加する。')
];
questions.forEach(q=>q.section='aliphatic');
questions.push(...makeAromaticQuestions(Q));
const distractors={
 ...aromaDistractors,
 dehydrate:['hydrate','hydrolyze','oxidize','esterify','reduce'],
 hydrolyze:['saponify','hydrate','dehydrate','esterify','reduce'],
 oxidize:['reduce','dehydrate','hydrate','hydrolyze','substitute'],
 reduce:['oxidize','hydrate','dehydrate','halogen','substitute'],
 hydrate:['hydrolyze','dehydrate','reduce','oxidize','halogen'],
 esterify:['hydrolyze','dehydrate','saponify','polymerize','substitute'],
 halogen:['substitute','reduce','hydrate','oxidize','dehydrate'],
 substitute:['halogen','hydrate','reduce','oxidize','dehydrate'],
 polymerize:['dehydrate','esterify','substitute','halogen','reduce'],
 saponify:['hydrolyze','esterify','dehydrate','hydrate','substitute']
};
const categoryLabels={aliphatic:'脂肪族',aromatic:'芳香族',mixed:'全範囲'};
let config={num:'15',difficulty:'guide',names:false,category:'aromatic'};
let queue=[],caseIndex=0,answers=[],choices=[],selected=null,streak=0,best=0,score=0,elapsed=0,startTime=0,currentView='game',finished=false,hintUsed=false,reviewMode=false;
let lastWrong=[];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fmtTime=ms=>{const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const nowElapsed=()=>elapsed+(startTime?Date.now()-startTime:0);
function stopTimer(){if(startTime){elapsed+=Date.now()-startTime;startTime=0}}
function startTimer(){if(!startTime&&!finished)startTime=Date.now()}
function loadHistory(){try{const v=JSON.parse(localStorage.getItem('chemDetectiveHistory-v1')||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function saveHistory(entry){try{localStorage.setItem('chemDetectiveHistory-v1',JSON.stringify([entry,...loadHistory()].slice(0,40)))}catch{}}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sprite(el,source,x,y,w,h,fullW,alt){
 // The sprite is rendered at a uniform scale; clip to the intended portrait rectangle.
 el.style.aspectRatio=w+'/'+h;
 const im=document.createElement('img');im.src=source;im.alt=alt||'';im.style.width=(fullW/w*100)+'%';im.style.left=(-x/w*100)+'%';im.style.top=(-y/h*100)+'%';el.append(im);
}
function portrait(el,p){
 if(p.image){el.style.aspectRatio='3/2';const im=document.createElement('img');im.src=p.image;im.alt=p.alias+'のイラスト';im.style.cssText='width:100%;height:100%;left:0;top:0;object-fit:cover';el.append(im)}
 else if(p.aromaTile){let [x,y]=p.aromaTile;sprite(el,'aromatic-suspects.png',x*512+5,y*512+[[60,25,35],[25,25,45]][y][x],502,335,1536,p.alias+'のイラスト')}
 else if(p.tile){let [x,y]=p.tile;sprite(el,'suspects.png',x*512+5,y*512+74,502,335,1536,p.alias+'のイラスト')}
 else {const [x,y,w,h]=p.sprite;sprite(el,'reference.png',x+(w-250)/2,y,250,167,1672,p.alias+'のイラスト')}
}
function card(id,i,interactive=true){
 const p=profiles[id],el=document.createElement(interactive?'button':'div');el.className='suspect';if(interactive){el.type='button';el.dataset.culprit=id;el.setAttribute('aria-label',(i+1)+': '+p.alias+'、'+p.reaction);}
 const art=document.createElement('div');art.className='portrait sprite';portrait(art,p);el.append(art);
 if(interactive){const badge=document.createElement('span');badge.className='card-badge';badge.textContent=i+1;el.append(badge)}
 const info=document.createElement('div');info.className='info';
 info.innerHTML='<div class="alias">'+p.alias+'</div><div class="reaction">'+p.reaction+'</div>'+((!interactive||config.difficulty==='guide')?'<p class="clue">'+p.clue+'</p>':'')+(!interactive?'<p class="clue"><b>代表的な手口：</b>'+p.example+'</p>':'');
 el.append(info);if(interactive)el.addEventListener('click',()=>answer(id));return el;
}
function renderFormula(el,formula,reveal){
 el.classList.toggle('aromatic',typeof formula==='object');
 if(typeof formula==='object'){
  el.classList.remove('long');
  el.innerHTML=drawAromaticStructure(formula,reveal,escapeHTML);
  return;
 }
 const raw=formula.replaceAll('[','').replaceAll(']','');
 el.classList.toggle('long',Math.max(...raw.split('|').map(s=>s.length))>=13);
 el.innerHTML=formula.split('|').map(line=>line==='＋'?'<span class="formline plus">＋</span>':'<span class="formline">'+escapeHTML(line).replace(/\[([^\]]+)\]/g,(_,v)=>reveal?'<span class="change">'+v+'</span>':v)+'</span>').join('');
}
function renderFormulaPair(q,reveal){
 renderFormula($('before'),q.before,reveal);renderFormula($('after'),q.after,reveal);
 $('beforeName').textContent=(reveal||config.names)?q.bname:'';
 $('afterName').textContent=(reveal||config.names)?q.aname:'';
}
function renderStats(){
 $('count').textContent=(caseIndex+1)+'/'+queue.length;
 $('score').textContent=score;$('streak').textContent=streak;$('time').textContent=fmtTime(nowElapsed());
 $('progress').style.width=(answers.length/queue.length*100)+'%';
}
function renderCase(){
 const q=queue[caseIndex];selected=null;hintUsed=false;
 $('caseNo').textContent=categoryLabels[q.section]+'  CASE '+String(caseIndex+1).padStart(2,'0');
 renderFormulaPair(q,false);
 $('context').textContent=q.context||'主な反応物・生成物を示しています（副生成物などは省略）。';
 $('cards').replaceChildren(...choices[caseIndex].map((id,i)=>card(id,i)));
 $('feedback').className='feedback';$('feedback').textContent='';$('next').disabled=true;
 $('next').textContent=caseIndex===queue.length-1?'捜査結果を見る':'次の事件へ';
 $('hint').disabled=false;$('hintText').hidden=true;$('keyHelp').textContent='キー 1–4 で選択';
 $('speech').innerHTML='事件発生！<br>構造式から犯人の手口を推理しよう。';
 renderStats();
}
function newGame(pool=null,first=false){
 stopTimer();reviewMode=!!pool;
 const candidates=config.category==='mixed'?questions:questions.filter(q=>q.section===config.category);
 const total=config.num==='all'?candidates.length:Number(config.num);
 queue=pool?shuffle(pool):shuffle(candidates);
 if(first){const intro=config.category==='aromatic'?31:1;const q=queue.find(q=>q.id===intro);if(q){queue=queue.filter(a=>a.id!==intro);queue.unshift(q);}}
 if(!pool)queue=queue.slice(0,total);
 if(!queue.length)return;
 choices=queue.map(q=>shuffle([q.culprit,...shuffle(q.options||distractors[q.culprit]).slice(0,3)]));
 syncCategory();
 caseIndex=0;answers=[];score=0;streak=0;best=0;elapsed=0;finished=false;
 renderCase();showView('game');startTimer();
}
function answer(id){
 if(selected||finished||currentView!=='game')return;
 const q=queue[caseIndex];selected=id;const good=id===q.culprit;
 if(good){score++;streak++;best=Math.max(best,streak)}else streak=0;
 answers.push({q,selected:id,good,hint:hintUsed});
 [...$('cards').children].forEach(el=>{
 const k=el.dataset.culprit;el.disabled=true;
 if(k===q.culprit||k===id){const correct=k===q.culprit;el.classList.add(correct?'correct':'wrong');const s=document.createElement('span');s.className='outcome';s.textContent=correct?'犯人':'誤認';el.append(s)}else el.classList.add('dim')
 });
 renderFormulaPair(q,true);const p=profiles[q.culprit];
 $('feedback').className='feedback show'+(good?'':' bad');
 $('feedback').innerHTML='<strong>'+(good?'事件解決！':'残念、真犯人は…')+' '+p.alias+'（'+p.reaction+'）</strong><p>'+q.explain+'</p><p class="op">代表的な操作：'+q.operation+'</p>';
 $('speech').innerHTML=good?'お見事！<br>構造の変化から見事に犯人を見抜いたね。':'惜しい！<br>赤くなった構造と真犯人の手口を覚えよう。';
 $('hint').disabled=true;$('next').disabled=false;renderStats();
 if(caseIndex===queue.length-1)stopTimer();
 $('keyHelp').textContent='Enter で次の事件へ';
 if($('feedback').getBoundingClientRect().bottom>window.innerHeight) $('feedback').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function nextCase(){
 if(!selected||finished)return;
 if(caseIndex+1===queue.length){finish();return;}
 caseIndex++;renderCase();if(window.scrollY>80)window.scrollTo({top:0,behavior:'instant'});
}
function showHint(){
 if(selected||hintUsed)return;hintUsed=true;$('hint').disabled=true;
 $('hintText').textContent='捜査メモ：'+queue[caseIndex].hint;$('hintText').hidden=false;
}
function showView(id){
 if(id==='game'&&finished)id='result';
 if(currentView==='game'&&id!=='game')stopTimer();
 currentView=id;document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!==id);
 document.querySelectorAll('.nav button').forEach(e=>e.classList.toggle('active',e.dataset.view===(id==='result'?'game':id)));
 if(id==='game'&&!finished&&!((caseIndex===queue.length-1)&&selected))startTimer();
 if(id==='history')renderHistory();
 // Navigation is not tied to the timer while reading the catalog.
}
function finish(){
 if(finished)return;stopTimer();finished=true;lastWrong=answers.filter(a=>!a.good).map(a=>a.q);
 const total=queue.length,acc=Math.round(score/total*100);
 const entry={date:new Date().toLocaleString('ja-JP'),total,score,ms:elapsed,difficulty:config.difficulty,hints:answers.filter(a=>a.hint).length,review:reviewMode,category:config.category};
 saveHistory(entry);
 $('summary').innerHTML='<div class="metric"><span>解決事件</span><strong>'+score+'/'+total+'</strong></div><div class="metric"><span>正解率</span><strong>'+acc+'%</strong></div><div class="metric"><span>捜査時間</span><strong>'+fmtTime(elapsed)+'</strong></div>';
 $('resultText').textContent='連続正解：'+best+'問　｜　ヒント使用：'+entry.hints+'回'+(score===total?'　全事件解決！':'');
 $('reviewList').replaceChildren();
 if(!lastWrong.length){$('reviewList').textContent='すべての事件を解決しました。'}else answers.filter(a=>!a.good).forEach(a=>{
 const el=document.createElement('div');el.className='review-item';
 el.innerHTML='<b>'+a.q.bname+' → '+a.q.aname+'</b><p>真犯人：'+profiles[a.q.culprit].alias+'（'+profiles[a.q.culprit].reaction+'）</p><p>'+a.q.explain+'</p>';$('reviewList').append(el);
 });
 $('reviewWrong').disabled=!lastWrong.length;showView('result');
}
function renderHistory(){
 const hist=loadHistory();
 if(!hist.length){$('historyBody').innerHTML='<p class="empty">まだ捜査記録はありません。</p>';return}
 const rows=hist.map(h=>'<tr><td>'+escapeHTML(h.date)+'</td><td>'+escapeHTML(categoryLabels[h.category]||'脂肪族')+'</td><td>'+Number(h.score)+'/'+Number(h.total)+'</td><td>'+Math.round(h.score/h.total*100)+'%</td><td>'+fmtTime(h.ms)+'</td><td>'+(h.review?'再捜査':h.difficulty==='guide'?'見習い':'名探偵')+'</td></tr>').join('');
 $('historyBody').innerHTML='<div style="overflow-x:auto"><table class="history-table"><thead><tr><th>日時</th><th>範囲</th><th>正解</th><th>正解率</th><th>時間</th><th>レベル</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function syncCategory(){
 $('category').value=config.category;
 document.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===config.category;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
}
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{
 const category=b.dataset.category;
 if(category===config.category&&!reviewMode)return;
 if(!finished&&answers.length>0&&!confirm('捜査範囲を変更すると、途中の捜査はリセットされます。変更しますか？'))return;
 config.category=category;newGame(null,true);
});
document.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>showView(el.dataset.view));
$('next').onclick=nextCase;$('hint').onclick=showHint;
$('start').onclick=()=>{config={num:$('num').value,difficulty:$('difficulty').value,names:$('names').checked,category:$('category').value};newGame()};
$('again').onclick=()=>newGame();$('reviewWrong').onclick=()=>newGame(lastWrong);
$('clearHistory').onclick=()=>{if(confirm('このブラウザの捜査記録をすべて消去しますか？')){try{localStorage.removeItem('chemDetectiveHistory-v1')}catch{}renderHistory()}};
document.addEventListener('keydown',e=>{
 if(currentView!=='game'||e.repeat||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;
 if(['1','2','3','4'].includes(e.key)&&!selected){e.preventDefault();answer(choices[caseIndex][Number(e.key)-1])}
 else if(e.key==='Enter'&&selected&&!document.activeElement.closest('.nav')){e.preventDefault();nextCase()}
 else if(e.key.toLowerCase()==='h'&&!selected){e.preventDefault();showHint()}
});
sprite($('cat'),'reference.png',0,471,310,350,1672,'猫の探偵');
$('catalogCards').replaceChildren(...Object.keys(profiles).map((id,i)=>card(id,i,false)));
newGame(null,true);
setInterval(()=>{if(currentView==='game'&&!finished)$('time').textContent=fmtTime(nowElapsed())},300);
