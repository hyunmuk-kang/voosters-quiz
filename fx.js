const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO='img/logo.png',N=15;
// 열매: 안 익은 열매는 펜 윤곽만, 익으면 붉어지고 명암과 윤기가 생긴다
const BERRIES=45;
const lens=(x,y,k,a,b,w)=>{const P=q=>`${(x+k*Math.cos(q)).toFixed(1)},${(y+k*Math.sin(q)).toFixed(1)}`;return `M${P(a)}A${k.toFixed(1)},${k.toFixed(1)} 0 0 1 ${P(b)}A${(k*w).toFixed(1)},${(k*w).toFixed(1)} 0 0 0 ${P(a)}Z`};
const hatch=(x,y,r,n,w)=>[...Array(n).keys()].map(i=>lens(x,y,r*(.965-i*.052),-.45+i*.13,2.05-i*.13,w)).join('');
const fruit=(x,y,r,cls,at='')=>{const n=r>40?6:4,sp=r>40?.04:.05;return `<g class="fruit ${cls}" ${at}><circle class="o" cx="${x}" cy="${y}" r="${r}"/><circle class="f" cx="${x-r*.012}" cy="${y-r*.014}" r="${(r*(1-sp)).toFixed(1)}"/><path class="u" d="${hatch(x,y,r,3,1.025)}"/><g class="h"><path d="${hatch(x,y,r,n,1.07)}"/><ellipse cx="${x-r*.52}" cy="${y-r*.58}" rx="${r*.18}" ry="${r*.085}" transform="rotate(-42 ${x-r*.52} ${y-r*.58})"/></g></g>`};
// 테두리 열매 45개: 세 알씩 열다섯 송이가 위쪽 가운데에서 시계 방향으로 돈다(이야기 시간 45초에 1초 하나)
const RIM=(()=>{const m=40,w=1920-2*m,h=1080-2*m,P=2*(w+h),at=d=>{d=(d+w/2)%P;if(d<w)return[m+d,m];d-=w;if(d<h)return[1920-m,m+d];d-=h;if(d<w)return[1920-m-d,1080-m];d-=w;return[m,1080-m-d]};
  return[...Array(BERRIES).keys()].map(i=>{const g=Math.floor(i/3),[x,y]=at((g+.5)*P/15),a=(i%3)*2.094+g;return[+(x+21*Math.cos(a)).toFixed(1),+(y+21*Math.sin(a)).toFixed(1)]})})();
// mode: 'timer'(tick이 하나씩 켠다) | 1(모두 붉음)
const frame=(mode=1)=>`<div class="edge full ${mode==='timer'?'timer':''}"><svg viewBox="0 0 1920 1080" aria-hidden="true">${RIM.map(([x,y],i)=>fruit(x,y,19,mode===1?'on':'',mode==='timer'?`data-l="${i}"`:'')).join('')}</svg></div>`;
const corner=(flip='')=>`<div class="edge corner ${flip}"></div>`;
// 답 제출: 위쪽 테두리에 실로 매달린 조 번호 열매
const hang=(ans,old)=>{const now=performance.now()/1000;return `<svg class="hang" viewBox="0 0 1920 1080" role="img" aria-label="${ans.filter(a=>a!=null).length}개 조가 답을 제출했습니다">${ans.map((a,t)=>{const x=190+t*110,y=t%2?412:270,on=a!=null,e=y-64;
  return `<g class="sw" style="transform-origin:${x}px 40px;animation-delay:${-(now%5.2+t*.43).toFixed(2)}s"><path class="st" d="M${x},46L${x},${e}"/><g class="${on?'on':''} ${on&&!old.has(t)?'pop':''}">${fruit(x,y,62,on?'on':'')}<path class="cap" d="M${x-13},${e+2}Q${x-5},${e-8} ${x},${e-9}Q${x+5},${e-8} ${x+13},${e+2}Q${x},${e+9} ${x-13},${e+2}Z"/><text x="${x-1}" y="${y+22}">${t+1}</text></g></g>`}).join('')}</svg>`};
// 줄이 바뀔 때 앞뒤로 붙어 다녀야 하는 말
const keep=(t='')=>t.replace(/ 수 있/g,'\u00a0수\u00a0있').replace(/ 중 /g,'\u00a0중 ').replace(/ (있는|없는) /g,'\u00a0$1\u00a0').replace(/(무슨|어떤|가장|더) /g,'$1\u00a0');
const chip=(n,c='')=>`<span class="b ${c}">${n}</span>`;
/* ── 무대 연출: GSAP 타임라인과 canvas-confetti ──
   화면의 기본 모습은 항상 '연출이 끝난 상태'다. 새 단계에 들어올 때만 처음 상태로 돌렸다가 재생한다. */
