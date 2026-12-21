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
// 글자를 한 자씩 나눈다. 낱말은 s-w로 묶어 두 줄이 되어도 낱말 중간에서 끊기지 않게 한다(정답 줄). 나누기 전 글자와 같은 자리(띄어쓰기, '·' 뒤)에서만 줄이 바뀐다
function split(el){const t=el.textContent;if(t.includes(',')||el.children.length)return[el];el.setAttribute('aria-label',t);el.innerHTML=t.split(' ').map(w=>w.split(/(?<=·)/).map(u=>`<s-w>${[...u].map(c=>c==='\u00a0'?'&nbsp;':`<s-c class="cch">${esc(c)}</s-c>`).join('')}</s-w>`).join('')).join(' ');return[...el.querySelectorAll('s-c')]}
const num=(el,from,to,u='',o={})=>{const v={n:from};return gsap.to(v,{n:to,duration:.9,ease:'power3.out',...o,onUpdate(){el.textContent=(o.pre||'')+Math.round(v.n)+u},onComplete(){el.textContent=(o.pre||'')+to+u}})};
// 열매와 잎이 쏟아지는 효과. 색종이 캔버스는 무대 위에 따로 얹는다
function burst(x,y,n=60,o={}){if(!shootFx){const c=$('fx');shootFx=confetti.create(c,{resize:true});burst.leaf=confetti.shapeFromPath({path:'M10 0L13 7L20 7L14.5 12L16.5 19L10 15L3.5 19L5.5 12L0 7L7 7Z'})}
  const k=$('screen').clientWidth/1920,b={origin:{x:x/1920,y:y/1080},startVelocity:78*k,gravity:1.5*k,decay:.925,ticks:190,spread:75,...o};if(o.v)b.startVelocity=o.v*k;delete b.v;
  shootFx({...b,particleCount:Math.round(n*.5),shapes:['circle','square'],colors:[...PAL,CREAM],scalar:2*k});shootFx({...b,particleCount:Math.round(n*.5),shapes:[burst.leaf],colors:[...PAL,CREAM],scalar:2.8*k})}
const cannons=(n=70)=>{burst(40,1060,n,{angle:62,v:108,spread:58});burst(1880,1060,n,{angle:118,v:108,spread:58});window.Snd?.play('pop',n>=100?.34:.24)}; // 효과음: 축포가 터지면 폭죽 소리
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
     .call(()=>{flash();shake(20);cannons(60);ring(o.x,o.y,CREAM,3);window.Snd?.play('hit',.45);window.Snd?.play('clap',.36)},null,'hit+=.18')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.18').to(stg('.spot'),{opacity:0,duration:.8,ease:'power2.out'},'hit+=.25')
     .fromTo(r,{scale:1.16},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform'},'hit+=.18')
     .from(bar,{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12')
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.55,ease:'back.out(1.7)',stagger:.035},'hit+=.22')
     .add(num(p,0,n,'%',{duration:.8,ease:'power4.out'}),'hit+=.3').from(p,{scale:2.1,opacity:0,transformOrigin:'100% 50%',duration:.7,ease:'expo.out'},'hit+=.3')
     .from(c,{scale:0,y:120,duration:.5,ease:'back.out(2.6)',stagger:{each:.05,onStart(){const z=at(this.targets()[0]);ring(z.x,z.y,CREAM,.7)}}},'hit+=.7');
    rest.forEach(two=>{const p2=two.querySelector('.p'),c2=two.querySelectorAll('.ch .b');t.from(two.querySelector('.bar'),{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12').from(split(two.querySelector('.a')),{yPercent:120,opacity:0,duration:.5,ease:'back.out(2)',stagger:.035},'hit+=.22')
     .add(num(p2,0,+p2.dataset.n,'%',{duration:.8,ease:'power4.out'}),'hit+=.3');if(c2.length)t.from(c2,{y:-120,scale:.3,opacity:0,duration:.5,ease:'bounce.out',stagger:.04},'hit+=.7')})}
// 정답 공개의 박자(초). admin.html의 show()와 TALLY가 이 길이에 맞춰져 있다: 시작 .5, 한 줄 .6, 1·2등 뜸 .9+줄 수×.95, n등 맞히기 뜸 2.35, 공개 뒤 3초 머물고(1·2등 답을 읽을 시간) 점수 구간
const BEAT={lead:.5,row:.6,hold:3};
// 이름·숫자 문제(cards) 한 줄을 연 뒤 다음 줄까지의 간격(초). 숫자 구간 판은 먼 네 줄을 .7초씩, 정답 바로 앞 줄(25점)은 1초 뒤에 정답 줄을 연다. admin.html의 show()도 이 합을 쓴다
const cardGap=(q,k,n)=>q.type==='num'?(k===n-2?1:.7):1.2,cardSum=(q,n)=>[...Array(Math.max(0,n-1)).keys()].reduce((a,k)=>a+cardGap(q,k,n),0);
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
   .call(()=>{F.forEach(r=>r.classList.remove('hush'));flash();shake(20);cannons(60);ring(o.x,o.y,CREAM,3);window.Snd?.play('hit',.45);window.Snd?.play('clap',.36)},null,hit)
   .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},hit).to(stg('.spot'),{opacity:0,duration:.7,ease:'power2.out'},hit+.05);
  F.forEach((r,k)=>{const a=split(r.querySelector('.a')),ch=r.querySelectorAll('.ch .b');
    t.fromTo(r,{scale:k?1.08:1.14},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform,zIndex'},hit)
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.5,ease:'back.out(1.7)',stagger:.03},hit+.04);
    if(ch.length)t.from(ch,{scale:0,y:80,duration:.45,ease:'back.out(2.6)',stagger:.05},hit+.4)});
  return hit}
// 점수 구간: 순위판이 위로 접혀 한 줄로 올라가고, 얻은 점수가 떨어져 쌓인 뒤 순위가 바뀐 조가 서로를 앞지른다. 5초 안에 끝난다.
// 접히는 판은 제자리에 띄워 둔 채(out) 사라지고 그 아래에서 정답 한 줄과 점수 열이 겹쳐 올라오므로 본문이 비는 순간이 없다
function tally(t,c,cue){const box=stg('.box')[0],C=stg('.rr');if(!C.length){t.call(()=>cue.end?.(),null,c);return}
  const h=still(box,()=>{box.classList.remove('pre');const v=C.length>1?C[1].offsetTop-C[0].offsetTop:0;box.classList.add('pre');return v}),up=C.map(e=>e.querySelector('.up')),g=C.map(e=>e.querySelector('.g')),tt=C.map(e=>e.querySelector('.tt b')),D=C.map(e=>e.dataset),by=[...C.keys()].sort((a,b)=>D[a].o-D[b].o),old=i=>(D[i].o-i)*h,ww=up.map(e=>e.style.width),s0=c+.3;
  const top=C.filter(e=>e.classList.contains('first')),was1=C.filter(e=>e.dataset.w==='1'),nu=top.length!==was1.length||top.some(e=>!was1.includes(e)); // 1등 자리가 바뀌었는지(공동 1등은 조 묶음으로 비교)
  gsap.set(C,{y:old});gsap.set(stg('.rr .rn,.rr .dl'),{opacity:0});gsap.set(up,{width:0});C.forEach((e,i)=>{tt[i].textContent=D[i].v-D[i].g});top.forEach(e=>e.classList.remove('first')); // 1등 강조는 순위가 다 바뀐 뒤에 붙인다
  t.call(()=>{box.classList.remove('pre');BG.kick(.6);shootFx?.reset()},null,c)
   .from(stg('.rt .strip>*'),{y:30,scale:.6,opacity:0,duration:.32,ease:'back.out(2)',stagger:.03},s0)
   .from(C,{x:140,opacity:0,duration:.4,ease:'power3.out',stagger:.02},s0)
   .from(C.map(e=>e.querySelector('.was')),{scaleX:0,transformOrigin:'0 50%',duration:.5,ease:'expo.out',stagger:.012},s0+.15);
  t.call(()=>window.Snd?.play('score',.3),null,s0+.6); // 효과음: 점수 막대가 오른다
  by.forEach((i,k)=>{const z=s0+.6+k*.045,G=+D[i].g;if(!G){t.from(g[i],{opacity:0,duration:.25},z);return}
    t.from(g[i],{x:120,scale:2,opacity:0,duration:.3,ease:'power3.in'},z).to(up[i],{width:ww[i],duration:.55,ease:'elastic.out(1,.6)'},z+.3).add(num(tt[i],D[i].v-G,+D[i].v,'',{duration:.5}),z+.3)
     .fromTo(C[i].querySelector('.b'),{scale:1},{keyframes:{scale:[1,1.3,1]},duration:.32},z+.3)});
  const S0=s0+.6+C.length*.045+.75,mv=[...C.keys()].filter(i=>+D[i].o!==i),ris=mv.filter(i=>+D[i].o>i).map(i=>C[i]);
  // 순위가 바뀔 때: 오르지 않는 줄은 흐려지고(.45), 오르는 줄은 왼쪽으로 나와 조금 커진 채 자리를 옮긴 뒤 모두 원래 밝기로 돌아온다
  const calm=C.filter(e=>!ris.includes(e));
  if(mv.length){gsap.set(C,{zIndex:1});t.set(ris,{zIndex:4},S0).to(calm,{opacity:.45,duration:.25,ease:'power1.out'},S0).to(ris,{x:-30,scale:1.07,duration:.25,ease:'power2.out'},S0)
    .to(C,{y:0,duration:1.15,ease:'power3.inOut',stagger:{each:.015,from:'end'}},S0+.1).to(ris,{x:0,scale:1,duration:.4,ease:'bounce.out',stagger:.02},S0+1.3).to(calm,{opacity:1,duration:.3,ease:'power1.out'},S0+1.3)}
  // 순위가 다 바뀐 뒤(E) 1등 줄에 노랑 강조를 붙인다. 1등이 새로 바뀌었을 때만 크게 축하하고, 그대로면 조용히 강조만 켠다
  const E=S0+(mv.length?1.6:.1);t.fromTo(stg('.rr .rn,.rr .dl'),{opacity:0,x:-14},{opacity:1,x:0,duration:.3,stagger:.01,ease:'back.out(2)'},E)
    .call(()=>{top.forEach(e=>e.classList.add('first'));if(!nu)return;const P=top.slice(0,3).map(e=>at(e.querySelector('.b')));P.forEach(q=>ring(q.x,q.y,PAL[2],3.6));shake(14);burst(P[0].x+120,P[0].y,40,{v:52,spread:100})},null,E);
  if(nu)t.fromTo(top,{scale:1.06},{immediateRender:false,scale:1,duration:.5,ease:'back.out(2.4)'},E);
  t.set(C,{clearProps:'transform,zIndex,opacity'},E+.6).call(()=>cue.end?.(),null,E+.6)}

