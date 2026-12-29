(() => {
'use strict';
const $=id=>document.getElementById(id);
const deck=globalThis.ANTELOPES;
const facts=globalThis.ANTELOPE_GUIDE;
const synth=window.speechSynthesis;
const supported=!!(synth && window.SpeechSynthesisUtterance);
const key='antelope-voice-v2';
const pref={lang:'en',en:'',ja:'',volume:100,rate:1,se:10};
try {
 const saved=JSON.parse(localStorage.getItem(key)||'{}')||{};
 if(['ja','en','both','off'].includes(saved.lang))pref.lang=saved.lang;
 for(const l of ['en','ja'])if(typeof saved[l]==='string')pref[l]=saved[l];
 for(const k of ['volume','se'])if(Number.isFinite(saved[k]))pref[k]=Math.min(100,Math.max(0,saved[k]));
 if([.7,1,1.2].includes(saved.rate))pref.rate=saved.rate;
}catch{}
const allVoices=()=>supported?synth.getVoices():[];
function voices(lang){return allVoices().filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===lang);}
function selected(lang){
 const vs=voices(lang);
 return vs.find(v=>v.voiceURI===pref[lang])||vs.find(v=>v.lang.toLowerCase()===(lang==='en'?'en-us':'ja-jp'))||vs[0];
}
function languageList(override){const lang=override||pref.lang;return lang==='both'?['ja','en']:lang==='off'?[]:[lang];}
// Some browsers provide a default voice before populating getVoices().
// Match Word Invaders: first try the language-tagged default utterance.
const failedDefaults=new Set();
function canSpeak(lang){return supported&&(voices(lang).length>0||(!allVoices().length&&!failedDefaults.has(lang)));}
function ready(){return supported&&pref.volume>0&&languageList().some(canSpeak);}
function nameLabel(item){return pref.lang==='ja'||pref.lang==='off'?item.name:item.name+' / '+facts[item.id].en;}
let generation=0,timeout=0,activeUtterance=null,ac;
function cancel(){++generation;clearTimeout(timeout);activeUtterance=null;if(supported)synth.cancel();}
function speak(item,{lang,fail=()=>{},done=()=>{},partial=()=>{}}={}){
 cancel();const token=generation;
 const requested=languageList(lang);
 const available=requested.filter(canSpeak);
 if(!supported||!requested.length||!available.length||pref.volume===0){fail('選択した音声を利用できません。');return false;}
 if(available.length<requested.length)partial('一部の言語の音声がないため、利用できる音声のみ読みます。');
 function go(i){
  if(token!==generation)return;
  if(i===available.length){activeUtterance=null;done();return;}
  const l=available[i],v=selected(l),u=new SpeechSynthesisUtterance(l==='ja'?item.name:facts[item.id].en);
  activeUtterance=u;
  u.lang=v?.lang||(l==='en'?'en-US':'ja-JP');if(v)u.voice=v;
  u.volume=pref.volume/100;u.rate=pref.rate;
  const bad=()=>{
    if(token!==generation)return;
    if(!v){failedDefaults.add(l);refreshStatus();}
    if(i+1<available.length){
      u.onstart=u.onend=u.onerror=null;clearTimeout(timeout);synth.cancel();
      partial('一部の音声を再生できないため、別の言語の読み上げを試します。');go(i+1);return;
    }
    cancel();fail('読み上げに失敗しました。');
  };
  u.onstart=()=>{if(token!==generation)return;clearTimeout(timeout);timeout=setTimeout(bad,14000);};
  u.onend=()=>{if(token!==generation)return;clearTimeout(timeout);go(i+1);};
  u.onerror=bad;
  timeout=setTimeout(bad,4000);
  try{synth.speak(u);}catch{bad();}
 }
 go(0);return true;
}
function beep(ok){
 if(!pref.se)return;
 try{
 ac ||= new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.frequency.setValueAtTime(ok?660:220,t);o.frequency.exponentialRampToValueAtTime(ok?880:150,t+.09);
 g.gain.setValueAtTime(pref.se/100*.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15);
 }catch{}
}
globalThis.antelopeAudio={pref,ready,speak,cancel,beep,nameLabel};
const dialog=$('soundSettings');
const controls={lang:$('voiceLanguage'),en:$('voiceEnglish'),ja:$('voiceJapanese'),volume:$('voiceVolume'),rate:$('voiceRate'),se:$('effectVolume')};
for(const [k,c] of Object.entries(controls)){
 if(!['ja','en'].includes(k))c.value=pref[k];
 c.addEventListener('input',()=>{
  const val=['volume','se','rate'].includes(k)?Number(c.value):c.value;
  pref[k]=val;cancel();
  try{localStorage.setItem(key,JSON.stringify(pref));}catch{}
  refreshStatus();document.dispatchEvent(new Event('antelope:voicechange'));
 });
}
function fillVoices(){
 for(const l of ['ja','en']){
  const c=controls[l],vs=voices(l);c.replaceChildren(new Option('自動選択（'+(l==='en'?'米国英語優先':'日本語')+'）',''));
  for(const v of vs)c.add(new Option(v.name+' / '+v.lang,v.voiceURI));
  c.value=vs.some(v=>v.voiceURI===pref[l])?pref[l]:'';
  c.disabled=!vs.length;
 }
 refreshStatus();
}
function refreshStatus(){
 const names={en:'英語',ja:'日本語',both:'日本語＋英語',off:'読み上げなし'};
 $('voiceStatus').textContent='音声：'+names[pref.lang]+(pref.lang!=='off'&&!ready()?'（文字表示）':'');
 $('voiceVolumeLabel').textContent=String(pref.volume)+'%';
 $('effectVolumeLabel').textContent=String(pref.se)+'%';
 $('voiceAvailability').textContent=!supported?'このブラウザは音声合成に対応していません。':('利用できる音声：日本語 '+voices('ja').length+' 種 / 英語 '+voices('en').length+' 種');
 const req=languageList();
 if(req.length&&!req.every(canSpeak))$('voiceNotice').textContent='選んだ言語の一部または全部の音声がありません。使える音声だけを読み上げ、全くない場合は出題名を表示します。';
 else if(supported&&!allVoices().length)$('voiceNotice').textContent='音声一覧が空のため、Word Invadersと同様に端末の既定音声で試します。失敗した場合は名前が表示されます。';
 else $('voiceNotice').textContent='音質は端末・ブラウザに依存します。試聴で声を確認できます。';
 $('testVoice').disabled=!ready();
}
if(supported){synth.addEventListener?.('voiceschanged',()=>{if(allVoices().length)failedDefaults.clear();fillVoices();document.dispatchEvent(new Event('antelope:voicesready'));});}
fillVoices();setTimeout(fillVoices,500);setTimeout(fillVoices,1500);
$('soundOpen').addEventListener('click',()=>{
 document.dispatchEvent(new Event('antelope:settingsopen'));fillVoices();
 $('testMessage').textContent='';dialog.showModal();
});
$('soundClose').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{cancel();document.dispatchEvent(new Event('antelope:settingsclose'));});
for(const d of [dialog,$('speciesDialog')])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
$('testVoice').onclick=()=>{
 const report=t=>$('testMessage').textContent=t;
 report('試聴：インパラ / Impala');
 speak(deck.find(d=>d.id==='impala'),{fail:report,partial:report});
};
$('testEffect').onclick=()=>beep(true);
const game=$('gamePanel'),atlas=$('guidePanel');
function switchTab(view){
 const guide=view==='guide';
 if(atlas.hidden===!guide)return;
 cancel();game.hidden=guide;atlas.hidden=!guide;
 $('tabGame').setAttribute('aria-selected',String(!guide));$('tabGuide').setAttribute('aria-selected',String(guide));
 document.dispatchEvent(new CustomEvent('antelope:viewchange',{detail:view}));
 if(guide)render();
}
$('tabGame').onclick=()=>switchTab('game');
$('tabGuide').onclick=()=>switchTab('guide');
const statusNames={LC:'LC・低懸念',NT:'NT・準絶滅危惧',EN:'EN・絶滅危惧',CR:'CR・深刻な危機'};
const groups=[...new Set(deck.map(c=>facts[c.id].group))];
const search=$('guideSearch'),group=$('guideGroup'),sort=$('guideSort');
const list=$('guideCards'),individual=$('speciesDialog');
groups.forEach(g=>group.add(new Option(g,g)));
const comparisons=[
 ['すべての大きさを比較',deck.map(d=>d.id)],
 ['ガゼルに似た体形',['thomson','grant','springbok','impala']],
 ['オリックスとアダックス',['gemsbok','scimitar','addax']],
 ['セーブルとローン',['sable','roan']],
 ['ねじれた角の仲間',['kudu','nyala','bongo','eland']],
 ['草原の大型種',['waterbuck','hartebeest','wildebeest']],
 ['首の長い種・小型種',['gerenuk','dikdik','thomson']]
];
const compareSelect=$('guideComparison');
comparisons.forEach(([title],i)=>compareSelect.add(new Option(title,i)));
let compare=false,visible=[],current=0;
const range=a=>a[0]===a[1]?String(a[0]):a.join('〜');
function getVisible(){
 let items=deck.slice();
 if(compare)items=items.filter(c=>comparisons[+compareSelect.value][1].includes(c.id));
 else{
  const q=search.value.trim().toLowerCase();
  if(group.value)items=items.filter(c=>facts[c.id].group===group.value);
  if(q)items=items.filter(c=>{const f=facts[c.id];return [c.name,f.en,f.sci,f.region,f.look,f.group].join(' ').toLowerCase().includes(q);});
 }
 const order=sort.value;
 if(order==='height'||order==='mass')items.sort((a,b)=>{const x=facts[a.id][order],y=facts[b.id][order];return (y[0]+y[1])-(x[0]+x[1]);});
 else if(order==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'ja'));
 return items;
}
function makeCard(item,i){
 const f=facts[item.id],card=document.createElement('article');card.className='guide-card';
 card.innerHTML='<button class="specimen" type="button"><span class="species-title">'+item.name+'</span><span class="species-en">'+f.en+'</span></button><div class="guide-card-meta"><span>肩高 '+range(f.height)+' cm</span><span class="status-tag '+f.status+'">'+statusNames[f.status]+'</span></div>';
 const button=card.querySelector('button');
 button.prepend(createAntelopeArt(item.id,{label:item.name+'の全身図と大きさ比較図',lazy:true}));
 button.onclick=()=>showSpecies(i);
 if(compare){const p=document.createElement('p');p.className='compare-note';p.textContent=f.compare;card.append(p);}
 return card;
}
function render(){
 visible=getVisible();list.replaceChildren(...visible.map(makeCard));
 $('guideTotal').textContent=visible.length+' / '+deck.length+' 種';
 $('guideEmpty').hidden=!!visible.length;
 $('guideCards').classList.toggle('compare-grid',compare);
}
function setCompare(on){
 compare=on;$('guideListMode').setAttribute('aria-pressed',String(!on));$('guideCompareMode').setAttribute('aria-pressed',String(on));
 $('catalogFilters').hidden=on;$('compareFilters').hidden=!on;list.classList.toggle('compare-grid',on);render();
}
$('guideListMode').onclick=()=>setCompare(false);$('guideCompareMode').onclick=()=>setCompare(true);
search.oninput=group.onchange=sort.onchange=compareSelect.onchange=render;
$('guideClear').onclick=()=>{search.value='';group.value='';sort.value='original';render();search.focus();};
function setText(id,t){$(id).textContent=t;}
function showSpecies(i){
 if(!visible.length)return;current=(i+visible.length)%visible.length;
 const item=visible[current],f=facts[item.id];
 $('speciesImage').replaceChildren(createAntelopeArt(item.id,{label:item.name+'の全身図と身長175 cmの人物との比較図'}));
 setText('speciesName',item.name);setText('speciesEnglish',f.en);setText('speciesLatin',f.sci);setText('speciesGroup','ウシ科 ・ '+f.group);
 setText('speciesHeight',range(f.height)+' cm');setText('speciesMass',range(f.mass)+' kg');setText('speciesLength',f.length?f.length+' cm':'資料差あり');
 setText('speciesStatus',statusNames[f.status]);$('speciesStatus').className='status-tag '+f.status;
 setText('speciesRegion',f.region);setText('speciesHabitat',f.habitat);setText('speciesFood',f.food);
 setText('speciesLook',f.look);setText('speciesLife',f.life);setText('speciesCompare',f.compare);
 const sources=f.sources.map(url=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=new URL(url).hostname.replace('www.','');return a;});
 const red=document.createElement('a');red.href=f.redList;red.target='_blank';red.rel='noopener';red.textContent='IUCN SSC レイヨウ専門家グループ';sources.push(red);
 $('speciesSources').replaceChildren(...sources);
 setText('speciesCount',(current+1)+' / '+visible.length);
 $('speciesPrev').disabled=$('speciesNext').disabled=visible.length<2;
 for(const l of ['ja','en'])$('speciesSpeak'+l).onclick=()=>{
  setText('speciesAudioMessage','');
  speak(item,{lang:l,fail:t=>setText('speciesAudioMessage',t)});
 };
 if(!individual.open)individual.showModal();else individual.scrollTop=0;
}
$('speciesPrev').onclick=()=>{cancel();showSpecies(current-1);};
$('speciesNext').onclick=()=>{cancel();showSpecies(current+1);};
$('speciesClose').onclick=()=>individual.close();
individual.addEventListener('close',()=>{cancel();setText('speciesAudioMessage','');});
setCompare(false);
})();
