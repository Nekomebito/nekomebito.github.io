'use strict';
const $=id=>document.getElementById(id);
const db=window.EPISODES;
const key='chemicalIndustryStories.v1';
let memory={};
try{memory=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(memory))}catch{}}
function record(id){let r=memory[id];if(!r||typeof r!=='object')r=memory[id]={scene:0,visited:[],wrong:[],attempts:0,best:0,last:null};r.visited=Array.isArray(r.visited)?r.visited:[];r.wrong=Array.isArray(r.wrong)?r.wrong:[];return r}
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function button(label,fn,cls){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b}
function shuffle(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
let current=0,pos=0,view='home',mode='idle',epoch=0,timer=0,utterance=null,recording=null,run=null;
const episode=()=>db[current];
const audioPlayer=new Audio();audioPlayer.preload='auto';
function updateHome(){
 const studied=db.filter(e=>record(e.id).visited.length===e.scenes.length).length;
 const misses=db.reduce((sum,e)=>sum+record(e.id).wrong.length,0);
 const count=db.reduce((sum,e)=>sum+e.scenes.length,0);
 $('homeStats').textContent='全 '+db.length+' 話・'+count+' 幕　｜　問題 '+db.reduce((s,e)=>s+e.questions.length,0)+' 問　｜　閲覧済 '+studied+'/'+db.length+' 話　｜　要復習 '+misses+' 問';
 const list=$('episodes');list.replaceChildren();
 db.forEach((e,i)=>{
  const r=record(e.id);
  const card=el('article',undefined,'episode');
  card.append(el('div',String(i+1).padStart(2,'0')+'　'+e.product,'tag'),el('h3',e.name),el('p',e.theme,'theme'));
  const actions=el('div',undefined,'episode-actions');
  actions.append(button(r.visited.length?'紙芝居を開く':'紙芝居を見る',()=>openEpisode(i,'story'),'primary'),button('クイズ',()=>openEpisode(i,'quiz')),button('資料',()=>openEpisode(i,'ref')));
  actions.append(el('small',r.visited.length+'/'+e.scenes.length+' 幕'+(r.wrong.length?' ／ 復習 '+r.wrong.length+'問':'')));
  card.append(actions);list.append(card);
 });
}
function setView(v){
 view=v;$('home').hidden=v!=='home';$('lesson').hidden=v==='home';$('homeBtn').hidden=v==='home';
 for (const tab of ['story','quiz','ref']){ $(tab+'View').hidden=v!==tab;$(tab+'Tab').classList.toggle('selected',v===tab);$(tab+'Tab').setAttribute('aria-pressed',String(v===tab)); }
}
function home(){stop();run=null;setView('home');updateHome();window.scrollTo(0,0)}
function openEpisode(i,v){
 stop();run=null;current=i;const e=episode(),r=record(e.id);pos=Math.max(0,Math.min(e.scenes.length-1,r.scene||0));
 $('lessonProduct').textContent=e.product;$('lessonTitle').textContent=e.name;$('lessonTheme').textContent=e.theme;
 openView(v);window.scrollTo(0,0);
}
function openView(v){
 stop();run=null;setView(v); if(v==='story'){renderStory();}else if(v==='quiz'){showQuizMenu();}else if(v==='ref'){renderRefs()}
}
function drawProgress(){
 const e=episode(),p=$('progress'),ls=$('sceneList');p.replaceChildren();ls.replaceChildren();
 e.scenes.forEach((s,i)=>{
  const b=button('',()=>goScene(i));b.className=i===pos?'active':i<pos?'done':'';b.title=(i+1)+'幕 '+s[0];b.setAttribute('aria-label',b.title);b.setAttribute('aria-current',String(i===pos));p.append(b);
  const c=button(String(i+1).padStart(2,'0')+'　'+s[0],()=>goScene(i));c.setAttribute('aria-current',String(i===pos));ls.append(c);
 });
}
function renderStory(){
 const e=episode(),s=e.scenes[pos],r=record(e.id);
 r.scene=pos;if(!r.visited.includes(pos))r.visited.push(pos);save();
 $('act').textContent='第'+(pos+1)+'幕 / 全'+e.scenes.length+'幕';
 $('sceneNumber').textContent='ACT '+String(pos+1).padStart(2,'0');
 $('sceneTitle').textContent=s[0];$('art').textContent=s[1];$('formula').textContent=s[3];$('formula').hidden=!s[3];
 $('nar').replaceChildren();
 // Short paragraphs keep the narrative readable without introducing extra text.
 const sentences=s[2].match(/[^。！？]+[。！？]?/g)||[s[2]];let para='';
 sentences.forEach((t,j)=>{para+=t;if(para.length>=80&&j<sentences.length-1){$('nar').append(el('p',para));para=''}});if(para)$('nar').append(el('p',para));
 $('prev').disabled=pos===0;$('next').disabled=pos===e.scenes.length-1;
 $('endBox').hidden=pos!==e.scenes.length-1;drawProgress();updateControls();
}
function clearSpeech(){
 epoch++;clearTimeout(timer);timer=0;if(recording){recording.onended=null;recording.onerror=null;recording.onplaying=null;recording.pause();recording=null;}
 if('speechSynthesis' in window){try{window.speechSynthesis.cancel()}catch{}}
 utterance=null;
}
function stop(msg=''){clearSpeech();mode='idle';if($('storyStatus')){$('storyStatus').textContent=msg||'手動送り';updateControls()}}
function updateControls(){
 $('play').textContent=mode==='speech'?'■ ナレーション停止':'▶ 連続ナレーション';
 $('play').setAttribute('aria-pressed',String(mode==='speech'));
 $('pause').disabled=mode==='idle';$('pause').textContent=mode==='paused'?'再開':'一時停止';
 $('textAuto').textContent=mode==='text'?'■ 文字自動送り停止':'文字自動送り';
 $('textAuto').setAttribute('aria-pressed',String(mode==='text'));
}
function goScene(i){
 if(i<0||i>=episode().scenes.length)return;
 const prev=mode;clearSpeech();pos=i;renderStory();
 if(prev==='speech'){startSpeech()}else if(prev==='text'){startText()}else{mode=prev;updateControls();$('storyStatus').textContent=mode==='paused'?'一時停止中':'手動送り'}
}
function advance(which,id){
 if(id!==epoch||mode!==which||view!=='story')return;
 if(pos===episode().scenes.length-1){stop('全幕終了');return}
 // Keep the mode: selecting the next scene initiates the next narration.
 goScene(pos+1);
}
let pausedFrom='speech';
function startText(){
 clearSpeech();mode='text';updateControls();$('storyStatus').textContent='文字自動送り中';
 const id=epoch,s=episode().scenes[pos];timer=setTimeout(()=>advance('text',id),Math.max(10000,s[2].length*105));
}
function speechFailed(id,msg){if(id!==epoch)return;stop('読み上げできません');$('voiceNote').textContent=msg+' 「文字自動送り」または手動送りで閲覧できます。'}
function startBrowserSpeech(){
 clearSpeech();mode='speech';updateControls();$('storyStatus').textContent='ナレーション準備中';
 const id=epoch;
 if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){speechFailed(id,'このブラウザは音声読み上げに対応していません。');return}
 const s=episode().scenes[pos],lines=[s[0]+'。',...(s[2].match(/[^。！？]+[。！？]?/g)||[s[2]])];
 let i=0;
 const speak=()=>{
  if(epoch!==id||mode!=='speech')return;
  if(i===lines.length){$('storyStatus').textContent='幕の切り替え';timer=setTimeout(()=>advance('speech',id),650);return}
  try{
   const u=new SpeechSynthesisUtterance(lines[i++]);utterance=u;u.lang='ja-JP';u.rate=Number($('rate').value);
   const voices=speechSynthesis.getVoices(),jp=voices.find(v=>v.lang.toLowerCase().replace('_','-')==='ja-jp')||voices.find(v=>v.lang.toLowerCase().startsWith('ja'));
   if(jp)u.voice=jp;
   u.onstart=()=>{if(id!==epoch)return;clearTimeout(timer);$('storyStatus').textContent='ナレーション再生中';timer=setTimeout(()=>speechFailed(id,'音声の応答が止まりました。'),75000)};
   u.onend=()=>{if(id!==epoch||mode!=='speech')return;clearTimeout(timer);timer=setTimeout(speak,110)};
   u.onerror=e=>{if(id===epoch)speechFailed(id,'日本語の音声が再生できませんでした（'+e.error+'）。')};
   timer=setTimeout(()=>speechFailed(id,'日本語読み上げの開始を確認できませんでした。'),12000);speechSynthesis.speak(u);
  }catch{speechFailed(id,'音声を再生できませんでした。')}
 };
 $('voiceNote').textContent='音声が終わると次の幕へ進みます。途中停止後の再開は現在の幕の冒頭から。左右キーで手動移動できます。';
 speak();
}
function startSpeech(){
 clearSpeech();mode='speech';updateControls();$('storyStatus').textContent='ナレーション準備中';
 const id=epoch;
 const clip=audioPlayer;clip.src='voice/'+episode().id+'-'+String(pos+1).padStart(2,'0')+'.mp3';
 recording=clip;clip.preload='auto';clip.playbackRate=Number($('rate').value);
 let failed=false;
 function fallback(){if(failed||epoch!==id)return;failed=true;startBrowserSpeech()}
 clip.onplaying=()=>{if(epoch===id&&mode==='speech')$('storyStatus').textContent='ナレーション再生中'};
 clip.onended=()=>{if(epoch===id&&mode==='speech'){$('storyStatus').textContent='幕の切り替え';timer=setTimeout(()=>advance('speech',id),650)}};
 clip.onerror=fallback;
 $('voiceNote').textContent='収録済みの日本語ナレーションが終わると次の幕へ進みます。読み上げの途中で一時停止・再開できます。左右キーで手動移動。';
 clip.play().catch(fallback);
}
$('prev').onclick=()=>goScene(pos-1);$('next').onclick=()=>goScene(pos+1);
$('restart').onclick=()=>{stop();goScene(0)};
$('play').onclick=()=>{if(mode==='speech'||(mode==='paused'&&pausedFrom==='speech'))stop();else startSpeech()};
$('textAuto').onclick=()=>{if(mode==='text')stop();else startText()};
$('pause').onclick=()=>{
 if(mode==='paused'){
  if(pausedFrom==='speech'&&recording){
   mode='speech';updateControls();$('storyStatus').textContent='ナレーション再開中';recording.play().catch(()=>startSpeech());
  }else if(pausedFrom==='text')startText();else startSpeech();return;
 }
 if(mode==='speech'||mode==='text'){
  pausedFrom=mode;
  if(mode==='speech'&&recording&&!recording.ended){clearTimeout(timer);recording.pause()}else clearSpeech();
  mode='paused';$('storyStatus').textContent='一時停止中';updateControls();
 }
};
$('rate').onchange=()=>{if(recording)recording.playbackRate=Number($('rate').value);else if(mode==='speech')startBrowserSpeech()};
$('endQuiz').onclick=()=>openView('quiz');$('homeBtn').onclick=home;
$('storyTab').onclick=()=>openView('story');$('quizTab').onclick=()=>openView('quiz');$('refTab').onclick=()=>openView('ref');
function renderRefs(){
 const e=episode(),facts=$('keyFacts');facts.replaceChildren();
 e.scenes.forEach((s,i)=>{if(!s[3])return;const a=el('article');a.append(el('small',(i+1)+'幕 '+s[0]),el('b',s[3]));facts.append(a)});
 const refs=$('refs');refs.replaceChildren();e.sources.forEach(s=>{const li=el('li'),a=el('a',s[0]);a.href=s[1];a.target='_blank';a.rel='noopener noreferrer';li.append(a,el('small',s[2]));refs.append(li)});
}
function showQuizMenu(){
 run=null;$('quizMenu').hidden=false;$('questionBox').hidden=true;$('quizResult').hidden=true;
 const e=episode(),r=record(e.id),menu=$('quizModes');menu.replaceChildren();
 const modes=[['全15問','知識と考察をまとめて確認',e.questions.map((_,i)=>i)],['知識10問','反応式・化学の基礎',e.questions.map((q,i)=>q[0]==='知識'?i:-1).filter(i=>i>=0)],['考察5問','理由・計算・判断',e.questions.map((q,i)=>q[0]==='考察'?i:-1).filter(i=>i>=0)],['誤答復習（'+r.wrong.length+'問）','以前に間違えた問題を再出題',r.wrong.filter(i=>Number.isInteger(i)&&i>=0&&i<e.questions.length)]];
 modes.forEach(([name,desc,indices])=>{const b=button(name,()=>startQuiz(indices,name));b.append(el('small',desc));b.disabled=indices.length===0;menu.append(b)});
 $('quizHistory').textContent=r.last?'前回：'+r.last.score+'/'+r.last.total+' 問正解　｜　復習待ち '+r.wrong.length+' 問':'まだ解答履歴がありません。紙芝居を閲覧せずに挑戦できます。';
}
function startQuiz(indices,label){
 if(!indices.length)return;
 run={indices:[...indices],label,index:0,score:0,answers:[],selected:null,order:[]};$('quizMenu').hidden=true;$('quizResult').hidden=true;$('questionBox').hidden=false;renderQuestion();
}
function questionNow(){return episode().questions[run.indices[run.index]]}
function renderQuestion(){
 const q=questionNow();run.selected=null;run.order=shuffle([0,1,2,3]);
 $('questionProgress').textContent='第 '+(run.index+1)+' / '+run.indices.length+' 問';
 $('score').textContent='正解 '+run.score+' 問';$('qtype').textContent=q[0];$('question').textContent=q[1];
 $('choices').replaceChildren();run.order.forEach((o,i)=>{const b=button((i+1)+'.　'+q[2][o],()=>answer(o));b.dataset.choice=String(o);$('choices').append(b)});
 $('feedback').hidden=true;$('nextQuestion').disabled=true;$('nextQuestion').textContent=run.index===run.indices.length-1?'結果を見る':'次の問題';
}
function answer(choice){
 if(!run||run.selected!==null)return;
 const q=questionNow(),correct=choice===q[3],index=run.indices[run.index],r=record(episode().id);
 run.selected=choice;run.answers.push({index,choice,correct});
 if(correct){run.score++;r.wrong=r.wrong.filter(i=>i!==index)}else if(!r.wrong.includes(index))r.wrong.push(index);
 save();$('score').textContent='正解 '+run.score+' 問';
 [...$('choices').children].forEach(b=>{b.disabled=true;if(+b.dataset.choice===q[3])b.classList.add('correct');else if(+b.dataset.choice===choice)b.classList.add('wrong')});
 const f=$('feedback');f.hidden=false;f.className='feedback'+(correct?'':' bad');f.replaceChildren(el('b',correct?'○ 正解！':'× 不正解 — 正解：'+q[2][q[3]]),el('div',q[4]));
 $('nextQuestion').disabled=false;$('nextQuestion').focus({preventScroll:true});
}
function nextQ(){if(!run||run.selected===null)return;if(run.index+1<run.indices.length){run.index++;renderQuestion()}else finishQuiz()}
function finishQuiz(){
 const r=record(episode().id);r.attempts=(r.attempts||0)+1;r.last={score:run.score,total:run.indices.length};if(run.indices.length===15)r.best=Math.max(r.best||0,run.score);save();
 $('questionBox').hidden=true;$('quizResult').hidden=false;$('resultTitle').textContent=run.score+' / '+run.indices.length+' 問 正解';
 const missed=run.answers.filter(a=>!a.correct);
 $('resultDetail').textContent=missed.length?'間違えた '+missed.length+' 問を復習できます。':'全問正解です。';
 const rows=$('resultReview');rows.replaceChildren();missed.forEach(a=>{const q=episode().questions[a.index],row=el('div',undefined,'resultrow');row.append(el('b',q[1]),el('div','正解：'+q[2][q[3]]),el('div',q[4]));rows.append(row)});
 $('reviewNow').disabled=!missed.length;$('reviewNow').onclick=()=>startQuiz(missed.map(a=>a.index),'今回の誤答');
}
$('nextQuestion').onclick=nextQ;$('quitQuiz').onclick=showQuizMenu;$('backQuiz').onclick=showQuizMenu;
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['SELECT','TEXTAREA','INPUT'].includes(document.activeElement.tagName))return;if(view==='story'){if(e.key==='ArrowLeft'){e.preventDefault();goScene(pos-1)}else if(e.key==='ArrowRight'){e.preventDefault();goScene(pos+1)}}else if(view==='quiz'&&run&&!$('questionBox').hidden){if(/^[1-4]$/.test(e.key)&&run.selected===null){e.preventDefault();answer(run.order[Number(e.key)-1])}}});
window.addEventListener('pagehide',()=>clearSpeech());
home();