// cue: {hit, end, seq} 결과가 드러나는 순간과 연출이 끝난 뒤에 할 일, 순위판을 여는 순서. 연출 없이 그릴 때는 바로 한다
function choreo(kind,q,cue={}){window.Snd?.stop();if(TL){TL.kill();TL=null}if(shootFx)shootFx.reset();if(!moving()||!kind){cue.hit?.();cue.end?.()}if(!moving())return;gsap.config({nullTargetWarn:false});TL=gsap.timeline();const t=TL;t.data=kind;
  if(kind==='board'||kind==='duel'||kind==='cards'){const b=stg('.box')[0];still(b,()=>b.classList.add('pre'))} // 전환 없이 바로 펼친 모습으로 둔다. 정답 공개는 순위판을 펼친 모습(pre)에서 시작하고, 점수 구간에서 최종 모습으로 바뀐다
  if(kind==='board'){ // 순위판: 누르면 끝까지 간다. 아래 순위부터 한 줄씩 바로바로 열고, 마지막 묶음에서 뜸을 들인 뒤, 점수 구간으로 넘어간다
    const R=stg('.rw'),G=cue.seq,F=G.at(-1).map(p=>R[p]);let c=BEAT.lead,hit;R.forEach(r=>r.querySelector('.cv')||r.classList.add('shut'));
    t.from(stg('.rw .cv u'),{scaleY:0,duration:.3,ease:'back.out(2)',stagger:.012},0).from(stg('.rw .cv b,.rw .cv em'),{opacity:0,duration:.2},.2);
    G.slice(0,-1).forEach(a=>{[...a].reverse().forEach((p,k)=>flip(t,R[p],c+k*.12));c+=BEAT.row});
    if(q.target){const k=gsap.timeline();keyFx(k,F);t.add(k,c);hit=c+2.33}else hit=tops(t,F,c);
    // 점수 가림 문제(q.blind, 15번): 점수 구간 없이 정답판을 그대로 두고 봉인 도장만 찍는다
    if(q.blind)t.from(stg('.seal'),{scale:3,rotation:-14,opacity:0,duration:.6,ease:'back.out(1.6)'},hit+SEAL).call(()=>{shake(8);BG.kick(.4)},null,hit+SEAL+.3).call(()=>cue.end?.(),null,hit+SEAL+.7);
    else tally(t,hit+BEAT.hold,cue)}
  if(kind==='cards'){ // 이름·숫자 문제: 한 줄씩 CARD초 간격으로 뒤집고, 마지막 줄(정답 구간이나 마지막 이름)에서 터진 뒤 점수 구간
    const R=stg('.rw'),G=cue.seq,rv=stg('.rbox.ov')[0];let c=BEAT.lead;R.forEach(r=>r.classList.add('shut'));
    if(rv){const main=stg('.box.sco')[0],E=roulFx(t,rv);gsap.set(main,{opacity:0}); // 숫자 문제: 룰렛으로 정답 숫자를 먼저 세우고, 룰렛 판이 걷히면 구간 판을 연다
      t.to(rv,{opacity:0,scale:1.04,duration:.5,ease:'power2.in'},E).set(rv,{display:'none'},E+.5).to(main,{opacity:1,duration:.4,clearProps:'opacity'},E+.3);c=E+.6}
    // 마지막 줄(정답 구간)에 맞힌 조가 없으면(0/15) 축포 없이 고리만 띄운다
    G.forEach((a,k)=>{a.forEach(p=>flip(t,R[p],c));if(k===G.length-1)t.call(()=>{const o=at(R[a[0]]),got=q.type!=='num'||+R[a[0]].querySelector('.p')?.dataset.n>0;if(got){flash();shake(18);cannons(80)}else shake(8);ring(o.x,o.y,CREAM,3);cue.hit?.()},null,c+.3);else c+=cardGap(q,k,G.length)});
    tally(t,c+.6+BEAT.hold,cue)}
  if(kind==='sheet1') // 이름 맞히기 첫 번째 누름: 조별 답 줄이 차례로 들어온다(다섯 본부는 열 머리도 함께)
    t.from(stg('.ohd'),{y:-30,opacity:0,duration:.35,ease:'back.out(2)'},0).from(stg('.ntab .sr'),{x:-60,opacity:0,duration:.35,ease:'back.out(1.8)',stagger:.06},.1).call(()=>BG.kick(.4),null,.1).call(()=>cue.end?.(),null,SH.open);
  if(kind==='sheet2'){ // 두 번째 누름: 사진(다섯 본부는 이미 있던 열 머리)의 정답 이름이 차례로 박히고, 박힐 때마다 그 정답을 맞힌 칸이 위에서부터 초록으로 켜지며 n/15가 0부터 오른다.
    // 맞힌 칸은 data-k(맞힌 정답 번호)로 고른다: 순서 무관 채점(QI 6·7)이면 다른 열에 적은 답도 그 사진과 함께 켜진다. 남은 칸(틀린 답·빈칸·가림·미제출)은 마지막 정답 뒤에 한꺼번에 제 모습이 된다. 축포는 그 뒤에 사진(열 머리) 위에서 짧게 터진다. 표가 걷히면 점수 구간
    const box=stg('.box.sco')[0],pic=PICQ(q),P=stg('.npics .np,.ohd .oh'),C=stg('.ntab .sc'),tab=stg('.ntab')[0],Z=sheetBeat(q),
      line=e=>{const r=e.closest('.sr');return[...r.parentElement.querySelectorAll(':scope>.sr')].indexOf(r)}; // 기둥 안의 줄 번호(두 기둥이 함께 위에서 아래로 켜진다)
    still(box,()=>box.classList.add('pre'));C.forEach(e=>e.classList.add('wait'));
    if(pic)t.from(P,{y:-90,scale:.6,opacity:0,duration:.5,ease:'back.out(1.8)',stagger:.15},0);
    P.forEach((p,k)=>{const z=Z.at[k],nm=p.querySelector('figcaption b')||p.querySelector('b'),sm=p.querySelector('small'),n=parseInt(sm?.textContent)||0;
      if(pic)t.from(split(nm),{yPercent:-150,scale:1.8,opacity:0,duration:.45,ease:'back.out(1.7)',stagger:.04},z);else t.fromTo(nm,{scale:1.35},{immediateRender:false,scale:1,duration:.4,ease:'back.out(2.4)'},z);
      if(sm){gsap.set(sm,{opacity:0});t.set(sm,{opacity:1},z+.1).add(num(sm,0,n,'/'+N,{duration:.5,ease:'power2.out'}),z+.1)}
      t.call(()=>{const o=at(p);ring(o.x,pic?o.y+100:o.y,CREAM,pic?1.6:1);shake(pic?8:5)},null,z+.1);
      C.filter(e=>e.dataset.k==k).forEach(e=>{const w=z+.12+line(e)*SHB.lit;t.call(()=>e.classList.remove('wait'),null,w).fromTo(e,{scale:1.18},{immediateRender:false,scale:1,duration:.35,ease:'back.out(3)'},w)})});
    C.filter(e=>!(e.dataset.k>=0)).forEach(e=>t.call(()=>e.classList.remove('wait'),null,Z.rest+line(e)*.012));
    t.from(stg('.onote'),{opacity:0,y:20,duration:.4},Z.rest);
    t.call(()=>{flash();shake(16);P.forEach(p=>{const o=at(p);burst(o.x,o.y-(pic?70:10),pic?26:12,{angle:90,spread:80,v:34,ticks:80,gravity:2.4})});window.Snd?.play('hit',.45);window.Snd?.play('clap',.36);cue.hit?.()},null,Z.hit);
    // 멈춤 문제(q.hold, 10번)는 맞음·틀림 표시까지만 하고 선다(운영진이 판정을 고친 뒤 채점을 누르면 sheet3). 나머지는 표가 걷히고 점수 구간으로 간다
    if(q.hold)t.call(()=>cue.end?.(),null,Z.hit+.5);
    else{t.to(tab,{opacity:0,duration:.4},SH.tally-.45).set(tab,{clearProps:'opacity'},SH.tally+.1);tally(t,SH.tally,cue)}}
  if(kind==='sheet3'){const box=stg('.box.sco')[0],tab=stg('.ntab')[0]; // 멈춤 문제의 채점: 판정이 끝난 표가 걷히고 바로 점수 구간
    still(box,()=>box.classList.add('pre'));t.to(tab,{opacity:0,duration:.4},SHB.score-.45).set(tab,{clearProps:'opacity'},SHB.score+.1);tally(t,SHB.score,cue)}
  if(kind==='pie'){ // MBTI 전체 분포: 가운데 제목이 먼저 뜨고, 조각이 많은 순으로 12시부터 시계 방향으로 차오르며 이름표가 따라 붙는다(한 바퀴 PIEB.sweep초). 다 차면 1위가 크게 뜬다
    const Sl=stg('.pie circle.sl'),Ln=stg('.pie polyline'),Lb=stg('.pie .pl'),pc=stg('.pie .pc')[0];
    if(pc){const P=[...pc.children];t.from(P[0],{y:-24,opacity:0,duration:.4,ease:'back.out(2)'},0).call(()=>BG.kick(.3),null,PIEB.lead);let z=PIEB.lead;
      Sl.forEach((e,k)=>{const du=PIEB.sweep*+e.dataset.d/360;t.fromTo(e,{attr:{'stroke-dasharray':'0 360'}},{attr:{'stroke-dasharray':e.getAttribute('stroke-dasharray')},duration:du,ease:'none'},z)
        .from(Ln[k],{opacity:0,duration:.25},z+du*.5).from(Lb[k],{x:Lb[k].classList.contains('r')?-24:24,opacity:0,duration:.3,ease:'back.out(2)'},z+du*.5);z+=du});
      t.from(P.slice(1),{scale:.4,opacity:0,duration:.5,ease:'back.out(2.4)',stagger:.08},z+.1).call(()=>{const o=at(pc);ring(o.x,o.y,PAL[2],2.4);shake(12);burst(o.x,o.y-40,40,{v:40,spread:120});window.Snd?.play('hit',.3)},null,z+.3)}
    t.call(()=>cue.end?.(),null,pieLen())}
  if(kind==='wall') // 버킷리스트 모아 보기: 제목이 뜨고 세 단이 차례로 올라온다. 단 안의 흐름은 CSS 애니메이션이라 연출과 상관없이 운영자가 누를 때까지 계속 흐른다
    t.from(stg('.wtitle>*'),{y:-30,opacity:0,duration:.45,ease:'back.out(2)',stagger:.12},0).from(stg('.wcol'),{y:90,opacity:0,duration:.6,ease:'power3.out',stagger:.15},.25).call(()=>BG.kick(.4),null,.3).call(()=>cue.end?.(),null,WALLB.intro);
  if(kind==='pins'){ // 정답 공개 첫 누름(조별 예상): 조 이름표가 낮은 값부터 차례로 눈금자에 꽂히고(줄과 눈금자 위의 점이 함께), 다 꽂히면 '가장 낮게·높게'와 미제출 조가 뜬다. 운영자가 다시 누를 때까지 멈춰 있다
    const P=stg('.rpins .pin'),Ls=stg('.rpins line'),Cs=stg('.rpins circle'),X=stg('.rx'),ms=stg('.rmiss');
    P.forEach((p,i)=>{const z=PINB.lead+i*PINB.step;t.from(p,{y:-80,opacity:0,duration:.4,ease:'back.out(2)'},z).from(Ls[i],{opacity:0,duration:.25},z+.15).from(Cs[i],{scale:0,transformOrigin:'50% 50%',duration:.3,ease:'back.out(3)'},z+.25).call(()=>BG.kick(.12),null,z+.25)});
    const e=PINB.lead+Math.max(0,P.length-1)*PINB.step+.5;
    t.from(X,{y:24,opacity:0,duration:.35,ease:'back.out(2)',stagger:.12},e).from(ms,{y:-14,opacity:0,duration:.35},e).call(()=>{[P[0],P.at(-1)].filter(Boolean).forEach(p=>{const o=at(p);ring(o.x,o.y,CREAM,1.2)});shake(6)},null,e).call(()=>cue.end?.(),null,PINB.lead+Math.max(0,P.length-1)*PINB.step+PINB.tail)}
  if(kind==='dist'){ // 두 번째 누름(정답과 분포): 크게 띄운 룰렛이 멈추면 위로 작아져 자리 잡고, 눈금자와 조 번호가 다시 보인 뒤 정답 자리에 깃발(평균 선)이 꽂히고, 막대가 낮은 점수부터 오른다. 끝에 정답에 가까운 조가 빛난다. 운영자가 다시 누를 때까지 멈춰 있다
    const w=stg('.dwrap')[0],top=w.querySelector('.dtop'),rl=top.querySelector('.roul'),ch=w.querySelector('.rchart'),C=[...w.querySelectorAll('.dcol')],av=w.querySelector('.davg'),nd=w.querySelector('.rneedle'),NP=[...w.querySelectorAll('.pin.near')],bx=at(w),ro=at(rl);
    rl.querySelectorAll('.reel').forEach(r=>r.classList.remove('stop'));gsap.set(rl,{x:bx.x-ro.x,y:bx.y-ro.y,scale:DTB.big,transformOrigin:'50% 50%'});gsap.set(ch,{opacity:0});NP.forEach(p=>p.classList.remove('near')); // 룰렛은 화면 가운데에서 크게 돈 뒤 왼쪽 위(작은 막대들 위 빈자리)로 작아져 자리 잡는다
    const E=roulFx(t,top)+.3,f0=E+DTB.up,b0=f0+DTB.flag;
    t.to(rl,{x:0,y:0,scale:1,duration:DTB.up,ease:'power3.inOut',clearProps:'transform'},E).to(ch,{opacity:1,duration:.35,clearProps:'opacity'},E+DTB.up*.6);
    t.from(av.querySelector('.dln'),{scaleY:0,transformOrigin:'50% 0%',duration:.45,ease:'power3.in'},f0).from(av.querySelector('b'),{y:-40,scale:1.6,opacity:0,duration:.45,ease:'back.out(2)'},f0+.1)
     .from(nd,{scaleY:0,duration:.25,ease:'back.out(3)'},f0+.4).call(()=>{const o=at(nd);ring(o.x,o.y,PAL[1],2);shake(10)},null,f0+.45);
    C.forEach((c,i)=>{const z=b0+i*DTB.bar,bar=c.querySelector('.dbar');t.from(bar,{scaleY:0,transformOrigin:'50% 100%',duration:.5,ease:'back.out(1.5)'},z).from(c.querySelector('.dn'),{y:30,opacity:0,duration:.35,ease:'back.out(2)'},z+.15).call(()=>BG.kick(.12),null,z);
      if(c.matches('.top'))t.call(()=>{const o=at(bar);ring(o.x,o.y-o.h/2,PAL[2],1.8);shake(10)},null,z+.45)});
    const z2=b0+C.length*DTB.bar+.3;t.call(()=>NP.forEach(p=>{p.classList.add('near');const o=at(p);ring(o.x,o.y,PAL[2],1.1)}),null,z2).fromTo(NP,{scale:1},{immediateRender:false,keyframes:{scale:[1,1.3,1]},duration:.5,ease:'power2.out',clearProps:'transform'},z2).call(()=>cue.end?.(),null,z2+.9)}
  if(kind==='duel'){ // 5:5: 경계가 밀고 당기다 한쪽으로 쏠린다. 숫자는 경계를 그대로 따라간다. 두 쪽은 답 입력 때의 보기 색을 그대로 쓰고, 정답의 노랑 테두리는 결과가 날 때(pend가 빠질 때) 붙는다
    const s=stg('.sd'),P=s.map(e=>e.querySelector('.p')),N=P.map(e=>+e.dataset.n),fin=parseFloat(s[0].style.getPropertyValue('--w')),w=s.findIndex(e=>e.classList.contains('win')),W=s[w],L=s[1-w],v={x:50},box=stg('.box')[0],ch=stg('.picks .b'),tug=stg('.tug')[0];tug.classList.add('pend');
    const look=s.map(e=>{const c=getComputedStyle(e);return{backgroundColor:c.backgroundColor,color:c.color}}),put=()=>{s[0].style.width=`calc(${v.x}% - 6px)`;s[1].style.width=`calc(${100-v.x}% - 6px)`;P[0].textContent=Math.round(v.x)+'%';P[1].textContent=100-Math.round(v.x)+'%'};
    gsap.set(s[0],{backgroundColor:PAL[1],color:INK});gsap.set(s[1],{backgroundColor:PAL[3],color:INK});gsap.set(stg('.ok'),{scale:0,opacity:0});const good=ch.filter(e=>!e.classList.contains('off'));good.forEach(e=>e.classList.add('off'));put();
    [[56.4,.5],[43,.6],[55,.55],[44.5,.5],[53.5,.45],[47,.42],[51.8,.4],[48.6,.38],[50,.55]].forEach(([x,d])=>t.to(v,{x,duration:d,ease:'sine.inOut',onUpdate:put}));
    const T=t.duration();t.to(box,{scale:1.02,transformOrigin:'50% 50%',duration:T,ease:'power1.in'},0).to(P,{scale:1.06,duration:.28,repeat:Math.floor(T/.28)-1|1,yoyo:true,ease:'sine.inOut'},0)
     .addLabel('hit',T+.12).to(v,{x:fin,duration:.55,ease:'power3.out',onUpdate:put,onComplete(){s.forEach((e,i)=>{e.style.width='';P[i].textContent=N[i]+'%'})}},'hit')
     .call(()=>{tug.classList.remove('pend');flash();shake(22);const z=at(W);burst(z.x,z.y+60,110,{v:88,spread:130});ring(z.x,z.y,CREAM,4);window.Snd?.play('hit',.45);window.Snd?.play('clap',.36);cue.hit?.()},null,'hit+=.05')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.05')
     .to(W,{...look[w],duration:.22,ease:'none'},'hit').to(L,{...look[1-w],duration:.6},'hit').set(s,{clearProps:'backgroundColor,color'},'hit+=.7')
     .fromTo(P[w],{scale:1.2},{immediateRender:false,scale:1,duration:.9,ease:'elastic.out(1,.4)'},'hit').to(P[1-w],{scale:1,duration:.3},'hit')
     .fromTo(stg('.ok'),{scale:4,rotation:-24,opacity:0},{scale:1,rotation:0,opacity:1,duration:.45,ease:'back.out(1.6)'},'hit+=.5')
     .call(()=>good.forEach(e=>e.classList.remove('off')),null,'hit+=.7').fromTo(good,{y:0},{keyframes:{y:[0,-46,0,-14,0]},duration:.7,stagger:.07,ease:'power1.inOut'},'hit+=.75');
    tally(t,T+.12+.75+BEAT.hold,cue)}
  if(kind==='rank'||kind==='final'){ // 순위: 아래 순위부터 이름표가 빠르게 훑고 올라온 뒤, 3등, 2등, 1등 카드가 차례로 올라와 후보 조 번호를 돌리다가 멈춘다. 1등은 가장 오래 뜸을 들인다
    // 최종 순위(final)는 3등을 연 뒤 2등·1등 카드를 함께 올리고, 남은 조 번호를 두 카드에 번갈아 돌리다가 동시에 연다(카드가 둘뿐이면 처음부터 둘을 함께, 하나뿐이면 그 카드만)
    const fin=kind==='final',pd=n=>stg('.pd.r'+n)[0],rest=stg('.rest>div').reverse(),sp=stg('.spot')[0],P=[3,2,1].map(pd).filter(Boolean),cand=P.flatMap(e=>e.dataset.n.split(',')),one=pd(1),duo=fin&&P.length>1?P.slice(-2):[];
    t.from(rest,{rotationX:-90,transformPerspective:700,transformOrigin:'50% 0',opacity:0,duration:.32,ease:'back.out(1.8)',stagger:{each:.1,onStart(){BG.kick(.12)}}},.25);let c=.25+rest.length*.1+.45;
    gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    // 가림판: 후보 조 번호(pool)가 돌아간다. 연출 중에만 붙였다가 뗀다. 등수 차이(sm)는 조금 뒤에 따로 나온다
    const cover=(e,pool)=>{const cs=e.querySelector('.cs'),x=e.querySelector('.num'),sm=e.querySelector('small'),cv=document.createElement('span'),ch=document.createElement('span');cv.className='spin';cv.append(ch);e.append(cv);gsap.set([cs,x,sm].filter(Boolean),{opacity:0});
        const show=k=>{const n=pool[k%pool.length];ch.className='b '+tk(+n);ch.innerHTML=n+'<i>조</i>'};show(0);return{e,cs,x,sm,cv,ch,show}},
      open=(o,h,big)=>{t.to(o.cv,{scale:1.8,opacity:0,duration:.22,ease:'power3.in'},h).call(()=>o.cv.remove(),null,h+.24).set([o.cs,o.x],{opacity:1},h+.1)
        .from([...o.cs.children],{scale:big?3:2,opacity:0,rotation:()=>gsap.utils.random(-25,25),duration:.5,ease:'back.out(2)',stagger:.05},h+.1).add(num(o.x,0,parseInt(o.x.textContent),'점',{duration:big?1:.6}),h+.1);
        if(o.sm)t.fromTo(o.sm,{y:20,opacity:0},{y:0,opacity:.75,duration:.4,clearProps:'transform,opacity'},h+.9)};
    P.filter(e=>!duo.includes(e)).forEach(e=>{const big=e===one,roll=(big?fin?3.2:2.1:fin?1.5:.95),b=at(e),v={k:0},o=cover(e,cand);let was=-1;
      spotTo(t,{x:b.x,y:b.y-(big?60:0),rx:big?620:470,ry:big?600:520},{duration:.45},c).from(e,{yPercent:104,duration:.5,ease:'back.out(1.3)'},c)
       .to(v,{k:big?22:11,duration:roll,ease:big?'power2.out':'power1.out',onUpdate(){const k=Math.floor(v.k);if(k!==was){was=k;o.show(k);gsap.fromTo(o.ch,{yPercent:-40,opacity:.4},{yPercent:0,opacity:1,duration:.09})}}},c+.35);
      if(big)t.call(()=>window.Snd?.play('roll',.35,roll),null,c+.35).to(sp,{keyframes:{'--rx':['620px','540px','620px','500px','620px','460px']},duration:roll,ease:'sine.inOut'},c+.35).to(e,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},c+roll-.2);
      const h=c+.35+roll;open(o,h,big);t.call(()=>{if(!big){shake(8);ring(b.x,b.y,CREAM,2);return}flash();shake(fin?26:18);cannons(fin?130:80);ring(b.x,b.y-40,PAL[2],5);window.Snd?.play('hit',.45);window.Snd?.play('clap',.5,2.4)},null,h+.1);
      c=h+(big?.6:fin?.9:.55)});
    if(duo.length){const pool=duo.flatMap(e=>e.dataset.n.split(',')),O=duo.map(e=>cover(e,pool)),B=duo.map(at),roll=3.2,v={k:0},rx=Math.round((Math.abs(B[1].x-B[0].x)/2+Math.max(B[0].w,B[1].w)/2+40)/.52),y=Math.min(...B.map(b=>b.y));let was=-1;
      spotTo(t,{x:(B[0].x+B[1].x)/2,y:y-40,rx,ry:640},{duration:.45},c).from(duo,{yPercent:104,duration:.5,ease:'back.out(1.3)',stagger:.08},c)
       .to(v,{k:22,duration:roll,ease:'power2.out',onUpdate(){const k=Math.floor(v.k);if(k!==was){was=k;O.forEach((o,i)=>o.show(k+i));gsap.fromTo(O.map(o=>o.ch),{yPercent:-40,opacity:.4},{yPercent:0,opacity:1,duration:.09})}}},c+.35) // 두 카드가 서로 다른 조 번호를 번갈아 보인다
       .to(sp,{keyframes:{'--rx':[1,.9,1,.86,1,.82].map(k=>Math.round(rx*k)+'px')},duration:roll,ease:'sine.inOut'},c+.35).to(duo,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},c+roll-.2);
      const h=c+.35+roll;O.forEach(o=>open(o,h,o.e===one));t.call(()=>{flash();shake(26);cannons(130);window.Snd?.play('hit',.45);window.Snd?.play('clap',.5,2.4);B.forEach((b,i)=>ring(b.x,b.y-40,duo[i]===one?PAL[2]:CREAM,duo[i]===one?5:3))},null,h+.1);
      c=h+.6}
    t.to(sp,{opacity:0,duration:.8},c-.4);
    if(fin){for(let k=1;k<=6;k++)t.call(()=>{burst(gsap.utils.random(200,1720),-30,34,{angle:270,v:26,spread:160,gravity:.75});if(k%2)cannons(40)},null,c+k*.5);t.to(one,{boxShadow:'0 0 90px 24px rgba(255,194,46,.8)',duration:.6,repeat:5,yoyo:true,ease:'sine.inOut'},c+.4)}
    t.call(()=>cue.end?.(),null,c+.5)}
  /* 최종 순위 '부릉 그랑프리'(운영자가 세 번 누른다): 판은 처음부터 끝까지 같은 자리에 있다. 왼쪽은 4등 이하 레인, 가운데 결승선, 오른쪽은 대기석과 시상대(화면은 gpHTML).
     ① 11등 이하 ② 4~10등: 아래 순위부터 대기석 이름표가 레인으로 뛰어들고 레인이 뒤집히며 이름표가 점수만큼 달린다. 같은 순위는 함께 열린다.
     ①의 마지막 레인은 잠깐 떨다가 열리고, ②의 마지막 레인(시상대 바로 아래)은 조명과 함께 뜸을 들인다. 끝나면 남은 이름표가 다시 모인다 */
  if(kind==='fin1'||kind==='fin2'){const two=kind==='fin2',op=two?2:1,LN=stg('.gp .lane'),W=stg('.gp .gch.gw'),lab=stg('.gp .wlab')[0],cnt=lab.querySelector('b'),sp=stg('.spot')[0],tx=+stg('.gp')[0].dataset.tx,
      mine=LN.filter(l=>two?+l.dataset.r<11:+l.dataset.r>10),G=[...new Set(mine.map(l=>+l.dataset.r))].sort((a,b)=>b-a).map(r=>mine.filter(l=>+l.dataset.r===r)),Z=finBeat(op,G.length),
      num_=e=>+e.dataset.n,after=W.filter(w=>!w.classList.contains('gone')),P0=gpWait(W.map(num_)),P1=gpWait(after.map(num_)),put=(e,p)=>gsap.set(e,{left:p.x,top:p.y,'--d':p.d+'px'});
    W.forEach((w,i)=>{put(w,P0[i]);w.classList.remove('gone');gsap.set(w,{autoAlpha:1})});mine.forEach(l=>l.classList.add('shut'));gsap.set(lab,{autoAlpha:1});let left=W.length;cnt.textContent=left;
    gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    const dn=()=>{cnt.textContent=--left;gsap.fromTo(cnt,{scale:1.5},{scale:1,duration:.3,ease:'back.out(3)'})};
    t.call(()=>window.Snd?.play('boom',.4),null,two?0:.3); // 효과음: 낮은 붐
    if(two)t.call(()=>BG.kick(.9),null,0);
    // 판 등장 연출은 빼 둔다: 판은 ① 전에 대기 화면(open 0)으로 이미 떠 있다
    if(false)t.from(LN,{x:-70,opacity:0,duration:.42,ease:'back.out(1.6)',stagger:{each:.035,from:'end'}},.3).from(stg('.gp .finl'),{scaleY:0,transformOrigin:'50% 0',duration:.5,ease:'power3.out'},.35)
      .from(stg('.gp .blk'),{y:300,duration:.55,ease:'back.out(1.4)',stagger:.08},.45).from(W,{scale:0,duration:.4,ease:'back.out(2.4)',stagger:.025},.6).from(lab,{opacity:0,y:-20,duration:.35},.6);
    if(!G.length)gpStamp(t,stg('.gp .stk.none'),.6,-10); // 열 조가 없는 묶음도 아래의 마무리(남은 이름표 정리, ②의 'TOP n')는 그대로 한다
    G.forEach((A,k)=>{const T=Z.at[k],last=k===G.length-1;
      if(last&&two){const y=A.reduce((a,l)=>a+parseFloat(l.style.top),0)/A.length+25,rem=W.filter(w=>!G.slice(0,k).flat().some(l=>l.dataset.n===w.dataset.n));
        spotTo(t,{x:tx+330,y,rx:1200,ry:260+(A.length-1)*40},{duration:.6},Z.spot).to(rem,{keyframes:{rotation:[0,-12,12,-12,12,-8,8,0]},duration:1.3,ease:'none',stagger:.05},Z.spot+.1).to(A,{keyframes:{x:[0,-5,6,-7,8,-8,6,0]},duration:.45,ease:'none'},T-.5)
         .call(()=>{flash();shake(14);window.Snd?.play('hit',.45);window.Snd?.play('clap',.48,2.2)},null,T+1.05).to(sp,{opacity:0,duration:.6},T+1.1)}
      else if(last&&G.length>1)t.to(A,{keyframes:{x:[0,-5,6,-7,7,-4,0]},duration:.42,ease:'none'},T-.45);
      A.forEach(l=>gpLane(t,l,W.find(w=>w.dataset.n===l.dataset.n),tx,T,{left:dn,big:last&&two}))});
    const R=Z.repack;after.forEach((w,i)=>t.to(w,{left:P1[i].x,top:P1[i].y,'--d':P1[i].d+'px',duration:.6,ease:'back.out(1.5)'},R));
    t.to(W.filter(w=>!after.includes(w)),{autoAlpha:0,scale:.4,duration:.3},R).call(()=>BG.kick(.5),null,R);
    if(two){const s4=stg('.gp .stk.s4');if(s4.length&&G.length){gpStamp(t,s4,Z.at.at(-1)+1.3,-24);t.call(()=>shake(6),null,Z.at.at(-1)+1.5)}
      t.to(lab,{autoAlpha:0,duration:.25},R);gpStamp(t,stg('.gp .stk.t3'),R+.35,-14);t.fromTo(stg('.gp .wsub'),{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.4},R+.6).call(()=>{BG.kick(.7);ring(GP.CX,414,PAL[2],3)},null,R+.4)}
    t.call(()=>cue.end?.(),null,Z.end)}
  /* ③ 시상대. 공개 전에는 언제나 2등·1등·3등 세 칸의 닫힌 판이고(동점이어도 칸 구성을 미리 보이지 않는다), 열릴 때 실제 칸으로 바뀐다.
     조명이 시상대로 모이고 남은 이름표가 섞인다 → (3등 묶음이 따로 있으면) 그 조가 먼저 뛰어올라 3등 칸이 뒤집히고 → 남은 조가 마주 서고(둘이면 VS) '1등은?' → 사회자 멈춤(FINB.talk초) →
     이름표가 '?'로 가려진 채 조 번호순으로 정한 자리(실제 순위와 무관)로 뛰어든 뒤 남은 조 번호를 번갈아 보이며 돌고 점수 칸도 돈다 → '?'로 멈칫 → 동시에 열리며 제 칸으로 간다 */
  if(kind==='fin3'){const B=stg('.gp .blk:not(.nb)'),NB=stg('.gp .blk.nb'),C=stg('.gp .gch.gpc'),Q=stg('.gp .spt'),sp=stg('.spot')[0],Z=fin3Beat(+stg('.gp')[0].dataset.solo),pi=e=>+e.dataset.i,num_=e=>+e.dataset.n,
      byN=[...C].sort((a,b)=>num_(a)-num_(b)),solo=C.filter(c=>c.dataset.solo),top=byN.filter(c=>!solo.includes(c)),home=new Map(C.map(c=>[c,{x:parseFloat(c.style.left),y:parseFloat(c.style.top),d:parseFloat(c.style.getPropertyValue('--d'))}])),
      U=[...document.querySelectorAll('#under .rays,#under .gstar')],win=stg('.gp .stk.win'),v1=stg('.gp .stk.v1'),vs=stg('.gp .vs'),t3=stg('.gp .stk.t3'),s4=stg('.gp .stk.s4'),sub=stg('.gp .wsub'),blk=i=>B.find(b=>pi(b)===i),
      put=(e,p)=>gsap.set(e,{left:p.x,top:p.y,'--d':p.d+'px'}),setChip=(e,m)=>{e.className=e.className.replace(/\bk\d\b/,'k'+teamC(m)).replace(/\bp\d\b/,'p'+teamP(m)).replace(' qq','');e.innerHTML=gpChipT(m)},hide=c=>{c.classList.add('qq');c.innerHTML='?'},first=C.filter(c=>c.classList.contains('first')),
      // 닫힌 동안 보이는 판: 실제 칸이 제자리(가운데 1등·왼쪽 2등·오른쪽 3등)에 있으면 그 칸을 닫아 두고, 없는 자리는 중립 판(nb)이 대신 선다. 넓은 칸(전원 공동 1등)은 열릴 때까지 숨긴다
      wide=B.filter(b=>b.classList.contains('wd')),qOf=b=>Q.filter(q=>q.dataset.i===b.dataset.i);
    const P0=gpWait(byN.map(num_));byN.forEach((c,i)=>{put(c,P0[i]);c.classList.add('gw');c.classList.remove('first')});B.forEach(b=>{b.classList.add('shut');const v=b.querySelector('.v');v.dataset.s=v.textContent;v.innerHTML=gpReels(parseInt(v.textContent))+'<i>점</i>'});
    gsap.set([...win,...U,...wide],{autoAlpha:0});gsap.set([...t3,...s4,...sub,...NB],{autoAlpha:1});gsap.set(Q,{autoAlpha:1,scale:0});BG.crown([]);
    gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    t.call(()=>BG.kick(.9),null,0).call(()=>window.Snd?.play('boom',.4),null,.2).to([...s4,...sub],{autoAlpha:0,duration:.3},.1);spotTo(t,{x:GP.CX,y:600,rx:860,ry:780},{duration:.8},.2);t.to(Q,{scale:1,duration:.4,ease:'back.out(2.4)',stagger:.06},.4);
    // 남은 이름표가 빠르게 자리를 바꾸며 섞인다
    const slot=[...byN],m=slot.length;let z=Z.h3-1.75;[[0,1],[1,2],[0,2],[0,1],[1,2],[0,2]].forEach(([a,b],i)=>{const du=[.3,.26,.22,.22,.26,.32][i];if(m>3){a=(i*2)%m;b=(i*3+1)%m;if(a===b)b=(b+1)%m}const A=slot[a],E=slot[b],pa=P0[a],pb=P0[b];
      t.to(A,{left:pb.x,duration:du,ease:'power2.inOut'},z).to(E,{left:pa.x,duration:du,ease:'power2.inOut'},z).to(A,{keyframes:{top:[pa.y,pa.y-50,pb.y]},duration:du},z).to(E,{keyframes:{top:[pb.y,pb.y+16,pa.y]},duration:du},z);[slot[a],slot[b]]=[slot[b],slot[a]];z+=du});
    const flip=(b,T,quick)=>{t.to(b,{rotationY:90,transformPerspective:900,duration:.16,ease:'power2.in'},T).call(()=>b.classList.remove('shut','spin'),null,T+.16).fromTo(b,{rotationY:-90},{immediateRender:false,rotationY:0,duration:.5,ease:'back.out(1.8)',clearProps:'transform'},T+.16);
      b.querySelectorAll('.grl').forEach((r,i)=>t.fromTo(r.firstChild,{yPercent:0},{immediateRender:!quick,yPercent:-(30+ +r.dataset.d)*2.5,duration:(quick?.9:1)+i*.18,ease:'power3.out'},T+.16))};
    if(solo.length){const h=Z.h3,b=blk(2),o=home.get(solo[0]);t.to(qOf(b),{scale:1.15,yoyo:true,repeat:5,duration:.14},h-.95);solo.forEach(c=>gpHop(t,c,home.get(c),h,.45));
      t.to(t3,{autoAlpha:0,scale:.6,duration:.3},h).set(qOf(b),{autoAlpha:0},h+.4).call(()=>solo.forEach(c=>c.classList.remove('gw')),null,h+.45);flip(b,h+.45);
      t.call(()=>{ring(o.x,o.y,CREAM,2);shake(10);burst(o.x,o.y-40,26,{angle:90,spread:80,v:34,ticks:80,gravity:2.4})},null,h+.5);
      const V=gpWait(top.map(num_)),vx=+stg('.gp')[0].dataset.vx;top.forEach((c,i)=>t.to(c,{left:V[i].x+vx,top:V[i].y,'--d':V[i].d+'px',duration:.55,ease:'back.out(1.6)'},h+.85));
      if(top.length===2){gpStamp(t,vs,h+1.25,-30);t.call(()=>shake(6),null,h+1.4)}gpStamp(t,v1,h+1.45,-12)}
    else{t.to(t3,{autoAlpha:0,scale:.6,duration:.3},Z.h3);gpStamp(t,v1,Z.h3+.15,-12);t.call(()=>shake(6),null,Z.h3+.3)}
    // ── 사회자 멈춤("자, 1등은…!") 뒤 Z.P에 이어 간다. 이름표는 움직이기 전에 '?'로 가리고, 조 번호순으로 가운데·왼쪽(·오른쪽) 자리에 선다. 조가 넷 이상이면 제자리에서 돈다 ──
    const P=Z.P,H=Z.H,TB=[...new Set(top.map(pi))].map(blk),pool=top.map(num_),free=GPS.filter((_,i)=>!(solo.length&&i===2)),hold=top.length<=free.length?top.map((_,i)=>free[i]):null,stay=new Map(top.map((c,i)=>[c,hold?hold[i]:null]));
    t.to([...vs,...v1],{autoAlpha:0,scale:.5,duration:.3},P).call(()=>top.forEach(hide),null,P);if(hold)top.forEach(c=>gpHop(t,c,stay.get(c),P+.02,.5));
    t.call(()=>{top.forEach(c=>c.classList.remove('gw'));B.filter(b=>TB.includes(b)).forEach(b=>b.classList.add('spin'))},null,P+.4);if(hold)t.set(Q.filter(q=>!(solo.length&&q.dataset.i==='2')),{autoAlpha:0},P+.45);
    TB.forEach(b=>b.querySelectorAll('.grl b').forEach((e,i)=>t.fromTo(e,{yPercent:0},{immediateRender:false,yPercent:-25,duration:.16+i*.03,ease:'none',repeat:Math.floor(2.8/(.16+i*.03))},P+.4)));
    const v={k:0};let was=-1;t.call(()=>window.Snd?.play('roll',.35,H-P-.45),null,P+.45).to(v,{k:17,duration:2.2,ease:'power2.out',onUpdate(){const k=Math.floor(v.k);if(k===was)return;was=k;top.forEach((c,i)=>setChip(c,pool[(i+k)%pool.length]));if(t.time()<H-.7)gsap.fromTo(top,{scale:1.12},{scale:1,duration:.12})}},P+.45)
     .to(sp,{keyframes:{'--rx':['860px','760px','860px','720px','860px','680px']},duration:2.2,ease:'sine.inOut'},P+.4).to([...TB.filter(b=>!wide.includes(b)),...NB],{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},P+2.15)
     .call(()=>top.forEach(hide),null,P+2.65).fromTo(top,{scale:1},{immediateRender:false,scale:1.14,duration:.58,ease:'power2.in'},P+2.67)
     // 동시 공개: 실제 조 번호와 색으로 돌아오고, 제 칸 위로 간다(중립 판은 물러나고 넓은 칸은 이때 나타난다)
     .call(()=>{top.forEach(c=>setChip(c,num_(c)));first.forEach(c=>c.classList.add('first'))},null,H).fromTo(top,{scale:2.2,rotation:i=>i%2?14:-14},{immediateRender:false,scale:1,rotation:0,duration:.6,ease:'back.out(2)',clearProps:'transform'},H);
    top.forEach(c=>{const h=home.get(c);t.to(c,{left:h.x,top:h.y,'--d':h.d+'px',duration:.35,ease:'power3.out'},H)});
    t.to(NB.filter(b=>!(solo.length&&b.dataset.i==='2')),{autoAlpha:0,scaleY:.2,transformOrigin:'50% 100%',duration:.2,ease:'power2.in'},H-.16).to(Q,{autoAlpha:0,duration:.1},H-.1).set(wide,{autoAlpha:1},H);if(solo.length)t.set(NB.filter(b=>b.dataset.i==='2'),{autoAlpha:0},Z.h3+.6);
    TB.forEach(b=>flip(b,H-.16,1));
    t.call(()=>{flash();shake(26);cannons(130);top.forEach(c=>{const o=home.get(c),w=pi(c)===0;ring(o.x,o.y,w?PAL[2]:CREAM,w?5:3)});window.Snd?.play('fanfare',.5)},null,H+.05).call(()=>window.Snd?.play('cheer',.65,6),null,H+.35)
     .fromTo(U.filter(e=>e.matches('.rays')),{scale:0,autoAlpha:0},{scale:1,autoAlpha:1,duration:1,ease:'expo.out'},H+.05).fromTo(U.filter(e=>e.matches('.gstar')),{scale:0,autoAlpha:0,rotation:-90},{scale:1,autoAlpha:1,rotation:0,duration:.8,ease:'back.out(1.6)'},H+.1)
     .to(sp,{opacity:0,duration:.8},H+.5);
    gpStamp(t,win,H+.45,30);t.call(()=>cue.end?.(),null,H+.8).call(()=>B.forEach(b=>{const e=b.querySelector('.v');e.textContent='';e.innerHTML=e.dataset.s.replace('점','<i>점</i>')}),null,H+1.6);
    for(let k=1;k<=5;k++)t.call(()=>{burst(gsap.utils.random(200,1720),-30,26,{angle:270,v:26,spread:160,gravity:.75});if(k%2)cannons(40)},null,H+.6+k*.5);
    t.to(blk(0),{boxShadow:'inset 0 12px 0 rgba(255,255,255,.35),0 0 90px 24px rgba(255,194,46,.75)',duration:.6,repeat:3,yoyo:true,ease:'sine.inOut',clearProps:'boxShadow'},H+1)}
}
// 봉인 도장(점수 가림 문제)이 찍히는 시각: 정답이 드러난 뒤 SEAL초. admin.html의 endAt도 이 값을 쓴다
const SEAL=1.2;
/* 최종 순위의 묶음과 박자. admin.html이 묶음마다의 연출 길이(endAt)를 finLen으로 잡고, index.html은 ③의 endAt이 지난 뒤에 우리 조 순위를 띄운다.
   finRank(T): R은 순위표(같은 점수는 같은 순위), g[1]은 11등 이하, g[2]는 4~10등(둘 다 아래 순위부터, 같은 순위끼리 한 묶음), g[3]은 3등 이내(위 순위부터). 경계에 걸친 동점은 순위 값대로 위 묶음에 들어간다 */
