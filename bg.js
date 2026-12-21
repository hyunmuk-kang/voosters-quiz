/* 계속 움직이는 무대 배경. 질문이 바뀌어도 다시 그리지 않고 이어진다.
   BG.mode(단계)로 구성과 빠르기를 바꾸고, BG.kick(세기)로 장식을 한 번 크게 흔든다. */
const PAL=['#f23c30','#ff9cc0','#ffc22e','#6ac8ff','#52dfa4'],CREAM='#fff6e3',INK='#08271c';
// 색종이를 오려 붙인 듯한 장식 여덟 가지. 화면 장식과 배경이 같은 그림을 쓴다(100x100)
const star=(n,R,r,cx=50,cy=50,o=0)=>[...Array(n*2).keys()].map(i=>{const a=Math.PI*i/n-Math.PI/2+o,k=i%2?r:R;return`${(cx+k*Math.cos(a)).toFixed(1)},${(cy+k*Math.sin(a)).toFixed(1)}`}).join(' ');
const ORN=[
 (a,b,c)=>`<clipPath id="c"><circle cx="50" cy="50" r="47"/></clipPath><g clip-path="url(#c)"><rect width="100" height="100" fill="${a}"/><rect y="33" width="100" height="34" fill="${b}"/><path d="M-2 58L10.5 42L23 58L35.5 42L48 58L60.5 42L73 58L85.5 42L98 58L110 42" fill="none" stroke="${c}" stroke-width="7"/><rect y="20" width="100" height="5" fill="${c}"/><rect y="75" width="100" height="5" fill="${c}"/></g>`,
 (a,b,c)=>`<polygon points="${star(12,49,30)}" fill="${a}"/><polygon points="${star(8,30,17)}" fill="${b}"/><circle cx="50" cy="50" r="9" fill="${c}"/>`,
 (a,b,c)=>`<path d="M50 1L88 50H50Z" fill="${a}"/><path d="M50 1L12 50H50Z" fill="${b}"/><path d="M50 99L88 50H50Z" fill="${c}"/><path d="M50 99L12 50H50Z" fill="${a}"/><circle cx="50" cy="50" r="10" fill="${CREAM}"/>`,
 (a)=>`<circle cx="50" cy="50" r="48" fill="${CREAM}"/>${[0,1,2,3,4,5].map(i=>`<path transform="rotate(${i*60} 50 50)" d="M50 50Q62 22 50 2A48 48 0 0 1 76 10Q80 34 50 50Z" fill="${a}"/>`).join('')}<circle cx="50" cy="50" r="7" fill="${CREAM}"/>`,
 (a,b,c)=>`<rect x="10" y="26" width="80" height="70" rx="6" fill="${a}"/><rect x="41" y="26" width="18" height="70" fill="${b}"/><rect x="10" y="50" width="80" height="16" fill="${b}"/><path d="M50 27C28 27 20 4 34 4C45 4 50 18 50 27C50 18 55 4 66 4C80 4 72 27 50 27Z" fill="${c}"/>`,
 (a,b,c)=>`<path d="M50 2A48 48 0 0 0 50 98Z" fill="${a}"/><path d="M50 2A48 48 0 0 1 50 98Z" fill="${b}"/><path d="M50 22A28 28 0 0 1 50 78Z" fill="${a}"/><path d="M50 22A28 28 0 0 0 50 78Z" fill="${c}"/><circle cx="50" cy="50" r="9" fill="${CREAM}"/>`,
 (a,b)=>`<g stroke="${CREAM}" stroke-width="7" stroke-linecap="round" fill="none">${[0,60,120,180,240,300].map(r=>`<path transform="rotate(${r} 50 50)" d="M50 50V8M50 24L38 14M50 24L62 14"/>`).join('')}</g><circle cx="50" cy="50" r="11" fill="${a}"/>${[30,90,150,210,270,330].map(r=>`<circle transform="rotate(${r} 50 50)" cx="50" cy="20" r="5" fill="${b}"/>`).join('')}`,
 (a,b,c)=>`${[0,90,180,270].map((r,i)=>`<path transform="rotate(${r} 50 50)" d="M50 50V4A46 46 0 0 1 96 50Z" fill="${[a,b,c,a][i]}"/>`).join('')}<circle cx="50" cy="50" r="14" fill="${CREAM}"/>`];
const ornSvg=(k,p=0)=>ORN[k%8](PAL[p%5],PAL[(p+2)%5],k%8===0?CREAM:PAL[(p+3)%5]).replace(/(id="|#)c\b(?=["\)])/g,`$1c${k}_${p}`);
const orn=(k,p,cls='',st='')=>`<svg class="orn ${cls}" style="${st}" viewBox="0 0 100 100" aria-hidden="true">${ornSvg(k,p)}</svg>`;
// 깨알 장면에 쓰는 작은 그림(100x100)
const fl=(d,c)=>`<path d="${d}" fill="${c}"/>`,ln=(d,c,w=7)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,ci=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,rr=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const ICON={
 p1:ln('M34 26V16Q50 4 66 16V26M18 52H8M82 52H92',CREAM,6)+fl('M32 22H68V46Q84 50 82 90Q50 100 18 90Q16 50 32 46Z',PAL[1])+rr(34,60,32,20,6,CREAM),
 p2:fl('M50 4Q92 34 82 66Q72 84 50 84Q28 84 18 66Q8 34 50 4Z','#ff8a5c')+ln('M50 96V30M50 62L68 46M50 72L32 56',PAL[0],6),
 p3:ln('M32 92V48',CREAM,8)+ln('M20 12V32Q20 46 32 46Q44 46 44 32V12M32 12V40',CREAM,6)+ln('M70 92V46',PAL[2],8)+`<ellipse cx="70" cy="28" rx="13" ry="19" fill="${PAL[2]}"/>`,
 p4:ci(50,24,7,PAL[2])+fl('M12 72A38 42 0 0 1 88 72Z',PAL[3])+fl('M24 62A28 30 0 0 1 44 38',CREAM)+rr(4,74,92,11,5,CREAM),
 p5:ln('M76 92L52 58',PAL[2],9)+[[34,26,20],[54,20,17],[22,44,17],[44,46,20],[62,38,16]].map(a=>ci(...a,PAL[1])).join(''),
 p6:ln('M62 34L72 4',PAL[0],7)+fl('M18 30H82L74 94H26Z',PAL[3])+rr(14,24,72,10,5,CREAM)+`<rect x="32" y="46" width="18" height="18" rx="4" transform="rotate(-12 41 55)" fill="${CREAM}"/><rect x="52" y="58" width="16" height="16" rx="4" transform="rotate(14 60 66)" fill="${CREAM}"/>`,
 p7:rr(66,14,12,26,0,PAL[0])+fl('M50 8L96 50H4Z',PAL[0])+rr(16,48,68,44,4,CREAM)+rr(42,62,18,30,3,PAL[4])+rr(24,58,12,12,2,PAL[2])+rr(66,58,12,12,2,PAL[2]),
 p8:ln('M14 46H46L14 88H46',PAL[3],10)+ln('M58 12H84L58 44H84',CREAM,8),
 p9:ln('M36 76V20L78 12V66',PAL[4],8)+`<ellipse cx="26" cy="78" rx="15" ry="11" fill="${PAL[4]}"/><ellipse cx="68" cy="68" rx="15" ry="11" fill="${PAL[4]}"/>`,
 p10:ci(50,50,31,PAL[2])+ci(40,42,7,'#e39a00')+ci(60,60,9,'#e39a00')+ln('M8 66Q50 84 92 34',CREAM,6),
 p11:ORN[6](PAL[3],PAL[3]),
 p12:[0,72,144,216,288].map(r=>`<ellipse transform="rotate(${r} 50 50)" cx="50" cy="25" rx="17" ry="22" fill="${PAL[1]}"/>`).join('')+ci(50,50,14,PAL[2]),
 p13:fl('M64 6A46 46 0 1 0 94 70A38 38 0 0 1 64 6Z',PAL[2]),
 p14:`<polygon points="${star(10,49,33)}" fill="${PAL[2]}"/>`+ci(50,50,23,'#ff8a5c'),
 p15:ci(36,60,30,PAL[3])+ci(72,34,20,PAL[3])+ci(78,76,13,PAL[3])+ci(26,50,8,CREAM)+ci(66,28,6,CREAM)+ci(74,72,4,CREAM),
 p16:fl('M10 16Q50 40 90 16Q100 60 76 82Q50 100 24 82Q0 60 10 16Z',CREAM)+[[26,44],[50,50],[74,44],[34,68],[66,68],[50,84]].map(a=>ci(...a,6,PAL[0])).join(''),
 p17:fl('M8 44Q8 22 50 22Q92 22 92 44V58Q92 64 86 64H72Q66 64 66 58V48Q50 42 34 48V58Q34 64 28 64H14Q8 64 8 58Z',PAL[0])+ln('M50 66V70Q50 78 58 78T66 86T74 92',CREAM,5),
 p18:ln('M37 22V14Q37 6 50 6Q63 6 63 14V22',CREAM)+rr(10,20,80,74,14,PAL[3])+fl('M10 40V34Q10 20 24 20H76Q90 20 90 34V40Z',PAL[2])+ln('M38 62Q33 56 38 50M50 62Q45 56 50 50M62 62Q57 56 62 50',CREAM,4.5)+fl('M26 67H74Q73 86 58 87H42Q27 86 26 67Z',PAL[0])+rr(22,64,56,7,3.5,CREAM),
 p19:fl('M40 12Q44 2 50 12Q56 2 60 14Z',PAL[0])+ci(50,54,40,PAL[2])+ci(36,46,5,INK)+ci(64,46,5,INK)+fl('M40 56H60L50 70Z','#ff8a5c'),
 p20:fl('M10 26Q50 36 90 26Q82 50 90 76Q50 66 10 76Q18 50 10 26Z',CREAM)+ln('M30 44Q50 50 70 44',PAL[1],6),
 p21:fl('M28 62L12 84L34 80ZM72 62L88 84L66 80Z',PAL[0])+fl('M50 2Q78 30 70 80H30Q22 30 50 2Z',CREAM)+ci(50,42,11,PAL[3])+fl('M38 84H62L50 99Z',PAL[2]),
 p22:ln('M38 28Q32 20 38 12T38 2M58 28Q52 20 58 12T58 2',CREAM,5)+ln('M74 50Q94 48 90 64Q86 76 70 74',PAL[0],8)+fl('M14 38H78V70Q78 92 56 92H36Q14 92 14 70Z',PAL[0])+rr(14,38,64,9,4,'#7a1a14'),
 scoot:ci(24,80,13,INK)+ci(24,80,5,CREAM)+ci(80,80,13,INK)+ci(80,80,5,CREAM)+fl('M8 74Q8 52 34 52H48L54 68H64L72 30H84L78 76H40Q38 62 24 62Q14 62 8 74Z',PAL[0])+rr(6,24,30,26,4,PAL[2])+rr(17,24,8,26,0,CREAM)+ln('M66 28H80',INK,6),
 spark:`<polygon points="${star(4,48,15)}" fill="${CREAM}"/>`+`<polygon points="${star(4,17,6,82,20)}" fill="${PAL[2]}"/>`,
 clock:ci(24,20,13,PAL[0])+ci(76,20,13,PAL[0])+ci(50,54,40,PAL[0])+ci(50,54,30,CREAM)+ln('M50 36V54L63 62',INK,7),
 heart:fl('M50 90C8 60 4 38 12 24C22 8 42 12 50 30C58 12 78 8 88 24C96 38 92 60 50 90Z',PAL[0]),
 crown:fl('M8 84L2 26L28 50L50 10L72 50L98 26L92 84Z',PAL[2])+rr(8,74,84,14,4,'#e39a00')+ci(50,62,7,PAL[0])+ci(27,64,5,CREAM)+ci(73,64,5,CREAM)};