let TL=null,shootFx=null;const moving=()=>!document.body.classList.contains('still');
const stg=s=>[...$('stage').querySelectorAll(s)];
// 화면 속 요소의 위치를 무대 좌표(1920x1080)로 바꾼다
function at(el){const o=$('stage').getBoundingClientRect(),k=o.width/1920,r=el.getBoundingClientRect();return{x:(r.left+r.width/2-o.left)/k,y:(r.top+r.height/2-o.top)/k,w:r.width/k,h:r.height/k}}
function split(el){const t=el.textContent;if(t.includes(','))return[el];el.setAttribute('aria-label',t);el.innerHTML=[...t].map(c=>c===' '||c==='\u00a0'?'&nbsp;':`<s-c class="cch">${esc(c)}</s-c>`).join('');return[...el.children]}
const num=(el,from,to,u='',o={})=>{const v={n:from};return gsap.to(v,{n:to,duration:.9,ease:'power3.out',...o,onUpdate(){el.textContent=(o.pre||'')+Math.round(v.n)+u},onComplete(){el.textContent=(o.pre||'')+to+u}})};
// 열매와 잎이 쏟아지는 효과. 색종이 캔버스는 무대 위에 따로 얹는다
function burst(x,y,n=60,o={}){if(!shootFx){const c=$('fx');shootFx=confetti.create(c,{resize:true});burst.leaf=confetti.shapeFromPath({path:'M0 12C3 3 11 0 22 0C22 10 17 19 6 19C3 18 1 15 0 12Z'})}
  const k=$('screen').clientWidth/1920,b={origin:{x:x/1920,y:y/1080},startVelocity:78*k,gravity:1.5*k,decay:.925,ticks:190,spread:75,...o};if(o.v)b.startVelocity=o.v*k;delete b.v;
  shootFx({...b,particleCount:Math.round(n*.5),shapes:['circle'],colors:['#ac1f2a','#c9303c','#d9b66c'],scalar:1.9*k,flat:true});shootFx({...b,particleCount:Math.round(n*.5),shapes:[burst.leaf],colors:['#24533f','#3f7358','#143a2e'],scalar:3.4*k})}
const cannons=(n=70)=>{burst(40,1060,n,{angle:62,v:108,spread:58});burst(1880,1060,n,{angle:118,v:108,spread:58})};
const ring=(x,y,c='#ac1f2a',s=1)=>{const e=document.createElement('span');e.className='ring';e.style.cssText=`left:${x}px;top:${y}px;border-color:${c}`;$('stage').firstElementChild.append(e);gsap.fromTo(e,{scale:.2*s,opacity:.9},{scale:2.6*s,opacity:0,duration:.8,ease:'expo.out',onComplete(){e.remove()}})};
const shake=(p=14)=>gsap.fromTo('#stage .sheet',{x:p,y:-p*.6},{x:0,y:0,duration:.6,ease:`elastic.out(1.4,.16)`,clearProps:'transform'});
const flash=()=>{const f=stg('.flash')[0];if(f)gsap.fromTo(f,{opacity:.95},{opacity:0,duration:.55,ease:'power2.out'})};
// 조명: 무대를 어둡게 하고 한곳만 비춘다
const spotTo=(tl,p,o,pos)=>tl.to(stg('.spot')[0],{'--cx':p.x+'px','--cy':p.y+'px','--rx':p.rx+'px','--ry':p.ry+'px',opacity:1,ease:'power3.inOut',duration:.7,...o},pos);