const finRank=T=>{const R=T.map((v,t)=>({t,s:v})).sort((x,y)=>y.s-x.s||x.t-y.t).map((r,i,l)=>({...r,r:1+l.filter(o=>o.s>r.s).length})),grp=f=>[...new Set(R.filter(f).map(r=>r.r))].map(k=>R.filter(r=>r.r===k));
  return{R,g:[[],grp(r=>r.r>10).reverse(),grp(r=>r.r>3&&r.r<11).reverse(),grp(r=>r.r<4)]}};
// none: 열 조가 없는 묶음의 안내 길이. talk: ③에서 '1등은?' 뒤 사회자가 말을 얹는 멈춤
const FINB={none:1.6,in1:1.2,gap:.85,in2:.5,gap2:.7,tease:1.4,talk:2.5};
// ①: 판이 펼쳐진 뒤 in1부터 gap초 간격, 마지막 레인은 0.3초 더 뜸. ②: in2부터 gap2초 간격으로 몰아치고 마지막 레인만 조명(spot) 뒤 tease초 뜸. repack은 남은 이름표가 다시 모이는 시각
const finBeat=(op,n)=>{const at=[];if(!n)return op<2?{at,repack:0,end:FINB.none}:{at,spot:0,repack:1,end:2.5}; // 열 조가 없는 묶음: 안내만 띄운다(②는 대기 제목을 'TOP n'으로 바꾸는 마무리까지)
  if(op<2){for(let k=0;k<n;k++)at.push(FINB.in1+k*FINB.gap+(n>1&&k===n-1?.3:0));const repack=at.at(-1)+1.1;return{at,repack,end:repack+.7}}
  for(let k=0;k<n-1;k++)at.push(FINB.in2+k*FINB.gap2);const spot=FINB.in2+(n-1)*FINB.gap2,T=spot+FINB.tease;at.push(T);return{at,spot,repack:T+2,end:T+3.3}};
