// 진행 방법 설명 화면. 무대(stage.html)가 진행 방법 단계에서 Guide.html(S.open)을 본문에 넣는다.
// 한 장에 메시지 하나. 등장 연출은 guide.css의 CSS 애니메이션만 쓴다(타이머 없음).
// 문구를 고칠 때는 아래 PAGES의 글자만 바꾸면 된다.
(function(){
  const logo=()=>typeof LOGO!=='undefined'?LOGO:'img/logo-w.png';
  // d(n): 등장 순서. 숫자가 클수록 늦게 나타난다
  const d=n=>`style="--d:${n}"`;
  const head=(t,sub,n=1)=>`<h2 class="gd-t" ${d(n)}>${t}</h2>${sub?`<p class="gd-s" ${d(n+1)}>${sub}</p>`:''}`;

  const PAGES=[
    // 1. 무엇을 하는 게임인가
    ()=>`<div class="gd-c gd-mid">
      <span class="gd-k" ${d(0)}>오늘의 게임</span>
      ${head('조원들과 상의해서<br><mark>정답</mark>을 맞혀 주세요','점수가 가장 높은 조에게 <b>상품</b>을 드립니다!')}
      <div class="gd-flow">
        <span class="gd-o0" ${d(4)}>함께 상의</span><i ${d(5)}></i>
        <span class="gd-o1" ${d(5)}>정답 맞히기</span><i ${d(6)}></i>
        <span class="gd-o2" ${d(6)}>점수 쌓기</span><i ${d(7)}></i>
        <span class="gd-o3" ${d(7)}>1등 조 상품</span>
      </div></div>`,

    // 2. 상의가 중요한 이유 + 답 내는 방법
    ()=>`<div class="gd-c gd-two">
      <div class="gd-l">
        <span class="gd-k" ${d(0)}>답을 정하는 방법</span>
        ${head('질문이 나오면<br>조원들과 <mark>먼저 상의!</mark>','정답은 부스터즈 각자가 <b>설문에 답한 결과</b>로 정해집니다. 그래서 서로 이야기해 보는 것이 중요해요.')}
      </div>
      <div class="gd-r gd-facts">
        <div class="gd-o1" ${d(4)}><em>제출</em><b>조의 입력자가<br>휴대폰으로 냅니다</b></div>
        <div class="gd-o2" ${d(5)}><em>60초</em><b>시간 안에는<br>고칠 수 있어요</b></div>
        <div class="gd-o4" ${d(6)}><em>마감</em><b>60초가 지나면<br>바로 마감됩니다</b></div>
      </div></div>`,

    // 3. 점수의 원리
    ()=>`<div class="gd-c gd-two">
      <div class="gd-l">
        <span class="gd-k" ${d(0)}>점수의 원리</span>
        ${head('<mark>많이 고른 답</mark>일수록<br>높은 점수!','내 취향이 아니라, 부스터즈가 가장 많이 골랐을 것 같은 답을 찾아 주세요.')}
      </div>
      <div class="gd-r gd-vote">
        <div class="gd-o3" ${d(4)}><u style="--w:100%"></u><b>가장 많이 고른 답</b><em>높은 점수</em></div>
        <div class="gd-o0" ${d(5)}><u style="--w:64%"></u><b>그다음 답</b><em>중간 점수</em></div>
        <div class="gd-o1" ${d(6)}><u style="--w:47%"></u><b>적게 고른 답</b><em>낮은 점수</em></div>
      </div></div>`,

    // 4. 배점표
    ()=>`<div class="gd-c">
      <span class="gd-k" ${d(0)}>점수 배점</span>
      ${head('낸 답이 <mark>몇 등</mark>이냐에 따라 점수가 달라요')}
      <div class="gd-pts">
        <div class="gd-bars">
          ${[['1등 답',30,'gd-o3'],['2등 답',25,'gd-o0'],['3등 답',20,'gd-o1'],['4등 답',15,'gd-o2'],['5등 아래',10,'gd-o5']].map(([a,p,k],i)=>`<div class="${k}" ${d(3+i)}><b>${a}</b><span><u style="--w:${p/30*100}%"></u></span><em>${p}<small>점</small></em></div>`).join('')}
        </div>
        <div class="gd-duel" ${d(8)}>
          <em>5 : 5 문제</em>
          <p>둘 중 하나를<br>고르는 문제는</p>
          <b>더 많이 고른 쪽을<br>맞히면 <mark>20점</mark></b>
        </div>
      </div></div>`,

    // 5. 보너스 문제
    ()=>`<div class="gd-c gd-two">
      <div class="gd-l">
        <span class="gd-k gd-hot" ${d(0)}>보너스 문제</span>
        ${head('가끔은 1등 답이 아니라<br><mark>다른 순위</mark>를 맞혀야 해요','예를 들어 <b>"세 번째로 많이 고른 답은?"</b> 같은 문제가 나옵니다.')}
        <p class="gd-warn" ${d(6)}>질문을 끝까지 봐 주세요!</p>
      </div>
      <div class="gd-r gd-bonus">
        <div class="gd-hit" ${d(4)}><em>맞히면</em><b>40<small>점</small></b></div>
        <div class="gd-miss" ${d(5)}><em>틀리면</em><b>0<small>점</small></b></div>
      </div></div>`,

    // 6. 우승 조건과 시작
    ()=>`<div class="gd-c gd-mid">
      <span class="gd-k" ${d(0)}>마지막 문제까지 마치면</span>
      ${head('점수가 가장 높은 조가 <mark>우승!</mark>','우승한 조에게 상품을 드립니다. 끝까지 뒤집힐 수 있으니 마지막까지 집중해 주세요.')}
      <div class="gd-go" ${d(4)}><i></i><b>그럼, 시작합니다!</b><i></i></div>
    </div>`
  ];

  const N=PAGES.length;
  function html(i){
    i=Math.max(0,Math.min(N-1,Number(i)||0));
    const dots=PAGES.map((_,j)=>`<i class="${j<i?'gd-was':j===i?'gd-now':''}"></i>`).join('');
    return `<div class="gd gd-p${i+1}">
      <div class="gd-top"><span class="gd-tag">진행 방법</span><span class="gd-dots" aria-label="${i+1} / ${N}">${dots}</span><span class="gd-cnt"><b>${i+1}</b> / ${N}</span><img src="${logo()}" alt="VROONG"></div>
      ${PAGES[i]()}</div>`;
  }
  window.Guide={N,html};
})();
