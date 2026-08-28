(()=>{
  'use strict';
  const VERSION='DPRO_TUTORIAL_CAKE_V1.1_R3_20260828';
  const STORAGE_KEY='dpro_tutorial_cake_v11_progress';
  const SAFE_METHODS=new Set(['GET','HEAD','OPTIONS']);
  const ROUTES={
    guide:'demo-guide.html', customer:'index.html?demo=1&v=CAKE-16', member:'member.html?demo=1', staff:'owner-ipad.html?demo=1', owner:'owner.html?demo=1'
  };
  const STEPS=[
    {id:'01',route:'guide',title:'デモ全体を確認',body:'まず、ケーキ・洋菓子店デモの画面と役割の全体像を確認します。',target:'#screenGrid',fallback:'main,body'},
    {id:'02',route:'customer',title:'商品カタログ',body:'写真付き商品カタログと予約入口を確認します。ここでは注文は送信しません。',target:'#catalogSection',fallback:'#productGrid,main,body'},
    {id:'03',route:'customer',title:'検索と絞り込み',body:'商品検索やカテゴリ・受取方法で商品を絞り込めます。カート追加や予約送信は行いません。',target:'#productSearch',fallback:'#categoryTabs,#methodTabs,#productGrid,main,body'},
    {id:'04',route:'customer',title:'予約確認への入口',body:'予約済み内容や履歴を確認する入口です。',target:'#memberLink',fallback:'a[href*="member.html"],main,body'},
    {id:'05',route:'member',title:'予約一覧',body:'今後の予約・過去の予約を一覧で確認できます。',target:'#orders',fallback:'.orders,main,body'},
    {id:'06',route:'member',title:'予約の表示切替',body:'今後・過去・すべてを安全に切り替えて確認できます。キャンセル依頼は操作しません。',target:'.tabs',fallback:'.tab[data-filter="active"],main,body'},
    {id:'07',route:'staff',title:'スタッフ集計',body:'店舗スタッフ向けの予約・製作状況サマリーを確認します。',target:'#summary',fallback:'main,body'},
    {id:'08',route:'staff',title:'スタッフ表示切替',body:'工程・時間・商品単位の表示と検索を確認できます。状態更新や決済確認は操作しません。',target:'.tabs',fallback:'#search,#workflow,main,body'},
    {id:'09',route:'owner',title:'オーナーメニュー',body:'管理画面の各メニューを確認します。ログイン画面の場合は管理コードを自動入力・自動送信しません。',target:'.side',fallback:'#auth,#code,#loginBtn,main,body',authGated:true},
    {id:'10',route:'owner',title:'商品管理の入口',body:'商品管理メニューの場所だけを確認します。作成・保存・複製・非公開化などは操作しません。',target:'.nav[data-view="products"]',fallback:'.side,#code,#loginBtn,main,body',authGated:true}
  ];
  const pathName=()=>location.pathname.split('/').pop()||'index.html';
  const routeId=()=>{const p=pathName();if(p==='demo-guide.html')return'guide';if(p==='member.html')return'member';if(p==='owner-ipad.html')return'staff';if(p==='owner.html')return'owner';return'customer'};
  const routeUrl=(id)=>ROUTES[id];
  const normalizeState=(raw)=>{
    const step=Math.min(10,Math.max(1,Number(raw?.step||1)));
    const status=['active','complete','skipped'].includes(raw?.status)?raw.status:'active';
    return {version:VERSION,step,route:STEPS[step-1].route,status};
  };
  const readState=()=>{try{return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'));}catch{return normalizeState(null)}};
  const writeState=(s)=>{const clean=normalizeState(s);localStorage.setItem(STORAGE_KEY,JSON.stringify(clean));return clean};
  const stateExists=()=>localStorage.getItem(STORAGE_KEY)!==null;
  const safeFocus=(el)=>{try{el?.focus({preventScroll:true})}catch{try{el?.focus()}catch{}}};
  const firstMatch=(selectors)=>{for(const s of String(selectors||'').split(',').map(x=>x.trim()).filter(Boolean)){const el=document.querySelector(s);if(el&&isVisible(el))return el}return null};
  const isVisible=(el)=>{if(!el)return false;const cs=getComputedStyle(el),r=el.getBoundingClientRect();return cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity)!==0&&r.width>0&&r.height>0};
  let root,card,highlight,launcher,previousFocus=null,currentTarget=null,raf=0,drag=null;
  const html=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function inject(){
    if(document.getElementById('dproTutorialRoot'))return;
    root=document.createElement('div');root.id='dproTutorialRoot';root.dataset.version=VERSION;
    root.innerHTML=`<div id="dproTutorialHighlight" aria-hidden="true"></div>
      <div id="dproTutorialLauncher" class="dpro-tutorial-launcher" aria-label="チュートリアル操作"></div>
      <section id="dproTutorialCard" class="dpro-tutorial-card" role="dialog" aria-modal="false" aria-labelledby="dproTutorialTitle" hidden>
        <div id="dproTutorialDragHandle" class="dpro-tutorial-handle" tabindex="0" aria-label="チュートリアルカードをドラッグ">⋮⋮ <span>操作チュートリアル</span></div>
        <button type="button" class="dpro-tutorial-close" id="dproTutorialClose" aria-label="閉じる">×</button>
        <div class="dpro-tutorial-progress" id="dproTutorialProgress"></div>
        <h2 id="dproTutorialTitle"></h2><p id="dproTutorialBody"></p><p id="dproTutorialHint" class="dpro-tutorial-hint"></p>
        <div class="dpro-tutorial-actions">
          <button type="button" id="dproTutorialBack">戻る</button>
          <button type="button" id="dproTutorialSkip" class="sub">スキップ</button>
          <button type="button" id="dproTutorialNext">次へ</button>
        </div>
      </section>`;
    document.body.appendChild(root);
    card=document.getElementById('dproTutorialCard');highlight=document.getElementById('dproTutorialHighlight');launcher=document.getElementById('dproTutorialLauncher');
    renderLauncher();bind();
    const s=readState();if(stateExists()&&s.status==='active'&&s.route===routeId())showStep(s.step,false);
  }
  function renderLauncher(){
    const s=readState(),exists=stateExists();
    const parts=[];
    if(!exists||s.status==='complete'||s.status==='skipped')parts.push('<button type="button" id="dproTutorialStart">チュートリアル開始</button>');
    if(exists&&s.status==='active')parts.push('<button type="button" id="dproTutorialResume">再開</button>');
    if(exists)parts.push('<button type="button" id="dproTutorialReplay" class="sub">最初から</button>');
    launcher.innerHTML=parts.join('');
    document.getElementById('dproTutorialStart')?.addEventListener('click',start);
    document.getElementById('dproTutorialResume')?.addEventListener('click',resume);
    document.getElementById('dproTutorialReplay')?.addEventListener('click',replay);
  }
  function bind(){
    document.getElementById('dproTutorialClose').addEventListener('click',close);
    document.getElementById('dproTutorialBack').addEventListener('click',back);
    document.getElementById('dproTutorialSkip').addEventListener('click',skip);
    document.getElementById('dproTutorialNext').addEventListener('click',next);
    const handle=document.getElementById('dproTutorialDragHandle');
    handle.addEventListener('pointerdown',pointerDown);handle.addEventListener('keydown',handleKeyboardMove);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden){e.preventDefault();close()}});
    addEventListener('resize',scheduleLayout,{passive:true});addEventListener('scroll',scheduleLayout,{passive:true,capture:true});
  }
  function start(){writeState({step:1,status:'active'});goToStep(1)}
  function replay(){writeState({step:1,status:'active'});goToStep(1)}
  function resume(){const s=readState();if(s.status!=='active')return start();goToStep(s.step)}
  function close(){card.hidden=true;highlight.classList.remove('show');currentTarget=null;renderLauncher();safeFocus(launcher.querySelector('button'))}
  function skip(){writeState({...readState(),status:'skipped'});close();renderLauncher()}
  function next(){const s=readState();if(s.step>=10){writeState({...s,status:'complete'});card.hidden=true;highlight.classList.remove('show');renderLauncher();safeFocus(launcher.querySelector('button'));return}goToStep(s.step+1)}
  function back(){const s=readState();if(s.step<=1)return;goToStep(s.step-1)}
  function goToStep(n){const st=STEPS[n-1];writeState({step:n,route:st.route,status:'active'});if(routeId()!==st.route){location.href=routeUrl(st.route);return}showStep(n,true)}
  function showStep(n,focusCard=true){
    const st=STEPS[n-1];if(!st)return;
    if(routeId()!==st.route){goToStep(n);return}
    writeState({step:n,route:st.route,status:'active'});previousFocus=document.activeElement;
    document.getElementById('dproTutorialProgress').textContent=`STEP ${String(n).padStart(2,'0')} / 10`;
    document.getElementById('dproTutorialTitle').textContent=st.title;document.getElementById('dproTutorialBody').textContent=st.body;
    const backBtn=document.getElementById('dproTutorialBack'),nextBtn=document.getElementById('dproTutorialNext');backBtn.disabled=n===1;nextBtn.textContent=n===10?'完了':'次へ';
    currentTarget=firstMatch(st.target)||firstMatch(st.fallback);
    const exact=firstMatch(st.target);document.getElementById('dproTutorialHint').textContent=exact?'強調表示された場所を確認してください。':(st.authGated?'ログイン前のため安全なログイン領域を案内しています。チュートリアルは認証操作を行いません。':'対象が見つからないため安全な代替位置で案内しています。');
    card.hidden=false;renderLauncher();scheduleLayout();if(focusCard)safeFocus(document.getElementById('dproTutorialNext'));
  }
  function scheduleLayout(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{layoutHighlight();clampCard()})}
  function layoutHighlight(){if(card.hidden||!currentTarget||!isVisible(currentTarget)){highlight.classList.remove('show');return}const r=currentTarget.getBoundingClientRect(),pad=6;highlight.style.left=`${Math.max(2,r.left-pad)}px`;highlight.style.top=`${Math.max(2,r.top-pad)}px`;highlight.style.width=`${Math.max(0,Math.min(innerWidth-4,r.right+pad)-Math.max(2,r.left-pad))}px`;highlight.style.height=`${Math.max(0,Math.min(innerHeight-4,r.bottom+pad)-Math.max(2,r.top-pad))}px`;highlight.classList.add('show')}
  function clampCard(){if(!card||card.hidden)return;const r=card.getBoundingClientRect(),m=8;let x=r.left,y=r.top;x=Math.min(Math.max(m,x),Math.max(m,innerWidth-r.width-m));y=Math.min(Math.max(m,y),Math.max(m,innerHeight-r.height-m));if(Math.abs(x-r.left)>.5||Math.abs(y-r.top)>.5){card.style.left=`${x}px`;card.style.top=`${y}px`;card.style.right='auto';card.style.bottom='auto'}}
  function pointerDown(e){if(e.button!==undefined&&e.button!==0)return;const h=e.currentTarget,r=card.getBoundingClientRect();drag={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};try{h.setPointerCapture?.(e.pointerId)}catch{}h.addEventListener('pointermove',pointerMove);h.addEventListener('pointerup',pointerUp);h.addEventListener('pointercancel',pointerUp);e.preventDefault()}
  function pointerMove(e){if(!drag||e.pointerId!==drag.id)return;card.style.left=`${e.clientX-drag.dx}px`;card.style.top=`${e.clientY-drag.dy}px`;card.style.right='auto';card.style.bottom='auto';clampCard()}
  function pointerUp(e){if(!drag||e.pointerId!==drag.id)return;const h=e.currentTarget;try{h.releasePointerCapture?.(e.pointerId)}catch{}h.removeEventListener('pointermove',pointerMove);h.removeEventListener('pointerup',pointerUp);h.removeEventListener('pointercancel',pointerUp);drag=null;clampCard()}
  function handleKeyboardMove(e){const amount=e.shiftKey?40:12;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=card.getBoundingClientRect();let x=r.left,y=r.top;if(e.key==='ArrowLeft')x-=amount;if(e.key==='ArrowRight')x+=amount;if(e.key==='ArrowUp')y-=amount;if(e.key==='ArrowDown')y+=amount;card.style.left=`${x}px`;card.style.top=`${y}px`;card.style.right='auto';card.style.bottom='auto';clampCard()}
  function monitorMutations(){
    if(window.__dproTutorialFetchWrapped)return;window.__dproTutorialFetchWrapped=true;
    const nativeFetch=window.fetch;if(typeof nativeFetch==='function')window.fetch=function(input,init={}){const method=String(init?.method||'GET').toUpperCase();if(!SAFE_METHODS.has(method)&&window.__DPRO_TUTORIAL_QA_ACTIVE__){window.__DPRO_TUTORIAL_MUTATIONS__=(window.__DPRO_TUTORIAL_MUTATIONS__||[]).concat([{method,url:String(input)}])}return nativeFetch.apply(this,arguments)};
  }
  monitorMutations();
  const api={version:VERSION,storageKey:STORAGE_KEY,steps:STEPS.map(x=>({...x})),start,resume,replay,showStep,getState:readState,routeId,close};
  Object.defineProperty(window,'DPRO_TUTORIAL_CAKE_V11',{value:Object.freeze(api),configurable:false,writable:false});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject,{once:true});else inject();
})();