// ③(solo: 3등 묶음이 따로 있어 먼저 여는지): h3은 그 조가 뛰어오르는 시각, P는 사회자 멈춤이 끝나고 이름표가 제자리로 뛰어드는 시각, H는 동시에 열리는 시각
const fin3Beat=solo=>{const h3=2.45,P=(solo?4.3:3)+FINB.talk,H=P+3.25;return{h3,P,H,end:H+3.5}}; // end: 1등 칸의 빛 깜박임과 색종이까지 끝나는 시각
// 중간 순위 연출 길이(초): 아래 순위 이름표가 훑고 올라온 뒤 시상대 카드가 차례로 돌다 열린다(choreo의 'rank'와 같은 셈). admin.html이 그동안 다음으로 넘어가지 않게 endAt으로 쓴다
const midLen=T=>{const R=finRank(T).R,ks=[...new Set(R.map(r=>r.r))].slice(0,3),rest=R.filter(r=>!ks.includes(r.r)).length;return .25+rest*.1+.45+(ks.length-1)*1.85+3.05+.5};
const finLen=(op,T)=>{const g=finRank(T).g;return op>2?fin3Beat(g[3].length>1&&g[3].at(-1)[0].r>2).end:finBeat(op,g[op].length).end};
/* 부릉 그랑프리 화면. 자리는 모두 무대 좌표(1920×1080)로 잡는다.
   gpModel: 레인(4등 이하, 위 순위부터)과 시상대 칸(3등 이내의 순위 묶음, 가운데·왼쪽·오른쪽 순)의 자리. 레인 수와 시상대 인원은 동점에 따라 달라진다.
   막대는 1등 점수 대비 길이이고, 0점이어도 이름표 폭만큼은 나와 출발선에 겹치지 않는다. 레인에 공동 순위가 있으면 순위 칸을 넓힌다 */
