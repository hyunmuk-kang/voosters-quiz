const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO='img/logo-w.png',N=15;
// 제목 글꼴은 주아(12/17 확정). 주소에 ?font=dohyeon, blackhan, pretendard를 붙이면 다른 글꼴로 볼 수 있다
const FONTS={jua:'Jua',dohyeon:'Do Hyeon',blackhan:'Black Han Sans'},FONT=FONTS[new URLSearchParams(location.search).get('font')||'jua'];
if(FONT){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+FONT.replace(/ /g,'+')+'&display=swap';document.head.append(l);document.documentElement.classList.add('disp');document.documentElement.style.setProperty('--disp',`"${FONT}",Pretendard,sans-serif`)}
const tk=n=>'k'+teamC(n)+' p'+teamP(n); // 조마다 자기 색과 무늬가 있다
// 답 입력: 보기를 크게 띄운다. 보기마다 색(o0~o6)이 다르고 휴대폰 버튼, 순위판 막대도 같은 색을 쓴다. 괄호 안의 설명은 작은 글씨로 내린다. 이름이 아홉 자 이상이면 long으로 글자를 줄인다
// 이름 문제: 그림·사진 카드(힌트는 관리 화면 단추로 하나씩 켠다: state.hint) 또는 칸 이름 카드. 숫자 문제: 물음표 카드 하나
const cards=q=>q.type==='num'?`<div class="chs n1 numq" style="--cols:1;--rows:1"><div class="cho o3"><b>?.?<span>${esc(q.unit||'')}</span></b><small>${q.max??10}${esc(q.unit||'')} 만점</small></div></div>`
  :`<div class="chs n${q.fields.length} ${q.fields[0].img?'pics':'labs'}" style="--cols:${q.fields[0].img?q.fields.length:Math.min(3,q.fields.length)};--rows:${q.fields[0].img?1:Math.ceil(q.fields.length/3)}">${q.fields.map((f,k)=>`<div class="cho o${k%7}" style="--i:${k}">${f.img?`<img src="${esc(f.img)}" alt="${esc(f.label)}" ${f.pos?`style="object-position:${esc(f.pos)}"`:''}><i>${esc(f.label)}</i>${f.hints?`<div class="hn">${f.hints.map((h,j)=>`<span data-h="${j+1}"><em>힌트 ${j+1}</em>${esc(h)}</span>`).join('')}</div>`:''}`:`<b>${esc(f.label).replace(/(본부|직속)$/,'<wbr>$1')}</b>`}</div>`).join('')}</div>`;
const choices=q=>{if(!q.opts)return cards(q);const n=q.opts.length,cl=n<5?2:n<7?3:4;return `<div class="chs n${n} ${q.opts.every(o=>o.length<6)?'short':''}" style="--cols:${cl};--rows:${Math.ceil(n/cl)}">${q.opts.map((o,i)=>{const[,a,b]=o.match(/^(.*?)(?: \((.*)\))?$/);return `<div class="cho o${i%7} ${a.length>8?'long':''}" style="--i:${i}"><b>${esc(a).replace(/·/g,'·<wbr>')}</b>${b?`<small>${esc(b)}</small>`:''}</div>`}).join('')}</div>`};
// 답 입력: 전구 줄에 매달린 조 번호 장식. 답이 오면 자기 색으로 켜진다
const hangY=t=>t%2?226:178;
const hang=(ans,old)=>{const now=performance.now()/1000;return `<svg class="hang" viewBox="0 0 1920 1080" role="img" aria-label="${ans.filter(a=>a!=null).length}개 조가 답을 제출했습니다">${ans.map((a,t)=>{const x=190+t*110,y=hangY(t),on=a!=null,e=y-55,z=[0,1,2,3,4,5,6,7,8].map(i=>`${x-56+i*14},${y+(i%2?-28:-38)}`).join(' '),z2=[0,1,2,3,4,5,6,7,8].map(i=>`${x-56+i*14},${y+(i%2?38:28)}`).join(' ');
  return `<g class="sw" style="transform-origin:${x}px ${BG.wire(x).toFixed(0)}px;animation-delay:${-(now%5.2+(N-t)*.24).toFixed(2)}s"><path class="st" d="M${x},${BG.wire(x).toFixed(0)}L${x},${e}"/><g class="ball ${tk(t+1)} ${on?'on':''} ${on&&!old.has(t)?'pop':''}"><rect class="cap" x="${x-13}" y="${e-6}" width="26" height="14" rx="4"/><circle class="bd" cx="${x}" cy="${y}" r="50"/><clipPath id="h${t}"><circle cx="${x}" cy="${y}" r="50"/></clipPath><g class="pt" clip-path="url(#h${t})"><polyline points="${z}"/><polyline points="${z2}"/></g><text x="${x-1}" y="${y+17}">${t+1}<tspan class="jo">조</tspan></text></g></g>`}).join('')}</svg>`};