const PSET={67131:['p8','p20','p13','clock'],30602:['p18','p3','scoot','p4'],68662:['p21','p7','p10','p22'],68815:['p19','p3','p16','spark'],34853:['p22','p6','p22','p6'],36861:['p17','p9','spark','heart'],93811:['p1','p15','p5','spark'],47415:['p12','p14','p2','p11'],64193:['p22','p11','p3','spark']},setNo=t=>[...t].reduce((a,c)=>(a*131+c.charCodeAt())%99991,7);
const teamC=n=>(Math.max(1,n)-1+2*Math.floor((Math.max(1,n)-1)/5))%5; // 조 색. 다섯 조마다 두 칸씩 밀어 카드가 세로 줄무늬가 되지 않게 한다
// 조 요정: 색 다섯 가지에 무늬 세 가지를 곱해 열다섯 조가 모두 다르다. DEEP은 바탕색 위에 얹는 무늬 색
const teamP=n=>Math.floor((Math.max(1,n)-1)/5)%3,CNAME=['빨간색','분홍색','노란색','하늘색','민트색'],PNAME=['줄무늬','물방울무늬','체크무늬'],DEEP=[CREAM,'#d6336c','#e8590c','#1c5fd6','#0a7a50'],teamName=n=>CNAME[teamC(n)]+' '+PNAME[teamP(n)];
const PT={},teamPat=n=>{const c=teamC(n),p=teamP(n),k=c*3+p;if(PT[k])return PT[k];const o=document.createElement('canvas');o.width=o.height=48;const x=o.getContext('2d');x.fillStyle=DEEP[c];
  if(p===0)x.fillRect(0,0,48,21);else if(p===1)for(const a of[12,36]){x.beginPath();x.arc(a,a,9.5,0,7);x.fill()}else{x.fillRect(0,0,24,24);x.fillRect(24,24,24,24)}
  const q=x.createPattern(o,'repeat');q.setTransform(new DOMMatrix().scale(p?.32:.27));return PT[k]=q};
/* 꼬마 요정(시안 A). d는 보는 쪽(1 오른쪽, -1 왼쪽). 그 사이 값이면 몸을 돌리는 중이라 정면을 보며 모자 끝이 앞으로 넘어온다. 끝이 꺾인 큰 모자, 흰 방울, 종 모양 옷, 점 눈. 발끝이 (0,0)이고 키는 약 125.
   o: c 옷 색, sk 피부, run 걸음, amp 보폭, al·ar 팔 각도(0 아래, 3.1 위), lean 기울기, tilt 고개, sq 눌림, up 바닥에서 뜬 높이,
   hat·hup 모자 끝이 뒤·위로 처진 정도(몸을 늦게 따라가는 값은 troupe가 계산한다), face smile|wow|sad|laugh, wink, blink */