const GP={X:160,W:820,TOP:254,BOT:920,CW:104,SCW:118,CX:1395},gpChipT=n=>`${n}<i>조</i>`,
  GPS=[{x:1395,y:556,d:176,h:262},{x:1146,y:625,d:150,h:206},{x:1644,y:674,d:140,h:162}]; // 시상대 세 자리(1등 가운데, 2등 왼쪽, 3등 오른쪽): 칸 가운데 x, 이름표 가운데 y와 지름 d, 칸 높이 h
function gpModel(T){const{R,g}=finRank(T),lanes=R.filter(r=>r.r>3),tie=r=>R.filter(o=>o.r===r.r).length>1,L=lanes.length,pitch=L>10?56:Math.min(72,Math.floor(672/Math.max(1,L))),rkw=lanes.some(tie)?172:84,tx=GP.X+rkw+8,tw=GP.W-rkw-8,max=Math.max(1,R[0].s),span=tw-4-GP.CW-14-GP.SCW,
    head=s=>4+GP.CW+Math.max(0,s)/max*span,G=g[3],n=G.length,
    // 시상대 칸은 순위대로 제자리에 선다: 1등 가운데, 2등 왼쪽, 3등 오른쪽(없는 순위의 자리는 비운다). 전원 공동 1등이면 가운데에 넓은 칸 하나.
    // 한 칸에 여러 조: 두 조는 나란히, 서넛은 두 줄, 다섯 조부터는 세 개씩 줄을 쌓는다(넓은 칸은 네댓 개씩)
    pods=G.map(A=>{const m=A.length,i=A[0].r-1,wide=n<2&&m>2,g0=GPS[i],cap=wide?(m>8?5:4):m>4?3:2,d=m<2?g0.d:wide?(m>8?84:100):m<3?(i?108:118):m<5?88:82,w=wide?480:232,top=GP.BOT-g0.h;
      return{i,r:A[0].r,s:A[0].s,x:g0.x,w,h:g0.h,m,wide,teams:A.map((a,j)=>{const row=Math.floor(j/cap),inR=Math.min(cap,m-row*cap);return{t:a.t+1,d,x:g0.x+(j%cap-(inR-1)/2)*(d+14),y:top-14-d/2-row*(d+12)}})}});
  return{R,g,lanes,tie,pitch,rkw,tx,tw,head,pods,solo:n>1&&G.at(-1)[0].r>2,ly:i=>GP.TOP+i*pitch}}
// 대기석 이름표 자리(조 번호순). 다섯 조 이하는 한 줄로 크게, 그보다 많으면 다섯 개씩 줄을 나눈다
const gpWait=ts=>{const n=ts.length;if(n&&n<6){const d=[0,160,132,146,120,104][n],p=[0,0,360,215,172,140][n],y=n===3?414:n<3?380:400;return ts.map((t,i)=>({t,x:GP.CX+(i-(n-1)/2)*p,y,d}))}
  return ts.map((t,i)=>{const row=Math.floor(i/5),inR=Math.min(5,n-row*5);return{t,x:GP.CX+(i%5-(inR-1)/2)*128,y:362+row*98,d:84}})};
const gpStar=(n,R0,r0)=>'polygon('+[...Array(n*2).keys()].map(i=>{const a=Math.PI*i/n-Math.PI/2,k=i%2?r0:R0;return(50+k*Math.cos(a)).toFixed(1)+'% '+(50+k*Math.sin(a)).toFixed(1)+'%'}).join(',')+')';
const gpReels=s=>[...String(s)].map(d=>/\d/.test(d)?`<i class="grl" data-d="${d}"><b>${'0123456789'.repeat(4).split('').join('<br>')}</b></i>`:d).join('');
/* 화면의 기본 모습은 그 묶음이 다 열린 상태다(S.open 1·2·3). 연출이 처음 상태로 돌릴 때 쓰는 것(이번 묶음의 대기석 이름표, 다음 연출에서 사라질 스티커, '?' 자리)은 숨김(gh)으로 함께 그려 둔다.
   돌려주는 값: b(무대), under(요정 캔버스 아래 층: 우승 빛살과 별), fx(연출 이름), crown(왕관 요정 자리) */
function gpHTML(S){const M=gpModel(S.res.map((r,t)=>S.base[t]+r)),{g,pods}=M,z=!S.open,op=Math.min(3,Math.max(1,S.open||1)),ts=a=>a.flat().map(r=>r.t+1),srt=a=>[...a].sort((x,y)=>x-y),tp=srt(ts(g[3])),cur=op<3&&!z?ts(g[op]):[],after=z?srt([...ts(g[1]),...ts(g[2]),...tp]):op<2?srt([...ts(g[2]),...tp]):tp,before=srt([...after,...cur]),
    gh=c=>c?'gh':'',chipH=(p,c,x='')=>`<span class="gch ${c} ${tk(p.t)}" data-n="${p.t}" ${x} style="left:${p.x}px;top:${p.y}px;--d:${p.d}px;--i:${p.t}">${gpChipT(p.t)}</span>`,L=[],top=M.lanes[0],gap=top&&top.r<11?pods.at(-1).s-top.s:0,W1=gpWait(tp),p1=pods[0].teams,one=pods[0].m<2,big3=pods.some(p=>p.i===2&&p.m>4),vx=GP.CX-(big3?130:0); // big3: 3등 칸에 조가 많아 이름표가 높이 쌓일 때는 '1등은?' 대치와 우승 스티커를 왼쪽으로 비킨다
  L.push(`<div class="gk">Voosters Year End Day!</div><img class="glogo" src="${LOGO}" alt="VROONG"><div class="gttl">최종 순위</div>`);
  M.lanes.forEach((r,i)=>{const h=M.head(r.s);L.push(`<div class="lane ${tk(r.t+1)} ${!z&&(op>1||r.r>10)?'':'shut'} ${i?'':'l1'}" data-n="${r.t+1}" data-r="${r.r}" data-h="${h.toFixed(1)}" style="top:${M.ly(i)}px;--rkw:${M.rkw}px"><span class="rk">${M.tie(r)?'공동 ':''}${r.r}등</span><div class="trk"><div class="gbar" style="width:${(h-4).toFixed(1)}px"></div><span class="tok" style="left:${(h-GP.CW).toFixed(1)}px">${gpChipT(r.t+1)}</span><span class="gsc num" style="left:${(h+14).toFixed(1)}px">${r.s}점</span><i class="lq">?</i><i class="zap"></i></div></div>`)});
  L.push('<i class="finl"></i><i class="gbase"></i>');
  if(op>1&&gap>0)L.push(`<span class="stk y s4 ${gh(op>2)}" style="left:${Math.round(M.tx+M.head(top.s)+14+GP.SCW-6)}px;top:${M.ly(0)+25}px">시상대까지 ${gap}점!</span>`);
  // 시상대: 열기 전(①②)에는 언제나 중립 세 칸. ③의 끝 모습은 실제 칸이고, 연출이 처음 상태로 돌릴 때 쓰는 중립 판(nb: 실제 칸이 없는 자리, 넓은 칸이면 세 자리 모두)과 '?' 자리를 숨겨 둔다
  const nb=(g0,i,c)=>`<div class="blk b${i+1} shut ${c}" data-i="${i}" style="left:${g0.x-116}px;width:232px;height:${g0.h}px"><div class="rn">${i+1}<i>등</i></div><div class="bs"><span class="v num"></span><span class="h">???<i>점</i></span></div></div>`;
  if(op<3)GPS.forEach((g0,i)=>L.push(nb(g0,i,'')));
  else{pods.forEach(p=>L.push(`<div class="blk b${p.i+1} ${p.m>1?'co':''} ${p.wide?'wd':''}" data-i="${p.i}" style="left:${p.x-p.w/2}px;width:${p.w}px;height:${p.h}px">${p.m>1?'<small>공동</small>':''}<div class="rn">${p.r}<i>등</i></div><div class="bs"><span class="v num">${p.s}<i>점</i></span><span class="h">???<i>점</i></span></div></div>`));
    GPS.forEach((g0,i)=>{if(!pods.some(p=>p.i===i&&!p.wide))L.push(nb(g0,i,'nb gh'));L.push(`<i class="spt gh" data-i="${i}" style="left:${g0.x}px;top:${g0.y}px;--d:${g0.d}px">?</i>`)})}
  if(op<3){L.push(`<div class="wlab ${gh(op>1)}"><span>아직 안 불린 조</span><b>${after.length}</b></div>`);const P0=gpWait(before),P1=gpWait(after);
    before.forEach((t,i)=>{const k=after.indexOf(t);L.push(chipH(k<0?P0[i]:P1[k],k<0?'gw gone gh':'gw'))});
    if(!z&&!g[op].length)L.push(`<span class="stk none" style="left:${GP.X+GP.W/2}px;top:587px">공동 순위로 다음 발표에 함께 공개됩니다</span>`)}
  if(op>1)L.push(`<span class="stk r t3 ${gh(op>2)}" style="left:${GP.CX}px;top:272px">TOP ${tp.length}</span>${tp.length>10?'':`<p class="wsub ${gh(op>2)}" style="top:${Math.round(Math.max(...W1.map(w=>w.y+w.d/2))+39)}px">이 중에 1등이 있습니다</p>`}`);
  if(op>2){pods.forEach(p=>p.teams.forEach(c=>L.push(chipH(c,'gpc'+(p.i||!one?'':' first'),`data-i="${p.i}"${M.solo&&p.i===2?' data-solo="1"':''}`))));
    L.push(`<span class="stk r v1 gh" style="left:${vx}px;top:270px;font-size:54px">1등은?</span><i class="vs gh" style="left:${vx}px;top:372px;clip-path:${gpStar(12,50,38)}">VS</i><span class="stk r win" style="left:${pods[0].wide?pods[0].x+150:pods[0].x+(big3?-1:1)*(pods[0].w/2+37)}px;top:${pods[0].wide?GP.BOT-pods[0].h+56:Math.round(Math.min(...p1.map(c=>c.y-c.d/2))+2)}px;rotate:${big3?-8:8}deg">${one?'우승!':'공동 우승!'}</span>`)}
  return{b:`<div class="gp f${z?0:op}" data-tx="${M.tx}" data-solo="${M.solo?1:0}" data-vx="${vx-GP.CX}">${L.join('')}</div>`,fx:z?'':'fin'+op,under:op>2?`<i class="rays ${tk(p1[0].t)}" style="left:${pods[0].x}px;top:${p1[0].y}px"></i><i class="gstar" style="left:${pods[0].x}px;top:${p1[0].y}px;clip-path:${gpStar(16,50,40)}"></i>`:'',
    crown:op>2&&p1.length<5?p1.map(c=>({x:c.x,y:c.y-c.d/2-12,k:c.d>150?.92:.8,tm:c.t})):[]}}
