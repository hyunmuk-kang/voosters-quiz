const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LOGO='img/logo-w.png',N=15;
// 제목 글꼴은 주아(12/17 확정). 주소에 ?font=dohyeon, blackhan, pretendard를 붙이면 다른 글꼴로 볼 수 있다
const FONTS={jua:'Jua',dohyeon:'Do Hyeon',blackhan:'Black Han Sans'},FONT=FONTS[new URLSearchParams(location.search).get('font')||'jua'];
if(FONT){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+FONT.replace(/ /g,'+')+'&display=swap';document.head.append(l);document.documentElement.classList.add('disp');document.documentElement.style.setProperty('--disp',`"${FONT}",Pretendard,sans-serif`)}
const tk=n=>'k'+teamC(n)+' p'+teamP(n); // 조마다 자기 색과 무늬가 있다
// 답 입력: 보기를 크게 띄운다. 보기마다 색(o0~o6)이 다르고 휴대폰 버튼, 순위판 막대도 같은 색을 쓴다. 괄호 안의 설명은 작은 글씨로 내린다
const choices=q=>{const n=q.opts.length;return `<div class="chs n${n} ${q.opts.every(o=>o.length<6)?'short':''}" style="--cols:${n<5?2:n<7?3:4};--rows:${n<3?1:2}">${q.opts.map((o,i)=>{const[,a,b]=o.match(/^(.*?)(?: \((.*)\))?$/);return `<div class="cho o${i%7}" style="--i:${i}"><b>${esc(a).replace(/·/g,'·<wbr>')}</b>${b?`<small>${esc(b)}</small>`:''}</div>`}).join('')}</div>`};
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
function split(el){const t=el.textContent;if(t.includes(','))return[el];el.setAttribute('aria-label',t);el.innerHTML=[...t].map(c=>c===' '||c==='\u00a0'?'&nbsp;':`<s-c class="cch">${esc(c)}</s-c>`).join('');return[...el.children]}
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

