/* 실시간 연결. 화면들은 Net의 함수만 쓴다.
   Supabase: "바뀌었다"는 신호를 받으면 자기 몫을 가져오고, 신호를 놓쳐도 3초마다 스스로 확인한다.
   LOCAL: server.py가 내용을 바로 밀어 준다. */
const Net=(()=>{let es,args,last=0,off=null,gone=false,seq=0,done=0,prev='';
  // 서버 시계와의 차이. 늦게 도착한 값일수록 작게 나오므로 가장 큰 값을 쓴다
  const clock=n=>{const d=n-Date.now();off=off==null?d:Math.max(d,off-1)};
  function link(ok){if(gone===!ok)return;gone=!ok;document.body.classList.toggle('cut',gone)}
  // 먼저 보낸 요청의 답이 나중에 도착하면 버리고, 달라진 것이 있을 때만 화면에 알린다
  function take(m,n){if(!args||n<done)return;done=n;last=Date.now();link(true);clock(m.now);if(m.beat)return;
    const k=JSON.stringify({...m,now:0});if(k!==prev){prev=k;args.data(m)}}
  // 오래된 휴대폰(iOS 16 미만 등)에는 AbortSignal.timeout이 없어 직접 만든다
  const wait=ms=>{if(AbortSignal.timeout)return AbortSignal.timeout(ms);const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal};
  async function call(path,body){
    const r=await fetch(LOCAL?path:`${SB.url}/rest/v1/rpc/quiz_${path.slice(1)}`,{method:'POST',signal:wait(4000),
      headers:{'Content-Type':'application/json',...(LOCAL?{}:{apikey:SB.key})},body:JSON.stringify(LOCAL?body:{d:body})});
    if(!LOCAL&&!r.ok)throw Error(r.status);const j=await r.json();return r.ok?j:{...j,status:r.status}}
  async function pull(){if(!args)return;const n=++seq;let m;try{m=await call('/view',{role:args.role,key:args.key})}catch{return}if(!m.error)take(m,n)} // 화면 오류까지 삼키지 않게 통신만 감싼다
  function open(){last=Date.now();
    if(!LOCAL){pull();return}
    es?.close();es=new EventSource(`/events?role=${args.role}&key=${encodeURIComponent(args.key||'')}`);
    es.onmessage=e=>take(JSON.parse(e.data),++seq);es.onerror=()=>link(false)}
  function listen(role){if(LOCAL||listen.on)return;listen.on=1;const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js';
    s.onload=()=>{const c=supabase.createClient(SB.url,SB.key,{auth:{persistSession:false}});
      for(const t of role==='play'?['quiz']:['quiz','quiz-live'])c.channel(t).on('broadcast',{event:'changed'},pull).subscribe(x=>{if(x==='SUBSCRIBED')pull()})};
    document.head.append(s);setInterval(pull,3000)}
  // 8초 동안 소식이 없으면 끊긴 것으로 보고, 잠들었던 휴대폰이 깨어나면 바로 다시 확인한다
  setInterval(()=>{if(args&&Date.now()-last>8000){link(false);if(LOCAL)open()}},1000);
  document.addEventListener('visibilitychange',()=>{if(args&&!document.hidden&&(!LOCAL||gone||Date.now()-last>4000))open()});
  async function post(path,body,tries=3){for(let i=1;;i++){const n=++seq;let r;try{r=await call(path,body)}
    catch{if(i>=tries)return{error:'연결이 끊겨 보내지 못했습니다',status:0};await new Promise(r=>setTimeout(r,400*i));continue}
    if(r.view)take(r.view,n);return r}}
  return{connect(role,key,data){args={role,key,data};prev='';open();listen(role)},stop(){es?.close();args=null},post,now:()=>Date.now()+(off||0)}})();