const SKIN=['#ffd9b8','#f3bd92','#c98a5e','#8f5b3c'],mid=(a,b,v)=>Math.max(a,Math.min(b,v));
// 손의 위치(요정 기준). 팔을 들수록 얼굴 바깥으로 벌어진다. 손에 드는 물건은 모두 이 값을 쓴다
const hand=(m,a)=>{const t=a<1.5?.45+a*.7:1.5+(a-1.5)*.5,l=21+5*mid(0,1,(a-1.5)/.8);return[m*(11+Math.sin(t)*l),-45+Math.cos(t)*l]};
function elf(g,x,y,k,d,o){const c=PAL[(o.tm?teamC(o.tm):o.c||0)%5],pt=o.tm&&teamPat(o.tm),dye=()=>{g.fillStyle=c;g.fill();if(pt){g.fillStyle=pt;g.fill()}},sk=SKIN[(o.sk||0)%4],sq=o.sq||0,P=Math.PI,f=o.face||'smile',amp=o.amp||0,run=o.run||0,walk=Math.min(1,Math.abs(amp)*2.5),t=Math.min(1,Math.abs(d)),am=((o.al??.4)+(o.ar??.4))/2,al=am+((o.al??.4)-am)*t,ar=am+((o.ar??.4)-am)*t,
    dot=(X,Y,R,col)=>{g.fillStyle=col;g.beginPath();g.arc(X,Y,R,0,7);g.fill()},line=(w,col,...p)=>{g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(p[0],p[1]);p.length>4?g.quadraticCurveTo(p[2],p[3],p[4],p[5]):g.lineTo(p[2],p[3]);g.stroke()};
  g.save();g.translate(x,y-(o.up||0));g.scale(k*(d<0?-1:1)*(.88+.12*t)*(1+sq),k*(1-sq));g.rotate((o.lean||0)*t);g.lineCap='round';g.lineJoin='round';
  // 다리: 서 있을 때는 발끝이 바깥을, 걸을 때는 둘 다 앞을 본다. 걸을수록 두 다리가 가운데로 모여 앞뒤로만 벌어진다
  for(const m of[-1,1]){const toe=m>0?1:mid(-1,1,walk*2.6-1),lift=Math.max(0,-Math.cos(run)*m)*5*Math.min(1,amp*1.6);g.save();g.translate(m*(7-5*walk),-22);g.rotate(Math.sin(run)*amp*m);g.fillStyle=CREAM;g.fillRect(-3.5,-4,7,20-lift);g.translate(0,-lift);g.scale(toe,1);g.fillStyle=c;g.beginPath();g.moveTo(-4,15);g.lineTo(3,15);g.lineTo(12,20);g.quadraticCurveTo(13.5,22,11,22);g.lineTo(-4,22);g.closePath();g.fill();g.restore()}
  const arm=(m,a)=>{const[hx,hy]=hand(m,a);line(9,c,m*10,-46,hx,hy);dot(hx,hy,5.4,sk)},coat=()=>{g.beginPath();g.moveTo(-10,-56);g.lineTo(10,-56);g.quadraticCurveTo(14,-48,21,-24);g.quadraticCurveTo(0,-17,-21,-24);g.quadraticCurveTo(-14,-48,-10,-56);dye()};
  coat();if(o.tm){dot(0,-36,10.5,CREAM);g.save();g.translate(0,-35.4);g.scale(d<0?-1:1,1);g.fillStyle=INK;g.font='800 14px Pretendard,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.tm,0,0);g.restore()}arm(-1,al);arm(1,ar);
  g.save();g.translate(0,-55);g.rotate((o.tilt||0)*t);g.translate(0,55);
  g.fillStyle=sk;for(const m of[-1,1]){g.beginPath();g.moveTo(m*19,-79);g.lineTo(m*33,-81);g.quadraticCurveTo(m*29,-69,m*19,-66);g.fill()}
  g.beginPath();g.moveTo(-22,-89);g.lineTo(22,-89);g.lineTo(22,-70);g.quadraticCurveTo(22,-54,7,-54);g.lineTo(-7,-54);g.quadraticCurveTo(-22,-54,-22,-70);g.fill();
  const E2=2*t;for(const m of[-1,1]){const X=E2+m*8.5;if(o.blink||f==='laugh'||o.wink&&m>0)line(2.6,INK,X-3.6,-71.5,X,-77.5,X+3.6,-71.5);else dot(X,-73,f==='wow'?3.6:3.1,INK)}
  g.save();g.translate(E2-2,0);g.fillStyle=INK;if(f==='wow'){g.beginPath();g.ellipse(2,-62,3.4,4.3,0,0,7);g.fill()}else if(f==='laugh'){g.beginPath();g.moveTo(-4.5,-66);g.lineTo(8.5,-66);g.bezierCurveTo(8.5,-55,-4.5,-55,-4.5,-66);g.fill()}else if(f==='sad')line(2.6,INK,-2,-60,2,-65,6,-60);else line(2.6,INK,-3.2,-64.5,2,-58.5,7.2,-64.5);g.restore();
  // 모자: 한 덩어리로 접힌 고깔. 꺾인 모서리와 방울만 늦게 따라온다
  const hx=(-34-6*Math.sin(o.hat||0))*t,hy=-98+mid(-9,9,o.hup||0),qx=-6*Math.sin(o.hat||0)*.45,F=(a,b)=>a+(b-a)*t,qy=(hy+98)*.5;
  g.beginPath();g.moveTo(-23,-87);g.lineTo(F(-2.5,-1),-125.5);g.lineTo(F(2.5,4),-124);g.lineTo(24,-87);dye();g.beginPath();g.moveTo(-23,-87);g.lineTo(F(-11,-15),-108);g.lineTo(F(-7,-26+qx),-105+qy);g.lineTo(hx+2,hy);g.lineTo(hx-2,hy-3);g.lineTo(F(-6,-31+qx),-111+qy);g.quadraticCurveTo(F(-6,-30+qx),-114+qy,F(-5,-27+qx),-115+qy);g.lineTo(F(-2.5,-1),-125.5);g.quadraticCurveTo(2*t,-126.5,F(2.5,4),-124);g.lineTo(24,-87);g.closePath();dye();
  g.fillStyle=CREAM;g.beginPath();g.moveTo(-24,-90);g.quadraticCurveTo(0,-100,24,-90);g.bezierCurveTo(30,-87,28,-80,23,-82);g.quadraticCurveTo(0,-90,-23,-82);g.bezierCurveTo(-28,-80,-30,-87,-24,-90);g.fill();dot(hx,hy,6.8,CREAM);
  g.restore();g.restore()}
/* 요정 배우들. 이름표(id)마다 자세를 기억해 두고 팔·고개·높이를 부드럽게 이어 그린다. 어떤 장면이 자세를 갑자기 바꿔도 튀지 않는다.
   모자 끝은 용수철에 매달린 것처럼 몸의 빠르기를 늦게 따라가고, 몸이 멈추면 함께 멈춘다 */
const SOFT={al:.4,ar:.4,lean:0,tilt:0,up:0,sq:0,amp:0};
const troupe=()=>{const S={};let n=0;return{tick(){n++},draw(id,g,x,y,k,d,o,dt){let s=S[id];const fresh=!s||s.n<n-1||!dt;if(fresh)s=S[id]={hat:0,hv:0,hup:0,uv:0,x,y:y-(o.up||0)};s.n=n;
  for(const p in SOFT){const t=o[p]??SOFT[p];s[p]=fresh?t:s[p]+(t-s[p])*Math.min(1,dt*(p[0]==="a"?9:13))}
  const Y=y-s.up-(o.bob||0);if(dt){const vx=(x-s.x)/dt*d,vy=(Y-s.y)/dt,h=Math.min(dt,.034);s.hv+=((mid(-1.3,1.3,vx/120)-s.hat)*80-8*s.hv)*h;s.hat+=s.hv*h;s.uv+=((mid(-9,9,-vy*.035)-s.hup)*90-9*s.uv)*h;s.hup+=s.uv*h}s.x=x;s.y=Y;
  const q={...o,hat:s.hat,hup:s.hup};for(const p in SOFT)q[p]=s[p];q.up=s.up+(o.bob||0);elf(g,x,y,k,d,q);return q}}};
const BG=(()=>{let cv,g,W=0,last=0,beat=0,e=.8,te=.8,up=0,raf=0,tick=0,fdt=0,now_='ready',id='',qi=0;const sp={},glow=[],R=(a,b)=>a+Math.random()*(b-a),rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],to=(a,b,r)=>a+(b-a)*Math.min(1,fdt*r),ease=u=>{u=mid(0,1,u);return u*u*(3-2*u)};
  // 단계별 구성: 옆 장식, 큰 장식, 전구 줄, 아래에서 노는 줄, 글 둘레를 도는 줄, 빠르기
  const M={lobby:[1,0,1,0,0,1],guide:[1,0,1,1,0,.9],ready:[1,1,1,1,0,1],question:[0,0,1,0,1,1],answer:[0,0,1,1,0,.9],reveal:[1,0,1,1,0,.95],score:[1,0,1,1,0,1.1],rank:[1,0,1,1,0,1.2],final:[1,0,1,1,0,1.6],wall:[0,0,1,1,0,.8]};
  const w=[1,1,1,1,0],tw=[1,1,1,1,0],E=troupe(),cast=(name,x,y,k,d,o)=>E.draw(name,g,x,y,k,d,o,fdt);
  // 매달린 것: [x, 줄 길이, 크기, 그림(-1은 그네 타는 요정), 색, 시작 화면에만]. 요정 그네 아래에는 장식이 하나 더 달린다
  const hang=[[50,256,68,0,0],[102,72,.76,-1,2,0,6,4,150],[1862,290,68,5,3],[1818,94,.76,-1,4,0,3,0,130],[238,62,98,3,0,1],[338,44,60,2,4,1],[448,48,.7,-1,1,1],[1474,40,66,5,4,1],[1582,50,92,7,2,1],[1694,40,74,0,3,1]].map((a,i)=>({a,f:a[2]===68?.4:a[2]===.76?.75:1,an:0,v:0,ph:i*1.7,q:mid(3.2,8,900/(a[1]+110))}));
  let gust=0,blow=0; // 바람: 하나의 바람이 왼쪽에서 오른쪽으로 훑고 지나가며 모두를 같은 방향으로 민다
  // 질문 화면의 글자 자리. 둘레를 도는 장식이 글자에서 40px 안으로 들어오면 작아져 사라진다
  let words=[],wordT=0;const clear=(x,y,r)=>{let d=999;for(const b of words)d=Math.min(d,Math.hypot(Math.max(b.x-x,0,x-b.x-b.w),Math.max(b.y-y,0,y-b.y-b.h)));return ease((d-r-40)/60)};
  const G0=1066,team=i=>(qi*8+i)%N+1; // 바닥에 나오는 여덟 조는 문제마다 바뀐다
  /* 입장 화면: 들어온 조의 요정이 무대를 돌아다니며 자기 조 구호를 외친다. 앞(아래)에 있을수록 크게 그린다 */
  const folk=[],TOP=790;let says=[],sayT=0,cry={},stillN=0,stillT=0; // TOP: 돌아다니는 자리의 위쪽 끝. 맨 위 요정의 말풍선이 조 이름표 줄을 가리지 않는 높이다
  function guests(on,words={}){cry=words;if(now_!=='lobby')return;
    for(const n of on)if(!folk.some(m=>m.n===n)){const s=n%2?1:-1;folk.push({n,x:s>0?-90:2010,y:R(TOP+10,1020),tx:R(200,1720),ty:R(TOP+10,1020),d:s,f:s,v:0,vx:0,vy:0,ph:0,gait:0,roll:0,k:1,cool:9,age:0,wait:0,last:0,w:''});popS=s;popT=Math.min(popT,.25)}
    for(const m of folk){const w=words[m.n]||'';if(w!==m.w){m.w=w;m.due=!!w;if(w)sayT=0}}
    // 움직임을 줄인 화면: 요정은 세 줄로 서 있고, 구호는 줄마다 한 조씩 3.6초에 한 번 바꿔 보여 준다
    if(still()){folk.forEach((m,i)=>{const r=Math.floor(i/5);m.x=150+(i%5)*370+(r%2)*185;m.y=TOP+20+r*110;m.k=1.2+(m.y-690)/355*.5});paint();stillT=stillT||setInterval(()=>{if(still()&&now_==='lobby'){stillN++;paint()}},3600)}}
  function roam(dt){sayT-=dt;says=says.filter(s=>(s.t+=dt)<s.len&&s.m.w);
    if(sayT<=0&&says.length<5){const m=folk.filter(m=>m.w&&!m.st&&!m.aimed&&m.x>60&&m.x<1860&&!says.some(s=>s.m===m||Math.abs(s.m.x-m.x)<440&&Math.abs(s.m.y-m.y)<260)).sort((a,b)=>(b.due?1:0)-(a.due?1:0)||a.last-b.last)[0];if(m){says.push({m,t:0,len:3.4});m.due=false;m.last=tick+.01;sayT=.35}}antics(dt);
    for(const m of folk){m.cool+=dt;m.age+=dt;m.wait-=dt;const talk=says.some(s=>s.m===m),dx=m.tx-m.x,dy=m.ty-m.y,D=Math.hypot(dx,dy);let ax=0,ay=0;
      if(D<26||m.age>12){let far=-1;for(let i=0;i<4;i++){const x=R(130,1790),y=R(TOP+10,1035),q=Math.min(...folk.map(o=>o===m?9999:Math.hypot(o.x-x,(o.y-y)*2)+Math.hypot(o.tx-x,(o.ty-y)*2)));if(q>far){far=q;m.tx=x;m.ty=y}}m.age=0;m.wait=R(.4,2)} // 갈 곳은 네 군데를 짚어 보고 가장 한적한 데로 정한다(한데 뭉치지 않게)
      if(m.st==='charge'){const b=m.foe,ex=b.x-m.x,ey=b.y-m.y,q=Math.hypot(ex,ey)||1;ax=ex/q*290;ay=ey/q*200;if(Math.abs(ex)<60*m.k&&Math.abs(ey)<40)bump(m,b)}
      else if(m.st)ax=ay=0;else if(!talk&&m.wait<=0){const V=m.x<60||m.x>1860?190:105;ax=dx/D*V;ay=dy/D*V*.6}
      if(!talk)for(const o of folk)if(o!==m&&!(m.st==='charge'&&m.foe===o)&&!(o.st==='charge'&&o.foe===m)&&m.st!=='down'){const ex=m.x-o.x,ey=(m.y-o.y)*2,q=Math.hypot(ex,ey)||1;if(q<205){const z=(205-q)/205*140;ax+=ex/q*z;ay+=ey/q*z*.5}}
      const h=Math.min(1,dt*4);m.vx+=(ax-m.vx)*h;m.vy+=(ay-m.vy)*h;m.x+=m.vx*dt;if(m.st)m.x=mid(70,1850,m.x);m.y=mid(TOP,1040,m.y+m.vy*dt);const S=Math.hypot(m.vx,m.vy);m.v=S<12?0:S;if((!m.st||m.st==='charge')&&Math.abs(m.vx)>22&&Math.sign(m.vx)!==m.d&&m.cool>.8){m.d=Math.sign(m.vx);m.cool=0}m.k=1.2+(m.y-690)/355*.5;gaits(m,dt)}}
  /* 입장 화면의 장난: 눈을 뭉쳐 던지고(맞으면 눈이 터지며 비틀거리거나 벌렁 넘어졌다가 일어나 되받아 던진다. 가끔은 납작 엎드려 피한다),
     달려가 밀치고(가끔은 상대가 폴짝 피해서 민 쪽이 엎어진다), 약을 올린다. 돌아다니다 눈에 띈 상대에게 우발적으로 벌어지며 한 번에 두 건쯤만.
     구호를 외치는 요정은 건드리지 않고, 표적이 된 요정은 구호를 미룬다. 눈·폭죽 조각은 66개, 떨어지는 색종이는 56개를 넘지 않는다 */
  const balls=[],bits=[],conf=[];let fightT=3.5,popT=1.5,popS=1,gala=0,sun=0;
  const idle=m=>!m.st&&!m.aimed&&m.x>100&&m.x<1820&&!says.some(s=>s.m===m),pose=(m,st,len,foe)=>{m.st=st;m.sT=0;m.sL=len;if(foe)m.foe=foe},look=(m,o)=>{const s=Math.sign(o.x-m.x)||1;if(s!==m.d){m.d=s;m.cool=0}};
  // 조각을 뿌린다. snow면 눈가루, 아니면 색종이(vx·vy 쪽으로 쏘아 올린다)
  const puff=(x,y,n,snow,vx=0,vy=0)=>{for(let i=0;i<n&&bits.length<66;i++){const a=R(0,6.28),v=snow?R(50,250):R(40,330);bits.push({x,y,vx:vx*R(.45,1.1)+Math.cos(a)*v,vy:vy*R(.6,1.1)+Math.sin(a)*v-(snow?110:0),t:0,len:snow?R(.45,.85):R(1.9,2.9),r:snow?R(3,8):R(9,15),c:snow?-1:rnd(5),ph:R(0,6)})}};
  const lob=(a,b,n)=>{look(a,b);pose(a,'throw',1.35,b);a.shot=0;a.chain=n;b.aimed=1};
  // 밀치기가 닿았다. 열에 셋은 상대가 폴짝 뛰어 피하고 민 쪽이 제풀에 엎어진다
  function bump(a,b){const sd=Math.sign(b.x-a.x)||a.d;b.aimed=0;if(Math.random()<.3){pose(b,'jump',.8,a);a.sd=sd;pose(a,'down',2.3,b);a.vx=sd*300;a.chain=1}else{b.sd=sd;pose(b,'down',2.5,a);b.vx=sd*290;b.chain=1;pose(a,'tease',1.5,b);puff(b.x,b.y-18,5,1)}}
  function antics(dt){
    for(const m of folk){if(!m.st)continue;m.sT+=dt;const b=m.foe;
      if(m.st==='throw'&&!m.shot&&m.sT>.85){m.shot=1;balls.push({a:m,b,x0:m.hx??m.x+m.d*30*m.k,y0:m.hy??m.y-95*m.k,t:0,len:mid(.45,.95,Math.hypot(b.x-m.x,b.y-m.y)/800),duck:Math.random()<.24,n:m.chain})}
      if(m.sT<m.sL)continue;const was=m.st;m.st=null;m.age=99;
      if(was==='charge')b.aimed=0;else if(was==='duck')pose(m,'tease',1.2,b);
      else{const me=was==='tease'&&m.prov?b:was==='down'||was==='reel'?m:null,f=me===m?b:m;m.prov=0; // 당한 쪽이 되받아 던진다(세 번까지 주고받는다)
        if(me&&(me.chain||0)<3&&Math.random()<.68&&folk.includes(f)&&folk.includes(me)&&!f.aimed&&(!f.st||f.st==='tease')&&!me.st&&!me.aimed&&!says.some(s=>s.m===f||s.m===me))lob(me,f,(me.chain||0)+1)}}
    for(let i=balls.length;i--;){const s=balls[i],b=s.b,u=(s.t+=dt)/s.len,h=70+s.len*110;s.x=s.x0+(b.x-s.x0)*u;s.y=s.y0+(b.y-74*b.k-s.y0)*u-4*h*u*(1-u);s.g=s.a.y+(b.y-s.a.y)*Math.min(1,u);
      if(s.duck&&!s.dk&&u>.5){s.dk=1;if(b.st)s.duck=0;else{look(b,s.a);pose(b,'duck',1.15,s.a)}}
      if(u>=1&&!s.duck){const sd=Math.sign(b.x-s.a.x)||1;puff(s.x,s.y,11,1,sd*90);b.aimed=0;b.sd=sd;b.chain=s.n;if(Math.random()<.45){pose(b,'down',2.5,s.a);b.vx=sd*230}else{pose(b,'reel',1.15,s.a);b.vx=sd*130}if(!s.a.st||s.a.st==='throw')pose(s.a,'tease',1.5,b);balls.splice(i,1)}
      else if(u>=1.32||s.y>s.g){puff(s.x,Math.min(s.y,s.g),6,1);b.aimed=0;if(!s.a.st||s.a.st==='throw')pose(s.a,'oops',.9,b);balls.splice(i,1)}}
    fightT-=dt;if(fightT<=0){fightT=R(.9,2.1)+Math.max(0,6-folk.length)*.6;const c=folk.filter(idle);
      if(c.length>1&&folk.filter(m=>m.st&&m.st!=='tease'&&m.st!=='oops').length<4){const a=pick(c),o=c.filter(b=>b!==a).map(b=>[b,Math.hypot(b.x-a.x,(b.y-a.y)*2)]).sort((p,q)=>p[1]-q[1]),nr=o[0][0],r=Math.random(),far=o.filter(p=>p[1]>260&&p[1]<1000).slice(0,4);
        if(o[0][1]<340&&r<.38){look(a,nr);pose(a,'charge',1.7,nr);nr.aimed=1}else if(r<.86&&far.length)lob(a,pick(far)[0],0);else{look(a,nr);pose(a,'tease',1.5,nr);a.prov=1;nr.chain=0}}}}
  function flakes(dt){gala=to(gala,now_==='lobby'?1:0,3);if(gala<.01){bits.length=0;return}sun+=dt*.11*gala;
    if(!conf.length)for(let i=0;i<56;i++)conf.push({x:R(0,1920),y:R(-200,1080),v:R(70,150),ph:R(0,6),w:R(1.6,3.4),c:i%5,s:R(14,24),a:R(0,6),o:i%4});
    for(const p of conf){p.y+=p.v*dt;p.ph+=p.w*dt;p.x+=Math.sin(p.ph)*46*dt;p.a+=p.w*.5*dt;if(p.y>1100){p.y=-24;p.x=R(0,1920)}}
    for(let i=bits.length;i--;){const p=bits[i];if((p.t+=dt)>p.len){bits.splice(i,1);continue}if(p.c<0)p.vy+=900*dt;else{p.vx*=Math.exp(-dt*1.6);p.vy=Math.min(p.vy+760*dt,150);p.ph+=dt*7}p.x+=p.vx*dt;p.y+=p.vy*dt}
    // 폭죽: 새 조가 들어오거나 몇 초에 한 번, 아래 구석에서 색종이를 쏘아 올린다
    if(now_==='lobby'&&(popT-=dt)<0){popT=R(3.2,5.5);puff(popS>0?30:1890,1010,20,0,popS*620,-1150);popS=-popS}}
  const paper=(p,al)=>{g.globalAlpha=al;g.fillStyle=PAL[p.c];const c=Math.cos(p.a??p.ph),s=Math.sin(p.a??p.ph),f=Math.cos(p.ph*1.7),z=p.s??p.r;g.setTransform(K*c,K*s,-K*s*f,K*c*f,K*p.x,K*p.y);if(p.o===3){g.beginPath();g.arc(0,0,z*.42,0,7);g.fill()}else g.fillRect(-z/2,-z*.3,z,z*.6)};
  const snowball=(x,y,r)=>{g.fillStyle='#cfe9f7';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-r*.18,y-r*.2,r*.78,0,7);g.fill()};
  let K=1;
  const font=()=>getComputedStyle(document.body).getPropertyValue('--disp')||'Pretendard,sans-serif';
  // 말풍선. (x,y)는 꼬리 끝. side가 있으면 그쪽 옆으로 펼친다. 글이 480px를 넘으면 가운데에 가까운 띄어쓰기(없으면 글자 수의 절반)에서 두 줄로 나누고, 화면 밖으로 나가지 않게 옆으로 민다
  function bubble(x,y,t,n,u,z=42,side=0){if(u<.02)return;g.save();g.font=`800 ${z}px ${font()}`;let L=[t];if(g.measureText(t).width>480){const c=[...t],hf=c.length/2,k=c.map((s,i)=>s===' '?i:0).filter(Boolean).sort((a,b)=>Math.abs(a-hf)-Math.abs(b-hf))[0]??Math.ceil(hf);L=[c.slice(0,k).join(''),c.slice(k).join('').trim()]}
    const w=Math.max(...L.map(s=>g.measureText(s).width))+z*1.3,h=z*(.7+1.15*L.length),X=mid(w/2+16,1904-w/2,x+(side?side*(w/2-14):0))-x;g.translate(x,y);g.scale(u,u);g.lineJoin='round';g.lineWidth=12;g.strokeStyle=PAL[teamC(n)];g.fillStyle=CREAM;
    g.beginPath();g.roundRect(X-w/2,-h-20,w,h,h*.42);g.moveTo(-13,-22);g.lineTo(0,0);g.lineTo(13,-22);g.stroke();g.beginPath();g.roundRect(X-w/2,-h-20,w,h,h*.42);g.fill();g.beginPath();g.moveTo(-13,-24);g.lineTo(0,0);g.lineTo(13,-24);g.fill();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';L.forEach((s,i)=>g.fillText(s,X,-h-18+z*(.925+1.15*i)));g.restore()}
  const popU=(t,len)=>ease(t*5)*(1-ease((t-len+.25)*4));
  function lobby(T){for(const m of[...folk].sort((a,b)=>a.y-b.y)){const s=Math.sin(m.ph),say=says.find(s=>s.m===m),f=Math.sin(m.f*Math.PI/2),q=(T*1.9+m.n*.3)%1,o={id:'folk'+m.n,tm:m.n,sk:m.n%4,run:m.ph,amp:m.gait,al:.55+s*m.gait*.9,ar:.55-s*m.gait*.9,bob:-(1-Math.cos(m.gait*s))*22*m.k,blink:blink(T,m.n),lean:m.v?.04:0};
      if(say)Object.assign(o,{al:2.6+Math.sin(T*9)*.3,ar:2.6-Math.sin(T*9)*.3,up:4*20*q*(1-q),face:'laugh',lean:0});
      if(m.st){const a=m.sT,u=a/m.sL,st=m.st;o.blink=0;
        if(st==='throw')Object.assign(o,a<.5?{sq:.1,al:.15,ar:.15,lean:.3}:a<.85?{al:.9,ar:3,lean:-.16,face:'wow'}:{al:.5,ar:.7,lean:.22,face:'laugh'},{amp:0,bob:0});
        else if(st==='charge')Object.assign(o,{al:1.5,ar:1.5,lean:.24,face:'laugh'});
        else if(st==='reel')Object.assign(o,{lean:Math.sin(a*12)*.3*(1-u),al:1.9+Math.sin(a*14)*.7,ar:1.9-Math.sin(a*14)*.7,face:'wow',amp:.3,run:a*9,bob:0});
        else if(st==='down'){const p=a<.35?(a/.35)**2:1-ease((a-m.sL+1)/.55),z=a-m.sL+.45;Object.assign(o,{lean:1.42*p*(m.sd||1)*m.d,up:p*19*m.k+(z>0?Math.abs(Math.sin(z*7))*12:0),al:z>0?2.5:.6+p*1.6,ar:z>0?2.5:.6+p*1.6,tilt:z>0?Math.sin(z*26)*.14:0,face:p>.5?'wow':'smile',blink:p>.9,amp:p*.35,run:1.5,bob:0})}
        else if(st==='duck')Object.assign(o,u<.6?{sq:.22,al:.3,ar:.3,face:'wow'}:{al:2.4,ar:2.4,face:'laugh',wink:1},{amp:0,bob:0});
        else if(st==='jump')Object.assign(o,{up:4*95*m.k*u*(1-u),al:2.8,ar:2.8,face:'laugh',amp:.5,run:1.5,bob:0});
        else if(st==='tease'){const q=(a*2.2)%1;Object.assign(o,{up:4*16*q*(1-q),al:2.9+Math.sin(a*16)*.35,ar:2.9-Math.sin(a*16)*.35,lean:Math.sin(a*11)*.1,tilt:Math.sin(a*11)*.12,face:'laugh',wink:a%.8<.4,amp:0,bob:0})}
        else Object.assign(o,{al:.7,ar:1.6,tilt:-.14,face:'wow',amp:0,bob:0})}
      shade(m.x,m.y+1,28*m.k*(m.st==='down'?1.4:1),o.up);const r=cast('folk'+m.n,m.x,m.y,m.k,f,o);m.top=m.y-r.up-134*m.k;
      if(m.st==='throw'&&!m.shot){const h=palm(m.x,m.y,m.k,f,r,1);m.hx=h[0];m.hy=h[1]-7*m.k;if(m.sT>.25)snowball(m.hx,m.hy,8.5*m.k*ease((m.sT-.25)*5))}
      // 맞거나 넘어지면 머리 위에 별이 돈다
      if(m.st==='reel'||m.st==='down'&&r.lean*r.lean>.5){const dn=m.st==='down',cx=m.x+(dn?(m.sd||1)*92*m.k:0),cy=dn?m.y-52*m.k:m.top+8;for(let i=0;i<3;i++){const a=T*7+i*2.09;pic('spark',cx+Math.cos(a)*30*m.k,cy+Math.sin(a)*9*m.k,(22+6*Math.sin(a))*m.k,a)}}}
    for(const s of balls){g.fillStyle='rgba(3,20,13,.22)';g.beginPath();g.ellipse(s.x,s.g,11,3.5,0,0,7);g.fill();snowball(s.x,s.y,10.5*(1.2+(s.g-690)/355*.5)/1.45)}
    for(const p of bits)if(p.c<0){g.globalAlpha=1-ease((p.t/p.len-.5)*2);g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,p.r*(1-.4*p.t/p.len),0,7);g.fill()}g.globalAlpha=1;
    for(const s of says)bubble(s.m.x,s.m.top,s.m.w,s.m.n,popU(s.t,s.len));
    if(still())for(let r=0;r<3;r++){const c=folk.filter((m,i)=>m.w&&(i/5|0)===r),m=c[(stillN+r*2)%c.length];if(m)bubble(m.x,m.top,m.w,m.n,1,34)}}
  /* 바닥의 요정들. 왼쪽부터 선 차례가 바뀌지 않으므로 서로 겹치거나 밀치지 않는다.
     앞이 막히면 속도를 줄여 서고, 손을 흔든 뒤 천천히 돌아선다. 한 번 돌아서면 2.4초 안에는 다시 돌지 않는다 */
  const REST=2.4,crew=['roll','star','star','juggle','gift','walk','sneak','walk'].map((job,i)=>({job,i,c:(i*2+1)%5,sk:i%4,k:.8+.05*(i%3),o:(i*3)%8,p:(i+3)%5,sp:job==='sneak'?34:R(48,66),x:0,v:0,d:1,f:1,act:'go',t:1,cool:9,age:0,ph:0,gait:0,roll:0}));
  let lay='',want='floor',holder=1,toss=1,party=0,held=1,fall=-1,wave=-1,chat=0,hurry=0,hush=0,phase='',prog=0;const live=()=>lay==='ready'?5:8,span=()=>lay==='ready'?[450,1470]:[-80,2000];
  function setup(){lay=want;const n=live(),[a,b]=span();holder=1;toss=1;for(let i=0;i<n;i++){const m=crew[i];m.x=a+(i+.5)*(b-a)/n;m.d=m.f=i%3===2?-1:1;m.v=0;m.act='go';m.t=R(1.5,5);m.cool=R(1,4);m.say=null}crew[1].d=crew[1].f=crew[2].d=crew[2].f=-1;crew[2].x=crew[1].x+150}
  const act=(m,a,t)=>{m.act=a;m.t=t;m.age=0},turn=m=>{if(m.act==='turn'||m.cool<REST)return false;m.to=-m.d;act(m,'turn',9);return true};
  const busy=()=>party>0||fall>=0||wave>=0||!!prep;
  // 다 같이 넘어지기 전에 먼저 간격을 150px 넘게 벌린다. 벌어지면 왼쪽부터 같은 쪽으로 차례로 넘어진다
  let prep=null;function spread(){const n=live(),t=crew.slice(0,n).map(m=>mid(150,1770,m.x)),G=157;for(let i=1;i<n;i++)t[i]=Math.max(t[i],t[i-1]+G);t[n-1]=Math.min(t[n-1],1770);for(let i=n-2;i>=0;i--)t[i]=Math.min(t[i],t[i+1]-G);prep={t:0,to:t};crew.slice(0,n).forEach((m,i)=>{const D=t[i]-m.x;act(m,'spread',99);if(Math.abs(D)>14&&Math.sign(D)!==m.d&&m.cool>REST){m.d=Math.sign(D);m.cool=0}})}
  function part(dt){let ok=true;prep.t+=dt;prep.to.forEach((x,i)=>{const m=crew[i],D=x-m.x;m.cool+=dt;m.age+=dt;m.v+=mid(-420*dt,420*dt,mid(-190,190,D*3.2)-m.v);m.x+=m.v*dt;if(Math.abs(D)>3||Math.abs(m.v)>9||m.f!==m.d)ok=false;gaits(m,dt)});if(ok||prep.t>4){prep=null;fall=0;crew.forEach(m=>{m.v=0;act(m,'go',R(3,6))})}}
  function walk(dt){const n=live(),[lo,hi]=span(),need=i=>({roll:40,gift:14}[crew[i].job]||0);
    for(let i=0;i<n;i++){const m=crew[i],duo=m.job==='star',mate=duo?crew[3-i]:null;m.t-=dt;m.cool+=dt;m.age+=dt;
      let V=0;const j=i+m.d,wall=m.d>0?hi-m.x:m.x-lo,o=j>=0&&j<n?crew[j]:null,gap=o?Math.abs(o.x-m.x)-(duo&&o===mate?104:116+need(i)+(o.d!==m.d?need(j):0)):9999,room=Math.min(gap,wall);
      if(m.act==='turn'){if(Math.abs(m.v)<5){m.d=m.to;m.act='face';m.cool=0}}
      else if(m.act==='face'){if(m.f===m.d)act(m,'go',R(3,6))}
      else if(!busy()){
        if(m.act==='go'||m.act==='dash')V=m.act==='dash'?150:m.sp*(1+.9*hurry);
        if(m.goal!=null){const D=m.goal-m.x;if(Math.abs(D)<26||m.age>9){m.goal=null;act(m,'root',m.hold||4)}else if(Math.sign(D)!==m.d)turn(m);else V=110}
        else if(V&&room<16&&!(duo&&o===mate)){if(duo&&holder!==i)V=0;else if(m.cool>REST){if(duo)swap(m,mate);else{if(m.act!=='greet'&&o&&gap<=wall)act(m,'greet',1.5);else turn(m)}}}
        if(m.act==='greet'&&m.t<0)turn(m)||act(m,'go',2);
        else if(m.t<0&&m.act!=='turn'&&m.act!=='greet'){if(duo){if(holder===i){const a=m.act==='dash'?'go':'dash';act(m,a,a==='dash'?R(1.6,3):R(2,4));act(mate,a,99)}}
          else if(m.act!=='go')act(m,'go',R(3,6.5));else if(hurry>.5)turn(m)||act(m,'go',R(1.5,3));else{const a=pick(['hop','wave','look',...(/walk|sneak/.test(m.job)?['flip']:['hop']),'turn']);if(a==='turn')turn(m)||act(m,'look',1.6);else act(m,a,a==='flip'?1.05:R(1.4,2.4))}}}
      V=Math.min(V,Math.max(0,room*1.5));const a=V*m.d-m.v;m.v+=mid(-1,1,a/(300*dt))*300*dt;m.x+=m.v*dt*(.75+.25*Math.min(1.4,e));
      gaits(m,dt)}
    toss=Math.min(1,toss+dt/.6)}
  function gaits(m,dt){m.f=m.f<m.d?Math.min(m.d,m.f+dt*4.6):Math.max(m.d,m.f-dt*4.6);const s=Math.abs(m.v);m.gait=to(m.gait||0,s<3?0:Math.min(.86,.3+s/190),9);if(s>2)m.ph+=s*dt*Math.PI/(44*Math.sin(Math.max(.3,m.gait))*m.k);m.roll+=m.v*dt/36}
  // 별 쫓기: 막다른 곳에 닿으면 쫓던 요정에게 별을 던져 주고, 이번에는 반대쪽으로 쫓아간다
  function swap(a,b){if(a.cool<REST||b.cool<REST)return;holder=b.i;toss=0;for(const m of[a,b]){m.to=-m.d;act(m,'turn',9)}}
  // 전구 줄: 늘어진 줄 다섯 칸에 전구를 같은 간격으로 단다
  const wire=x=>{const u=(x%384+384)%384/384;return 14+4*u*(1-u)*54},bulbs=[...Array(31)].map((_,i)=>({x:32+i*62,c:i%5}));
  function sprites(){const add=(key,svg,z=200)=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=z;c.getContext('2d').drawImage(im,0,0,z,z);sp[key]=c;if(still())paint()};im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${z}" height="${z}" viewBox="0 0 100 100">${svg}</svg>`)};
    for(let k=0;k<8;k++)for(let p=0;p<5;p++)add(k*5+p,ornSvg(k,p));for(const k in ICON)add(k,ICON[k],k==='scoot'?360:200);
    PAL.forEach((c,i)=>{const o=document.createElement('canvas');o.width=o.height=120;const x=o.getContext('2d'),r=x.createRadialGradient(60,60,4,60,60,60);r.addColorStop(0,c+'b0');r.addColorStop(.35,c+'40');r.addColorStop(1,c+'00');x.fillStyle=r;x.fillRect(0,0,120,120);glow[i]=o})}
  const still=()=>document.body.classList.contains('still');
  const pic=(key,x,y,s,a=0,sx=1,sy=1)=>{const i=sp[key];if(!i||s<1)return;g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);g.drawImage(i,-s/2,-s/2,s,s);g.restore()},put=(k,p,...r)=>pic((k%8)*5+p%5,...r);
  const shade=(x,y,r,h=0)=>{g.fillStyle='rgba(3,20,13,.34)';g.beginPath();g.ellipse(x,y,r*(1-Math.min(.5,h/140)),r*.2,0,0,7);g.fill()};
  const palm=(x,y,k,d,q,m)=>{const[hx,hy]=hand(m,m>0?q.ar:q.al),c=Math.cos(q.lean),s=Math.sin(q.lean);return[x+d*k*(hx*c-hy*s),y-q.up+k*(hx*s+hy*c)]}; // 화면에서 손이 있는 곳
  // 저글링. 물건은 한 손에서 다른 손으로 모자 위를 넘어가고, 서로 겹치지 않게 같은 간격으로 뒤따른다
  const juggle=(x,y,k,list,sz,T,v=2.1)=>list.forEach((it,j)=>{const u=(T*v/Math.PI+j/list.length)%1,a=u*Math.PI,z=sz*ease(u*9)*ease((1-u)*9),X=x+41*k*Math.cos(a),Y=y-64*k-92*k*Math.sin(a),r=u-.5;typeof it==='string'?pic(it,X,Y,z,-r*.8):put(it[0],it[1],X,Y,z,-r*5)});
  const blink=(T,i)=>(T*1.1+i*1.37)%3.1<.12;
  /* ── 깨알 장면 ── 한 번에 하나씩, 끝나면 몇 초 쉬고 다음 장면. stage.html이 BG.hook으로 글자 조각의 위치를 알려 준다 */
  let gag=null,rest=3,turnNo=0,rode=-1,dead=null,tops=[],topT=0,bound=null,bx=960,win=-1,winT=0;const hook={};
  const GAG={
   // 전구 하나가 꺼지면 요정이 줄을 타고 내려와 새것으로 갈아 끼운다
   bulb:{len:7.6,start(s){s.i=pick([8,9,14,15,16,21,22]);dead={i:s.i,on:false}},draw(s,t){const b=bulbs[s.i],k=.72,y=wire(b.x)+21,fix=t>3.9;dead.on=fix;dead.t=t;const u=ease((t-1)/1.3)*(1-ease((t-5.9)/1.4)),X=b.x-33,Y=y+46-200*(1-u);if(u<.01)return;const o={id:'bulb',c:(b.c+2)%5,sk:s.i%4,al:2.9,ar:fix?2.5:2.3+Math.sin(t*9)*.16*(t>2.3?1:0),face:fix?'laugh':'smile',lean:Math.sin(t*1.6)*.03,amp:.12,run:t*2};const h=palm(X,Y,k,1,{...o,up:0},-1);g.strokeStyle='rgba(255,246,227,.75)';g.lineWidth=3;g.beginPath();g.moveTo(h[0],-10);g.lineTo(h[0],h[1]+16);g.stroke();cast('bulb',X,Y,k,1,o);if(fix&&t<4.9){const z=(t-3.9);pic('spark',b.x+20,y+6,46*Math.sin(Math.PI*Math.min(1,z)),z)}},end(){dead=null}},
   // 제목 글자 뒤에서 나와 톡 건드리면 그 글자만 출렁인다
   tile:{len:4.6,ok:()=>hook.tiles?.().length,start(s){const a=hook.tiles();s.n=turnNo%2?a.length-1:0;s.r=a[s.n];s.c=(s.n*3+turnNo+2)%5},draw(s,t){const u=ease(t/.8)*(1-ease((t-3.6)/.8)),k=.86,side=s.n?-1:1,hit=t>1.5&&t<2,X=s.r.x+side*18,Y=s.r.y-s.r.h/2+10+112*(1-u);if(t>1.62&&!s.hit){s.hit=1;hook.poke?.(s.n)}cast('tile',X,Y,k,side,{id:'tile',c:s.c,sk:turnNo%4,al:1.4,ar:hit?.6:t<1.5?2.8:2.3,tilt:hit?.16:0,face:t>1.7?'laugh':'smile',wink:t<1.3})}},
   // 부릉 배달 요정: 문제마다 한 번, 선물을 실은 스쿠터가 바닥을 가로지른다
   ride:{len:7.2,start(s){s.d=qi%2?-1:1;s.p=qi%5},draw(s,t){const u=t/7.2,X=s.d>0?-150+2220*u:2070-2220*u,d=s.d,S=158,Y=1074,b=Math.abs(Math.sin(t*9))*1.6,k=.76,px=x=>X+d*(x-46)*S/100,py=y=>Y-(93-y)*S/100-b;s.x=X;
     for(let i=0;i<3;i++){const z=(t*1.5+i/3)%1;g.globalAlpha=.5*(1-z);g.fillStyle=CREAM;g.beginPath();g.arc(px(2)-d*z*54,Y-12-z*16,5+z*9,0,7);g.fill()}g.globalAlpha=1;
     shade(px(50),Y,80);put(4,s.p,px(20),py(10),42,Math.sin(t*5)*.03);
     cast('ride',px(46),py(66),k,d,{id:'ride',c:0,sk:(qi+1)%4,al:1.3,ar:1.45,lean:.05,face:'laugh',wink:t%2>1.5});pic('scoot',px(50),py(50),S,0,d,1);const h=[px(46)+d*31*k,py(66)-40*k];g.fillStyle=SKIN[(qi+1)%4];g.beginPath();g.arc(h[0],h[1],4.5,0,7);g.fill();
     for(const m of crew)if(!m.saw&&Math.abs(m.x-X)<190&&(m.act==='go'||m.act==='look')&&m.job!=='star'){m.saw=1;act(m,'wave',1.8)}},end(){crew.forEach(m=>m.saw=0)}}};
  function play(n){const G=GAG[n];if(!G||gag||G.ok&&!G.ok())return false;gag={n,t:0,s:{}};turnNo++;G.start(gag.s);return true}
  function gags(dt){if(gag){gag.t+=dt;if(gag.t>GAG[gag.n].len){GAG[gag.n].end?.();gag=null;rest=R(3.5,6)}return}rest-=dt;if(rest>0||busy()||hush>0)return;
    if(now_==='ready')play(turnNo%2?'bulb':'tile')||play('bulb');else if(rode!==qi&&now_==='rank'&&lay==='floor'&&w[3]>.9&&chat<.05){rode=qi;play('ride')}}
  function stop(){if(gag)GAG[gag.n].end?.();gag=null}
  // 바닥의 한 명을 그린다. 순서는 자세를 정하고, 물건을 손에 맞춰 얹는다
  function one(m,g0,T){const i=m.i,s=Math.sin(m.ph),walkUp=-(1-Math.cos(m.gait*s))*22*m.k,f=Math.sin(m.f*Math.PI/2),o={id:'crew'+i,tm:team(i),sk:m.sk,run:m.ph,amp:m.gait,al:.55+s*m.gait*.9,ar:.55-s*m.gait*.9,bob:walkUp,blink:blink(T,i),lean:Math.abs(m.v)>90?.1:.03*Math.min(1,Math.abs(m.v)/40)};let spin=0;const a=m.age,d=f;
    const jump=(h,per,n=99)=>{const q=a/per;if(q<n){const u=q%1;o.up=4*h*u*(1-u);o.sq=u<.1||u>.92?.06:-.02}};
    if(m.act==='hop'){jump(24,.56,Math.round(m.t/.56+a/.56));o.al=o.ar=2.4;o.face='laugh'}
    else if(m.act==='wave'||m.act==='greet'){o.ar=2.4+Math.sin(a*8)*.45;o.wink=a>.4&&a<.9;o.tilt=.07}
    else if(m.act==='look'){o.tilt=-.12;o.face='wow';o.al=.7;o.ar=1.5}
    else if(m.act==='root'||m.act==='cheer'){jump(m.act==='cheer'?26:12,.6);o.al=2.2+Math.sin(a*7)*.6;o.ar=2.2-Math.sin(a*7)*.6;o.face='laugh'}
    else if(m.act==='flip'){const u=mid(0,1,(a-.12)/.78);spin=ease(u);o.up=200*u*(1-u);o.al=o.ar=2.8;o.face='laugh'}
    if(hurry>.01&&!m.say&&/go|turn|face|look/.test(m.act)){o.al+=(1.75+s*.5-o.al)*hurry;o.ar+=(1.75-s*.5-o.ar)*hurry;o.lean+=.05*hurry;if(hurry>.5)o.face='wow'}
    if(m.job==='roll'){o.al=o.ar=1.25+.06*s;o.lean=.1}
    if(m.job==='star'){const has=holder===i&&toss>.5;if(has){o.ar=2.7;o.al=1;o.face=o.face||'laugh'}else{o.al=o.ar=1.75+s*.12;o.face=m.act==='dash'?'wow':o.face}}
    if(m.job==='gift')o.al=o.ar=1.15;if(m.job==='sneak'&&Math.abs(m.v)>5&&m.act==='go'){o.lean=.16;o.al=o.ar=1.5+s*.1}if(m.job==='juggle'){o.al=1.75+Math.sin(T*2.1*2)*.25;o.ar=1.75-Math.sin(T*2.1*2)*.25}
    if(party>0){const q=(tick*1.7+i*.31)%1;o.up=4*38*q*(1-q);o.sq=q<.08?.06:0;o.al=o.ar=2.7+Math.sin(T*9+i)*.35;o.face=i%2?'laugh':'wow';o.amp=.25;o.run=T*6+i}
    if(wave>=0){const u=(wave-m.x/1920*1.5)/.7,v=u-3.1;for(const z of[u,v])if(z>0&&z<1){o.up=4*38*z*(1-z);o.al=o.ar=3;o.face='laugh'}}
    if(fall>=0){const z=fall-i*.13,p=z<0?0:z<.42?(z/.42)**2:z<1.9?1:1-ease((z-1.9)/.6);o.lean=1.42*p*(m.job==='roll'?-1:m.d);o.up=p*19*m.k+(z>2.7?Math.abs(Math.sin((z-2.7)*5))*14:0);o.al=o.ar=z>2.5?2.5+Math.sin(z*9)*.3:.6+p*1.6;o.face=p>.5?'wow':z>1.9?'laugh':'smile';o.amp=p*.35;o.run=1.5;o.blink=0}
    const X=m.x;shade(X,g0+1,26*m.k*(fall>=0?1.4:1),o.up);let q;
    if(m.job==='roll'){const bx=X+f*(36*m.k+31);shade(bx,g0+1,27);put(m.o,m.p,bx,g0-33,66,m.roll)}
    if(spin){g.save();g.translate(X,g0-o.up-56*m.k);g.rotate((d<0?-1:1)*spin*Math.PI*2);q=cast('crew'+i,0,56*m.k,m.k,d,{...o,up:0});g.restore()}else q=cast('crew'+i,X,g0,m.k,d,o);
    if(m.job==='gift'){const h=palm(X,g0,m.k,d,q,1);put(4,m.p,h[0]-d*2,h[1]-12,44*held,s*.05)}
    if(m.job==='juggle')juggle(X,g0-q.up,m.k,[[0,1],[2,3],[5,0]],22*held,T);
    if(hurry>.01&&!m.say&&/walk|sneak/.test(m.job)&&fall<0&&wave<0)pic('clock',X,g0-q.up-152*m.k,48*ease(hurry),Math.sin(T*6+i)*.16);
    if(m.say){const z=mid(0,1,a*3)*mid(0,1,(m.t)*2);pic(m.say,X,g0-q.up-150*m.k-4*Math.sin(T*3),40*z)}
    return q}
  function star_(q,g0,T){const a=crew[holder],b=crew[3-holder],P=m=>{const h=palm(m.x,g0,m.k,Math.sin(m.f*Math.PI/2),q[m.i],1);return[h[0]+8*m.f,h[1]-22]},A=P(b),B=P(a),u=ease(toss);put(1,2,A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-90*u*(1-u)*(toss<1?4:0)*.6,42*(fall>=0?held:1),T*1.2)}
  function paint(){const k=K=cv.width/1920,T=tick;E.tick();g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,1920,1080);
    // 초록 위 초록 햇살. 어지럽지 않게 멈춰 있고, 입장 화면에서만 천천히 돌며 조금 밝아진다. 그때만 색종이가 떨어지고 폭죽이 터진다
    // 밤 배경(window.NIGHT, 입장 화면의 크레파스 밤하늘, night.js)일 때는 햇살과 떨어지는 색종이만 건너뛴다. 요정·말풍선·눈싸움·폭죽은 그대로
    if(!window.NIGHT){g.save();g.translate(960,540);g.rotate(sun);g.fillStyle=`rgba(120,255,190,${.045+.04*gala})`;for(let i=0;i<14;i++){g.beginPath();g.moveTo(0,0);const a=i*Math.PI/7;g.lineTo(1300*Math.cos(a),1300*Math.sin(a));g.lineTo(1300*Math.cos(a+.224),1300*Math.sin(a+.224));g.fill()}g.restore()}
    if(gala>.01){if(!window.NIGHT)for(const p of conf)paper(p,gala*.92);for(const p of bits)if(p.c>=0)paper(p,gala*(1-ease((p.t/p.len-.7)*3.4)));g.globalAlpha=1;g.setTransform(k,0,0,k,0,0)}
    // 질문 둘레에 놓인 장식(제자리에서 조금씩만 흔들린다): 전구 줄과 두 요정 가까이에서는 작아져 사라졌다가 지나가면 다시 커진다
    if(w[4]>.01&&(w[4]<.97||T-wordT>.5)){const a=hook.words?.()||[];if(a.length)words=a;wordT=T}
    if(w[4]>.01)for(let i=0;i<16;i++){const a=i*Math.PI/8+.2,h=Math.abs(Math.sin(Math.PI*(beat*.5+i*.5))),x=960+856*Math.cos(a),y=585+430*Math.sin(a),s=clear(x,y,i%2?43:56)*ease((y-165)/90)*ease((Math.min(Math.hypot(x-150,(y-930)*.8),Math.hypot(x-1770,(y-930)*.8))-165)/80);put([1,0,3,2,5,6,7,4][i%8],(i*2)%5,x,y,(i%2?80:104)*w[4]*s*(1+.07*h),Math.sin(T*1.2+i)*.35)}
    if(w[2]>.01){const dy=-150*(1-w[2]);
      // 입장 화면이 아니면 그네 아래에 달린 장식은 거두고 그네도 덜 흔들린다(본문 글자와 점수 열에 닿지 않게)
      for(const h of hang){const[x,len,s,kk,p,only,k2,p2,l2]=h.a,V=only?w[1]:w[0];if(V<.01)continue;const y0=wire(x)+dy,L=len*V-(1-V)*140;g.save();g.translate(x,y0);g.rotate(-h.an*(kk<0?.4+.6*gala:1));g.strokeStyle='rgba(255,246,227,.5)';g.lineWidth=2.5;
        if(kk<0){const[hx]=hand(1,2.3),r=hx*s,F=L+118*s;g.beginPath();for(const m of[-1,1]){g.moveTo(m*r*.9,wire(x+m*r)-wire(x));g.lineTo(m*r,F)}if(k2!=null&&gala>.02){g.moveTo(0,F);g.lineTo(0,F+(l2-30)*gala)}g.stroke();if(k2!=null&&gala>.02)put(k2,p2,0,F+l2*gala,66*gala,Math.sin(T*.7+h.ph)*.3);g.lineCap='round';g.lineWidth=9;g.strokeStyle=PAL[(p+2)%5];g.beginPath();g.moveTo(-r-6,F+3);g.lineTo(r+6,F+3);g.stroke();g.lineCap='butt';
          const D=x<960?1:-1;cast('hang'+x,0,F-2,s,D,{id:'hang'+x,c:p,sk:h.ph*3%4|0,al:2.3,ar:2.3,amp:.1,run:T*2,lean:D*mid(-.16,.16,h.v*.22),face:party>0?'wow':h.ph%2>1?'laugh':'smile',blink:blink(T,h.ph)})}
        else{g.beginPath();g.moveTo(0,0);g.lineTo(0,L);g.stroke();put(kk,p,0,L+s*.42,s,kk===1||kk===6?T*.4:0,kk===2?Math.cos(T*.9+h.ph)*.3+.7:1)}g.restore()}
      g.strokeStyle='#05190f';g.lineWidth=5;g.beginPath();for(let x=0;x<=1920;x+=24)g[x?'lineTo':'moveTo'](x,wire(x)+dy);g.stroke();
      const n=Math.floor(beat*1.6);for(let i=0;i<bulbs.length;i++){const b=bulbs[i],y=wire(b.x)+dy,out=dead&&dead.i===i&&!dead.on&&(dead.t>.9||Math.sin((dead.t||0)*40)>0),on=!out&&(timed()?(i+.5)/bulbs.length<prog:(i+n)%3===0||dead?.i===i);if(on){g.globalAlpha=timed()?.6+.4*Math.sin(T*2.4-i*.5):1;g.drawImage(glow[b.c],b.x-75,y+20-75,150,150);g.globalAlpha=1}g.fillStyle='#05190f';g.fillRect(b.x-6,y-3,12,11);g.globalAlpha=on?1:out?1:.62;g.fillStyle=out?'#3c4f45':PAL[b.c];g.beginPath();g.ellipse(b.x,y+21,11.5,16,0,0,7);g.fill();g.globalAlpha=on?.95:.35;g.fillStyle=CREAM;g.beginPath();g.ellipse(b.x-4,y+16,2.6,5,.3,0,7);g.fill();g.globalAlpha=1}}
    if(w[3]>.01){const g0=G0+170*(1-w[3]);if(lay==='box')box(g0,T);else{const q={};for(let i=0;i<live();i++)q[i]=one(crew[i],g0,T);star_(q,g0,T)}}
    const B=Math.max(w[1],w[4]);if(B>.01)big(1066+330*(1-B),T);
    if(now_==='lobby')lobby(T);
    if(chat>.01)talk(G0+190*(1-chat),T);
    // 화면 옆에서 빼꼼
    if(peek.u>.004){const u=ease(peek.u),X=peek.s>0?-64+55*u:1984-55*u;cast('peek',X,peek.y,1.02,peek.s,{id:'peek',c:peek.c,sk:peek.c,al:.4,ar:2.5+Math.sin(T*7)*.4,lean:.3*u,wink:Math.sin(T*2)>.7})}
    tops.forEach((t,i)=>crown(t,i,T));if(gag)GAG[gag.n].draw(gag.s,gag.t)}
  // 큰 요정 둘: 시작 화면에서는 장식을, 질문 화면에서는 문제 주제의 물건을 들고 논다
  function big(g1,T){const th=w[4]>.5&&PSET[id],k=1.75,s=Math.sin(T*4.2),h=party>0?Math.abs(Math.sin(T*4))*70:0;shade(150,g1+2,56,h);shade(1770,g1+2,56,h);
    const a=cast('bigL',150,g1,k,1,{id:'bigL',c:0,sk:0,al:1.75+s*.25,ar:1.75-s*.25,blink:blink(T,1),tilt:Math.sin(T*1.4)*.05,up:h,face:party>0?'laugh':'smile'});juggle(150,g1-a.up,k,th||[[0,1],[2,3],[5,0],[1,4]],th?58:48,T);
    const q=(T*.8)%2,hop=th&&id===67131?0:q<1?4*30*q*(1-q):0,o={id:'bigR',c:4,sk:1,al:2.3+Math.sin(T*5)*.3,ar:2.3-Math.sin(T*5)*.3,blink:blink(T,2),up:Math.max(h,hop),face:'laugh'};
    if(th){o.al=.6;o.ar=1.7+Math.sin(T*2.4)*.12;o.face='smile';if(id===67131)Object.assign(o,{al:1.2,ar:1.2,blink:1,tilt:.2,lean:.04*Math.sin(T*1.3)});if(id===36861)Object.assign(o,{ar:2.5,tilt:.1,face:Math.floor(T*.7)%3?'laugh':'wow'});if(id===34853||id===68815)o.al=1.7-Math.sin(T*2.4)*.12}
    const x=1770;if(th&&id===67131)pic('p20',x+4,g1-80*k,210,.1+o.tilt*-.5);const b=cast('bigR',x,g1,k,-1,o);if(th)prop(x,g1,k,-1,b,T)}
  function prop(x,y,k,d,q,T){const F=palm(x,y,k,d,q,1),K=palm(x,y,k,d,q,-1),Y=y-q.up,cyc=(list,v=.7)=>{const n=T*v,u=n%1;return[list[Math.floor(n)%list.length],ease(u*5)*(1-ease((u-.85)*6.6))]};
    if(id===30602)pic('p18',F[0]-14,F[1]+24,92,Math.sin(T*2.4)*.07);
    if(id===47415){const[a,s]=cyc(PSET[47415]);pic(a,F[0]-32,F[1]-38,92*s,Math.sin(T*2)*.12)}
    if(id===93811){pic('p5',F[0]-16,F[1]-30,92,-.5+Math.sin(T*5)*.22);for(let i=0;i<4;i++){const u=(T*.28+i/4)%1;pic('p15',F[0]-30-30*Math.sin(u*6+i),F[1]-40-190*u,(26+i*7)*Math.sin(Math.PI*u))}}
    if(id===36861){pic('p17',F[0]+6,F[1]-6,66,1.3);for(let i=0;i<3;i++){const u=(T*.5+i/3)%1;pic(i?'p9':'heart',F[0]-30-46*u,F[1]-20-120*u-10*Math.sin(u*9),34*Math.sin(Math.PI*u))}}
    if(id===67131){const h=46*k;g.save();g.translate(x,Y);g.rotate(-q.lean);for(let i=0;i<5;i++)for(let j=0;j<3;j++){g.fillStyle=PAL[(i+j*2)%5];g.fillRect(-70+i*28,-h+j*h/3,28.5,h/3+.5)}g.fillStyle=CREAM;g.beginPath();g.roundRect(-75,-h-9,150,20,10);g.fill();g.restore();for(let i=0;i<2;i++){const u=(T*.3+i/2)%1;pic('p8',x-70-50*u,Y-190-110*u,54*Math.sin(Math.PI*u),-.1)}}
    if(id===68662){const c=[x,Y-92*k];g.fillStyle='rgba(106,200,255,.12)';g.beginPath();g.arc(...c,50*k,0,7);g.fill();g.strokeStyle=CREAM;g.lineWidth=7;g.stroke();g.lineCap='round';g.lineWidth=9;g.strokeStyle='rgba(255,246,227,.8)';g.beginPath();g.arc(...c,40*k,-2.7,-2.1);g.stroke();g.lineCap='butt';pic('p7',F[0]-22,F[1]-22,84,Math.sin(T*2)*.06)}
    if(id===34853){pic('p22',F[0]-12,F[1]-26,82,Math.sin(T*2.4)*.06);pic('p6',K[0]+10,K[1]-26,82,-Math.sin(T*2.4)*.06)}
    if(id===68815){pic('p16',x-2,Y-41*k,74,0);pic('p3',F[0]-6,F[1]-20,76,-.1);pic('p19',K[0]+14,K[1]-34,74,Math.sin(T*3)*.1)}}
  // 이야기 나누기: 둘씩 네 무리가 마주 보고 이야기한다. 주제 그림이 든 말풍선은 두 요정 사이에 뜨고, 말하는 쪽이 번갈아 바뀐다
  const PAIR=[285,735,1185,1635],joy=Array(8).fill(0);
  function talk(g2,T){const L=PSET[id];PAIR.forEach((cx,p)=>{const t=T*.5+p*.37,n=Math.floor(t),u=t%1,who=(n+p)%2,glad=joy[p*2]>0||joy[p*2+1]>0||wave>=0;
      for(let j=0;j<2;j++){const i=p*2+j,x=cx+(j?124:-124),d=j?-1:1,on=j===who&&!glad,k=.9+.05*((i*2)%3),o={id:'talk'+i,tm:team(i),sk:(i+p)%4,al:.5,ar:on?1.25+Math.sin(T*5)*.3:.55,lean:on?.05:.02,tilt:on?Math.sin(T*4)*.05:.05+.05*Math.sin(T*3+i),blink:blink(T,i),up:on?Math.abs(Math.sin(T*3.2))*4:0,face:on?'laugh':'smile'};
        if(joy[i]>0){const q=(1.5-joy[i])/.6%1;Object.assign(o,{up:4*24*q*(1-q),al:2.4+Math.sin(T*7)*.4,ar:2.4-Math.sin(T*7)*.4,face:'laugh',lean:0})}
        if(wave>=0){const z0=(wave-x/1920*1.5)/.7;for(const z of[z0,z0-3.1])if(z>0&&z<1)Object.assign(o,{up:4*38*z*(1-z),al:3,ar:3,face:'laugh',lean:0})}
        shade(x,g2+1,30,o.up);cast('talk'+i,x,g2,k,d,o)}
      const q=glad?0:ease(u*7)*(1-ease((u-.9)*10));if(q<.02)return;const m=who?1:-1,Y=g2-104;g.save();g.translate(cx,Y);g.scale(q,q);g.lineJoin='round';g.lineWidth=9;g.strokeStyle=CREAM;g.fillStyle='#0b3325';
      g.beginPath();g.moveTo(m*38,6);g.lineTo(m*70,26);g.lineTo(m*28,30);g.fill();g.stroke();g.beginPath();g.ellipse(0,0,54,45,0,0,7);g.stroke();g.fill();g.beginPath();g.moveTo(m*36,6);g.lineTo(m*65,24);g.lineTo(m*27,28);g.fill();
      if(L)pic(L[(n+p)%L.length],0,0,62,Math.sin(T*3)*.08);else{g.fillStyle=CREAM;for(let j=-1;j<2;j++){g.beginPath();g.arc(j*18,0,5.5,0,7);g.fill()}}g.restore()})}
  // 답을 받는 동안 처음에는 둘씩 이야기하고, 20초가 남으면 바닥에서 뛰어다니며 재촉한다. 전구는 지난 시간만큼 켜진다
  const timed=()=>now_==='answer';
  function clock(t,total){const was=phase;if(!timed())phase='';else{prog=total>0?mid(0,1,1-t/total):1;phase=t>20?'chat':'play'}if(phase!==was){tw[3]=phase==='chat'?0:M[now_][3];if(phase==='play')rest=1.2}return phase!==was}
  /* 5:5: 경계 바로 아래에서 네 명씩 큰 선물 상자를 서로 민다. 상자는 화면의 경계를 따라가되, 튀지 않게 빠르기에 한도를 둔다.
     결과가 나오면 이긴 쪽은 만세를 하고, 진 쪽은 주저앉아 숨을 고른 뒤 함께 박수를 친다 */
  function box(g0,T){const t=winT;for(let s=0;s<2;s++)for(let j=3;j>=0;j--){const D=s?-1:1,x=bx-D*(112+j*88)-D*14*off,o={id:'push'+s+j,tm:team(s*4+j),sk:(j+s)%4,al:1.35,ar:1.35,lean:.2,run:T*4.2+j*1.4,amp:.3,blink:blink(T,j+s*4),face:j===1?'wow':'smile'};
      if(win>=0){const a=t-j*.08;if(s===win){const q=(a*1.5+10)%1;Object.assign(o,{lean:0,amp:.1,up:t<4.5?4*34*q*(1-q):0,al:2.6+Math.sin(T*8+j)*.3,ar:2.6+Math.sin(T*8+j+1)*.3,face:'laugh'})}else{const sit=ease(a*2.4)*(1-ease((a-3)/.7));Object.assign(o,{lean:-.12*sit,run:Math.PI/2,amp:1.25*sit,bob:-15*sit*.9,al:a>3.4?1.35+Math.sin(T*9)*.35:.5,ar:a>3.4?1.35+Math.sin(T*9)*.35:.5,face:a<.9?'wow':'smile'})}}
      shade(x,g0+1,25,o.up||0);cast('push'+s+j,x,g0,.84,D,o)}
    shade(bx,g0+1,62);put(4,win>=0?3:0,bx,g0-58+(win>=0?0:Math.abs(Math.sin(T*4.2))*-2),124,win>=0?Math.sin(T*4)*.04:(vx_*.0004))}
  let vx_=0,off=0,peek={t:4,s:1,y:800,u:0,c:0,on:false};
  // 1등 조의 요정: 시상대 뒤에서 올라와 서고(점수 화면에서는 글자 위에서 점점 커지고, pop), 왕관이 내려와 씌워진다
  function crown(p,i,T){const u=ease((topT-i*.25)/.8),q=mid(0,1,(topT-i*.25-.9)/.6);if(u<=0)return;const k=p.k*(p.pop?u:1),b=q*q*(3-2*q),o=cast('top'+i,p.x,p.y+(p.pop?0:132*k*(1-u)),k,i%2?-1:1,{id:'top'+i,tm:p.tm,sk:p.tm%4,al:q>=1?2.5+Math.sin(T*5)*.3:.6,ar:q>=1?2.5-Math.sin(T*5)*.3:.6,up:q>=1?Math.abs(Math.sin(T*3.2))*7*k:0,face:q>=1?'laugh':'smile'});if(q>0)pic('crown',p.x+(i%2?-1:1)*k,p.y-o.up-(121+70*(1-b))*k,40*k*Math.min(1,q*3),Math.sin(T*2.5)*.05*b);const t=cry[p.tm];if(t&&!p.pop&&!p.mute&&q>=1){const L=i===0?-1:i===tops.length-1?1:0;if(L)bubble(p.x+L*50*k,p.y-38*k,t,p.tm,ease((topT-i*.25-1.6)*4),34,L)}}
  function loop(now){raf=requestAnimationFrame(loop);if(still()||document.hidden){last=now;return}const dt=fdt=mid(.001,.05,(now-last)/1000);last=now;up*=Math.exp(-dt*1.1);e=to(e,te+up,1.6);tick+=dt*(.5+.5*Math.min(1.6,e));beat+=dt*(1.05+.6*e);
    if(want!==lay&&w[3]<.03)setup();for(let i=0;i<5;i++)w[i]=to(w[i],i===3&&(want!==lay||chat>.05)?0:tw[i],5);
    party=Math.max(0,party-dt);held=to(held,party>0||fall>=0&&fall<4?0:1,8);hush=Math.max(0,hush-dt);chat=to(chat,phase==='chat'&&w[3]<.05&&w[4]<.2?1:0,5);for(let i=0;i<8;i++)joy[i]=Math.max(0,joy[i]-dt);hurry=mid(0,1,hurry+(hurryOn&&now_==='answer'?dt:-dt)*1.6);if(fall>=0&&(fall+=dt)>5)fall=-1;if(wave>=0&&(wave+=dt)>4.6)wave=-1;if(win>=0)winT+=dt;if(tops.length)topT+=dt;
    // 옆에서 빼꼼 내다보는 요정: 다른 장면이 쉬고 있을 때만 나온다
    const free=w[0]>.5&&w[1]<.5&&!gag;peek.t-=dt;if(peek.t<0){peek.on=!peek.on&&free;peek.t=peek.on?3.2:R(5,9);if(peek.on){peek.s=Math.random()<.5?1:-1;peek.y=R(770,880);peek.c=rnd(5)}}peek.u=mid(0,1,peek.u+(peek.on&&w[0]>.5?dt:-dt)*1.5);
    if(now_==='lobby')roam(dt);flakes(dt);if(lay!=='box')prep?part(dt):walk(dt);if(bound&&lay==='box'){const b=bound();if(b){vx_=to(vx_,mid(-420,420,(mid(500,1420,b)-bx)*3.5),7);bx+=vx_*dt}}else vx_=0;off=to(off,win>=0?1:0,4);gags(dt);
    blow=to(blow,.22+gust,1.5);gust*=Math.exp(-dt*.8);for(const h of hang){const z=T_(h.a[0]);h.v+=(-h.q*h.an-1.1*h.v+z*blow*h.f)*Math.min(dt,.034);h.an+=h.v*Math.min(dt,.034)}
    paint()}
  const T_=x=>.45+.75*Math.sin(tick*1.25-x*.0016)+.2*Math.sin(tick*.53-x*.0008);let hurryOn=false;
  const fit=()=>{const r=cv.getBoundingClientRect(),n=Math.max(640,Math.min(1920,Math.round(r.width*Math.min(2,devicePixelRatio||1))));if(n!==W){W=n;cv.width=n;cv.height=Math.round(n*9/16);paint()}};
  const near=(x,ok=()=>true)=>crew.slice(0,live()).filter(m=>m.job!=='star'&&!m.say&&m.goal==null&&ok(m)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
  return{start(c){cv=c;g=c.getContext('2d');sprites();fit();new ResizeObserver(fit).observe(c);raf=requestAnimationFrame(loop)},hook,wire,gag:play,guests,
    // q: {id, qi, duel}. 문제 주제(id)는 질문을 공개한 뒤에만 온다
    mode(s,q={}){const first=!BG.on;BG.on=1;stop();if(s==='lobby'&&now_!=='lobby'||q.clean){folk.length=0;says=[];balls.length=0}now_=s;id=q.id?setNo(q.id):'';qi=q.qi||0;want=s==='ready'?'ready':s==='reveal'&&q.duel?'box':'floor';const m=M[s]||M.ready;for(let i=0;i<5;i++)tw[i]=m[i];te=m[5];phase='';clock(q.left||0,q.total||0);rest=s==='ready'?3.5:s==='score'?7:2.5;hurryOn=false;tops=[];topT=0;fall=wave=-1;prep=null;if(s==='ready')rode=-1;win=-1;winT=0;bound=null;if(want==='box'&&lay!=='box')bx=960;crew.forEach(m=>{m.say=null;m.goal=null});
      if(first||!lay){setup();for(let i=0;i<5;i++)w[i]=tw[i]}if(still()&&cv){if(want!==lay)setup();for(let i=0;i<5;i++)w[i]=tw[i];fdt=0;gala=s==='lobby'?1:0;chat=phase==='chat'?1:0;hurry=0;peek.u=0;paint()}else if(first)chat=phase==='chat'?1:0},
    time(t,total){const c=clock(t,total);if(still()&&cv&&timed()){if(c){w[3]=tw[3];chat=phase==='chat'?1:0}fdt=0;paint()}},
    pace(v){te=v},party(s=2.5){party=Math.max(party,s);hush=s+2.5},
    // 바람 한 줄기와 활기를 더한다. 세기는 쌓이되 한도가 있고, 방향은 늘 같다
    kick(p=1){up=Math.min(1.1,up+p*.5);gust=Math.min(.35,gust+p*.16)},
    hurry(v){hurryOn=v},
    // 답이 들어오면 가장 가까운 요정이 그 장식 아래에서 기뻐하고, 몇 조만 남으면 그 아래로 가서 응원한다
    cheer(x){if(chat>.5){const i=[...joy.keys()].filter(i=>joy[i]<=0).sort((a,b)=>Math.abs(PAIR[a>>1]+(a%2?124:-124)-x)-Math.abs(PAIR[b>>1]+(b%2?124:-124)-x))[0];if(i!=null)joy[i]=1.5;return}const m=near(x,m=>m.act!=='cheer'&&m.act!=='turn'&&m.act!=='face');if(m)act(m,'cheer',1.5)},
    root(xs){for(const m of crew)if(m.say&&!xs.some(x=>Math.abs(x-m.aim)<1)){m.say=null;m.goal=null;if(m.act==='root')act(m,'go',3)}xs.slice(0,2).forEach(x=>{if(crew.some(m=>m.aim===x&&m.say))return;const m=near(x);if(m){m.aim=x;m.say='heart';m.hold=99;m.goal=mid(120,1800,x);act(m,'go',30)}})},
    wave(){crew.forEach(m=>{m.say=null;m.goal=null});wave=0;hush=5},fall(){if(lay==='floor'&&!prep&&fall<0&&!still()){spread();hush=9}},
    // 5:5 상자: 경계의 x좌표를 돌려주는 함수를 받아 따라가고, 이긴 쪽(0 왼쪽, 1 오른쪽)이 정해지면 반응한다
    duel(f,s=-1){bound=f;if(s!==win){win=s;winT=0}if(still()&&cv){const b=f&&f();if(b)bx=mid(500,1420,b);winT=s<0?0:1.6;fdt=0;paint()}},
    crown(a){tops=a;topT=0;if(still()&&cv){topT=9;fdt=0;paint()}}}})();