function choreo(kind,q){if(TL){TL.kill();TL=null}if(shootFx)shootFx.reset();if(!moving())return;TL=gsap.timeline();const t=TL;t.data=kind;
  if(kind==='row'){ // 낮은 순위 한 칸: 판이 뒤집히고 막대가 뻗는다
    stg('.rw.just').reverse().forEach((r,k)=>{const z=k*.4,bar=r.querySelector('.bar'),p=r.querySelector('.p'),a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b');
    t.fromTo(r,{rotationX:-96,transformPerspective:900,transformOrigin:'50% 0%',filter:'brightness(1.5)'},{rotationX:0,filter:'brightness(1)',duration:.55,ease:'back.out(1.9)',clearProps:'transform,filter'},z)
     .from(bar,{scaleX:0,duration:1,ease:'expo.out'},z+.22).from(a,{yPercent:110,opacity:0,duration:.45,ease:'back.out(2)',stagger:.022},z+.24)
     .add(num(p,0,+p.dataset.n,'%'),z+.22).from(p,{scale:.5,duration:.5,ease:'back.out(3)'},z+.22);
    if(c.length)t.from(c,{y:-170,scale:.3,opacity:0,rotation:-140,duration:.75,ease:'bounce.out',stagger:.1},z+.5)})}
  if(kind==='key'){ // 맞혀야 할 답: 조명이 모이고, 숫자가 돌다가, 판이 열리며 터진다
    // 두 순위를 함께 열 때(duo)는 숫자 대신 남은 두 답이 서로 자리를 바꾸다가 동시에 열린다
    const r=stg('.rw.key')[0],J=stg('.rw.just'),rest=J.filter(e=>e!==r),two=rest.length,cv=stg('.rw.just .cv'),sl=stg('.rw.just .cv u'),sp=stg('.rw.just .cv em'),no=stg('.rw.just .cv b'),nm=J.map(e=>e.querySelector('.a').textContent),bar=r.querySelector('.bar'),p=r.querySelector('.p'),n=+p.dataset.n,a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b'),o=at(r),box=stg('.box')[0],spin={k:0};let last=-1;if(two)o.y=J.reduce((a,e)=>a+at(e).y,0)/J.length;
    gsap.set(J,{zIndex:5});gsap.set(stg('.spot'),{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    spotTo(t,{x:o.x,y:o.y,rx:1080,ry:two?330:250},{duration:.8},0)
     .to(box,{scale:1.07,transformOrigin:`50% ${o.y-126}px`,duration:2.1,ease:'power2.in'},0)
     .to(spin,{k:26,duration:2.05,ease:'power2.out',onUpdate(){const v=Math.floor(spin.k);if(v!==last){last=v;if(two)sp.forEach((e,i)=>e.textContent=nm[(v+i)%nm.length]);else sp[0].textContent=10+Math.floor(Math.random()*80)+'%';gsap.fromTo(sp,{yPercent:-34,opacity:.35},{yPercent:0,opacity:1,duration:.1})}}},.1)
     .to(J,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},1.62)
     .addLabel('hit',2.15).to([...no,...sp],{scale:2.4,opacity:0,duration:.28,ease:'power3.in',stagger:.03},'hit-=.2')
     .to(sl,{rotationY:100,transformPerspective:800,opacity:0,duration:.5,ease:'power3.in',stagger:{each:.028,from:'center'}},'hit-=.12').set(cv,{display:'none'},'hit+=.75')
     .call(()=>{flash();shake(20);cannons(90);ring(o.x,o.y,'#f8f3e7',3)},null,'hit+=.18')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.18').to(stg('.spot'),{opacity:0,duration:.8,ease:'power2.out'},'hit+=.25')
     .fromTo(r,{scale:1.16},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform'},'hit+=.18')
     .from(bar,{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12')
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.55,ease:'back.out(1.7)',stagger:.035},'hit+=.22')
     .add(num(p,0,n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3').from(p,{scale:2.1,opacity:0,transformOrigin:'100% 50%',duration:.7,ease:'expo.out'},'hit+=.3')
     .from(c,{scale:0,y:120,duration:.6,ease:'back.out(2.6)',stagger:{each:.11,onStart(){const z=at(this.targets()[0]);ring(z.x,z.y,'#f8f3e7',.7)}}},'hit+=.95')
     .call(()=>{burst(o.x,-30,60,{angle:270,v:30,spread:170,gravity:.8})},null,'hit+=.9');
    rest.forEach(two=>{const p2=two.querySelector('.p'),c2=two.querySelectorAll('.ch .b');t.from(two.querySelector('.bar'),{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12').from(split(two.querySelector('.a')),{yPercent:120,opacity:0,duration:.5,ease:'back.out(2)',stagger:.035},'hit+=.22')
     .add(num(p2,0,+p2.dataset.n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3');if(c2.length)t.from(c2,{y:-120,scale:.3,opacity:0,duration:.6,ease:'bounce.out',stagger:.07},'hit+=.95')})}
  if(kind==='duel'){ // 5:5: 경계가 밀고 당기다 한쪽으로 쏠린다. 숫자는 경계를 그대로 따라간다
    const s=stg('.sd'),P=s.map(e=>e.querySelector('.p')),N=P.map(e=>+e.dataset.n),fin=parseFloat(s[0].style.getPropertyValue('--w')),w=s.findIndex(e=>e.classList.contains('win')),W=s[w],L=s[1-w],v={x:50},box=stg('.box')[0],ch=stg('.picks .b'),o={};
    const look=s.map(e=>{const c=getComputedStyle(e);return{backgroundColor:c.backgroundColor,color:c.color}}),put=()=>{s[0].style.width=`calc(${v.x}% - 6px)`;s[1].style.width=`calc(${100-v.x}% - 6px)`;P[0].textContent=Math.round(v.x)+'%';P[1].textContent=100-Math.round(v.x)+'%'};
    gsap.set(s[0],{backgroundColor:'#143a2e',color:'#f8f3e7'});gsap.set(s[1],{backgroundColor:'#24533f',color:'#f8f3e7'});gsap.set(stg('.ok'),{scale:0,opacity:0});const good=ch.filter(e=>!e.classList.contains('off'));good.forEach(e=>e.classList.add('off'));put();
    [[56.4,.5],[43,.6],[55,.55],[44.5,.5],[53.5,.45],[47,.42],[51.8,.4],[48.6,.38],[50,.55]].forEach(([x,d])=>t.to(v,{x,duration:d,ease:'sine.inOut',onUpdate:put}));
    const T=t.duration();t.to(box,{scale:1.05,transformOrigin:'50% 50%',duration:T,ease:'power1.in'},0).to(P,{scale:1.06,duration:.28,repeat:Math.floor(T/.28)-1|1,yoyo:true,ease:'sine.inOut',transformOrigin:(i)=>i?'100% 100%':'0% 100%'},0)
     .addLabel('hit',T+.12).to(v,{x:fin,duration:.55,ease:'back.out(5)',onUpdate:put,onComplete(){s.forEach((e,i)=>{e.style.width='';P[i].textContent=N[i]+'%'})}},'hit')
     .call(()=>{flash();shake(22);const z=at(W);burst(z.x,z.y+60,110,{v:88,spread:130});ring(z.x,z.y,'#ac1f2a',4)},null,'hit+=.05')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.05')
     .to(W,{...look[w],duration:.22,ease:'none'},'hit').to(L,{...look[1-w],duration:.6},'hit').set(s,{clearProps:'backgroundColor,color'},'hit+=.7')
     .fromTo(P[w],{scale:1.5},{immediateRender:false,scale:1,duration:.9,ease:'elastic.out(1,.4)'},'hit').to(P[1-w],{scale:1,duration:.3},'hit')
     .fromTo(stg('.ok'),{scale:4,rotation:-24,opacity:0},{scale:1,rotation:0,opacity:1,duration:.45,ease:'back.out(1.6)'},'hit+=.5')
     .call(()=>good.forEach(e=>e.classList.remove('off')),null,'hit+=.7').fromTo(good,{y:0},{keyframes:{y:[0,-46,0,-14,0]},duration:.7,stagger:.07,ease:'power1.inOut'},'hit+=.75')
     .call(()=>cannons(50),null,'hit+=.8')}
  if(kind==='score'){ // 점수: 얻은 점수가 떨어져 쌓이고, 순위가 바뀐 조가 서로를 앞지른다
    const C=stg('.cl15'),w=C.length>1?C[1].offsetLeft-C[0].offsetLeft:0,up=C.map(c=>c.querySelector('.up')),g=C.map(c=>c.querySelector('.g')),tt=C.map(c=>c.querySelector('.tt')),D=C.map(c=>c.dataset),by=[...C.keys()].sort((a,b)=>D[a].o-D[b].o),old=i=>(D[i].o-i)*w;
    gsap.set(C,{x:old});gsap.set(stg('.rkn'),{opacity:0});C.forEach((c,i)=>{tt[i].textContent=D[i].v-D[i].g+'점'});
    const hh=up.map(e=>e.style.height);gsap.set(up,{height:0});
    t.from(C.map(c=>c.querySelector('.was')),{scaleY:0,transformOrigin:'50% 100%',duration:.7,ease:'expo.out',stagger:.02},.1);
    by.forEach((i,k)=>{const s=.75+k*.07,G=+D[i].g;if(!G){t.from(g[i],{opacity:0,y:-20,duration:.3},s);return}
      t.from(g[i],{y:-330,scale:2.2,opacity:0,duration:.5,ease:'power3.in'},s)
       .to(up[i],{height:hh[i],duration:.75,ease:'elastic.out(1,.55)'},s+.5).add(num(tt[i],D[i].v-G,+D[i].v,'점',{duration:.8}),s+.5)
       .fromTo(C[i].querySelector('.b'),{scale:1},{keyframes:{scale:[1,1.35,1]},duration:.4},s+.5)
       .call(()=>{const z=at(up[i]);ring(z.x,z.y-z.h/2,'#ac1f2a',.9);if(G>=20)burst(z.x,z.y-z.h/2,12,{v:34,spread:80})},null,s+.52)});
    const S0=.75+C.length*.07+1.25,mv=C.map((_,i)=>i).filter(i=>+D[i].o!==i),ris=mv.filter(i=>+D[i].o>i);
    if(mv.length){gsap.set(C,{zIndex:1});t.set(ris.map(i=>C[i]),{zIndex:4},S0).to(ris.map(i=>C[i]),{y:-34,scale:1.1,transformOrigin:'50% 100%',duration:.35,ease:'power2.out'},S0)
      .to([...g,...tt],{opacity:0,duration:.2},S0+.25).to([...g,...tt],{opacity:1,duration:.3},S0+1.25).to(C,{x:0,duration:1.25,ease:'expo.inOut',stagger:{each:.03,from:'end'}},S0+.2).to(ris.map(i=>C[i]),{y:0,scale:1,duration:.55,ease:'bounce.out',stagger:.03},S0+1.35)}
    const E=S0+(mv.length?1.75:.1);t.fromTo(stg('.rkn'),{opacity:0,y:18},{opacity:1,y:0,duration:.4,stagger:.035,ease:'back.out(2)'},E)
      .call(()=>{const z=at(C[0].querySelector('.st'));ring(z.x,z.y-z.h/2,'#d9b66c',1.6);burst(z.x,z.y-z.h/2,34,{v:52,spread:100})},null,E).set(C,{clearProps:'transform,zIndex'},E+.9)}
  if(kind==='rank'||kind==='final'){ // 시상대: 아래 순위부터 훑고, 3등, 2등, 숨 고르고 1등
    const pd=n=>stg('.pd.r'+n)[0],fin=kind==='final',rest=stg('.rest>div').reverse(),sp=stg('.spot')[0];
    const rise=(e,pos,d,big)=>{const b=e.querySelector('b'),x=e.querySelector('span'),i=e.querySelector('i');t.from(e,{yPercent:104,duration:d,ease:'power4.out'},pos).from(i,{opacity:0,y:30,duration:.35},pos+d*.55)
      .from(split(b),{yPercent:120,scale:big?2.6:1.5,opacity:0,rotation:()=>gsap.utils.random(-20,20),duration:.6,ease:'back.out(2)',stagger:.07},pos+d*.7).add(num(x,0,parseInt(x.textContent),'점',{duration:big?1.4:.9}),pos+d*.7).from(x,{opacity:0,duration:.3},pos+d*.7)};
    t.from(rest,{x:-70,opacity:0,duration:.4,ease:'power3.out',stagger:.07},.2);let c=.3+rest.length*.07+.35;
    const foc=(e,pos,rx)=>{const b=at(e);spotTo(t,{x:b.x,y:b.y,rx,ry:560},{duration:.6},pos)};
    if(fin)gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    for(const n of[3,2])if(pd(n)){if(fin)foc(pd(n),c,430);rise(pd(n),c+(fin?.35:0),fin?.9:.65);c+=fin?1.75:.75}
    const one=pd(1);if(fin){foc(one,c,560);const z=at(one);t.to(sp,{keyframes:{'--rx':['560px','500px','560px','480px','560px','450px']},duration:1.5,ease:'sine.inOut'},c+.6);c+=1.9;
      rise(one,c,1.05,true);t.call(()=>{flash();shake(26);cannons(130);ring(z.x,420,'#d9b66c',5)},null,c+.5).to(sp,{opacity:0,duration:1.1},c+.6);
      for(let k=1;k<=6;k++)t.call(()=>{burst(gsap.utils.random(200,1720),-30,34,{angle:270,v:26,spread:160,gravity:.75});if(k%2)cannons(40)},null,c+.6+k*.5);
      t.to(one,{boxShadow:'0 0 90px 24px rgba(217,182,108,.75)',duration:.6,repeat:5,yoyo:true,ease:'sine.inOut'},c+1)}
    else{rise(one,c+.15,.9,true);t.call(()=>{const z=at(one);shake(10);burst(z.x,330,60,{v:60,spread:120})},null,c+.75)}}
}
