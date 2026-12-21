/* 무대 효과음(stage.html에서만 불러온다. 휴대폰과 관리 화면은 소리가 없다)
   Snd.play(역할, 음량, 길이)  역할: in clock tick timeup hit score boom roll fanfare closing unlock clap cheer pop. 길이는 roll에만 쓴다(초). clock은 길이 자리에 0/1을 넣어 똑·딱을 번갈아 낸다
   Snd.stop()                 지금 나는 소리를 모두 멈춘다
   Snd.hold(fn)               fn을 실행하는 동안에는 play를 무시한다(연출을 건너뛰거나 감을 때 지나친 소리가 한꺼번에 나지 않게)
   Snd.on                     운영 보드의 켬/끔(state.snd). Snd.mute는 무대 PC의 M 키 비상 끔
   Snd.unlock()               브라우저의 자동재생 잠금을 푼다(클릭·키 입력 안에서 부른다). Snd.locked가 잠금 여부, Snd.onstate는 바뀔 때 부르는 함수
   소리 파일: FILES에 역할 이름을 적으면 sfx/<역할>.m4a를 미리 불러와 쓴다. 적지 않았거나 불러오지 못한 역할은 아래 합성음이 대신한다 */
window.Snd=(()=>{
  const FILES=['in','tick','timeup','hit','score','unlock']; // 예: ['hit','fanfare'] → sfx/hit.m4a, sfx/fanfare.m4a (없는 파일을 적어도 합성음으로 넘어간다)
  const VER='20261221e',MASTER=.6,AC=window.AudioContext||window.webkitAudioContext;
  let ctx=null,out=null,noise=null,held=0,on=true,mute=false;const buf={},live=new Set(),api={onstate:null};
  try{if(AC){ctx=new AC();out=ctx.createGain();out.gain.value=MASTER;out.connect(ctx.destination);ctx.onstatechange=()=>api.onstate?.()}}catch{ctx=null}
  if(ctx)FILES.forEach(r=>fetch(`sfx/${r}.m4a?v=${VER}`).then(x=>x.ok?x.arrayBuffer():Promise.reject()).then(a=>new Promise((ok,no)=>ctx.decodeAudioData(a,ok,no))).then(b=>buf[r]=b).catch(()=>{}));

  // 소리 하나(voice): 자기 음량 마디에 음원들을 물리고, stop()이 한꺼번에 끌 수 있게 적어 둔다
  const voice=(vol,len)=>{const g=ctx.createGain();g.gain.value=vol;g.connect(out);const v={g,src:[]};live.add(v);setTimeout(()=>{live.delete(v);try{g.disconnect()}catch{}},len*1000+400);return v};
  // 부드러운 음 하나: 짧게 올라왔다가 길게 사라진다. to가 있으면 음높이가 그쪽으로 미끄러진다
  const tone=(v,f,t,d,{type='sine',gain=1,a=.006,to=0,glide=d}={})=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+glide);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(v.g);o.start(t);o.stop(t+d+.05);v.src.push(o)};
  // 오르골·실로폰 같은 음: 기본음에 옥타브 위 소리를 살짝 얹는다
  const bell=(v,f,t,d,gain=1)=>{tone(v,f,t,d,{gain});tone(v,f*2,t,d*.6,{gain:gain*.22});tone(v,f*3,t,d*.3,{gain:gain*.06})};
  const hiss=()=>{if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;return s};
  const N={C4:261.6,G4:392,A4:440,C5:523.3,D5:587.3,E5:659.3,G5:784,A5:880,B5:987.8,C6:1046.5,D6:1174.7,E6:1318.5,G6:1568};
  // 합성음. 돌려주는 값은 소리 길이(초)
  const SYN={
    in(v,t){bell(v,N.C5,t,.3,.8);bell(v,N.G5,t+.1,.42,.8);return .6}, // 문제 등장: 통통 두 음
    clock(v,t,k=0){burstN(v,t,.022,k?2300:3100,.55,'bandpass');tone(v,k?1250:1650,t,.04,{type:'triangle',gain:.22,a:.002});return .08}, // 시계 초침: 똑·딱
    tick(v,t){tone(v,N.A5,t,.09,{type:'triangle',gain:.8,a:.003,to:N.E5,glide:.07});return .12}, // 나무 조각 같은 똑
    timeup(v,t){bell(v,N.E5,t,1.1,.8);bell(v,N.C5,t+.3,1.5,.8);return 1.9}, // 마감 종: 딩동
    hit(v,t){bell(v,N.G5,t,.9,.7);bell(v,N.C6,t+.03,.9,.5);[N.E6,N.G6,N.C6*2].forEach((f,i)=>tone(v,f,t+.14+i*.07,.32,{gain:.13}));return 1.1}, // 딩과 반짝임
    score(v,t){[N.C5,N.D5,N.E5,N.G5,N.A5,N.C6,N.D6,N.E6].forEach((f,i)=>tone(v,f,t+i*.12,.22,{type:'triangle',gain:.55+i*.03}));bell(v,N.G6,t+.98,.4,.3);return 1.4}, // 막대가 오르는 계단
    boom(v,t){tone(v,120,t,1,{gain:1,a:.01,to:44,glide:.5});tone(v,150,t,.45,{type:'triangle',gain:.45,a:.01,to:70,glide:.3});return 1.1}, // 낮은 붐
    roll(v,t,d=2){const s=hiss(),lp=ctx.createBiquadFilter(),g=ctx.createGain(),o=ctx.createOscillator(),og=ctx.createGain();lp.type='lowpass';lp.frequency.value=1500;o.type='triangle';o.frequency.value=175;og.gain.value=.5;
      s.connect(lp).connect(g);o.connect(og).connect(g);g.connect(v.g);g.gain.setValueAtTime(.0001,t);
      for(let x=0;x<d;){const k=x/d,p=t+x;g.gain.setValueAtTime(.3+.6*k,p);g.gain.exponentialRampToValueAtTime(.03,p+.04);x+=.062-.022*k} // 점점 빠르고 조금씩 커진다
      g.gain.setValueAtTime(.0001,t+d);s.start(t);o.start(t);s.stop(t+d+.05);o.stop(t+d+.05);v.src.push(s,o);return d+.1},
    fanfare(v,t){[N.G4,N.C5,N.E5].forEach((f,i)=>{tone(v,f,t+i*.13,.3,{type:'triangle',gain:.7});tone(v,f*2,t+i*.13,.25,{gain:.2})});
      [N.C5,N.E5,N.G5,N.C6].forEach(f=>tone(v,f,t+.4,1.9,{type:'triangle',gain:.5,a:.012}));[N.E6,N.G6,N.C6*2,N.G6].forEach((f,i)=>tone(v,f,t+.62+i*.11,.4,{gain:.1}));return 2.5}, // 짧은 팡파르
    closing(v,t){[[N.E5,0],[N.G5,.3],[N.C6,.6],[N.B5,1.05],[N.G5,1.35],[N.E5,1.65]].forEach(([f,x])=>bell(v,f,t+x,1.1,.6));[N.C4*2,N.E5,N.G5,N.C6].forEach((f,i)=>bell(v,f,t+2.15+i*.05,2.4,.45));return 4.8}, // 잔잔한 오르골
    unlock(v,t){bell(v,N.G5,t,.25,.6);bell(v,N.C6,t+.09,.4,.6);return .55},
    // 박수: 손뼉 하나하나를 잡음 조각으로 흩뿌린다. d초 동안, 끝으로 갈수록 성기게 줄어든다
    clap(v,t,d=1.8){return claps(v,t,d,34)},
    // 큰 박수와 웅성임(우승·클로징): 길게, 천천히 잦아든다
    cheer(v,t,d=5.5){claps(v,t,d,52);const s=hiss(),lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.frequency.value=520;s.connect(lp).connect(g);g.connect(v.g);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.22,t+.5);g.gain.setValueAtTime(.22,t+d*.4);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.start(t,Math.random());s.stop(t+d+.05);v.src.push(s);return d},
    // 폭죽: 낮은 펑 + 퍽 터지는 잡음 + 뒤따르는 작은 타닥임
    pop(v,t){tone(v,95,t,.35,{gain:.9,a:.004,to:38,glide:.25});burstN(v,t,.22,1800,.7,'bandpass');for(let i=0;i<9;i++)burstN(v,t+.18+Math.random()*.7,.03,3500+Math.random()*2500,.12+Math.random()*.12,'highpass');return 1.1}};
  // 잡음 조각 하나: 필터를 거쳐 짧게 터지고 사라진다
  function burstN(v,t,d,f,gain,type){const s=hiss(),b=ctx.createBiquadFilter(),g=ctx.createGain();b.type=type;b.frequency.value=f;b.Q.value=.9;s.connect(b).connect(g);g.connect(v.g);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.start(t,Math.random()*1.5);s.stop(t+d+.02);v.src.push(s)}
  function claps(v,t,d,rate){let x=0;while(x<d){const k=x/d,amp=k<.08?k/.08:k>.45?Math.max(0,1-(k-.45)/.55):1;if(amp>.02)burstN(v,t+x,.045,1100+Math.random()*1400,(.18+Math.random()*.32)*amp,'bandpass');x+=(.4+Math.random()*1.2)/rate/(.35+.65*amp)}return d}

  const usable=()=>!!ctx&&ctx.state==='running';
  function stop(){if(!ctx)return;const t=ctx.currentTime;live.forEach(v=>{try{v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.012)}catch{}v.src.forEach(s=>{try{s.stop(t+.08)}catch{}})});live.clear()}
  function play(role,vol=.4,dur){if(held||!on||mute||!usable()||!(role in SYN))return false;
    try{const t=ctx.currentTime+.01,b=buf[role];
      if(b){const len=role==='roll'&&dur?Math.min(dur,b.duration):b.duration,v=voice(vol,len),s=ctx.createBufferSource();s.buffer=b;s.connect(v.g);s.start(t);
        if(len<b.duration){v.g.gain.setValueAtTime(vol,t+Math.max(0,len-.08));v.g.gain.linearRampToValueAtTime(.0001,t+len);s.stop(t+len+.02)}v.src.push(s)}
      else{const v=voice(vol,role==='roll'?(dur||2)+.2:role==='cheer'?(dur||5.5)+.3:role==='clock'?.2:5);SYN[role](v,t,dur)}
      return true}catch{return false}}
  Object.assign(api,{play,stop,hold(fn){held++;try{return fn()}finally{held--}},
    unlock(){if(!ctx||ctx.state==='running')return Promise.resolve();return ctx.resume().catch(()=>{})}});
  Object.defineProperties(api,{on:{get:()=>on,set(x){on=!!x;if(!on)stop()}},mute:{get:()=>mute,set(x){mute=!!x;if(mute)stop()}},locked:{get:()=>!!ctx&&ctx.state!=='running'},ok:{get:()=>!!ctx}});
  return api})();
