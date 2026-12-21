(() => {
'use strict';
const qs = id => document.getElementById(id);
const el=Object.fromEntries(['board','start','left','wrong','time','prompt','feedback','replay','reveal','results','resultText','review','standard','similar','group','groupRow','keys','bySound','byPicture','question','questionImage','questionPlaceholder','replayHint'].map(k=>[k,qs(k)]));
const voice=qs("caller");
voice.preload='auto';
const supported=!!voice.canPlayType('audio/mpeg');
const deck = ANTELOPES;
const STANDARD_COUNT = 8;
const groups = [
  { title:'ガゼルに似た体形', ids:['thomson','grant','springbok'], cue:'体側の帯と角の開き方を見比べよう。' },
  { title:'オリックスとアダックス', ids:['gemsbok','scimitar','addax'], cue:'角の反り・ねじれと、顔の模様を見比べよう。' },
  { title:'セーブルとローン', ids:['sable','roan'], cue:'後ろに反る角と、毛色・耳の形を見比べよう。' },
  { title:'ねじれた角の仲間', ids:['kudu','nyala','bongo','eland'], cue:'角のねじれ方と、体の縞を見比べよう。' }
];
const byId = new Map(deck.map(card=>[card.id, card]));
let mode='standard',direction='sound';
const namesOnly=()=>direction==='picture';
for(const [i,g] of groups.entries())el.group.add(new Option(g.title+'（'+g.ids.length+'枚）',i));
function activeGroup(){return groups[Number(el.group.value)];}
function pool(){return mode==='standard'?deck:activeGroup().ids.map(id=>byId.get(id));}
let cards=[], order=[], taken=new Set(), errors=new Set(), misses=0, at=0;
let startedAt=0, elapsed=0, running=false, lockUntil=0, interval=0;
let textMode=!supported, fallback=!supported, voiceToken=0;
const images = new Map();
function shuffle(src){
  const a=src.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function fmt(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function drawTimer(){el.time.textContent=fmt(running?performance.now()-startedAt:elapsed);}
function state(){el.left.textContent=cards.length-taken.size;el.wrong.textContent=misses;drawTimer();}
function drawBoard(){
  el.board.dataset.count=cards.length;
  el.board.dataset.style=namesOnly()?'names':'pictures';
  el.board.setAttribute('aria-label',cards.length+(namesOnly()?'枚の名前札':'枚の絵札'));
  el.keys.textContent='数字キー 1〜'+cards.length+'：札を取る';
  const slots=cards.map((item,i)=>{
    const slot=document.createElement('div');slot.className='slot';
    const b=document.createElement('button');b.type='button';b.className='card';
    b.setAttribute('aria-label',(i+1)+'番 '+(namesOnly()?item.name:'の絵札'));b.setAttribute('aria-disabled',String(!running));
    const label=document.createElement('span');label.className='badge';label.textContent=i+1;label.setAttribute('aria-hidden','true');
    if(namesOnly()){
      const name=document.createElement('span');name.className='card-name';name.textContent=item.name;b.append(label,name);
    }else{
      const img=document.createElement('img');img.src='cards/'+item.id+'.webp';img.alt='';img.draggable=false;b.append(img,label);
    }
     b.addEventListener('click',()=>pick(i));slot.append(b);return slot;
  });
  el.board.replaceChildren(...slots);
}
function labelPrompt(){
  el.reveal.setAttribute('aria-pressed',String(textMode||fallback));
  el.reveal.textContent=(textMode||fallback)?'名前を隠す':'名前を表示';
  if(running)el.prompt.textContent=namesOnly()?'この動物の名前は？':(textMode||fallback)?order[at].name:'読み上げを聞いて札を取ろう';
}
function pictureState(){
  const show=namesOnly()&&running;
  el.question.hidden=!namesOnly();
  el.questionImage.hidden=!show;
  el.questionPlaceholder.hidden=show;
  if(show)el.questionImage.src='cards/'+order[at].id+'.webp';
  else el.questionImage.removeAttribute('src');
}
function announce(){
  const token=++voiceToken;
  labelPrompt();
  if(!running)return;
  if(namesOnly()){pictureState();return;}
  if(!supported){fallback=true;labelPrompt();return;}
  const id=order[at].id;
  const fail=()=>{if(running&&token===voiceToken){fallback=true;labelPrompt();el.feedback.textContent='音声を再生できないため、名前を表示しました。';}};
  voice.pause();
  voice.onerror=fail;
  if(voice.getAttribute('src')!=='voice/'+id+'.mp3')voice.setAttribute('src','voice/'+id+'.mp3');
  else voice.currentTime=0;
  try {
    const attempt=voice.play();
    if(attempt)attempt.then(()=>{if(token===voiceToken&&fallback){fallback=false;labelPrompt();}}).catch(fail);
  } catch(err){fail();}
}
function start(){
  voiceToken++;
  clearInterval(interval);elapsed=0;misses=0;at=0;taken=new Set();errors=new Set();lockUntil=0;
  cards=shuffle(pool()).slice(0,STANDARD_COUNT);order=shuffle(cards);running=true;startedAt=performance.now();
  el.results.hidden=true;el.replay.disabled=namesOnly()||!supported;el.start.hidden=true;
  el.feedback.textContent='札の位置は固定。取ったところは空いたままです。';
  drawBoard();state();interval=setInterval(drawTimer,250);announce();
}
function pick(i){
  if(!running||taken.has(i)||performance.now()<lockUntil||i<0||i>=cards.length)return;
  const b=el.board.children[i].firstElementChild;
  const target=order[at];
  if(cards[i].id!==target.id){
    misses++;errors.add(target.name);state();
    el.feedback.textContent='× お手つき。札はそのままです。';
    b.classList.add('miss');setTimeout(()=>b.classList.remove('miss'),360);return;
  }
  lockUntil=performance.now()+270;
  taken.add(i);b.classList.remove('miss');b.classList.add('taken');b.disabled=true;
  const focusWasCard=document.activeElement===b;
  el.feedback.textContent='○ 正解！ '+target.name;
  at++;
  if(at===cards.length){finish();return;}
  state();
  if(focusWasCard){
    if(!el.replay.disabled)el.replay.focus({preventScroll:true});
    else [...el.board.children].find(slot=>!slot.firstElementChild.disabled)?.firstElementChild.focus({preventScroll:true});
  }
  announce();
}
function finish(){
  elapsed=performance.now()-startedAt;running=false;++voiceToken;
  voice.pause();
  clearInterval(interval);state();
  el.replay.disabled=true;el.prompt.textContent=cards.length+'枚、取りきりました';
  el.questionPlaceholder.textContent='全部の札を取りました。';pictureState();
  el.start.textContent='もう一局';el.start.hidden=false;el.start.focus({preventScroll:true});
  el.resultText.textContent='タイム '+fmt(elapsed)+' ・ お手つき '+misses+'回';
  el.review.hidden=!errors.size;
  el.review.textContent=errors.size?'見直し候補：'+Array.from(errors).join('、'):'';
  el.results.hidden=false;
}
function reset(){
  ++voiceToken;voice.pause();clearInterval(interval);
  elapsed=0;misses=0;at=0;taken=new Set();errors=new Set();lockUntil=0;running=false;
  fallback=!supported;
  cards=pool().slice(0,STANDARD_COUNT);order=[];
  el.standard.setAttribute('aria-pressed',String(mode==='standard'));
  el.similar.setAttribute('aria-pressed',String(mode==='similar'));
  el.groupRow.hidden=mode==='standard';
  el.bySound.setAttribute('aria-pressed',String(!namesOnly()));
  el.byPicture.setAttribute('aria-pressed',String(namesOnly()));
  el.replay.hidden=el.reveal.hidden=el.replayHint.hidden=namesOnly();
  el.questionPlaceholder.textContent='はじめると、ここに動物の絵が出ます。';pictureState();
  el.results.hidden=true;el.replay.disabled=true;el.start.hidden=false;el.start.textContent='はじめる';
  el.prompt.textContent=namesOnly()?'絵を見て名前の札を取ろう':'聞こえた名前の札を取ろう';
  el.feedback.textContent=mode==='standard'?'18種から8枚を出題します。':activeGroup().cue;
  drawBoard();state();labelPrompt();
}
el.bySound.addEventListener('click',()=>{if(namesOnly()){direction='sound';reset();}});
el.byPicture.addEventListener('click',()=>{if(!namesOnly()){direction='picture';reset();}});
el.standard.addEventListener('click',()=>{if(mode!=='standard'){mode='standard';reset();}});
el.similar.addEventListener('click',()=>{if(mode!=='similar'){mode='similar';reset();}});
el.group.addEventListener('change',reset);
el.start.addEventListener('click',start);
el.replay.addEventListener('click',announce);
el.reveal.addEventListener('click',()=>{textMode=!(textMode||fallback);fallback=false;labelPrompt();});
document.addEventListener('keydown', e=>{
  if(!running||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]'))return;
  if(/^[1-8]$/.test(e.key)){pick(Number(e.key)-1);return;}
  if(!namesOnly()&&e.code==='Space'&&!e.target.closest('button,a,input,select,textarea')){e.preventDefault();announce();}
});
reset();
for(const item of deck){const img=new Image();img.src='cards/'+item.id+'.webp';images.set(item.id,img);}
})();