// 큰 제목: 글자마다 색종이 조각 하나. shape는 원·네모·마름모·별이 돌아가며 나온다
const tiles=(rows,z=224)=>{let n=0;return`<div class="tiles" style="--z:${z}px">${rows.map(r=>`<div>${[...r].map(c=>c===' '?'<s></s>':`<span class="tl k${(n*2+(n>5?1:0))%5} s${n%4}" style="--i:${n++}"><b>${esc(c)}</b></span>`).join('')}</div>`).join('')}</div>`};
// 줄이 바뀔 때 앞뒤로 붙어 다녀야 하는 말
const keep=(t='')=>t.replace(/ 수 있/g,'\u00a0수\u00a0있').replace(/ 중 /g,'\u00a0중 ').replace(/ (있는|없는) /g,'\u00a0$1\u00a0').replace(/(무슨|어떤|가장|더) /g,'$1\u00a0');
// 'N등은?'처럼 맞혀야 할 순위를 묻는 말만 노랗게 강조한다
const title=q=>{const t=keep(q.title);return q.target?t.replace(new RegExp(q.target+'등은\\?'),'<mark>$&</mark>'):t};
const chip=(n,c='')=>`<span class="b ${n?tk(+n):''} ${c}">${n}<i>조</i></span>`;
/* ── 무대 연출: GSAP 타임라인과 canvas-confetti ──
   화면의 기본 모습은 항상 '연출이 끝난 상태'다. 새 단계에 들어올 때만 처음 상태로 돌렸다가 재생한다. */
let TL=null,shootFx=null;const moving=()=>!document.body.classList.contains('still');
const stg=s=>[...$('stage').querySelectorAll(s)];
// 화면 속 요소의 위치를 무대 좌표(1920x1080)로 바꾼다
function at(el){const o=$('stage').getBoundingClientRect(),k=o.width/1920,r=el.getBoundingClientRect();return{x:(r.left+r.width/2-o.left)/k,y:(r.top+r.height/2-o.top)/k,w:r.width/k,h:r.height/k}}
function split(el){const t=el.textContent;if(t.includes(',')||el.children.length)return[el];el.setAttribute('aria-label',t);el.innerHTML=[...t].map(c=>c===' '||c==='\u00a0'?'&nbsp;':`<s-c class="cch">${esc(c)}</s-c>`).join('');return[...el.children]}
const num=(el,from,to,u='',o={})=>{const v={n:from};return gsap.to(v,{n:to,duration:.9,ease:'power3.out',...o,onUpdate(){el.textContent=(o.pre||'')+Math.round(v.n)+u},onComplete(){el.textContent=(o.pre||'')+to+u}})};
// 열매와 잎이 쏟아지는 효과. 색종이 캔버스는 무대 위에 따로 얹는다
function burst(x,y,n=60,o={}){if(!shootFx){const c=$('fx');shootFx=confetti.create(c,{resize:true});burst.leaf=confetti.shapeFromPath({path:'M10 0L13 7L20 7L14.5 12L16.5 19L10 15L3.5 19L5.5 12L0 7L7 7Z'})}
  const k=$('screen').clientWidth/1920,b={origin:{x:x/1920,y:y/1080},startVelocity:78*k,gravity:1.5*k,decay:.925,ticks:190,spread:75,...o};if(o.v)b.startVelocity=o.v*k;delete b.v;
  shootFx({...b,particleCount:Math.round(n*.5),shapes:['circle','square'],colors:[...PAL,CREAM],scalar:2*k});shootFx({...b,particleCount:Math.round(n*.5),shapes:[burst.leaf],colors:[...PAL,CREAM],scalar:2.8*k})}