// 연출 도구: 스티커 찍기, 이름표 뛰어들기, 레인 하나 열기
const gpStamp=(t,el,T,rot=-18)=>t.fromTo(el,{scale:3,rotation:rot,autoAlpha:0},{scale:1,rotation:0,autoAlpha:1,duration:.45,ease:'back.out(1.7)'},T);
const gpHop=(t,e,p,T,du=.45)=>t.to(e,{left:p.x,duration:du,ease:'power1.inOut'},T).to(e,{top:p.y,duration:du,ease:'back.in(2.2)'},T).to(e,{'--d':p.d+'px',duration:du,ease:'power2.inOut'},T);
// 레인 하나 열기(1.1초): 대기석 이름표(w)가 레인 출발선으로 뛰어들고, 레인이 뒤집히며 조 색 빛이 지나가고, 이름표가 점수만큼 달리며 점수가 0부터 오른다
function gpLane(t,ln,w,tx,T,o={}){const bar=ln.querySelector('.gbar'),tok=ln.querySelector('.tok'),sc=ln.querySelector('.gsc'),rk=ln.querySelector('.rk'),zap=ln.querySelector('.zap'),h=+ln.dataset.h,s=parseInt(sc.textContent),y=parseFloat(ln.style.top)+25,CW=GP.CW,f=w.cloneNode(true);
  f.className=f.className.replace(/\b(gw|gone|gh)\b/g,'');f.style.zIndex=4;f.style.transform=f.style.opacity='';f.style.visibility='hidden';ln.parentElement.append(f);
  t.set(f,{visibility:'visible'},T).call(()=>{w.classList.add('gone');o.left?.()},null,T);gpHop(t,f,{x:tx+4+CW/2,y,d:46},T,.42);t.set(f,{display:'none'},T+.44);
  t.to(ln,{rotationX:90,transformPerspective:800,duration:.14,ease:'power2.in'},T+.3).call(()=>{ln.classList.remove('shut');BG.kick(.22)},null,T+.44)
   .fromTo(ln,{rotationX:-90,filter:'brightness(1.8)'},{immediateRender:false,rotationX:0,filter:'brightness(1)',duration:.42,ease:'back.out(2)',clearProps:'transform,filter'},T+.44)
   .fromTo(zap,{xPercent:-100,opacity:1},{immediateRender:false,xPercent:100,opacity:0,duration:.55,ease:'power2.out'},T+.44)
   .fromTo(bar,{width:CW},{immediateRender:false,width:h-4,duration:.7,ease:'power3.out'},T+.5).fromTo(tok,{left:4},{immediateRender:false,left:h-CW,duration:.7,ease:'power3.out'},T+.5).fromTo(sc,{left:CW+18},{immediateRender:false,left:h+14,duration:.7,ease:'power3.out'},T+.5)
   .add(num(sc,0,s,'점',{duration:.7}),T+.5).fromTo(tok,{scaleX:1},{immediateRender:false,keyframes:{scaleX:[1,1.18,.94,1]},duration:.35},T+1.05).fromTo(rk,{scale:1.7},{immediateRender:false,scale:1,duration:.45,ease:'back.out(2.6)'},T+.5)
   .call(()=>ring(tx+h-CW/2,y,o.big?PAL[2]:CREAM,o.big?2.2:1),null,T+1.05)}
/* 재기만 하는 동안에는 CSS 전환(transition)을 끈다. 전환이 켜진 채로 pre를 뗐다 붙이면 막대가 절반에서 다시 펼쳐지며 주춤한다 */
const still=(box,fn)=>{if(!box)return fn();box.classList.add('nofx');try{return fn()}finally{box.offsetWidth;box.classList.remove('nofx')}};
/* 순위판 글자 맞춤: 막대가 가로 전체일 때(pre)와 절반일 때를 각각 재서 줄마다 두 크기를 적어 두고(--af/--ah 답, --pf/--ph 퍼센트, --df/--dh 조 이름표),
   pre가 빠질 때 막대와 같은 박자로 글자도 함께 줄인다(app.css의 .rw.fit).
   보통 줄: 조 이름표를 48px까지 줄이고, 답(목표 절반 40px·전체 48px)과 퍼센트·n/15(48px까지)를 번갈아 줄이되 퍼센트가 답보다 크지 않게 한 뒤, 그래도 넘치면 간격을 좁힌 뒤(tight) 답 글자를 줄인다. 그 아래로 줄이는 것은 마지막 수단이다.
   정답 줄(key): 답·조 이름표·퍼센트가 각자 자리를 갖는다. 조 이름표는 정해진 폭(32%) 안에서 ('조' 글자를 빼고 숫자만 남긴 뒤 다시 키워) 여러 줄로 줄어들고, 퍼센트를 먼저 72px까지 줄인 뒤 답 글자를 남은 자리에 맞춘다(띄어쓰기가 있으면 두 줄까지) */
const fitRow=(r,half)=>{const ch=r.querySelector('.ch'),a=r.querySelector('.a'),pc=r.querySelector('.p'),key=r.matches('.key');
  a.style.fontSize='';pc.style.fontSize='';ch.classList.remove('tight');ch.style.removeProperty('--d');r.classList.remove('w2');
  const chOver=()=>ch.scrollHeight>r.clientHeight-14||ch.scrollWidth>ch.clientWidth+1||[...ch.children].some(b=>b.offsetLeft<-1), // 이름표는 오른쪽 정렬이라 왼쪽으로 넘치면 scrollWidth에 잡히지 않는다
   aOver=()=>a.scrollWidth>a.clientWidth+1||a.offsetHeight>r.clientHeight-(key?8:2)||pc.offsetLeft+pc.offsetWidth>r.clientWidth-26,over=()=>chOver()||aOver();
  let d=key?62:r.parentElement.matches('.tall')?66:54,f=parseFloat(getComputedStyle(a).fontSize),p=parseFloat(getComputedStyle(pc).fontSize);const has=ch.children.length||ch.textContent.trim(),
    setD=()=>ch.style.setProperty('--d',d+'px'),setA=()=>a.style.fontSize=f+'px',setP=()=>pc.style.fontSize=p+'px',lo=half?28:36,goal=half?40:48;
  if(pc.offsetHeight>r.clientHeight-2){p=Math.max(24,Math.floor((r.clientHeight-2)/(key&&pc.dataset.c?1.6:1.12)));setP()} // 줄이 낮으면(정답 줄이 둘인 판) 퍼센트도 줄 높이에 맞춘다. 정답 줄은 퍼센트 아래에 선택 인원(data-c)이 한 줄 더 붙으므로 그만큼 더 줄인다
  if(key){if(has){setD();while(d>48&&chOver()){d-=2;setD()}if(chOver()){ch.classList.add('tight');while(d<62&&!chOver()){d+=2;setD()}}while(d>30&&chOver()){d-=2;setD()}}
    while(p>72&&aOver()){p-=2;setP()}while(f>lo&&aOver()){f-=2;setA()}}
  else{if(has){setD();while(d>48&&over()){d-=2;setD()}if(over())ch.classList.add('tight')}while(over()&&(f>goal||p>48)){if(p>48&&(p>=f||f<=goal)){p-=2;setP()}else{f=Math.max(goal,f-2);setA()}}while(f>(half?40:lo)&&over()){f=Math.max(half?40:lo,f-2);setA()}
    if(half&&over()&&/\s/.test(a.textContent.trim()))r.classList.add('w2'); // 절반 폭: 답은 40px 아래로 줄이기 전에 띄어쓰기에서 두 줄로 접는다
    if(has)while(d>30&&over()){d-=2;setD()}while(f>24&&over()){f-=2;setA()}}
  return{a:f,p,d:has?d:0,t:ch.classList.contains('tight'),w:r.classList.contains('w2')}};
// 5:5: 이름과 퍼센트는 칸 폭(cqw)을 따라 커지고 작아진다. 긴 이름은 배율(--nk, --pk)을 낮춰 두 상태 모두에서 칸 안에 들어가게 한다. 이름은 44px, 퍼센트는 90px 아래로 줄이지 않고, 좁으면 '정답' 표시가 이름 아래 줄로 내려간다
const fitTug=()=>stg('.sd').map(e=>{const nm=e.querySelector('.nm'),p=e.querySelector('.p'),r={n:1,p:1};
  for(const[k,el]of[['n',nm],['p',p]]){const v='--'+k+'k',lo=k==='n'?44:90;e.style.setProperty(v,1);while(r[k]>.2&&parseFloat(getComputedStyle(el).fontSize)>lo&&(el.scrollWidth>el.clientWidth+1||k==='n'&&el.offsetHeight>el.parentElement.clientHeight*.4)){r[k]-=.04;e.style.setProperty(v,r[k].toFixed(2))}}return r});
const fitRows=()=>{const box=stg('.box.sco')[0],R=stg('.rw.op');if(!box)return;const pre=box.classList.contains('pre');
  still(box,()=>{R.forEach(r=>{r.classList.remove('fit','tf','th','wh','w2');const n=r.querySelector('.n'),g=document.createRange(),cell=parseFloat(getComputedStyle(r).getPropertyValue('--cell'))||999,w=()=>{g.selectNodeContents(n);return n.offsetLeft+g.getBoundingClientRect().width/(r.getBoundingClientRect().width/r.offsetWidth||1)};n.style.fontSize='';let z=parseFloat(getComputedStyle(n).fontSize);while(z>26&&(w()>cell+4||n.offsetHeight>r.clientHeight-2))n.style.fontSize=(z-=2)+'px'}); // 순위 칸 글자('30점' 등)가 색 칸 밖으로 나오면 줄인다. 칸 폭은 두 상태에서 같으므로 한 번만 맞춘다
    const m=full=>{box.classList.toggle('pre',full);return{r:R.map(r=>fitRow(r,!full)),s:fitTug()}},F=m(true),H=m(false),K=R.flatMap((r,i)=>r.matches('.key')?[i]:[]);
    if(K.length>1)for(const S of[F.r,H.r])for(const k of['a','p']){const v=Math.min(...K.map(i=>S[i][k]));K.forEach(i=>S[i][k]=v)} // 정답 줄이 둘 이상(동점)이면 답과 퍼센트를 작은 쪽 크기로 맞춘다
    R.forEach((r,i)=>{const ch=r.querySelector('.ch'),f=F.r[i],h=H.r[i];r.querySelector('.a').style.fontSize='';r.querySelector('.p').style.fontSize='';ch.style.removeProperty('--d');ch.classList.remove('tight');r.classList.remove('w2');r.classList.toggle('wh',!!h.w);
      for(const[k,v]of[['--af',f.a],['--ah',h.a],['--pf',f.p],['--ph',h.p]])r.style.setProperty(k,v+'px');
      if(f.d)r.style.setProperty('--df',f.d+'px');if(h.d)r.style.setProperty('--dh',h.d+'px');r.classList.add('fit');r.classList.toggle('tf',f.t);r.classList.toggle('th',h.t)});
    stg('.sd').forEach((e,i)=>{e.style.setProperty('--nk',Math.min(F.s[i].n,H.s[i].n).toFixed(2));e.style.setProperty('--pk',Math.min(F.s[i].p,H.s[i].p).toFixed(2))});
    box.classList.toggle('pre',pre)})};
// 점수 구간의 정답 띠: 한 줄에 들어가면 한 줄, 넘치면 두 줄(two). 글자는 30px 아래로 줄이지 않는다
const fitStrip=()=>stg('.strip').forEach(e=>{const P=e.closest('.box')||e.parentElement;still(P,()=>{const pre=P.classList.contains('pre');P.classList.remove('pre');e.classList.remove('two');let d=34;const set=()=>e.style.setProperty('--z',d+'px'),rows=()=>new Set([...e.children].map(c=>Math.round((c.offsetTop+c.offsetHeight/2)/8))).size;
  set();while(d>30&&e.scrollWidth>e.clientWidth){d-=2;set()}if(e.scrollWidth>e.clientWidth){e.classList.add('two');d=36;set();while(d>30&&rows()>2){d-=2;set()}}P.classList.toggle('pre',pre)})});
// 글꼴이 늦게 오면 다시 잰다. 연출이 도는 중에는 글자 조각이 커졌다 작아지는 중이라 잘못 재므로, 연출이 끝난 뒤에 잰다(잴 때도 .nofx가 움직임을 끈다)
const refit=()=>{if(!$('stage'))return;if(TL?.isActive()){clearTimeout(refit.t);refit.t=setTimeout(refit,250);return}fitRows();fitStrip();fitSheet()};
document.fonts?.addEventListener('loadingdone',refit);
// 15개 조가 모두 내면 장식과 요정이 함께 파도타기를 한다
const surf=()=>{BG.wave();for(const k of[0,2170])stg('.ball').forEach((e,t)=>e.animate([{translate:'0 0'},{translate:'0 -34px'},{translate:'0 0'}],{duration:700,delay:k+(190+t*110)/1920*1500,easing:'ease-in-out'}))};
/* ── 이름 맞히기(그림·사진 세 칸) 정답 공개 ──
   첫 번째 누름(open=1): 15개 조가 적은 세 이름을 표로 한꺼번에 펼친다. 두 번째 누름(open=2): 위에 사진과 정답 이름이 나오고, 표에서 맞은 답은 초록 ✓, 틀린 답은 흐려진 뒤 점수 구간으로 간다.
   result.sheet = [{t: 조, v: 칸별 적은 답(가림은 null, 미제출이면 v 자체가 null), r: 칸별 맞힌 정답 번호(-1은 오답)}]. 관리 화면이 첫 번째 누름 때 만들어 보낸다 */