// cue: {hit, end} 결과가 드러나는 순간과 연출이 끝난 뒤에 할 일. 연출 없이 그릴 때는 바로 한다
function choreo(kind,q,cue={}){if(TL){TL.kill();TL=null}if(shootFx)shootFx.reset();if(!moving()||!kind){cue.hit?.();cue.end?.()}if(!moving())return;gsap.config({nullTargetWarn:false});TL=gsap.timeline();const t=TL;t.data=kind;
  if(kind==='row'){ // 낮은 순위: 판이 뒤집히고 막대가 뻗는다. 여러 줄이면 빠르게 이어서 연다
    stg('.rw.just').reverse().forEach((r,k)=>{const z=k*.16,bar=r.querySelector('.bar'),p=r.querySelector('.p'),a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b');
    t.fromTo(r,{rotationX:-96,transformPerspective:900,transformOrigin:'50% 0%',filter:'brightness(1.5)'},{rotationX:0,filter:'brightness(1)',duration:.55,ease:'back.out(1.9)',clearProps:'transform,filter'},z)
     .from(bar,{scaleX:0,duration:1,ease:'expo.out'},z+.22).from(a,{yPercent:110,opacity:0,duration:.45,ease:'back.out(2)',stagger:.022},z+.24)
     .add(num(p,0,+p.dataset.n,'%'),z+.22).from(p,{scale:.5,duration:.5,ease:'back.out(3)'},z+.22);
    if(c.length)t.from(c,{y:-170,scale:.3,opacity:0,rotation:-140,duration:.75,ease:'bounce.out',stagger:.1},z+.5)})}
  if(kind==='top'){ // 1~3등: 퍼센트만 보이던 줄에 3등, 2등 답이 빠르게 나오고, 이어서 1등이 열린다
    const R=stg('.rw.just:not(.key)').reverse();R.forEach((r,k)=>{const z=.15+k*.85,a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b'),p=r.querySelector('.p');r.classList.add('hush');
      t.to(r,{keyframes:{x:[0,-4,5,-6,6,0]},duration:.3,ease:'none'},z).call(()=>{r.classList.remove('hush');BG.kick(.3)},null,z+.3).fromTo(r,{scale:1.05},{immediateRender:false,scale:1,duration:.45,ease:'back.out(2.4)',clearProps:'transform'},z+.3)
       .from(a,{yPercent:-120,opacity:0,duration:.35,ease:'back.out(2)',stagger:.02},z+.3).fromTo(p,{scale:1.4},{immediateRender:false,scale:1,duration:.4,ease:'back.out(2)'},z+.3);if(c.length)t.from(c,{scale:0,opacity:0,duration:.35,ease:'back.out(2.4)',stagger:.03},z+.45)})}
  if(kind==='key'||kind==='top'){ // 맞혀야 할 답: 조명이 모이고, 숫자가 돌다가, 판이 열리며 터진다
    // 두 순위를 함께 열 때(duo)는 숫자 대신 남은 두 답이 서로 자리를 바꾸다가 동시에 열린다
    const top=kind==='top',t=top?gsap.timeline():TL,r=stg('.rw.key')[0],J=top?[r]:stg('.rw.just'),rest=J.filter(e=>e!==r),two=rest.length,cv=stg('.rw.just .cv'),sl=stg('.rw.just .cv u'),sp=stg('.rw.just .cv em'),no=stg('.rw.just .cv b'),nm=(top?stg('.rw.just'):J).map(e=>e.querySelector('.a').getAttribute('aria-label')||e.querySelector('.a').textContent),bar=r.querySelector('.bar'),p=r.querySelector('.p'),n=+p.dataset.n,a=split(r.querySelector('.a')),c=r.querySelectorAll('.ch .b'),o=at(r),box=stg('.box')[0],spin={k:0};let last=-1;if(two)o.y=J.reduce((a,e)=>a+at(e).y,0)/J.length;
    gsap.set(J,{zIndex:5});gsap.set(stg('.spot'),{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    spotTo(t,{x:o.x,y:o.y,rx:1080,ry:two?330:250},{duration:.8},0)
     .to(box,{scale:1.07,transformOrigin:`50% ${o.y-126}px`,duration:2.1,ease:'power2.in'},0)
     .to(spin,{k:26,duration:2.05,ease:'power2.out',onUpdate(){const v=Math.floor(spin.k);if(v!==last){last=v;if(two)sp.forEach((e,i)=>e.textContent=nm[(v+i)%nm.length]);else sp[0].textContent=top?nm[v%nm.length]:10+Math.floor(Math.random()*80)+'%';gsap.fromTo(sp,{yPercent:-34,opacity:.35},{yPercent:0,opacity:1,duration:.1})}}},.1)
     .to(J,{keyframes:{x:[0,-5,6,-7,8,-9,9,0]},duration:.5,ease:'none'},1.62)
     .addLabel('hit',2.15).to([...no,...sp],{scale:2.4,opacity:0,duration:.28,ease:'power3.in',stagger:.03},'hit-=.2')
     .to(sl,{rotationY:100,transformPerspective:800,opacity:0,duration:.5,ease:'power3.in',stagger:{each:.028,from:'center'}},'hit-=.12').set(cv,{display:'none'},'hit+=.75')
     .call(()=>{flash();shake(20);cannons(90);ring(o.x,o.y,CREAM,3)},null,'hit+=.18')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.18').to(stg('.spot'),{opacity:0,duration:.8,ease:'power2.out'},'hit+=.25')
     .fromTo(r,{scale:1.16},{immediateRender:false,scale:1,duration:.8,ease:'elastic.out(1.1,.45)',clearProps:'transform'},'hit+=.18')
     .from(bar,{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12')
     .from(a,{yPercent:-160,scale:1.7,opacity:0,rotation:()=>gsap.utils.random(-28,28),duration:.55,ease:'back.out(1.7)',stagger:.035},'hit+=.22')
     .add(num(p,0,n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3').from(p,{scale:2.1,opacity:0,transformOrigin:'100% 50%',duration:.7,ease:'expo.out'},'hit+=.3')
     .from(c,{scale:0,y:120,duration:.6,ease:'back.out(2.6)',stagger:{each:.11,onStart(){const z=at(this.targets()[0]);ring(z.x,z.y,CREAM,.7)}}},'hit+=.95')
     .call(()=>cue.end?.(),null,'hit+=3.4');
    rest.forEach(two=>{const p2=two.querySelector('.p'),c2=two.querySelectorAll('.ch .b');t.from(two.querySelector('.bar'),{scaleX:0,duration:.9,ease:'expo.out'},'hit+=.12').from(split(two.querySelector('.a')),{yPercent:120,opacity:0,duration:.5,ease:'back.out(2)',stagger:.035},'hit+=.22')
     .add(num(p2,0,+p2.dataset.n,'%',{duration:1.15,ease:'power4.out'}),'hit+=.3');if(c2.length)t.from(c2,{y:-120,scale:.3,opacity:0,duration:.6,ease:'bounce.out',stagger:.07},'hit+=.95')});if(top)TL.add(t.timeScale(1.5),.3+stg('.rw.just:not(.key)').length*.85)}
  if(kind==='duel'){ // 5:5: 경계가 밀고 당기다 한쪽으로 쏠린다. 숫자는 경계를 그대로 따라간다
    const s=stg('.sd'),P=s.map(e=>e.querySelector('.p')),N=P.map(e=>+e.dataset.n),fin=parseFloat(s[0].style.getPropertyValue('--w')),w=s.findIndex(e=>e.classList.contains('win')),W=s[w],L=s[1-w],v={x:50},box=stg('.box')[0],ch=stg('.picks .b'),o={};
    const look=s.map(e=>{const c=getComputedStyle(e);return{backgroundColor:c.backgroundColor,color:c.color}}),put=()=>{s[0].style.width=`calc(${v.x}% - 6px)`;s[1].style.width=`calc(${100-v.x}% - 6px)`;P[0].textContent=Math.round(v.x)+'%';P[1].textContent=100-Math.round(v.x)+'%'};
    gsap.set(s[0],{backgroundColor:PAL[0],color:CREAM});gsap.set(s[1],{backgroundColor:PAL[3],color:INK});gsap.set(stg('.ok'),{scale:0,opacity:0});const good=ch.filter(e=>!e.classList.contains('off'));good.forEach(e=>e.classList.add('off'));put();
    [[56.4,.5],[43,.6],[55,.55],[44.5,.5],[53.5,.45],[47,.42],[51.8,.4],[48.6,.38],[50,.55]].forEach(([x,d])=>t.to(v,{x,duration:d,ease:'sine.inOut',onUpdate:put}));
    const T=t.duration();t.to(box,{scale:1.02,transformOrigin:'50% 50%',duration:T,ease:'power1.in'},0).to(P,{scale:1.06,duration:.28,repeat:Math.floor(T/.28)-1|1,yoyo:true,ease:'sine.inOut'},0)
     .addLabel('hit',T+.12).to(v,{x:fin,duration:.55,ease:'power3.out',onUpdate:put,onComplete(){s.forEach((e,i)=>{e.style.width='';P[i].textContent=N[i]+'%'})}},'hit')
     .call(()=>{flash();shake(22);const z=at(W);burst(z.x,z.y+60,110,{v:88,spread:130});ring(z.x,z.y,CREAM,4);cue.hit?.()},null,'hit+=.05')
     .to(box,{scale:1,duration:.7,ease:'expo.out',clearProps:'transform'},'hit+=.05')
     .to(W,{...look[w],duration:.22,ease:'none'},'hit').to(L,{...look[1-w],duration:.6},'hit').set(s,{clearProps:'backgroundColor,color'},'hit+=.7')
     .fromTo(P[w],{scale:1.2},{immediateRender:false,scale:1,duration:.9,ease:'elastic.out(1,.4)'},'hit').to(P[1-w],{scale:1,duration:.3},'hit')
     .fromTo(stg('.ok'),{scale:4,rotation:-24,opacity:0},{scale:1,rotation:0,opacity:1,duration:.45,ease:'back.out(1.6)'},'hit+=.5')
     .call(()=>good.forEach(e=>e.classList.remove('off')),null,'hit+=.7').fromTo(good,{y:0},{keyframes:{y:[0,-46,0,-14,0]},duration:.7,stagger:.07,ease:'power1.inOut'},'hit+=.75')}
  if(kind==='score'){ // 점수: 얻은 점수가 떨어져 쌓이고, 순위가 바뀐 조가 서로를 앞지른다
    const C=stg('.cl15'),w=C.length>1?C[1].offsetLeft-C[0].offsetLeft:0,up=C.map(c=>c.querySelector('.up')),g=C.map(c=>c.querySelector('.g')),tt=C.map(c=>c.querySelector('.tt')),D=C.map(c=>c.dataset),by=[...C.keys()].sort((a,b)=>D[a].o-D[b].o),old=i=>(D[i].o-i)*w;
    gsap.set(C,{x:old});gsap.set(stg('.rkn'),{opacity:0});C.forEach((c,i)=>{tt[i].textContent=D[i].v-D[i].g+'점'});
    const hh=up.map(e=>e.style.height);gsap.set(up,{height:0});
    t.from(C.map(c=>c.querySelector('.was')),{scaleY:0,transformOrigin:'50% 100%',duration:.7,ease:'expo.out',stagger:.02},.1);
    by.forEach((i,k)=>{const s=.75+k*.07,G=+D[i].g;if(!G){t.from(g[i],{opacity:0,y:-20,duration:.3},s);return}
      t.from(g[i],{y:-330,scale:2.2,opacity:0,duration:.5,ease:'power3.in'},s)
       .to(up[i],{height:hh[i],duration:.75,ease:'elastic.out(1,.55)'},s+.5).add(num(tt[i],D[i].v-G,+D[i].v,'점',{duration:.8}),s+.5)
       .fromTo(C[i].querySelector('.b'),{scale:1},{keyframes:{scale:[1,1.35,1]},duration:.4},s+.5)
       .call(()=>{const z=at(up[i]);ring(z.x,z.y-z.h/2,CREAM,.9)},null,s+.52)});
    const S0=.75+C.length*.07+1.25,mv=C.map((_,i)=>i).filter(i=>+D[i].o!==i),ris=mv.filter(i=>+D[i].o>i);
    if(mv.length){gsap.set(C,{zIndex:1});t.set(ris.map(i=>C[i]),{zIndex:4},S0).to(ris.map(i=>C[i]),{y:-34,scale:1.1,transformOrigin:'50% 100%',duration:.35,ease:'power2.out'},S0)
      .to([...g,...tt],{opacity:0,duration:.2},S0+.25).to([...g,...tt],{opacity:1,duration:.3},S0+1.25).to(C,{x:0,duration:1.25,ease:'expo.inOut',stagger:{each:.03,from:'end'}},S0+.2).to(ris.map(i=>C[i]),{y:0,scale:1,duration:.55,ease:'bounce.out',stagger:.03},S0+1.35)}
    const E=S0+(mv.length?1.75:.1);t.fromTo(stg('.rkn'),{opacity:0,y:18},{opacity:1,y:0,duration:.4,stagger:.035,ease:'back.out(2)'},E)
      .call(()=>{const z=at(C[0].querySelector('.st'));ring(z.x,z.y-z.h/2,PAL[2],1.6)},null,E).set(C,{clearProps:'transform,zIndex'},E+.9).call(()=>cue.end?.(),null,E+1)}
  if(kind==='rank'||kind==='final'){ // 시상대: 아래 순위부터 훑고, 3등, 2등, 숨 고르고 1등
    const pd=n=>stg('.pd.r'+n)[0],fin=kind==='final',rest=stg('.rest>div').reverse(),sp=stg('.spot')[0];
    const rise=(e,pos,d,big)=>{const b=e.querySelector('b'),x=e.querySelector('.num'),i=e.querySelector('i');t.from(e,{yPercent:104,duration:d,ease:'power4.out'},pos).from(i,{opacity:0,y:30,duration:.35},pos+d*.55)
      .from(b.matches('.cs')?[...b.children]:split(b),{yPercent:120,scale:big?2.6:1.5,opacity:0,rotation:()=>gsap.utils.random(-20,20),duration:.6,ease:'back.out(2)',stagger:.07},pos+d*.7).add(num(x,0,parseInt(x.textContent),'점',{duration:big?1.4:.9}),pos+d*.7).from(x,{opacity:0,duration:.3},pos+d*.7)};
    t.from(rest,{x:-70,opacity:0,duration:.4,ease:'power3.out',stagger:.07},.2);let c=.3+rest.length*.07+.35;
    const foc=(e,pos,rx)=>{const b=at(e);spotTo(t,{x:b.x,y:b.y,rx,ry:560},{duration:.6},pos)};
    if(fin)gsap.set(sp,{'--cx':'960px','--cy':'540px','--rx':'2200px','--ry':'1500px'});
    for(const n of[3,2])if(pd(n)){if(fin)foc(pd(n),c,430);rise(pd(n),c+(fin?.35:0),fin?.9:.65);c+=fin?1.75:.75}
    const one=pd(1);if(fin){foc(one,c,560);const z=at(one);t.to(sp,{keyframes:{'--rx':['560px','500px','560px','480px','560px','450px']},duration:1.5,ease:'sine.inOut'},c+.6);c+=1.9;
      rise(one,c,1.05,true);t.call(()=>{flash();shake(26);cannons(130);ring(z.x,420,PAL[2],5)},null,c+.5).to(sp,{opacity:0,duration:1.1},c+.6);
      for(let k=1;k<=6;k++)t.call(()=>{burst(gsap.utils.random(200,1720),-30,34,{angle:270,v:26,spread:160,gravity:.75});if(k%2)cannons(40)},null,c+.6+k*.5);
      t.to(one,{boxShadow:'0 0 90px 24px rgba(255,194,46,.8)',duration:.6,repeat:5,yoyo:true,ease:'sine.inOut'},c+1).call(()=>cue.end?.(),null,c+2.2)}
    else{rise(one,c+.15,.9,true);t.call(()=>{const z=at(one);shake(10);burst(z.x,330,60,{v:60,spread:120})},null,c+.75).call(()=>cue.end?.(),null,c+1.9)}}
}
/* 순위판: 답 글자는 모두 같은 자리에서 시작한다. 조 이름표가 줄 높이를 넘으면 줄여서 넣는다 */
const fitRows=()=>stg('.rw.op').forEach(r=>{const ch=r.querySelector('.ch');ch.style.removeProperty('--d');if(ch.querySelector('.b'))for(let d=r.matches('.key')?62:54;d>=30&&(ch.scrollHeight>r.clientHeight-14||d>54);d-=4)ch.style.setProperty('--d',d+'px')});
document.fonts?.addEventListener('loadingdone',()=>{if($('stage'))fitRows()});
// 15개 조가 모두 내면 장식과 요정이 함께 파도타기를 한다
const surf=()=>{BG.wave();for(const k of[0,2170])stg('.ball').forEach((e,t)=>e.animate([{translate:'0 0'},{translate:'0 -34px'},{translate:'0 0'}],{duration:700,delay:k+(190+t*110)/1920*1500,easing:'ease-in-out'}))};
