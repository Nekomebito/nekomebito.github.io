// Aromatic structures: positions 0–5 run clockwise from the right-hand vertex.
// Labels on the left are written with the bonded atom closest to the ring.
const aromaticProfiles={
 nitrate:{alias:'ニトロ潜入員',reaction:'ニトロ化',clue:'芳香環のHをニトロ基 −NO₂ にすり替える。',example:'ベンゼン → ニトロベンゼン',aromaTile:[0,0]},
 sulfonate:{alias:'スルホン職人',reaction:'スルホン化',clue:'芳香環にスルホ基 −SO₃H を導入する。',example:'ベンゼン → ベンゼンスルホン酸',aromaTile:[1,0]},
 acidbase:{alias:'酸塩基の調停人',reaction:'酸・塩基反応',clue:'H⁺を受け渡し、塩をつくったり元の分子に戻したりする。',example:'フェノール ⇄ ナトリウムフェノキシド',aromaTile:[2,0]},
 acetylate:{alias:'アセチル仕立屋',reaction:'アセチル化',clue:'−OHや−NH₂にアセチル基 CH₃CO− を取り付ける。',example:'アニリン → アセトアニリド',aromaTile:[0,1]},
 diazotize:{alias:'氷のジアゾ博士',reaction:'ジアゾ化',clue:'低温で芳香族第一級アミンをジアゾニウム塩に変える。',example:'アニリン → 塩化ベンゼンジアゾニウム',aromaTile:[1,1]},
 couple:{alias:'色彩結合画家',reaction:'アゾカップリング',clue:'2つの芳香環をアゾ基 −N=N− で結び、色素をつくる。',example:'ベンゼンジアゾニウム塩 ＋ フェノール → アゾ化合物',aromaTile:[2,1]}
};
const aromaDistractors={
 nitrate:['sulfonate','substitute','oxidize','diazotize','acetylate'],
 sulfonate:['nitrate','substitute','acidbase','acetylate','oxidize'],
 acidbase:['hydrolyze','saponify','oxidize','reduce','acetylate'],
 acetylate:['nitrate','diazotize','hydrolyze','substitute','oxidize'],
 diazotize:['nitrate','reduce','acetylate','couple','substitute'],
 couple:['diazotize','esterify','polymerize','substitute','acetylate']
};
// A ring descriptor is a list of [position, label, optional changed flag].
const R=(subs=[],saturated=false)=>({kind:'ring',subs,saturated});
const M=(...parts)=>({kind:'multi',parts});
const azo=(right='OH')=>({kind:'azo',right});
const G=(position,label,changed=false)=>[position,label,changed];
function makeAromaticQuestions(Q){
 const A=(id,culprit,before,after,bname,aname,hint,operation,explain,options,context)=>({
  ...Q(id,culprit,before,after,bname,aname,hint,operation,explain,context),section:'aromatic',options
 });
 const benz=()=>R(), phen=()=>R([G(0,'OH')]), ani=()=>R([G(0,'NH₂')]), sal=()=>R([G(0,'COOH'),G(5,'OH')]);
 return [
 A(31,'nitrate',benz(),R([G(0,'NO₂',true)]),'ベンゼン','ニトロベンゼン','ベンゼン環のまま、水素1個が −NO₂ に置き換わった。','硝酸・硫酸によるニトロ化','芳香環のHがニトロ基 −NO₂ に置換される。ここでは反応を具体的にニトロ化と呼ぶ。',['sulfonate','diazotize','oxidize','acetylate']),
 A(32,'reduce',R([G(0,'NO₂',true)]),R([G(0,'NH₂',true)]),'ニトロベンゼン','アニリン','ニトロ基の酸素がなくなって、−NH₂ になった。','ニトロベンゼンの還元','ニトロ基 −NO₂ を還元するとアミノ基 −NH₂ になる（酸性で還元した後、必要に応じて塩基でアニリンを遊離）。',['nitrate','oxidize','diazotize','hydrolyze']),
 A(33,'sulfonate',benz(),R([G(0,'SO₃H',true)]),'ベンゼン','ベンゼンスルホン酸','芳香環に硫黄を含む −SO₃H が加わった。','硫酸（または発煙硫酸）によるスルホン化','芳香環のHをスルホ基 −SO₃H に置換する。',['nitrate','acidbase','acetylate','oxidize']),
 A(34,'substitute',benz(),R([G(0,'Cl',true)]),'ベンゼン','クロロベンゼン','ベンゼン環は保たれ、環のHが1つClに変わった。','塩素による芳香族置換（触媒）','ベンゼンはハロゲンと置換反応を起こす。環を保つのでアルケンへの付加とは異なる。',['halogen','nitrate','sulfonate','hydrate']),
 A(35,'substitute',benz(),R([G(0,'Br',true)]),'ベンゼン','ブロモベンゼン','環の結合が残り、HがBrに置き換わった。','臭素による芳香族置換（触媒）','芳香環の水素1個が臭素に置換され、臭化水素が副生する。',['halogen','nitrate','sulfonate','reduce']),
 A(36,'reduce',benz(),R([],true),'ベンゼン','シクロヘキサン','環の二重結合がすべて単結合になった。','触媒を用いた水素の付加','ベンゼンに水素が付加し、シクロヘキサンになる。水素化は還元の一種。',['oxidize','halogen','substitute','hydrate']),
 A(37,'oxidize',R([G(0,'CH₃',true)]),R([G(0,'COOH',true)]),'トルエン','安息香酸','環を残したまま側鎖が −COOH になった。','トルエンの側鎖を強く酸化','芳香環のメチル基が酸化されカルボキシ基となる。',['reduce','nitrate','acidbase','hydrolyze']),
 A(38,'oxidize',R([G(0,'CH₂CH₃',true)]),R([G(0,'COOH',true)]),'エチルベンゼン','安息香酸','長い側鎖が短くなってカルボキシ基を生じた。','アルキルベンゼンの側鎖を強く酸化','ベンゼン環に直接結合する炭素にHがある側鎖は、強い酸化で安息香酸型の構造になる。',['reduce','hydrolyze','sulfonate','acidbase']),
 A(39,'acidbase',R([G(0,'OH',true)]),R([G(0,'O⁻ Na⁺',true)]),'フェノール','ナトリウムフェノキシド','−OHからH⁺が取れ、ナトリウム塩になった。','水酸化ナトリウム水溶液を加える','フェノールは弱酸性で、塩基と反応してフェノキシドイオンになる。エステルを分解するけん化ではない。',['saponify','hydrolyze','oxidize','acetylate']),
 A(40,'acidbase',R([G(0,'O⁻ Na⁺',true)]),R([G(0,'OH',true)]),'ナトリウムフェノキシド','フェノール','イオンがH⁺を受け取り、元の−OHになった。','酸を加える（例：二酸化炭素と水）','炭酸はフェノールより酸性が強いため、二酸化炭素を水溶液に通じても遊離のフェノールを得られる。',['hydrolyze','reduce','saponify','hydrate']),
 A(41,'substitute',phen(),R([G(0,'OH'),G(1,'Br',true),G(3,'Br',true),G(5,'Br',true)]),'フェノール','2,4,6-トリブロモフェノール','−OHが残り、そのオルト位とパラ位にBrが3個入った。','臭素水を加える','フェノールの芳香環は置換を起こしやすく、臭素水から白色沈殿の2,4,6-トリブロモフェノールを生じる。',['halogen','nitrate','sulfonate','oxidize']),
 A(42,'acidbase',R([G(0,'NH₂',true)]),R([G(0,'NH₃⁺ Cl⁻',true)]),'アニリン','塩化アニリニウム','アミノ基がH⁺を受け取って正電荷をもった。','塩酸を加える','アニリンは弱塩基性を示し、塩酸と反応して水溶性の塩化アニリニウムとなる。',['diazotize','acetylate','hydrolyze','nitrate']),
 A(43,'acidbase',R([G(0,'NH₃⁺ Cl⁻',true)]),R([G(0,'NH₂',true)]),'塩化アニリニウム','アニリン','アンモニウム型の基からH⁺が取れた。','水酸化ナトリウム水溶液を加える','塩基を加えるとアニリニウムイオンからH⁺が取り除かれ、アニリンが遊離する。',['reduce','diazotize','hydrolyze','acetylate']),
 A(44,'acidbase',R([G(0,'COOH',true)]),R([G(0,'COO⁻ Na⁺',true)]),'安息香酸','安息香酸ナトリウム','カルボキシ基のH⁺が失われ、塩になった。','炭酸水素ナトリウム水溶液などを加える','カルボン酸は弱酸で、炭酸水素ナトリウムとも反応し二酸化炭素を発生する。',['esterify','hydrolyze','saponify','oxidize']),
 A(45,'acidbase',R([G(0,'COO⁻ Na⁺',true)]),R([G(0,'COOH',true)]),'安息香酸ナトリウム','安息香酸','カルボン酸の塩から遊離の酸に戻った。','塩酸などの酸を加える','カルボキシラートイオンにH⁺を与え、安息香酸を遊離させる。',['hydrolyze','saponify','reduce','acetylate']),
 A(46,'acetylate',R([G(0,'NH₂',true)]),R([G(0,'NHCOCH₃',true)]),'アニリン','アセトアニリド','アミノ基にアセチル基 CH₃CO− が付いた。','無水酢酸によるアセチル化','アニリンがアセチル化され、アミド結合 −NHCO− が生じる。',['diazotize','hydrolyze','nitrate','reduce']),
 A(47,'acetylate',R([G(0,'COOH'),G(5,'OH',true)]),R([G(0,'COOH'),G(5,'OCOCH₃',true)]),'サリチル酸','アセチルサリチル酸（アスピリン）','カルボキシ基はそのまま。フェノール性OHが −OCOCH₃ になった。','無水酢酸によるアセチル化','フェノール性OHにアセチル基がつき、エステル結合ができる。この変化を具体的にアセチル化と呼ぶ。',['hydrolyze','diazotize','nitrate','acidbase']),
 A(48,'esterify',R([G(0,'COOH',true),G(5,'OH')]),R([G(0,'COOCH₃',true),G(5,'OH')]),'サリチル酸','サリチル酸メチル','今度はフェノール性OHがそのままで、カルボキシ基が −COOCH₃ になった。','メタノールと酸触媒でエステル化','カルボン酸とメタノールのエステル化。サリチル酸メチルのカルボキシ基由来のエステル部分に注目。',['acetylate','hydrolyze','saponify','acidbase']),
 A(49,'hydrolyze',R([G(0,'COOCH₃',true),G(5,'OH')]),R([G(0,'COOH',true),G(5,'OH')]),'サリチル酸メチル','サリチル酸','エステルからカルボン酸に戻った。','水と酸触媒による加水分解','エステルが水と反応してサリチル酸とメタノールを生じる。',['saponify','esterify','acetylate','acidbase']),
 A(50,'hydrolyze',R([G(0,'COOH'),G(5,'OCOCH₃',true)]),R([G(0,'COOH'),G(5,'OH',true)]),'アセチルサリチル酸','サリチル酸','−OCOCH₃から−OHに戻り、カルボキシ基はそのまま。','水によるエステルの加水分解','アスピリンのアセチル部分が加水分解され、サリチル酸と酢酸になる。',['acetylate','esterify','oxidize','reduce']),
 A(51,'diazotize',R([G(0,'NH₂',true)]),R([G(0,'N⁺≡N Cl⁻',true)]),'アニリン','塩化ベンゼンジアゾニウム','−NH₂ が −N₂⁺ に変わり、塩ができた。','亜硝酸による低温でのジアゾ化','芳香族第一級アミンを亜硝酸と反応させるとジアゾニウム塩になる。通常低温で行う。',['nitrate','acetylate','couple','reduce']),
 A(52,'hydrolyze',R([G(0,'N⁺≡N Cl⁻',true)]),R([G(0,'OH',true)]),'塩化ベンゼンジアゾニウム','フェノール','窒素を含む基が消え、−OHができた。','ジアゾニウム塩の加水分解','水と反応させてフェノールを生じ、窒素が放出される（ジアゾニウム基の加水分解）。',['couple','diazotize','nitrate','reduce']),
 A(53,'couple',M(R([G(0,'N⁺≡N Cl⁻',true)]),phen()),azo('OH'),'塩化ベンゼンジアゾニウム ＋ フェノール','p-ヒドロキシアゾベンゼン','2つのベンゼン環の間に −N=N− ができた。','フェノールとのアゾカップリング','ジアゾニウム塩とフェノールが結合してアゾ色素が生じる。主にOHのパラ位が反応する。',['diazotize','nitrate','esterify','polymerize']),
 A(54,'substitute',R([G(0,'SO₃⁻ Na⁺',true)]),R([G(0,'O⁻ Na⁺',true)]),'ベンゼンスルホン酸ナトリウム','ナトリウムフェノキシド','−SO₃Naが−ONaに置換された。','水酸化ナトリウムによるアルカリ融解','ベンゼンスルホン酸ナトリウムのスルホン酸塩部分が置換され、ナトリウムフェノキシドになる。',['sulfonate','acidbase','hydrate','oxidize']),
 A(55,'nitrate',R([G(0,'CH₃')]),R([G(0,'CH₃'),G(3,'NO₂',true)]),'トルエン','p-ニトロトルエン','メチル基はそのまま。パラ位に −NO₂ が入った。','硝酸・硫酸によるニトロ化','メチル基はオルト・パラ配向性を示す。ここでは生成物の一例としてパラ体を示す。',['sulfonate','diazotize','oxidize','acetylate'],'代表的な生成物の一つを表示しています。'),
 A(56,'sulfonate',R([G(0,'CH₃')]),R([G(0,'CH₃'),G(3,'SO₃H',true)]),'トルエン','p-トルエンスルホン酸','メチル基はそのまま。パラ位に −SO₃H が入った。','硫酸によるスルホン化','トルエンの芳香環にスルホ基が置換する。パラ体は生成物の一例。',['nitrate','acetylate','acidbase','oxidize'],'代表的な生成物の一つを表示しています。'),
 A(57,'nitrate',phen(),R([G(0,'OH'),G(5,'NO₂',true)]),'フェノール','o-ニトロフェノール','−OHの隣（オルト位）に −NO₂ が入った。','フェノールのニトロ化','OHはオルト・パラ配向性を示す。ここでは希硝酸によるニトロ化の生成物の一例を示す。',['sulfonate','diazotize','acetylate','oxidize'],'代表的な生成物の一つを表示しています。'),
 A(58,'oxidize',R([G(0,'CH₂OH',true)]),R([G(0,'CHO',true)]),'ベンジルアルコール','ベンズアルデヒド','側鎖の −CH₂OH が −CHO になった。','第一級アルコールを穏やかに酸化','芳香環はそのままで、側鎖の第一級アルコールがアルデヒドとなる。',['reduce','hydrate','dehydrate','acidbase']),
 A(59,'oxidize',R([G(0,'CHO',true)]),R([G(0,'COOH',true)]),'ベンズアルデヒド','安息香酸','−CHOから−COOHへ酸素が増えた。','アルデヒドを酸化','芳香族アルデヒドも酸化されるとカルボン酸になる。',['reduce','hydrate','esterify','acidbase']),
 A(60,'esterify',R([G(0,'COOH',true)]),R([G(0,'COOCH₂CH₃',true)]),'安息香酸','安息香酸エチル','−COOHが−COOCH₂CH₃になった。','エタノールと酸触媒でエステル化','安息香酸とエタノールが反応して安息香酸エチルと水をつくる。',['hydrolyze','saponify','acetylate','acidbase'])
 ];
}
// Structure drawing in SVG: exact regular hexagons, alternating double bonds,
// and outward bonds to substituent labels. The same layout is used before and after.
const leftLabels={
 'OH':'HO','NH₂':'H₂N','COOH':'HOOC','CH₃':'H₃C','CH₂CH₃':'H₃CH₂C','NO₂':'O₂N','SO₃H':'HO₃S',
 'Cl':'Cl','Br':'Br','O⁻ Na⁺':'Na⁺ ⁻O','NH₃⁺ Cl⁻':'Cl⁻ ⁺H₃N','COO⁻ Na⁺':'Na⁺ ⁻OOC','NHCOCH₃':'H₃CCONH',
 'OCOCH₃':'H₃CCOO','COOCH₃':'H₃COOC','N⁺≡N Cl⁻':'Cl⁻ N≡N⁺','SO₃⁻ Na⁺':'Na⁺ ⁻O₃S','CH₂OH':'HOH₂C','CHO':'OHC','COOCH₂CH₃':'H₃CH₂COOC'
};
function drawAromaticStructure(d,reveal,esc){
 const point=(cx,cy,r,i)=>[cx+r*Math.cos(i*Math.PI/3),cy+r*Math.sin(i*Math.PI/3)];
 const line=(a,b,color)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="2.6" stroke-linecap="round"/>';
 const text=(x,y,label,anchor,color,size=22)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="'+size+'" font-weight="600" fill="'+color+'">'+esc(label)+'</text>';
 const ink='#241e19',red='#b03136';
 const ring=(cx,cy,desc,r=34)=>{
  const vertices=Array.from({length:6},(_,i)=>point(cx,cy,r,i));
  let out='<polygon points="'+vertices.map(p=>p.join(',')).join(' ')+'" stroke="'+(desc.saturated&&reveal?red:ink)+'" fill="none" stroke-width="2.8" stroke-linejoin="round"/>';
  if(!desc.saturated)for(const i of [0,2,4]){
   const p=point(cx,cy,r*.78,i),q=point(cx,cy,r*.78,(i+1)%6);
   const a=[p[0]+(q[0]-p[0])*.13,p[1]+(q[1]-p[1])*.13],b=[q[0]+(p[0]-q[0])*.13,q[1]+(p[1]-q[1])*.13];
   out+=line(a,b,ink);
  }
  for(const [i,label,changed] of desc.subs){
   const v=vertices[i],end=point(cx,cy,r+18,i),xdir=Math.cos(i*Math.PI/3)>0?1:-1;
   const col=changed&&reveal?red:ink;
   out+=line(v,end,col)+text(end[0]+xdir*4,end[1],xdir>0?label:(leftLabels[label]||label),xdir>0?'start':'end',col,label.length>9?18:21);
  }
  return out;
 };
 let body='',w=340,h=130;
 if(d.kind==='ring')body=ring(144,65,d,40);
 if(d.kind==='multi'){
  w=490;body=ring(74,65,d.parts[0],36)+text(278,65,'＋','middle',ink,25)+ring(373,65,d.parts[1],36);
 }
 if(d.kind==='azo'){
  w=350;
  body=ring(70,65,{subs:[]},31)+ring(244,65,{subs:[G(0,d.right)]},31);
  const col=reveal?red:ink;
  body+=line([101,65],[128,65],col)+text(157,65,'N=N','middle',col,22)+line([188,65],[213,65],col);
 }
 const describe=v=>v.kind==='multi'?v.parts.map(describe).join(' ＋ '):v.kind==='azo'?'六員芳香環 −N=N− 六員芳香環、右の環のパラ位に '+v.right:'六員環'+(v.saturated?'（単結合）':'（交互二重結合）')+(v.subs.length?'：'+v.subs.map(n=>'位置'+(n[0]+1)+' に '+n[1]).join('、'):'、置換基なし');
 return '<svg class="aromatic-structure" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(describe(d))+'" focusable="false">'+body+'</svg>';
}