const PICQ=q=>q?.type==='name'&&!!q.fields?.[0]?.img,SHEETQ=q=>q?.type==='name'; // 사진·그림 문제(PICQ)와 다섯 본부 문제 모두 표로 공개한다
// 박자(초). admin.html이 showAt·endAt을 이 값으로 잡는다: open은 표가 다 펼쳐지는 시각, hit은 정답 이름이 다 드러나는 시각, tally는 점수 구간이 시작되는 시각
const SH={open:1.6,tally:6.9},SHB={lit:.03,score:.7}; // score: 멈춤 문제(q.hold)에서 채점을 누른 뒤 점수 구간이 시작되는 시각
// 두 번째 누름의 박자: at[k]는 k번째 정답(열 머리)이 박히는 시각, rest는 남은 칸이 제 모습이 되는 시각, hit은 축포 시각. admin.html이 휴대폰 결과 시각(showAt)을 hit 뒤로 잡는다
const sheetBeat=q=>{const pic=PICQ(q),n=q.fields.length,at=[...Array(n).keys()].map(k=>pic?.9+k*.6:.5+k*.25),rest=at.at(-1)+.12+(pic?Math.ceil(N/2):N)*SHB.lit;return{at,rest,hit:rest+.2}};
function sheetHTML(S,q,ans){const L=S.result.sheet||[],B=S.result.board||[],half=Math.ceil(L.length/2),
    cell=(e,k)=>{const v=e.v[k],ok=ans&&e.r?.[k]>=0;return `<span class="sc ${v==null?'hid':String(v).trim()?'':'blank'} ${ans?ok?'ok':'no':''}" ${ans?`data-k="${ok?e.r[k]:-1}"`:''}><b>${v==null?'■■■':String(v).trim()?esc(v):'(빈칸)'}</b></span>`},
    row=e=>`<div class="sr ${e.v?'':'none'}">${chip(e.t)}${e.v?q.fields.map((_,k)=>cell(e,k)).join(''):'<span class="sc blank"><b>미제출</b></span>'}</div>`;
  if(!PICQ(q)){ // 다섯 본부: 열 머리에 본부 이름(답 입력 카드의 색을 밑줄로), 한 줄에 한 조(15줄). 정답 공개 때는 열 머리가 커지고 맞힌 조 수가 붙는다. 점수 구간에서는 열 머리만 크림 줄로 세로로 남고, 본부 색 막대가 맞힌 조 수만큼 찬다
    const lab=f=>esc(f.label).replace(/(본부|직속)$/,'<wbr>$1');
    return `<div class="ohd ${ans?'ans':''}" style="--nc:${q.fields.length}"><span></span>${q.fields.map((f,k)=>`<div class="oh o${k%7}">${ans?`<i class="ob" style="--w:${((B[k]?.pct??0)/N).toFixed(3)}"></i>`:''}<b>${lab(f)}</b>${ans?`<small>${B[k]?.pct??0}/${N}</small>`:''}</div>`).join('')}</div>${ans?'<p class="onote">그 본부 부스터즈라면 누구를 적어도 정답</p>':''}<div class="ntab one" style="--nc:${q.fields.length}"><div>${L.map(row).join('')}</div></div>`}
  // 사진 표: 두 기둥 위에 답 입력 화면의 번호 원(①②③)을 열 머리로 둔다
  const nhd=`<div class="nhd"><span></span>${q.fields.map(f=>`<i>${esc(f.label)}</i>`).join('')}</div>`;
  return `${ans?`<div class="npics">${q.fields.map((f,k)=>`<figure class="np"><img src="${esc(f.img)}" alt="" ${f.pos?`style="object-position:${esc(f.pos)}"`:''}><figcaption><i>${esc(f.label)}</i><b>${esc(B[k]?.nm||'')}</b><small>${B[k]?.pct??0}/${N}</small></figcaption></figure>`).join('')}</div>`:''}<div class="ntab"><div>${nhd}${L.slice(0,half).map(row).join('')}</div><div>${nhd}${L.slice(half).map(row).join('')}</div></div>`}
// 표 글자 맞춤: 한 줄에 안 들어가는 답은 줄인다. 사진 표는 34px까지 줄여도 넘치면 두 줄로 접어(w2) 다시 맞추고, 글자는 28px 아래로 줄이지 않는다(그래도 넘치면 말줄임 cut).
// 점수 구간 화면에서는 표가 숨으므로 표가 보이는 모습(pre)에서 재고, 점수 구간의 정답 이름(68px)은 사진 폭에 맞춰 44px까지 줄인다(--fz)
const fitSheet=()=>{const box=stg('.box.sco')[0],
  go=()=>stg('.ntab .sc b').forEach(b=>{const c=b.parentElement,cs=getComputedStyle(c),two=!b.closest('.one'),w=c.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),h=c.clientHeight+(two?-4:2); // 다섯 본부 표는 줄 높이 1의 한 줄이라 글자 상자가 칸보다 2px 커도 글자는 잘리지 않는다
    b.style.fontSize='';b.classList.remove('w2','cut');const f0=parseFloat(getComputedStyle(b).fontSize);let f=f0;const set=()=>b.style.fontSize=f+'px',over=()=>b.scrollWidth>w+1||b.offsetHeight>h+1||b.scrollHeight>b.clientHeight+1;
    while(f>(two?34:28)&&over()){f-=2;set()}
    if(two&&over()){b.classList.add('w2');f=f0;set();while(f>28&&over()){f-=2;set()}if(over()){b.classList.remove('w2');f=28;set()}} // 줄이 낮아 두 줄도 안 들어가면 한 줄 28px로 두고 말줄임
    if(over())b.classList.add('cut')}),
  cap=()=>stg('.np figcaption b').forEach(b=>{b.style.removeProperty('--fz');let f=parseFloat(getComputedStyle(b).fontSize);const w=b.closest('.np').clientWidth;while(f>44&&b.scrollWidth>w+1){f-=2;b.style.setProperty('--fz',f+'px')}});
  if(!box)return go();still(box,()=>{const pre=box.classList.contains('pre');box.classList.add('pre');go();box.classList.remove('pre');cap();box.classList.toggle('pre',pre)})};
/* ── 숫자 맞히기 룰렛: 자리마다 숫자가 돌다가 일의 자리부터 멈춘다. 뒤 자리일수록 오래, 점점 천천히 돈다. 정답은 공개 때 result.answer로 온다 ── */
const roulStops=n=>[...Array(n).keys()].map(i=>1.5+i*2.6+i*i*.4),roulLead=a=>roulStops(String(a).replace('.','').length).at(-1)+1.4+.6; // 룰렛이 끝나고 판이 다시 나타나기까지
const roulHTML=(a,unit,lab,stop)=>`<div class="roul"><p>${lab}</p><div class="reels">${[...String(a)].map(c=>c==='.'?'<i class="dot">.</i>':`<span class="reel ${stop?'stop':''}" data-d="${c}"><b>${c}</b></span>`).join('')}<em>${esc(unit||'')}</em></div></div>`;
// 마지막 칸은 감속 곡선 대신 숫자가 바뀌는 시각을 직접 놓는다(roulTimes): 처음에는 일정하게 빠르다가 간격이 1.18배씩 늘어 마지막 간격이 .65초가 되고, 마지막 바뀜이 곧 멈춤(정답 숫자)이다.
// 곡선(power2)으로 돌리면 마지막 한 칸에 1.5초 가까이 머물러 멈춘 듯 보이다 정답으로 튀었다. 흔들림은 멈추기 직전(멈춤 .6초 전~.05초 전)에만 준다
const roulTimes=T=>{let A=[],g=.65;while(g>=.07){A.unshift(g);g/=1.18}let s=A.reduce((a,x)=>a+x,0);if(s>T-.35){const k=(T-.35)/s;A=A.map(x=>x*k);s=T-.35} // 한 자리 숫자처럼 짧으면 같은 모양으로 줄인다
  const f=A[0];while(s+f<=T-.35){A.unshift(f);s+=f}
  const ts=[T];for(let j=A.length-1;j>=0;j--)ts.unshift(ts[0]-A[j]);return ts};
