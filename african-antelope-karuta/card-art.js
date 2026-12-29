/* Two views using the original 900 × 600 illustrations.
   Only the left view is enlarged independently. The right view uses the
   same source-pixel-to-display-pixel ratio and ground line for every species. */
(() => {
'use strict';
const animalBounds={
 scimitar:[396,209,721,507],thomson:[463,324,653,507],
 gemsbok:[393,185,724,507],roan:[378,154,739,507],
 dikdik:[501,403,615,507],wildebeest:[348,208,768,507],
 grant:[433,248,683,507],bongo:[384,217,733,507],
 gerenuk:[442,218,674,507],addax:[407,236,711,507],
 waterbuck:[388,156,729,507],eland:[326,151,791,507],
 impala:[440,263,677,507],nyala:[401,232,715,507],
 sable:[384,141,732,507],springbok:[451,288,666,507],
 hartebeest:[398,202,719,507],kudu:[368,97,749,507]
};
const human={x:94,y:183,w:120,h:329};
const ground=512,stageW=650,stageH=470;
const node=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n;};
const cropBox=(id,box,lazy)=>{
 const n=node('div','art-crop'),im=document.createElement('img');
 n.style.aspectRatio=box.w+'/'+box.h;
 im.src='cards/'+id+'.webp';im.alt='';im.draggable=false;
 if(lazy)im.loading='lazy';
 im.style.width=900/box.w*100+'%';
 im.style.left=-box.x/box.w*100+'%';
 im.style.top=-box.y/box.h*100+'%';
 n.append(im);return n;
};
function create(id,{label='',lazy=false}={}){
 const [x0,y0,x1]=animalBounds[id];
 const x=x0-12,y=y0-12,w=x1-x+13;
 const original={x,y,w,h:ground-y};
 const enlarged={...original,h:522-y};
 const art=node('div','dual-art');art.dataset.species=id;
 if(label){art.setAttribute('role','img');art.setAttribute('aria-label',label);}
 else art.setAttribute('aria-hidden','true');
 const observation=node('div','art-observation');
 const closeup=cropBox(id,enlarged,lazy);
 closeup.style.width=Math.min(96,90*enlarged.w/enlarged.h)+'%';
 observation.append(closeup);
 const compare=node('div','art-compare');
 const title=node('span','art-size-title');title.textContent='大きさ比較';
 const stage=node('div','art-reference');
 const base=node('div','art-baseline');stage.append(base);
 function referenceItem(box,left){
  const n=cropBox(id,box,lazy);n.classList.add('art-reference-item');
  n.style.width=box.w/stageW*100+'%';n.style.left=left/stageW*100+'%';
  n.style.bottom=12/stageH*100+'%';return n;
 }
 stage.append(referenceItem(human,12),referenceItem(original,148));
 const height=node('span','art-height');height.textContent='人物 175 cm';
 compare.append(title,stage,height);art.append(observation,compare);return art;
}
globalThis.createAntelopeArt=create;
})();
