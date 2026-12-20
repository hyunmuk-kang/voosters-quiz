/* 입장 화면(lobby)의 크레파스 밤 배경(12/20 시안 L 승인본). stage.html이 단계마다 Night.show(입장 화면인가)를 부른다.
   층: #night(하늘·별·땅 그림·트리 불빛·Merry Christmas) → 요정 캔버스(bg.js) → #snow(함박눈, 요정 앞·글자 뒤) → 본문 글자.
   크레파스 질감(하늘의 사선 칠, 윤곽을 흔든 땅·트리·집, 종이 결)은 처음 켤 때 한 번만 그려 둔다. 그 뒤로는 별 반짝임과 눈만 캔버스로 다시 그리고,
   트리 전구·별 빛무리·창문은 CSS 애니메이션이다. 꺼져 있는 동안에는 아무것도 다시 그리지 않는다.
   켜져 있는 동안 window.NIGHT가 참이라 bg.js는 초록 햇살과 떨어지는 색종이만 건너뛴다 */
const Night=(()=>{let built=false,on=false,raf=0,last=0;const R0=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20261222),A=[]; // 고정 난수: 다시 열어도 같은 그림
  const tri=(cx,yb,w,h,top=.1)=>`M${cx-w/2},${yb} Q${cx},${yb+w*.07} ${cx+w/2},${yb} L${cx+w*top},${yb-h} L${cx-w*top},${yb-h}Z`;
  const drape=(cx,yb,w,n=5)=>{const L=cx-w/2,R=cx+w/2,s=w/n;let d=`M${L-4},${yb-3} Q${cx},${yb+w*.07-3} ${R+4},${yb-3} L${R+2},${yb+6}`;for(let i=n;i>0;i--){const x1=L+s*i,x0=x1-s;d+=` Q${(x0+x1)/2},${yb+w*.07*Math.sin(Math.PI*(x0+s/2-L)/w)+22} ${x0},${yb+w*.07*Math.sin(Math.PI*(x0-L)/w)+6}`}return d+'Z'};
  const star5=(cx,cy,R,r)=>[...Array(10).keys()].map(i=>{const a=Math.PI*i/5-Math.PI/2,k=i%2?r:R;return`${(cx+k*Math.cos(a)).toFixed(1)},${(cy+k*Math.sin(a)).toFixed(1)}`}).join(' ');
  // 트리: 네 단 고깔에 눈 덮개, 조 색 방울. 깜빡이는 전구와 별 빛무리는 따로(A) 모아 선명한 층에 둔다
  function tree(cx,yb,s,o={}){const T=[[0,330,150],[-96,262,128],[-178,190,112],[-246,120,96]].map(([dy,w,h])=>[yb+dy*s,w*s,h*s]);let g=`<rect x="${cx-20*s}" y="${yb-30*s}" width="${40*s}" height="${52*s}" rx="${8*s}" fill="#6b4128"/>`;
    T.forEach(([y,w,h],i)=>{g+=`<path d="${tri(cx,y,w,h,i===3?0:.12)}" fill="${o.fill||'#1d7a50'}"/><path d="${tri(cx+w*.12,y,w*.55,h,i===3?0:.06)}" fill="${o.lite||'#26905f'}" opacity=".55"/><path d="${drape(cx,y,w)}" fill="#f4f8ff"/>`});
    const top=yb-246*s-96*s;
    for(let i=0;i<(o.balls||0);i++){const t=T[i%3],u=(R0()-.5)*.7,y=t[0]-t[2]*(.25+R0()*.45),x=cx+u*t[1]*(1-(t[0]-y)/t[2]*.75);g+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(9+R0()*4)*s}" fill="${PAL[i%5]}"/><circle cx="${(x-3*s).toFixed(1)}" cy="${(y-3*s).toFixed(1)}" r="${3*s}" fill="#fff" opacity=".55"/>`}
    for(let i=0;i<(o.lights||0);i++){const t=T[i%4],u=(R0()-.5)*.8,y=t[0]-t[2]*(.12+R0()*.7),x=cx+u*t[1]*(1-(t[0]-y)/t[2]*.8);A.push(`<circle class="lt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${5.5*s}" fill="${i%3?'#fff1b8':'#ffc22e'}" style="animation-delay:-${(R0()*2.6).toFixed(2)}s"/>`)}
    if(o.star){A.push(`<circle class="halo" cx="${cx}" cy="${top-6}" r="${70*s}" fill="url(#nglow)"/>`);g+=`<polygon points="${star5(cx,top-8,38*s,16*s)}" fill="#ffc22e" stroke="#fff1b8" stroke-width="${3*s}" stroke-linejoin="round"/>`}
    return g}
  function house(x,y,w,h){const r=w*.62;A.push(`<rect class="win" x="${x+w*.16}" y="${y-h*.66}" width="${w*.24}" height="${h*.3}" rx="3" fill="#ffd36b"/><rect class="win" x="${x+w*.6}" y="${y-h*.66}" width="${w*.24}" height="${h*.3}" rx="3" fill="#ffc22e" style="animation-delay:-1.7s"/>`);
    return `<rect x="${x+w*.62}" y="${y-h-r*.62}" width="${w*.13}" height="${r*.5}" fill="#222b52"/><rect x="${x+w*.6}" y="${y-h-r*.68}" width="${w*.17}" height="${w*.07}" rx="3" fill="#f4f8ff"/><rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="#26305a"/><path d="M${x-w*.1},${y-h+4} L${x+w/2},${y-h-r*.62} L${x+w*1.1},${y-h+4} Z" fill="#1c2549"/>
    <path d="M${x-w*.14},${y-h+8} Q${x-w*.1},${y-h-6} ${x-w*.02},${y-h-6} L${x+w/2},${y-h-r*.62-8} L${x+w*1.02},${y-h-6} Q${x+w*1.1},${y-h-6} ${x+w*1.14},${y-h+8} Q${x+w*.85},${y-h+2} ${x+w*.7},${y-h+12} Q${x+w*.5},${y-h} ${x+w*.3},${y-h+12} Q${x+w*.15},${y-h+2} ${x-w*.14},${y-h+8}Z" fill="#f4f8ff"/>
    <rect x="${x+w*.16}" y="${y-h*.66}" width="${w*.24}" height="${h*.3}" rx="3" fill="#d9a640"/><rect x="${x+w*.6}" y="${y-h*.66}" width="${w*.24}" height="${h*.3}" rx="3" fill="#d9a640"/>`}
  const pine=(x,y,h,c='#1a2a55')=>`<path d="M${x},${y-h} L${x+h*.32},${y} L${x-h*.32},${y}Z" fill="${c}"/><path d="M${x},${y-h} L${x+h*.12},${y-h*.62} Q${x},${y-h*.56} ${x-h*.12},${y-h*.62}Z" fill="#dfe8f8"/>`;
  // 종이 결: 256px 반점 한 장을 바둑판처럼 깐다
  let tooth;const mkTooth=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=R0();if(v>.7){d.data[i]=d.data[i+1]=d.data[i+2]=255;d.data[i+3]=(v-.7)*330}}x.putImageData(d,0,0);return c};
  function strokes(x,n,col,len,wid,ang,area){x.lineCap='round';for(let i=0;i<n;i++){const[cx,cy]=area(),l=len[0]+R0()*(len[1]-len[0]),a=ang+(R0()-.5)*.25;x.strokeStyle=col(cx,cy);x.lineWidth=wid[0]+R0()*(wid[1]-wid[0]);x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.cos(a)*l/2+(R0()-.5)*4,cy+Math.sin(a)*l/2+(R0()-.5)*4,cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke()}}
  // 하늘: 남색 크레파스 사선 칠을 여러 겹, 트리 뒤에 따뜻한 빛 획, 종이 결
  function sky(){const x=$('nsky').getContext('2d'),g=x.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#081130');g.addColorStop(.4,'#0e1c45');g.addColorStop(.7,'#1a2b5e');g.addColorStop(1,'#2c4478');x.fillStyle=g;x.fillRect(0,0,1920,1080);
    const NAV=['#0a1638','#13235a','#1b2f6a','#0c1a46','#23397a'];
    strokes(x,9000,(cx,cy)=>NAV[Math.min(4,Math.floor(cy/1080*4+R0()*1.4))]+['55','66','44'][Math.floor(R0()*3)],[30,90],[3,7],-.62,()=>[R0()*2000-40,R0()*1100-20]);
    x.globalCompositeOperation='lighter';strokes(x,700,()=>'rgba(255,200,110,.035)',[30,80],[4,8],-.62,()=>{const a=R0()*6.28,r=Math.sqrt(R0())*420;return[960+Math.cos(a)*r*1.3,690+Math.sin(a)*r]});x.globalCompositeOperation='source-over';
    x.globalAlpha=.16;x.fillStyle=x.createPattern(tooth,'repeat');x.fillRect(0,0,1920,1080);x.globalAlpha=1}
  // 땅·언덕·집·트리: 윤곽을 흔드는 SVG 필터를 거친 그림을 한 번 캔버스에 굳히고, 사선 결과 종이 결을 얹는다
  function land(){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs>
    <linearGradient id="gsnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eaf0fa"/><stop offset=".45" stop-color="#d3ddef"/><stop offset="1" stop-color="#b0c0de"/></linearGradient>
    <linearGradient id="ghill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bbdd"/><stop offset="1" stop-color="#7f93c0"/></linearGradient>
    <filter id="wob" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#wob)">
    ${[[90,722,70],[150,716,52],[1790,712,64],[1850,720,48],[1240,708,46],[1300,712,60],[690,720,50]].map(a=>pine(...a)).join('')}
    <path d="M0,742 C240,690 520,722 760,728 C1000,734 1200,692 1480,700 C1680,706 1820,690 1920,702 L1920,830 L0,830Z" fill="url(#ghill)"/>
    ${house(1446,742,138,92)}${house(1618,736,104,74)}
    <path d="M0,792 C300,760 640,770 960,766 C1280,762 1600,772 1920,782 L1920,1080 L0,1080Z" fill="url(#gsnow)"/>
    <path d="M90,880 C380,856 620,872 820,862 M1110,868 C1340,852 1600,866 1840,858 M260,960 C520,940 760,952 960,946" fill="none" stroke="#c9d6ee" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    ${tree(960,846,.84,{balls:12,lights:22,star:1})}${tree(228,896,.6,{balls:5,lights:9,fill:'#1a6f49',lite:'#238a58'})}</g></svg>`;
    const img=new Image();img.onload=()=>{const x=$('nland').getContext('2d');x.drawImage(img,0,0);x.save();x.globalCompositeOperation='source-atop';
      strokes(x,7000,()=>R0()<.5?'rgba(255,255,255,.16)':'rgba(20,40,90,.10)',[18,60],[2,5],-.62,()=>[R0()*1960-20,560+R0()*540]);
      strokes(x,2500,()=>'rgba(120,145,200,.13)',[30,90],[3,6],-.15,()=>[R0()*1960-20,780+R0()*300]);
      x.globalAlpha=.5;x.fillStyle=x.createPattern(tooth,'repeat');x.fillRect(0,0,1920,1080);x.restore()};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    $('nanim').insertAdjacentHTML('beforeend',A.join(''))}
  // 별 149개(큰 십자 별 9개)와 함박눈 90송이. 눈송이는 크레파스로 찍은 조각 그림 네 장을 돌려 쓴다
  let SG,NG,STAR,FL,FLK;
  function prep(){SG=$('nstars').getContext('2d');NG=$('snow').getContext('2d');
    STAR=[...Array(149).keys()].map(i=>({x:R0()*1920,y:R0()*(i<140?660:520),r:i<140?.8+R0()*1.8:6+R0()*5,b:i>=140,p:R0()*6.3,v:.6+R0()*1.4}));
    FLK=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.lineCap='round';for(let i=0;i<70;i++){const a=R0()*6.28,r=Math.sqrt(R0())*14,b=R0()*6.28,l=3+R0()*6;x.strokeStyle=`rgba(255,255,255,${.35+R0()*.5})`;x.lineWidth=2+R0()*2.5;x.beginPath();x.moveTo(24+Math.cos(a)*r,24+Math.sin(a)*r);x.lineTo(24+Math.cos(a)*r+Math.cos(b)*l,24+Math.sin(a)*r+Math.sin(b)*l);x.stroke()}return c});
    FL=[...Array(90).keys()].map(()=>{const r=2.2+Math.pow(R0(),1.6)*7.5;return{x:R0()*1920,y:R0()*1080,r,v:14+r*6,s:8+R0()*26,p:R0()*6.3,w:.3+R0()*.5,a:.6+R0()*.4,k:Math.floor(R0()*4)}})}
  function frame(dt,t){SG.clearRect(0,0,1920,1080);for(const s of STAR){const a=.35+.65*(.5+.5*Math.sin(t*s.v+s.p));SG.globalAlpha=a*(s.y>560?.6:1);SG.fillStyle=s.b?'#fff6d0':'#fff';
      if(s.b){const r=s.r*(.8+.25*a);SG.beginPath();SG.moveTo(s.x,s.y-r*2);SG.quadraticCurveTo(s.x,s.y,s.x+r*2,s.y);SG.quadraticCurveTo(s.x,s.y,s.x,s.y+r*2);SG.quadraticCurveTo(s.x,s.y,s.x-r*2,s.y);SG.quadraticCurveTo(s.x,s.y,s.x,s.y-r*2);SG.fill()}else{SG.beginPath();SG.arc(s.x,s.y,s.r,0,7);SG.fill()}}SG.globalAlpha=1;
    NG.clearRect(0,0,1920,1080);for(const f of FL){f.y+=f.v*dt;if(f.y>1090){f.y=-12;f.x=Math.random()*1920}const x=f.x+Math.sin(t*f.w+f.p)*f.s;NG.globalAlpha=f.a;NG.drawImage(FLK[f.k],x-f.r*1.3,f.y-f.r*1.3,f.r*2.6,f.r*2.6)}NG.globalAlpha=1}
  const still=()=>document.body.classList.contains('still');
  function loop(now){raf=0;if(!on)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden)frame(dt,now/1000);if(!still())raf=requestAnimationFrame(loop)}
  function build(){built=true;tooth=mkTooth();sky();land();prep()}
  // 켜고 끄기. 끌 때는 색종이 띠 전환(wipe)과 같은 박자로 0.6초 동안 사라진다. 처음 켤 때만 그림을 만든다
  // 무대를 새로 열었을 때(처음 켤 때)는 서서히 나타나지 않고 바로 보인다
  return{show(v){v=!!v;if(v===on)return;on=v;window.NIGHT=v;const first=v&&!built;if(first)build();
    const L=[$('night'),$('snow')];if(first)L.forEach(e=>e.style.transition='none');document.body.classList.toggle('night',v);if(first){L[0].offsetWidth;L.forEach(e=>e.style.transition='')}
    if(v&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}}}})();