const cannons=(n=70)=>{burst(40,1060,n,{angle:62,v:108,spread:58});burst(1880,1060,n,{angle:118,v:108,spread:58})};
const ring=(x,y,c=CREAM,s=1)=>{const e=document.createElement('span');e.className='ring';e.style.cssText=`left:${x}px;top:${y}px;border-color:${c}`;$('stage').firstElementChild.append(e);gsap.fromTo(e,{scale:.2*s,opacity:.9},{scale:2.6*s,opacity:0,duration:.8,ease:'expo.out',onComplete(){e.remove()}})};
const shake=(p=14)=>{BG.kick(p/12);if(p>=18)BG.party(3);return gsap.fromTo('#stage .sheet',{x:p,y:-p*.6},{x:0,y:0,duration:.6,ease:`elastic.out(1.4,.16)`,clearProps:'transform'})};
const flash=()=>{const f=stg('.flash')[0];if(f)gsap.fromTo(f,{opacity:.45},{opacity:0,duration:.55,ease:'power2.out'})};
// 조명: 무대를 어둡게 하고 한곳만 비춘다
const spotTo=(tl,p,o,pos)=>tl.to(stg('.spot')[0],{'--cx':p.x+'px','--cy':p.y+'px','--rx':p.rx+'px','--ry':p.ry+'px',opacity:1,ease:'power3.inOut',duration:.7,...o},pos);