/* 휴대폰 배경: 위에는 전구 줄에 매단 그네를 타는 우리 조 요정, 빈 화면에서는 아래에 큰 요정이 나와 논다.
   PBG.set({team, big, mood}) mood: idle | quiet | happy | sad */
const PBG=(()=>{let cv,g,W=0,H=0,k=1,s={team:0,big:false,mood:'idle'},u=0,last=0,dt=0;const E=troupe();
  function fit(){const r=cv.getBoundingClientRect();k=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*k;cv.height=H*k;dt=0;paint(performance.now()/1000)}
  function paint(T){if(!W)return;E.tick();g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);const c=teamC(s.team),sk=(s.team||1)%4,wire=x=>{const q=(x%(W/2))/(W/2);return 5+4*q*(1-q)*15},happy=s.mood==='happy',blink=T%3.3<.12;
    if(u<.98){const a=Math.sin(T*1.7)*.1,z=.56,F=75-100*u,r=hand(1,2.3)[0]*z;g.save();g.translate(W/2,0);g.rotate(a);g.strokeStyle='rgba(255,246,227,.55)';g.lineWidth=1.5;g.beginPath();for(const m of[-1,1]){g.moveTo(m*r*.9,4);g.lineTo(m*r,F)}g.stroke();g.lineCap='round';g.lineWidth=5;g.strokeStyle=PAL[(c+2)%5];g.beginPath();g.moveTo(-r-3,F+2);g.lineTo(r+3,F+2);g.stroke();E.draw('swing',g,0,F-1,z,1,{tm:s.team,c,sk,al:2.3,ar:2.3,amp:.1,run:T*2,lean:-Math.cos(T*1.7)*.08,face:'laugh',blink},dt);g.restore()}
    const n=Math.floor(T*(happy?4:2)),m=Math.round(W/30);g.strokeStyle='#05190f';g.lineWidth=2;g.lineCap='butt';g.beginPath();for(let x=0;x<=W;x+=6)g[x?'lineTo':'moveTo'](x,wire(x));g.stroke();
    for(let i=0;i<m;i++){const x=(i+.5)*W/m,y=wire(x);g.fillStyle='#05190f';g.fillRect(x-2.5,y-1,5,4);g.globalAlpha=(i+n)%3?.5:1;g.fillStyle=PAL[i%5];g.beginPath();g.ellipse(x,y+8.5,4.6,6.6,0,0,7);g.fill();g.globalAlpha=1}
    if(u>.02){const z=Math.min(1.75,H/440),y=H-12+(1-u)*260,q=(T*(happy?1.5:.9))%1,h=4*q*(1-q),o={tm:s.team,c,sk,blink,tilt:Math.sin(T*1.5)*.06,al:.5,ar:2.4+Math.sin(T*6)*.35,face:'smile',wink:Math.sin(T*.9)>.8};
      if(happy)Object.assign(o,{up:h*32,al:2.6+Math.sin(T*8)*.3,ar:2.6-Math.sin(T*8)*.3,face:'laugh'});else if(s.mood==='sad')Object.assign(o,{al:.2,ar:.2,face:'sad',tilt:.14+Math.sin(T*1.6)*.04,wink:0});else if(s.mood==='quiet')Object.assign(o,{al:.5,ar:1.9,face:'wow',wink:0,up:h*3});else o.up=h*8;
      g.fillStyle='rgba(3,20,13,.34)';g.beginPath();g.ellipse(W/2,y+1,30*z,6*z,0,0,7);g.fill();E.draw('big',g,W/2,y,z,1,o,dt)}}
  function loop(t){requestAnimationFrame(loop);if(document.hidden||document.body.classList.contains('still')||t-last<30)return;dt=Math.min(.1,(t-last)/1000);last=t;u+=((s.big?1:0)-u)*Math.min(1,dt*7);paint(t/1000)}
  return{start(c){cv=c;g=c.getContext('2d');fit();new ResizeObserver(fit).observe(c);requestAnimationFrame(loop)},set(o){s=o;if(document.body.classList.contains('still')){u=s.big?1:0;dt=0;paint(1)}}}})();
