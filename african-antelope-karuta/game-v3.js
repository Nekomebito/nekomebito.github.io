(() => {
'use strict';
const qs = id => document.getElementById(id);
const el=Object.fromEntries(['board','start','left','wrong','time','prompt','feedback','replay','reveal','results','resultText','review','standard','similar','group','groupRow','keys','bySound','byPicture','question','questionImage','questionPlaceholder','replayHint'].map(k=>[k,qs(k)]));
const audio=globalThis.antelopeAudio;
const facts=globalThis.ANTELOPE_GUIDE;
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
let textMode=false, fallback=!audio.ready(), voiceToken=0, pausedAt=0;
const images = new Map();
function shuffle(src){
  const a=src.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function fmt(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function drawTimer(){el.time.textContent=fmt(running?(pausedAt||performance.now())-startedAt:elapsed);}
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
      if(audio.pref.lang==='en'||audio.pref.lang==='both'){const sub=document.createElement('small');sub.className='card-english';sub.textContent=facts[item.id].en;name.append(sub);}
    }else{
      b.append(createAntelopeArt(item.id),label);
    }
     b.addEventListener('click',()=>pick(i));slot.append(b);return slot;
  });
  el.board.replaceChildren(...slots);
}
function labelPrompt(){
  el.reveal.setAttribute('aria-pressed',String(textMode||fallback));
  el.reveal.textContent=fallback?'文字で出題':textMode?'名前を隠す':'名前を表示';
  el.reveal.disabled=fallback;
  if(running)el.prompt.textContent=namesOnly()?'この動物の名前は？':(textMode||fallback)?audio.nameLabel(order[at]):'読み上げを聞いて札を取ろう';
}
function pictureState(){
  const show=namesOnly()&&running;
  el.question.hidden=!namesOnly();
  el.questionImage.hidden=!show;
  el.questionPlaceholder.hidden=show;
  if(show){
    const id=order[at].id;
    if(el.questionImage.dataset.species!==id){
      el.questionImage.replaceChildren(createAntelopeArt(id,{label:'出題されたレイヨウの全身図と大きさ比較図'}));
      el.questionImage.dataset.species=id;
    }
  }else{
    el.questionImage.replaceChildren();
    delete el.questionImage.dataset.species;
  }
}
function announce(){
  const token=++voiceToken;
  if(!running||pausedAt)return;
  if(namesOnly()){pictureState();labelPrompt();return;}
  audio.cancel();
  fallback=!audio.ready();el.replay.disabled=!audio.ready();labelPrompt();
  if(fallback)return;
  const fail=()=>{if(running&&token===voiceToken&&!pausedAt){fallback=true;labelPrompt();el.feedback.textContent='音声を再生できないため、名前を表示しました。';}};
  audio.speak(order[at],{fail,partial:()=>{if(token===voiceToken)el.feedback.textContent='一部の言語の音声がないため、利用できる音声のみ読み上げます。';}});
}
function start(){
  voiceToken++;audio.cancel();pausedAt=0;fallback=!audio.ready();
  clearInterval(interval);elapsed=0;misses=0;at=0;taken=new Set();errors=new Set();lockUntil=0;
  cards=shuffle(pool()).slice(0,STANDARD_COUNT);order=shuffle(cards);running=true;startedAt=performance.now();
  el.results.hidden=true;el.replay.disabled=namesOnly()||!audio.ready();el.start.hidden=true;
  el.feedback.textContent='札の位置は固定。取ったところは空いたままです。';
  drawBoard();state();interval=setInterval(drawTimer,250);announce();
}
function pick(i){
  if(!running||pausedAt||taken.has(i)||performance.now()<lockUntil||i<0||i>=cards.length)return;
  const b=el.board.children[i].firstElementChild;
  const target=order[at];
  if(cards[i].id!==target.id){
    misses++;errors.add(target.name);state();audio.beep(false);
    el.feedback.textContent='× お手つき。札はそのままです。';
    b.classList.add('miss');setTimeout(()=>b.classList.remove('miss'),360);return;
  }
  lockUntil=performance.now()+270;
  taken.add(i);b.classList.remove('miss');b.classList.add('taken');b.disabled=true;
  const focusWasCard=document.activeElement===b;
  el.feedback.textContent='○ 正解！ '+audio.nameLabel(target);audio.beep(true);
  if(namesOnly())audio.speak(target);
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
  if(!namesOnly())audio.cancel();pausedAt=0;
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
  ++voiceToken;audio.cancel();pausedAt=0;clearInterval(interval);
  elapsed=0;misses=0;at=0;taken=new Set();errors=new Set();lockUntil=0;running=false;
  fallback=!audio.ready();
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
el.reveal.addEventListener('click',()=>{if(fallback)return;textMode=!textMode;labelPrompt();});
document.addEventListener('keydown', e=>{
  if(!running||pausedAt||qs('gamePanel').hidden||qs('soundSettings').open||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]'))return;
  if(/^[1-8]$/.test(e.key)){pick(Number(e.key)-1);return;}
  if(!namesOnly()&&e.code==='Space'&&!e.target.closest('button,a,input,select,textarea')){e.preventDefault();announce();}
});
function pauseRound(){
  if(!running||pausedAt)return;pausedAt=performance.now();++voiceToken;audio.cancel();drawTimer();
}
function continueRound(){
  if(!running||!pausedAt||qs('gamePanel').hidden||qs('soundSettings').open)return;
  startedAt+=performance.now()-pausedAt;pausedAt=0;
  if(namesOnly()){pictureState();labelPrompt();}else announce();
}
document.addEventListener('antelope:viewchange',e=>e.detail==='guide'?pauseRound():continueRound());
document.addEventListener('antelope:settingsopen',pauseRound);
document.addEventListener('antelope:settingsclose',continueRound);
document.addEventListener('antelope:voicechange',()=>{
  fallback=!audio.ready();if(running){
    el.replay.disabled=namesOnly()||!audio.ready();labelPrompt();
    if(namesOnly()){const prev=new Set(taken);drawBoard();for(const i of prev){const b=el.board.children[i].firstElementChild;b.classList.add('taken');b.disabled=true;}}
  }else reset();
});
document.addEventListener('antelope:voicesready',()=>{
  if(running&&!namesOnly()){el.replay.disabled=!audio.ready();if(!audio.ready()){fallback=true;labelPrompt();}}
});
reset();
for(const item of deck){const img=new Image();img.src='cards/'+item.id+'.webp';images.set(item.id,img);}
})();