// n등 맞히기의 마지막 묶음: 조명이 모이고, 숫자가 돌다가, 판이 열리며 터진다. 두 순위를 함께 열 때(duo)는 숫자 대신 남은 두 답이 서로 자리를 바꾸다가 동시에 열린다. 답은 2.33초에 드러난다
function keyFx(t,F){
    const r=stg('.rw.key')[0],J=F,rest=J.filter(e=>e!==r),two=rest.length,cv=stg('.rw.just .cv'),sl=stg('.rw.just .cv u'),sp=stg('.rw.just .cv em'),no=stg('.rw.just .cv b'),nm=J.map(e=>e.querySelector('.a').dataset.nm||e.querySelector('.a').textContent),bar=r.querySelector('.bar'),p=r.querySelector('.p'),n=+p.dataset.n,a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b'),o=at(r),box=stg('.box')[0],spin={k:0};let last=-1;if(two)o.y=J.reduce((a,e)=>a+at(e).y,0)/J.length;
    gsap.set(J,{zIndex:5});gsap.set(stg('.spot'),{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    spotTo(t,{x:o.x,y:o.y,rx:1080,ry:two?330:250},{duration:.8},0)
     .to(box,{scale:1.07,transformOrigin:`50% ${o.y-126}px`,duration:2.1,ease:'power2.in'},0)
     .to(spin,{k:26,duration:2.05,ease:'power2.out',onUpdate(){const v=Math.floor(spin.k);if(v!==last){last=v;if(two)sp.forEach((e,i)=>e.textContent=nm[(v+i)%nm.length]);else sp[0].textContent=10+Math.floor(Math.random()*80)+'%';gsap.fromTo(sp,{yPercent:-34,opacity:.35},{yPercent:0,opacity:1,duration:.1})}}},.1)
     .to(J,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},1.62)
     .addLabel('hit',2.15).to([...no,...sp],{scale:2.4,opacity:0,duration:.28,ease:'power3.in',stagger:.03},'hit-=.2')
     .to(sl,{rotationY:100,transformPerspective:800,opacity:0,duration:.5,ease:'power3.in',stagger:{each:.028,from:'center'}},'hit-=.12').set(cv,{display:'none'},'hit+=.75')
     .call(()=>{flash();shake(20);cannons(90);ring(o.x,o.y,CREAM,3)},null,'hit+=.18')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.18').to(stg('.spot'),{opacity:0,duration:.8,ease:'power2.out'},'hit+=.25')
     .fromTo(r,{scale:1.16},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform'},'hit+=.18')
     .from(bar,{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12')
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.55,ease:'back.out(1.7)',stagger:.035},'hit+=.22')
     .add(num(p,0,n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3').from(p,{scale:2.1,opacity:0,transformOrigin:'100% 50%',duration:.7,ease:'expo.out'},'hit+=.3')
     .from(c,{scale:0,y:120,duration:.5,ease:'back.out(2.6)',stagger:{each:.05,onStart(){const z=at(this.targets()[0]);ring(z.x,z.y,CREAM,.7)}}},'hit+=.7');
    rest.forEach(two=>{const p2=two.querySelector('.p'),c2=two.querySelectorAll('.ch .b');t.from(two.querySelector('.bar'),{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12').from(split(two.querySelector('.a')),{yPercent:120,opacity:0,duration:.5,ease:'back.out(2)',stagger:.035},'hit+=.22')
     .add(num(p2,0,+p2.dataset.n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3');if(c2.length)t.from(c2,{y:-120,scale:.3,opacity:0,duration:.5,ease:'bounce.out',stagger:.04},'hit+=.7')})}
// 정답 공개의 박자(초). admin.html의 show()와 TALLY가 이 길이에 맞춰져 있다: 시작 .5, 한 줄 .6, 1·2등 뜸 .9+줄 수×.95, n등 맞히기 뜸 2.35, 공개 뒤 2.4초 머물고(1·2등 답을 읽을 시간) 점수 구간
const BEAT={lead:.5,row:.6,hold:2.4};
// 한 줄 열기: 판이 뒤집히고 막대가 뻗는다. 조 이름표는 위에서 떨어진다
function flip(t,r,z){const bar=r.querySelector('.bar'),p=r.querySelector('.p'),a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b');
  t.call(()=>{r.classList.remove('shut');BG.kick(.2)},null,z).fromTo(r,{rotationX:-96,transformPerspective:900,transformOrigin:'50% 0%',filter:'brightness(1.5)'},{immediateRender:false,rotationX:0,filter:'brightness(1)',duration:.4,ease:'back.out(1.9)',clearProps:'transform,filter'},z)
   .from(bar,{scaleX:0,duration:.6,ease:'expo.out'},z+.12).from(a,{yPercent:110,opacity:0,duration:.3,ease:'back.out(2)',stagger:.015},z+.12)
   .add(num(p,0,+p.dataset.n,p.dataset.u??'%',{duration:.45}),z+.12).from(p,{scale:.5,duration:.35,ease:'back.out(3)'},z+.12);
  if(c.length)t.from(c,{y:-120,scale:.3,opacity:0,rotation:-90,duration:.4,ease:'back.out(1.6)',stagger:.04},z+.25)}
// 1·2등: 먼저 퍼센트만 아래 순위부터 차오르며 뜸을 들이고, 답은 한 번에 터진다. 돌려주는 값은 답이 드러나는 시각
function tops(t,F,c){const ord=[...F].reverse(),box=stg('.box')[0],o=at(F[0]),hit=c+.15+ord.length*.95+.75;o.y=F.reduce((a,e)=>a+at(e).y,0)/F.length;
  gsap.set(stg('.spot'),{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
  t.call(()=>F.forEach(r=>{r.classList.remove('shut');r.classList.add('hush')}),null,c).set(F,{zIndex:5},c);
  spotTo(t,{x:o.x,y:o.y,rx:1080,ry:F.length>1?330:250},{duration:.6},c).to(box,{scale:1.06,transformOrigin:`50% ${o.y-126}px`,duration:hit-c,ease:'power2.in'},c);
  ord.forEach((r,k)=>{const z=c+.15+k*.95,p=r.querySelector('.p'),n=+p.dataset.n;p.textContent='';
    t.call(()=>BG.kick(.3),null,z).fromTo(r,{scale:1.04},{immediateRender:false,scale:1,duration:.45,ease:'back.out(2.4)'},z).from(r.querySelector('.bar'),{scaleX:0,duration:.85,ease:'power2.out'},z)
     .add(num(p,0,n,'%',{duration:.85,ease:'power2.out'}),z).fromTo(p,{scale:1.5},{immediateRender:false,scale:1,duration:.5,ease:'back.out(2)'},z+.6)});
  t.to(F,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.55,ease:'none'},hit-.6)
   .call(()=>{F.forEach(r=>r.classList.remove('hush'));flash();shake(20);cannons(90);ring(o.x,o.y,CREAM,3)},null,hit)
   .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},hit).to(stg('.spot'),{opacity:0,duration:.7,ease:'power2.out'},hit+.05);
  F.forEach((r,k)=>{const a=split(r.querySelector('.a')),ch=r.querySelectorAll('.ch .b');
    t.fromTo(r,{scale:k?1.08:1.14},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform,zIndex'},hit)
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.5,ease:'back.out(1.7)',stagger:.03},hit+.04);
    if(ch.length)t.from(ch,{scale:0,y:80,duration:.45,ease:'back.out(2.6)',stagger:.05},hit+.4)});
  return hit}
// 점수 구간: 순위판이 위로 접혀 한 줄로 올라가고, 얻은 점수가 떨어져 쌓인 뒤 순위가 바뀐 조가 서로를 앞지른다. 5초 안에 끝난다.
// 접히는 판은 제자리에 띄워 둔 채(out) 사라지고 그 아래에서 정답 한 줄과 점수 열이 겹쳐 올라오므로 본문이 비는 순간이 없다
function tally(t,c,cue){const box=stg('.box')[0],C=stg('.cl15');if(!C.length){t.call(()=>cue.end?.(),null,c);return}
  const old_=stg('.board,.tug,.picks,.tail'),pos=old_.map(e=>[e.offsetTop,e.offsetHeight]),cols=stg('.cols15')[0];box.classList.remove('pre');const w=C.length>1?C[1].offsetLeft-C[0].offsetLeft:0,up=C.map(e=>e.querySelector('.up')),g=C.map(e=>e.querySelector('.g')),tt=C.map(e=>e.querySelector('.tt b')),D=C.map(e=>e.dataset),by=[...C.keys()].sort((a,b)=>D[a].o-D[b].o),old=i=>(D[i].o-i)*w,hh=up.map(e=>e.style.height),s0=c+.14;
  box.classList.add('pre');gsap.set(C,{x:old});gsap.set(stg('.rkn'),{opacity:0});gsap.set(up,{height:0});C.forEach((e,i)=>{tt[i].textContent=D[i].v-D[i].g});
  t.call(()=>{old_.forEach((e,i)=>{e.classList.add('out');e.style.top=pos[i][0]+'px';e.style.height=pos[i][1]+'px'});box.classList.remove('pre');cols.classList.add('run');BG.kick(.6)},null,c)
   .to(old_,{y:-70,scaleY:.25,opacity:0,transformOrigin:'50% 0',duration:.36,ease:'power3.in',stagger:.02},c).call(()=>old_.forEach(e=>{e.classList.remove('out');e.style.top=e.style.height=''}),null,c+.46)
   .from(stg('.strip>*'),{y:46,scale:.6,opacity:0,duration:.32,ease:'back.out(2)',stagger:.03},s0).from(stg('.cols15'),{y:90,opacity:0,duration:.4,ease:'power3.out'},s0)
   .from(C.map(e=>e.querySelector('.was')),{scaleY:0,transformOrigin:'50% 100%',duration:.5,ease:'expo.out',stagger:.012},s0+.1);
  by.forEach((i,k)=>{const z=s0+.5+k*.045,G=+D[i].g;if(!G){t.from(g[i],{opacity:0,y:-20,duration:.25},z);return}
    t.from(g[i],{y:-240,scale:2,opacity:0,duration:.3,ease:'power3.in'},z).to(up[i],{height:hh[i],duration:.55,ease:'elastic.out(1,.6)'},z+.3).add(num(tt[i],D[i].v-G,+D[i].v,'',{duration:.5}),z+.3)
     .fromTo(C[i].querySelector('.b'),{scale:1},{keyframes:{scale:[1,1.35,1]},duration:.32},z+.3).call(()=>{const q=at(up[i]);ring(q.x,q.y-q.h/2,CREAM,.8)},null,z+.32)});
  const S0=s0+.5+C.length*.045+.75,mv=[...C.keys()].filter(i=>+D[i].o!==i),ris=mv.filter(i=>+D[i].o>i).map(i=>C[i]);
  if(mv.length){gsap.set(C,{zIndex:1});t.set(ris,{zIndex:4},S0).to(ris,{y:-30,scale:1.1,transformOrigin:'50% 100%',duration:.25,ease:'power2.out'},S0)
    .to([...g,...tt],{opacity:0,duration:.15},S0+.1).to(C,{x:0,duration:.95,ease:'expo.inOut',stagger:{each:.015,from:'end'}},S0+.1).to([...g,...tt],{opacity:1,duration:.25},S0+1).to(ris,{y:0,scale:1,duration:.4,ease:'bounce.out',stagger:.02},S0+1.1)}
  const E=S0+(mv.length?1.4:.1);t.fromTo(stg('.rkn'),{opacity:0,y:18},{opacity:1,y:0,duration:.3,stagger:.02,ease:'back.out(2)'},E)
    .call(()=>{const q=at(C[0].querySelector('.st'));ring(q.x,q.y-q.h/2,PAL[2],1.6)},null,E).set(C,{clearProps:'transform,zIndex'},E+.6).call(()=>{cols.classList.remove('run');cue.end?.()},null,E+.6)}

// cue: {hit, end, seq} 결과가 드러나는 순간과 연출이 끝난 뒤에 할 일, 순위판을 여는 순서. 연출 없이 그릴 때는 바로 한다
function choreo(kind,q,cue={}){if(TL){TL.kill();TL=null}if(shootFx)shootFx.reset();if(!moving()||!kind){cue.hit?.();cue.end?.()}if(!moving())return;gsap.config({nullTargetWarn:false});TL=gsap.timeline();const t=TL;t.data=kind;
  if(kind==='board'||kind==='duel'||kind==='cards')stg('.box')[0].classList.add('pre'); // 정답 공개는 순위판을 펼친 모습(pre)에서 시작하고, 점수 구간에서 최종 모습으로 바뀐다
  if(kind==='board'){ // 순위판: 누르면 끝까지 간다. 아래 순위부터 한 줄씩 바로바로 열고, 마지막 묶음에서 뜸을 들인 뒤, 점수 구간으로 넘어간다
    const R=stg('.rw'),G=cue.seq,F=G.at(-1).map(p=>R[p]);let c=BEAT.lead,hit;R.forEach(r=>r.querySelector('.cv')||r.classList.add('shut'));
    t.from(stg('.rw .cv u'),{scaleY:0,duration:.3,ease:'back.out(2)',stagger:.012},0).from(stg('.rw .cv b,.rw .cv em'),{opacity:0,duration:.2},.2);
    G.slice(0,-1).forEach(a=>{[...a].reverse().forEach((p,k)=>flip(t,R[p],c+k*.12));c+=BEAT.row});
    if(q.target){const k=gsap.timeline();keyFx(k,F);t.add(k,c);hit=c+2.33}else hit=tops(t,F,c);
    tally(t,hit+BEAT.hold,cue)}
  if(kind==='cards'){ // 이름·숫자 문제: 한 줄씩 CARD초 간격으로 뒤집고, 마지막 줄(정답 구간이나 마지막 이름)에서 터진 뒤 점수 구간
    const R=stg('.rw'),G=cue.seq;let c=BEAT.lead;R.forEach(r=>r.classList.add('shut'));
    G.forEach((a,k)=>{a.forEach(p=>flip(t,R[p],c));if(k===G.length-1)t.call(()=>{const o=at(R[a[0]]);flash();shake(18);cannons(80);ring(o.x,o.y,CREAM,3);cue.hit?.()},null,c+.3);c+=1.2});
    tally(t,c-1.2+.6+BEAT.hold,cue)}
  if(kind==='duel'){ // 5:5: 경계가 밀고 당기다 한쪽으로 쏠린다. 숫자는 경계를 그대로 따라간다. 두 쪽은 답 입력 때의 보기 색을 그대로 쓰고, 정답의 노랑 테두리는 결과가 날 때(pend가 빠질 때) 붙는다
    const s=stg('.sd'),P=s.map(e=>e.querySelector('.p')),N=P.map(e=>+e.dataset.n),fin=parseFloat(s[0].style.getPropertyValue('--w')),w=s.findIndex(e=>e.classList.contains('win')),W=s[w],L=s[1-w],v={x:50},box=stg('.box')[0],ch=stg('.picks .b'),tug=stg('.tug')[0];tug.classList.add('pend');
    const look=s.map(e=>{const c=getComputedStyle(e);return{backgroundColor:c.backgroundColor,color:c.color}}),put=()=>{s[0].style.width=`calc(${v.x}% - 6px)`;s[1].style.width=`calc(${100-v.x}% - 6px)`;P[0].textContent=Math.round(v.x)+'%';P[1].textContent=100-Math.round(v.x)+'%'};
    gsap.set(s[0],{backgroundColor:PAL[1],color:INK});gsap.set(s[1],{backgroundColor:PAL[3],color:INK});gsap.set(stg('.ok'),{scale:0,opacity:0});const good=ch.filter(e=>!e.classList.contains('off'));good.forEach(e=>e.classList.add('off'));put();
    [[56.4,.5],[43,.6],[55,.55],[44.5,.5],[53.5,.45],[47,.42],[51.8,.4],[48.6,.38],[50,.55]].forEach(([x,d])=>t.to(v,{x,duration:d,ease:'sine.inOut',onUpdate:put}));
    const T=t.duration();t.to(box,{scale:1.02,transformOrigin:'50% 50%',duration:T,ease:'power1.in'},0).to(P,{scale:1.06,duration:.28,repeat:Math.floor(T/.28)-1|1,yoyo:true,ease:'sine.inOut'},0)
     .addLabel('hit',T+.12).to(v,{x:fin,duration:.55,ease:'power3.out',onUpdate:put,onComplete(){s.forEach((e,i)=>{e.style.width='';P[i].textContent=N[i]+'%'})}},'hit')
     .call(()=>{tug.classList.remove('pend');flash();shake(22);const z=at(W);burst(z.x,z.y+60,110,{v:88,spread:130});ring(z.x,z.y,CREAM,4);cue.hit?.()},null,'hit+=.05')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.05')
     .to(W,{...look[w],duration:.22,ease:'none'},'hit').to(L,{...look[1-w],duration:.6},'hit').set(s,{clearProps:'backgroundColor,color'},'hit+=.7')
     .fromTo(P[w],{scale:1.2},{immediateRender:false,scale:1,duration:.9,ease:'elastic.out(1,.4)'},'hit').to(P[1-w],{scale:1,duration:.3},'hit')
     .fromTo(stg('.ok'),{scale:4,rotation:-24,opacity:0},{scale:1,rotation:0,opacity:1,duration:.45,ease:'back.out(1.6)'},'hit+=.5')
     .call(()=>good.forEach(e=>e.classList.remove('off')),null,'hit+=.7').fromTo(good,{y:0},{keyframes:{y:[0,-46,0,-14,0]},duration:.7,stagger:.07,ease:'power1.inOut'},'hit+=.75');
    tally(t,T+.12+.75+BEAT.hold,cue)}
  if(kind==='rank'||kind==='final'){ // 순위: 아래 순위부터 이름표가 빠르게 훑고 올라온 뒤, 3등, 2등, 1등 카드가 차례로 올라와 후보 조 번호를 돌리다가 멈춘다. 1등은 가장 오래 뜸을 들인다
    const fin=kind==='final',pd=n=>stg('.pd.r'+n)[0],rest=stg('.rest>div').reverse(),sp=stg('.spot')[0],P=[3,2,1].map(pd).filter(Boolean),cand=P.flatMap(e=>e.dataset.n.split(',')),one=pd(1);
    t.from(rest,{rotationX:-90,transformPerspective:700,transformOrigin:'50% 0',opacity:0,duration:.32,ease:'back.out(1.8)',stagger:{each:.1,onStart(){BG.kick(.12)}}},.25);let c=.25+rest.length*.1+.45;
    gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    P.forEach(e=>{const big=e===one,roll=(big?fin?3.2:2.1:fin?1.5:.95),cs=e.querySelector('.cs'),x=e.querySelector('.num'),sm=e.querySelector('small'),b=at(e),v={k:0};let was=-1;
      // 가림판: 후보 조 번호가 돌아간다. 연출 중에만 붙였다가 뗀다
      const cv=document.createElement('span'),ch=document.createElement('span');cv.className='spin';cv.append(ch);e.append(cv);gsap.set([cs,x,sm].filter(Boolean),{opacity:0}); // 등수 차이(sm)는 조금 뒤에 따로 나온다
      const show=k=>{const n=cand[k%cand.length];ch.className='b '+tk(+n);ch.innerHTML=n+'<i>조</i>'};show(0);
      spotTo(t,{x:b.x,y:b.y-(big?60:0),rx:big?620:470,ry:big?600:520},{duration:.45},c).from(e,{yPercent:104,duration:.5,ease:'back.out(1.3)'},c)
       .to(v,{k:big?22:11,duration:roll,ease:big?'power2.out':'power1.out',onUpdate(){const k=Math.floor(v.k);if(k!==was){was=k;show(k);gsap.fromTo(ch,{yPercent:-40,opacity:.4},{yPercent:0,opacity:1,duration:.09})}}},c+.35);
      if(big)t.to(sp,{keyframes:{'--rx':['620px','540px','620px','500px','620px','460px']},duration:roll,ease:'sine.inOut'},c+.35).to(e,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},c+roll-.2);
      const h=c+.35+roll;t.to(cv,{scale:1.8,opacity:0,duration:.22,ease:'power3.in'},h).call(()=>cv.remove(),null,h+.24).set([cs,x],{opacity:1},h+.1)
       .from([...cs.children],{scale:big?3:2,opacity:0,rotation:()=>gsap.utils.random(-25,25),duration:.5,ease:'back.out(2)',stagger:.05},h+.1).add(num(x,0,parseInt(x.textContent),'점',{duration:big?1:.6}),h+.1)
       .call(()=>{if(!big){shake(8);ring(b.x,b.y,CREAM,2);return}flash();shake(fin?26:18);cannons(fin?130:80);ring(b.x,b.y-40,PAL[2],5)},null,h+.1);
      if(sm)t.fromTo(sm,{y:20,opacity:0},{y:0,opacity:.75,duration:.4,clearProps:'transform,opacity'},h+.9);c=h+(big?.6:fin?.9:.55)});
    t.to(sp,{opacity:0,duration:.8},c-.4);
    if(fin){for(let k=1;k<=6;k++)t.call(()=>{burst(gsap.utils.random(200,1720),-30,34,{angle:270,v:26,spread:160,gravity:.75});if(k%2)cannons(40)},null,c+k*.5);t.to(one,{boxShadow:'0 0 90px 24px rgba(255,194,46,.8)',duration:.6,repeat:5,yoyo:true,ease:'sine.inOut'},c+.4)}
    t.call(()=>cue.end?.(),null,c+.5)}
}
/* 순위판: 답 글자는 모두 같은 자리에서 시작한다. 조 이름표가 줄 높이를 넘으면 줄이되 48px(글자 27px)에서 멈추고, 그래도 넘치면 간격을 좁힌 뒤(tight) 답 글자를 줄인다. 그 아래로 줄이는 것은 마지막 수단이다 */
const fitRows=()=>{const box=stg('.box.sco:not(.pre)')[0];box?.classList.add('pre');stg('.rw.op').forEach(r=>{const ch=r.querySelector('.ch'),a=r.querySelector('.a'),pc=r.querySelector('.p'),over=()=>ch.scrollHeight>r.clientHeight-14||pc.offsetLeft+pc.offsetWidth>r.clientWidth-26;let d=r.matches('.key')?62:r.parentElement.matches('.tall')?66:54,f=0;const set=()=>ch.style.setProperty('--d',d+'px'),thin=()=>{f=f||parseFloat(getComputedStyle(a).fontSize);while(f>36&&over())a.style.fontSize=(f-=4)+'px'};
  a.style.fontSize='';ch.classList.remove('tight');ch.style.removeProperty('--d');if(!ch.querySelector('.b'))return thin();set();while(d>48&&over()){d-=2;set()}if(over())ch.classList.add('tight');thin();while(d>34&&over()){d-=2;set()}});box?.classList.remove('pre')};
// 점수 구간의 정답 띠: 한 줄에 들어가면 한 줄, 넘치면 두 줄(two). 글자는 30px 아래로 줄이지 않는다
const fitStrip=()=>stg('.strip').forEach(e=>{const P=e.parentElement,pre=P.classList.contains('pre');P.classList.remove('pre');e.classList.remove('two');let d=34;const set=()=>e.style.setProperty('--z',d+'px'),rows=()=>new Set([...e.children].map(c=>Math.round((c.offsetTop+c.offsetHeight/2)/8))).size;
  set();while(d>30&&e.scrollWidth>e.clientWidth){d-=2;set()}if(e.scrollWidth>e.clientWidth){e.classList.add('two');d=36;set();while(d>30&&rows()>2){d-=2;set()}}P.classList.toggle('pre',pre)});
document.fonts?.addEventListener('loadingdone',()=>{if($('stage')){fitRows();fitStrip()}});
// 15개 조가 모두 내면 장식과 요정이 함께 파도타기를 한다
const surf=()=>{BG.wave();for(const k of[0,2170])stg('.ball').forEach((e,t)=>e.animate([{translate:'0 0'},{translate:'0 -34px'},{translate:'0 0'}],{duration:700,delay:k+(190+t*110)/1920*1500,easing:'ease-in-out'}))};