function roulFx(t,el){const R=[...el.querySelectorAll('.reel')],st=roulStops(R.length),z=el.querySelector('.reels'),zo=at(z);
  gsap.set(stg('.spot'),{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
  t.from(el.querySelector('.roul p'),{y:-30,opacity:0,duration:.5,ease:'back.out(2)'},0).from(R,{scale:.4,opacity:0,duration:.4,ease:'back.out(2)',stagger:.08},.1);
  R.forEach((r,i)=>{const b=r.querySelector('b'),d=+r.dataset.d,v={k:0},last=i===R.length-1,K=10+i*10+d,roll=(x,du)=>{b.textContent=x;gsap.fromTo(b,{yPercent:-45,opacity:.4},{yPercent:0,opacity:1,duration:du})};let was=-1;
    if(last){const ts=roulTimes(st[i]),M=ts.length,dg=j=>((d-(M-1-j))%10+10)%10;b.textContent=dg(-1);ts.forEach((z,j)=>t.call(()=>roll(dg(j),Math.min(.22,(j?z-ts[j-1]:.08)*.5)),null,z))}
    else{b.textContent='0';t.to(v,{k:K,duration:st[i]-.3,ease:'power1.out',onUpdate(){const x=Math.floor(v.k)%10;if(x!==was){was=x;roll(x,.08)}}},.3)}
    t.call(()=>{b.textContent=d;r.classList.add('stop');const o=at(r);if(last){flash();shake(22);cannons(90);ring(o.x,o.y,CREAM,3.5);window.Snd?.play('hit',.45);window.Snd?.play('clap',.36)}else{shake(12);ring(o.x,o.y,CREAM,1.6);BG.kick(.6)}},null,st[i])
     .fromTo(r,{scale:last?1.35:1.2},{immediateRender:false,scale:1,duration:.6,ease:'elastic.out(1.1,.45)'},st[i]);
    if(last&&R.length>1){spotTo(t,{x:at(r).x,y:zo.y,rx:520,ry:420},{duration:.6},st[i-1]+.2);t.to(r,{keyframes:{x:[0,-6,7,-8,9,-9,0]},duration:.55,ease:'none'},st[i]-.6).to(stg('.spot'),{opacity:0,duration:.6},st[i]+.1)}});
  return st.at(-1)+1.4}
/* ── 0~10점 눈금자(q.ruler: 점수별 인원 secret.dist가 있는 숫자 문제. admin.html이 질문을 공개할 때 붙인다) ──
   질문 공개부터 정답 공개 두 번째 누름까지 같은 눈금자 하나가 깔린다. 값 v는 눈금자 폭(RW)을 (max-min+1)칸으로 나눈 칸의 가운데에 놓여, 분포 막대의 칸과 같은 자리다.
   질문 공개·답 입력: 물음표 깃발이 눈금 위를 천천히 오간다(특정 값을 강조하지 않는다). 조의 값은 정답 공개 전에는 무대에 나오지 않는다.
   정답 공개 첫 누름(open=1, 마감과 함께): 15개 조가 적은 값(q.dp 자리로 반올림)이 낮은 값부터 조 이름표로 꽂힌다. 몰리면 위로 쌓고, 줄이 모자라면 옆으로 비켜 서서 가는 줄로 제자리를 가리킨다. 미제출 조는 제목 줄 오른쪽에 따로 모은다.
   두 번째 누름(open=2): 룰렛(정답 숫자)이 멈추면 정답 자리에 깃발(평균 선)이 꽂히고 분포 막대가 오른다. 조 이름표는 눈금자 아래에 번호만 남고, 정답에 가까운 조가 노랗게 빛난다.
   세 번째 누름(open=3): 기존 점수 구간 판과 조 점수 단계 */
const RW=1580,rcol=q=>(q.max??10)-(q.min??0)+1,rx=(q,v)=>(v-(q.min??0)+.5)/rcol(q)*RW;
const rdp=(q,v)=>{if(q.dp==null)return+v;const k=10**q.dp;return Math.round(Math.round(+v*k*10)/10)/k},rfmt=(q,v)=>q.dp!=null?rdp(q,v).toFixed(q.dp):String(+v); // admin.html의 dpr과 같은 반올림(한 자리 더 본 뒤 반올림)
// 이름표 자리 잡기 값: w 같은 줄 이름표 사이(가운데 기준), h 줄 높이, base 눈금자와 첫 줄 사이, R 쌓는 줄 수의 한도. one은 첫 누름(조 번호와 값), two는 두 번째 누름(번호만)
const PIN={one:{w:100,h:100,base:34,R:5},two:{w:66,h:66,base:30,R:3}},PINB={lead:.3,step:.12,tail:1.4},pinLen=n=>PINB.lead+Math.max(0,n-1)*PINB.step+PINB.tail; // admin.html이 첫 누름의 showAt·endAt을 pinLen으로 잡는다
// 눈금자: 0.1마다 작은 눈금, 0.5마다 중간 눈금, 정수마다 큰 눈금과 숫자. needle이 있으면 그 자리에 정답 깃대가 꽂힌다
const rstrip=(q,needle)=>{const lo=q.min??0,hi=q.max??10,T=[];for(let i=0;i<=(hi-lo)*10;i++){const x=rx(q,lo+i/10).toFixed(1);T.push(`<line x1="${x}" x2="${x}" y1="0" y2="${i%10?i%5?9:16:26}" ${i%10?'':'class="mj"'}/>`)}
  return `<div class="rstrip"><svg viewBox="0 0 ${RW} 26" preserveAspectRatio="none" aria-hidden="true">${T.join('')}</svg>${[...Array(hi-lo+1).keys()].map(k=>`<span style="left:${rx(q,lo+k).toFixed(1)}px">${lo+k}</span>`).join('')}${needle!=null?`<i class="rneedle" style="left:${needle.toFixed(1)}px"></i>`:''}</div>`};
// 질문 공개·답 입력의 눈금자. 깃발은 질문 공개와 답 입력 사이에서 끊기지 않게 같은 박자(18초 왕복)로 이어 간다
const rulQ=(q,cap)=>`<div class="rul"><div class="rflag" aria-hidden="true" style="animation-delay:-${(performance.now()/1000%18).toFixed(2)}s"><b>?</b></div>${rstrip(q)}${cap&&q.pask?`<p class="rcap">${esc(q.pask)}</p>`:''}</div>`;
// 값 순서대로 가장 낮은 줄부터 넣는다(같은 줄은 w 이상 떨어져야 한다). R줄이 다 차면 가장 덜 밀리는 줄(다음 빈자리 e가 가장 왼쪽인 줄)에 넣어 줄마다 고르게 나누고,
// 줄마다 겹치지 않게 좌우로 가장 적게 밀어 낸다(px). 쓴 줄 수를 돌려준다
function pinLay(P,w,R){const rows=[],E=[];
  P.forEach(p=>{let k=E.findIndex(e=>e<=p.x+.5);if(k<0&&rows.length<R){k=rows.length;rows.push([]);E.push(-1e9)}if(k<0)k=E.indexOf(Math.min(...E));rows[k].push(p);p.row=k;E[k]=Math.max(E[k],p.x)+w});
  rows.forEach(r=>{const B=[];for(const p of r){let b={P:[p],s:p.x};while(B.length){const a=B.at(-1);if(a.s/a.P.length+a.P.length*w<=b.s/b.P.length+.5)break;B.pop();b={P:[...a.P,...b.P],s:a.s+b.s-b.P.length*a.P.length*w}}B.push(b)}
    B.forEach(b=>b.P.forEach((p,j)=>p.px=b.s/b.P.length+j*w));
    r.forEach((p,j)=>p.px=Math.max(p.px,w/2,j?r[j-1].px+w:0));for(let j=r.length-1;j>=0;j--)r[j].px=Math.min(r[j].px,RW-w/2,j<r.length-1?r[j+1].px-w:RW)});
  return rows.length}
// 조 이름표 판. 첫 누름은 눈금자 위로 쌓고(조 번호와 값), 두 번째 누름(two)은 눈금자 아래에 번호만 둔다. 가는 줄과 눈금자 위의 점이 정확한 자리다
function pinsHTML(S,q,two){const L=PIN[two?'two':'one'],P=(S.teams||[]).map((v,t)=>v==null||v===''?null:{t:t+1,v:rdp(q,v)}).filter(Boolean).map(p=>({...p,x:rx(q,p.v)})).sort((a,b)=>a.x-b.x||a.t-b.t),n=pinLay(P,L.w,L.R),H=L.base+Math.max(1,n)*L.h,
    a=two?S.result?.answer:null,d=P.map(p=>Math.round(Math.abs(p.v-a)*1000)/1000),near=Math.max(.1,Math.min(...d)), // 정답에서 0.1 안쪽(없으면 가장 가까운 조)을 살짝 강조한다
    y=p=>two?L.base+p.row*L.h:H-L.base-p.row*L.h;
  return `<div class="rpins ${two?'dn2':'up'}" style="height:${H}px"><svg viewBox="0 0 ${RW} ${H}" aria-hidden="true">${P.map(p=>`<line x1="${p.px.toFixed(1)}" y1="${y(p)}" x2="${p.x.toFixed(1)}" y2="${two?0:H}"/>`).join('')}${P.map(p=>`<circle class="${tk(p.t)}" cx="${p.x.toFixed(1)}" cy="${two?7:H-7}" r="7"/>`).join('')}</svg>${P.map((p,i)=>`<div class="pin ${two&&d[i]<=near?'near':''}" style="left:${p.px.toFixed(1)}px;${two?'top':'bottom'}:${L.base+p.row*L.h}px">${chip(p.t)}${two?'':`<em class="num">${rfmt(q,p.v)}</em>`}</div>`).join('')}</div>`}
// 첫 누름 화면: 제목 줄(오른쪽에 미제출 조), 눈금자 위 조 이름표, 눈금자 아래 '가장 낮게·높게' 표시. 표시는 서로 반대쪽으로 뻗어 겹치지 않고, 화면 끝에 닿으면 안쪽으로 뻗는다(그래도 겹치면 뺀다)
function rulPins(S,q){const T=S.teams||[],miss=T.map((v,t)=>v==null||v===''?t+1:0).filter(Boolean),V=T.map(v=>v==null||v===''?null:rdp(q,v)).filter(v=>v!=null),PW=250,E=26; // PW: 표시 하나의 폭(넉넉히), E: ▲가 표시 끝에서 떨어진 거리
  let X='';if(V.length>1){const a=rx(q,Math.min(...V)),b=rx(q,Math.max(...V)),la=a+E-PW>=0,rb=b-E+PW<=RW,A=la?[a+E-PW,a+E]:[a-E,a-E+PW],B=rb?[b-E,b-E+PW]:[b+E-PW,b+E],
      s=(r,x)=>r?`right:${(RW-x-E).toFixed(1)}px`:`left:${(x-E).toFixed(1)}px`;
    if(b>a&&A[1]+12<=B[0])X=`<span class="rx lo" style="${s(la,a)}">${la?'가장 낮게 ▲':'▲ 가장 낮게'}</span><span class="rx hi" style="${s(!rb,b)}">${rb?'▲ 가장 높게':'가장 높게 ▲'}</span>`;
    else if(b===a)X=`<span class="rx all" style="${s(a+E-PW*1.5>=0,a)}">${a+E-PW*1.5>=0?'모든 조가 같은 값 ▲':'▲ 모든 조가 같은 값'}</span>`}
  return `<div class="rqrow"><b class="q">${title(q)}</b>${miss.length?`<span class="rmiss"><em>미제출</em>${miss.map(t=>chip(t,'off')).join('')}</span>`:''}</div><div class="rone">${pinsHTML(S,q)}${rstrip(q)}${X}</div>`}
const DTB={big:1.8,up:.8,flag:.7,bar:.16},distLen=(a,n)=>roulStops(String(a).replace('.','').length).at(-1)+1.4+.3+DTB.up+DTB.flag+n*DTB.bar+1.2; // admin.html이 두 번째 누름의 showAt·endAt을 이 길이로 잡는다
// 두 번째 누름 화면: 위에 작아진 정답 숫자, 아래에 분포 막대 → 눈금자(정답 깃대) → 조 번호 이름표. 정답(평균) 선은 막대 위 꼬리표에서 이름표 줄까지 내려온다
function distHTML(S,q){const D=S.result.dist,a=S.result.answer,mx=Math.max(1,...D),top=D.indexOf(Math.max(...D)),u=esc(q.unit||''),x=rx(q,a);
  return `<div class="dwrap"><div class="dtop">${roulHTML(a,q.unit,title(q),1)}</div><div class="rchart"><div class="dbars" style="--n:${D.length}">${D.map((n,k)=>`<div class="dcol ${k===top?'top':''}" style="--h:${(n/mx).toFixed(4)}"><i class="dbar"></i><span class="dn num">${n}명</span></div>`).join('')}</div>${rstrip(q,x)}${pinsHTML(S,q,1)}<div class="davg" style="left:${x.toFixed(1)}px"><i class="dln"></i><b>평균 ${esc(String(a))}${u}</b></div></div></div>`}
/* ── 정답 공개 뒤 추가 화면(보기 문제의 open=2: 점수까지 나간 뒤 운영자가 한 번 더 누를 때) ──
   q.pie: 전체 분포 도넛. result.pie = [[이름, 인원, 보기 번호(기타는 -1)], …]. 많은 순으로 12시부터 시계 방향, 기타(잘 모르겠어요)는 맨 끝 회색. 이름표(유형 · % · 명)는 바깥 양옆에 세우고 지시선으로 잇는다
   q.wall: 버킷리스트 원문 세 단 흐름. result.wall = 원문 목록. 단마다 같은 목록을 두 번 이어 붙여 CSS transform 애니메이션 하나로 끝없이 흘린다(가운데 단은 아래로)
   자료는 관리 화면이 이 단계를 열 때만 싣는다. 점수(res)와 휴대폰 공개 시각(showAt)은 그대로라 휴대폰 화면은 바뀌지 않는다 */
const PIEB={lead:.4,sweep:2.4,tail:1},pieLen=()=>PIEB.lead+PIEB.sweep+PIEB.tail,WALLB={intro:1.4},WSP=[60,48,68]; // admin.html이 endAt을 pieLen·WALLB.intro로 잡는다. WSP: 단마다 흐르는 속도(px/초)
// 소수 첫째 자리 퍼센트: 0.1 단위로 내린 뒤 나머지가 큰 순으로 0.1씩 더해 합을 정확히 100.0으로 맞춘다
const pct1=(L,tot)=>{const raw=L.map(n=>n/tot*1000),fl=raw.map(Math.floor);let k=1000-fl.reduce((a,b)=>a+b,0);raw.map((v,i)=>[v-fl[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(k>0){fl[i]++;k--}});return fl.map(v=>(v/10).toFixed(1))};
// 조각 색은 답 입력·정답판과 같은 보기 색(보기 번호 % 7)을 쓰고, 이웃 조각과 같으면 다음 색으로 민다. 이름표 높이는 양쪽마다 54px 이상 벌려 겹치지 않게 한다
function pieHTML(S,q){const A=S.result.pie||[],tot=A.reduce((a,x)=>a+x[1],0)||1,L=[...A.filter(x=>x[2]>=0).sort((a,b)=>b[1]-a[1]||a[2]-b[2]),...A.filter(x=>x[2]<0)];if(!L.length)return '';
  const P=pct1(L.map(x=>x[1]),tot),cx=790,cy=446,R=300,r=182,rm=(R+r)/2,G=.8,C=[],rad=d=>d*Math.PI/180;
  L.forEach((x,k)=>{if(x[2]<0)return C.push(-1);let c=x[2]%7;const pv=C[k-1],nx=k===L.length-1&&C[0]>=0?C[0]:-9;while(c===pv||c===nx)c=(c+1)%7;C.push(c)});
  let a0=0;const O=L.map((x,k)=>{const d=x[1]/tot*360,m=a0+d/2,o={x,a0,d,m,p:P[k],c:C[k],right:Math.sin(rad(m))>=0,want:cy-(R+56)*Math.cos(rad(m))};a0+=d;return o});
  [true,false].forEach(sd=>{const Q=O.filter(o=>o.right===sd).sort((a,b)=>a.want-b.want),gy=54,lo=86,hi=780;Q.forEach((o,i)=>o.y=Math.max(o.want,lo,i?Q[i-1].y+gy:lo));for(let i=Q.length-1;i>=0;i--)Q[i].y=Math.min(Q[i].y,hi,i<Q.length-1?Q[i+1].y-gy:hi)});
  const lx=o=>o.right?cx+R+64:cx-R-64,cls=o=>o.c<0?'ox':'o'+o.c,top=L.filter(x=>x[2]>=0&&x[1]===L[0][1]),nm=top.map(x=>esc(x[0])).join(' · ');
  const arcs=O.map(o=>`<circle class="sl ${cls(o)}" data-d="${o.d.toFixed(2)}" cx="${cx}" cy="${cy}" r="${rm}" stroke-width="${R-r}" pathLength="360" stroke-dasharray="${Math.max(.1,o.d-G).toFixed(2)} 360" transform="rotate(${(o.a0+G/2-90).toFixed(2)} ${cx} ${cy})"/>`).join('');
  const lines=O.map(o=>{const s=Math.sin(rad(o.m)),c=Math.cos(rad(o.m)),e=lx(o)+(o.right?-12:12);return `<polyline class="${cls(o)}" points="${(cx+(R+4)*s).toFixed(1)},${(cy-(R+4)*c).toFixed(1)} ${(cx+(R+26)*s).toFixed(1)},${(cy-(R+26)*c).toFixed(1)} ${e.toFixed(1)},${o.y.toFixed(1)}"/>`}).join('');
  const labs=O.map(o=>{const n=`<b>${esc(o.x[0])}</b><span>${o.p}% · ${o.x[1]}명</span>`,dot=`<i class="${cls(o)}"></i>`;return `<div class="pl ${o.right?'r':'l'}" style="${o.right?`left:${lx(o)}px`:`right:${1580-lx(o)}px`};top:${o.y.toFixed(1)}px">${o.right?dot+n:n+dot}</div>`}).join('');
  return `<div class="pie"><svg viewBox="0 0 1580 818" aria-hidden="true">${arcs}${lines}</svg>${labs}<div class="pc" style="left:${cx}px;top:${cy}px"><small>부스터즈의 MBTI</small><em>${top.length>1?'공동 1위':'1위'}</em><b style="--fz:${nm.length>9?56:76}px">${nm}</b><span>${top.length>1?'각 ':''}${L[0][1]}명 · ${P[0]}%</span></div></div>`}
// 같은 원문이 한 단에서 연달아 나오지 않게 섞는다(시드가 고정되어 무대를 새로고침해도 같은 순서). k번째 원문은 k % 3 단으로 간다
function wallOrder(T){let s=20261222;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},A=[...T];
  for(let i=A.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[A[i],A[j]]=[A[j],A[i]]}
  for(let k=3;k<A.length;k++)if(A[k]===A[k-3]){const j=A.findIndex((x,j)=>j>k&&x!==A[k-3]&&x!==A[k+3]&&A[k]!==A[j-3]&&A[k]!==A[j+3]);if(j>0)[A[k],A[j]]=[A[j],A[k]]}return A}
// 색 띠는 단 안의 순번으로 정해 두 벌이 똑같이 보이게 한다(이음매가 티 나지 않게)
function wallHTML(S,q){const T=wallOrder(S.result.wall||[]),cols=[[],[],[]],card=(x,k)=>`<p class="wc wk${k%5}">${esc(x)}</p>`;T.forEach((x,k)=>cols[k%3].push(x));
  return `<div class="wtitle"><b class="q">부스터즈의 ${esc(q.title.split(',')[0])}</b><span>적어 주신 그대로</span></div><div class="bwall">${cols.map((c,i)=>`<div class="wcol c${i}"><div class="wtrack">${c.map(card).join('')}${c.map(card).join('')}</div></div>`).join('')}</div>`}
// 단의 흐름 길이: 목록 한 벌의 높이를 단마다의 속도로 나눈다(그릴 때 한 번만 잰다)
const fitWall=()=>stg('.wtrack').forEach((e,i)=>e.style.animationDuration=(e.offsetHeight/2/WSP[i%3]).toFixed(1)+'s');
