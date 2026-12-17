'use strict';
const $ = id => document.getElementById(id);
const host = 'https://evvdcntejoxrhtnorwhh.supabase.co';
const apikey = 'sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';

async function loadParticipants(room){
    const response=await fetch(host+'/rest/v1/rpc/year_end_2026_participants',{
      method:'POST',cache:'no-store',signal:AbortSignal.timeout(6000),
      headers:{apikey,'Content-Type':'application/json'},
      body:JSON.stringify({room})
    });
    if(!response.ok) throw new Error('Roster unavailable');
    const data=await response.json();
    if(!Array.isArray(data) || data.length<2 || data.length>32 ||
       data.some(p=>!Number.isInteger(p?.num) || typeof p.name!=='string' || !p.name.trim()))
      throw new Error('Invalid roster');
    return data;
}

function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function celebrate(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<90;i++){
    const bit=document.createElement('span');
    bit.className='confetti';
    bit.style.left=Math.random()*100+'%';
    bit.style.background=['#0081C8','#FCB131','#00A651','#EE334E','#1E293B'][i%5];
    document.body.append(bit);
    bit.animate([{transform:'translateY(0)'},{transform:'translateY(105vh) rotate(720deg)'}],
      {delay:Math.random()*700,duration:1600+Math.random()*1500}).onfinish=()=>bit.remove();
  }
}

let room, roster, game, numbered;
const key=n=>'pingpong-2026-v1-'+n;
function read(n){
  try{
    const item=JSON.parse(localStorage.getItem(key(n)));
    if(item?.until>Date.now()) return item;
    if(item) localStorage.removeItem(key(n));
  }catch{}
}
function save(){
  try{
    game.until=Date.now()+86400000;
    localStorage.setItem(key(room),JSON.stringify(game));
    $('saveState').textContent='이 기기에 임시 저장됨 · 24시간';
  }catch{
    $('saveState').textContent='저장 실패 · 새로고침하지 마세요';
  }
}
function node(tag,text,cls){
  const el=document.createElement(tag);
  if(text!=null) el.textContent=text;
  if(cls) el.className=cls;
  return el;
}
function button(text,click,cls){
  const b=node('button',text,cls);
  b.onclick=click;
  return b;
}
function dialog(title,message){
  $('heading').textContent=title;
  $('message').textContent=message;
  $('options').replaceChildren();
  $('modal').showModal();
}
function option(label,click,cls){
  const b=button(label,()=>{$('modal').close();click()},cls);
  $('options').append(b);
  return b;
}
function ask(title,message,click){
  dialog(title,message);
  option('확인',click,'primary');
}
function select(n){
  room=n;
  for(const [i,b] of [...$('classes').children].entries()) b.setAttribute('aria-pressed',String(i+1===room));
  $('start').disabled=false;
  $('resume').hidden=!read(room);
  $('resume').textContent=room+'반 기록 이어하기';
}
for(let n=1;n<=10;n++){
  const b=button(n+'반',()=>select(n));
  b.setAttribute('aria-pressed','false');
  $('classes').append(b);
  read(n);
}
function home(){
  guideShown=false;
  game=roster=null;
  $('arena').hidden=$('attendance').hidden=true;
  $('setup').hidden=$('pick').hidden=false;
  for(const id of ['names','cards','extra','options']) $(id).replaceChildren();
  $('message').textContent=$('heading').textContent='';
  select(room);
}
function rosterNotice(resume,offline){
  dialog(offline?'인터넷 연결이 필요합니다':'학생 명렬을 불러오지 못했습니다',
    '학생 명렬을 불러오려면 인터넷 연결이 필요합니다. 연결을 확인한 후 다시 시도해 주세요.');
  option('다시 시도',()=>openRoom(resume),'primary');
  option('출석번호로 진행',()=>openRoom(resume,true));
}
async function openRoom(resume,useNumbers=false){
  if(!useNumbers && !navigator.onLine) return rosterNotice(resume,true);
  const saved=resume && read(room);
  const buttons=$('pick').querySelectorAll('button');
  buttons.forEach(b=>b.disabled=true);
  $('start').textContent='명렬 불러오는 중…';
  try{
    roster=useNumbers
      ? Array.from({length:32},(_,i)=>({num:i+1,name:''}))
      : await loadParticipants(room);
    numbered=useNumbers;
  }catch(error){
    return rosterNotice(resume,!navigator.onLine || error instanceof TypeError || error.name==='TimeoutError');
  }finally{
    buttons.forEach(b=>b.disabled=false);
    $('start').textContent='학급 명렬 불러오기';
  }
  if(saved){
    game=saved;
    render();
  }else attendance();
}
$('start').onclick=()=>openRoom(false);
$('resume').onclick=()=>openRoom(true);
$('change').onclick=home;
$('back').onclick=()=>game?render():home();

function attendance(){
  $('setup').hidden=$('attendance').hidden=false;
  $('arena').hidden=$('pick').hidden=true;
  $('back').textContent=game?'돌아가기':'학급 선택';
  $('roomTitle').textContent='3학년 '+room+'반 · 출석 확인';
  $('hint').textContent=numbered?'실제 참가 번호만 선택하세요.':'결석한 학생의 체크를 해제하세요.';
  $('names').replaceChildren();
  for(const p of roster){
    const label=node('label'), input=node('input');
    input.type='checkbox';
    input.value=p.num;
    input.checked=!game || game.groups.flat().includes(p.num);
    label.append(input,p.num+'번 '+p.name);
    $('names').append(label);
  }
  update();
}
function present(){return [...$('names').querySelectorAll('input:checked')].map(b=>Number(b.value))}
function update(){
  const n=present().length;
  $('summary').textContent=n+'명 참가 · '+(n<8?'8개 조를 만들려면 8명 이상 필요합니다.':'8개 조 · 조별 최대 4명');
  $('draw').disabled=n<8;
}
$('names').onchange=update;
function draw(ids){
  const groups=Array.from({length:8},()=>[]);
  shuffle(ids).forEach((num,i)=>groups[i%8].push(num));
  game={groups,scores:groups.map(()=>[null,null]),extra:[],playing:false,absent:roster.map(p=>p.num).filter(num=>!ids.includes(num))};
  render();
}
$('draw').onclick=()=>{
  const apply=()=>draw(present());
  if(game || read(room)) ask('조를 새로 편성할까요?',room+'반의 기존 편성과 점수가 모두 삭제됩니다.',apply);
  else apply();
};
$('reset').onclick=()=>ask('다시 섞을까요?','현재 참가자만 다시 배정하고 점수를 초기화합니다.',()=>draw(game.groups.flat()));
$('erase').onclick=()=>ask(room+'반 기록을 삭제할까요?','조 편성과 점수를 지우고 학급 선택 화면으로 돌아갑니다.',()=>{
  try{localStorage.removeItem(key(room));home()}catch{dialog('삭제 실패','브라우저 저장소 설정을 확인하세요.')}
});
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면';
function label(num){return roster.find(p=>p.num===num)?.name || num+'번'}
function icon(kind){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('class',kind);
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',kind==='transfer'?'M3 7h18l-5-5M21 17H3l5 5':'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7');
  svg.append(path);
  return svg;
}
function exchange(i,num,j,other){
  const a=game.groups[i], b=game.groups[j];
  const x=a.indexOf(num), y=b.indexOf(other);
  if(i===j || x<0 || y<0) return;
  a[x]=other;
  b[y]=num;
  render();
}
function enableDrag(btn,i,num){
  btn.className='person';
  btn.dataset.group=i;
  btn.dataset.student=num;
  let dragged=false;
  btn.onclick=e=>{if(!dragged || !e.detail) move(i,num)};
  btn.onpointerdown=start=>{
    if(!start.isPrimary || start.button!==0) return;
    dragged=false;
    const rect=btn.getBoundingClientRect();
    const grabX=start.clientX-rect.left;
    btn.setPointerCapture(start.pointerId);
    let ghost,target,frame,x,y;
    function highlight(){
      const hit=document.elementFromPoint(x,y)?.closest('.person');
      const next=hit && Number(hit.dataset.group)!==i ? hit : null;
      if(next===target) return;
      target?.classList.remove('swap-target');
      target=next;
      target?.classList.add('swap-target');
    }
    function scroll(){
      if(!btn.isConnected) return finish();
      const dy=y<48?-10:y>innerHeight-48?10:0;
      if(dy){
        window.scrollBy(0,dy);
        highlight();
      }
      frame=requestAnimationFrame(scroll);
    }
    function finish(e){
      cancelAnimationFrame(frame);
      btn.onpointermove=btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=null;
      ghost?.remove();
      btn.classList.remove('dragging');
      target?.classList.remove('swap-target');
      if(dragged && e?.type==='pointerup'){
        x=e.clientX;
        y=e.clientY;
        highlight();
        target?.classList.remove('swap-target');
        if(target) exchange(i,num,Number(target.dataset.group),Number(target.dataset.student));
      }
    }
    btn.onpointermove=e=>{
      if(e.pointerId!==start.pointerId) return;
      x=e.clientX;
      y=e.clientY;
      if(!dragged){
        if(Math.hypot(x-start.clientX,y-start.clientY)<6) return;
        dragged=true;
        ghost=node('div',label(num),'drag-name');
        ghost.style.width=rect.width+'px';
        document.body.append(ghost);
        btn.classList.add('dragging');
        frame=requestAnimationFrame(scroll);
      }
      ghost.style.transform='translate('+(x-grabX)+'px,'+y+'px) translateY(-125%)';
      highlight();
    };
    btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=finish;
  };
}
function member(i,num){
  const row=node('div',null,'student');
  const transfer=node('button');
  enableDrag(transfer,i,num);
  transfer.title=label(num)+' 이동 또는 교환';
  transfer.setAttribute('aria-label',transfer.title);
  transfer.append(label(num),icon('transfer'));
  const remove=button('',()=>{
    game.groups[i].splice(game.groups[i].indexOf(num),1);
    game.absent.push(num);
    render();
  },'remove');
  remove.title=label(num)+' 조에서 제외';
  remove.setAttribute('aria-label',remove.title);
  remove.append(icon('trash'));
  row.append(transfer,remove);
  return row;
}
$('restore').onclick=()=>{
  dialog('제외한 학생 복귀','다시 참가할 학생을 선택하세요.');
  for(const num of game.absent){
    option(label(num),()=>{
      dialog(label(num),'복귀할 조를 선택하세요.');
      game.groups.forEach((to,i)=>{
        option((i+1)+'조 · '+to.length+'명',()=>{
          to.push(num);
          game.absent.splice(game.absent.indexOf(num),1);
          render();
        }).disabled=to.length>=4;
      });
    });
  }
};
function move(i,num){
  const from=game.groups[i];
  dialog(label(num)+' · '+(i+1)+'조','이동할 조를 선택하세요. 4명인 조는 학생을 맞바꿀 수 있습니다.');
  game.groups.forEach((to,j)=>{
    if(i===j) return;
    const swap=to.length===4 || (from.length===1 && to.length>0);
    option((j+1)+'조 · '+to.length+'명'+(swap?' 교환':''),()=>{
      if(!swap){
        from.splice(from.indexOf(num),1);
        to.push(num);
        render();
        return;
      }
      dialog((j+1)+'조와 교환',label(num)+' 학생과 자리를 바꿀 학생을 선택하세요.');
      to.forEach(other=>option(label(other),()=>exchange(i,num,j,other)));
    });
  });
}
// Only a tie for the best completed total starts a new round.
function standings(){
  const totals=game.scores.map(row=>row.reduce((s,v)=>s+(v??0),0));
  const done=game.scores.flat().filter(v=>v!==null).length;
  const ranks=totals.map(t=>1+totals.filter(x=>x>t).length);
  const rounds=[];
  let leaders=done===16?ranks.flatMap((r,i)=>r===1?[i]:[]):[];
  while(leaders.length>1){
    const row=game.extra[rounds.length] || {};
    rounds.push(leaders);
    if(leaders.some(i=>row[i]==null)) break;
    const high=Math.max(...leaders.map(i=>row[i]));
    const next=leaders.filter(i=>row[i]===high);
    for(const i of leaders) ranks[i]=1+leaders.filter(j=>row[j]>row[i]).length;
    leaders=next;
  }
  return {totals,done,ranks,rounds,leaders};
}
function score(i,r){
  const extra=r>=2;
  const prev=extra?game.extra[r-2]?.[i]:game.scores[i][r];
  dialog((i+1)+'조 · '+(extra?'추가 경기 '+(r-1):(r+1)+'차'),'공이 들어 있는 칸의 수를 선택하세요.');
  function set(v){
    if((prev??null)===v) return;
    function apply(){
      if(extra){
        game.extra.length=r-1;
        (game.extra[r-2]??={})[i]=v;
      }else{
        game.scores[i][r]=v;
        game.extra=[];
      }
      render();
    }
    if(game.extra.length>Math.max(0,r-1)) ask('점수를 수정할까요?','이후 추가 경기 기록은 초기화됩니다.',apply);
    else apply();
  }
  for(let v=0;v<=10;v++) option(v+'점',()=>set(v),prev===v?'active':'');
  option('지우기',()=>set(null));
}
function render(){
  $('setup').hidden=true;
  $('arena').hidden=false;
  const {groups,playing,scores}=game;
  const {totals,done,ranks,rounds,leaders}=standings();
  const win=playing && leaders.length===1;
  $('team').textContent='3학년 '+room+'반 · '+groups.flat().length+'명'+(numbered?' · 번호 모드':'');
  $('phase').textContent=!playing?'조 편성':win?'🏆 '+(leaders[0]+1)+'조 우승':leaders.length?'공동 1위 · 추가 경기':'실시간 점수판';
  $('info').textContent=!playing?'':done<16?done+' / 16회 입력 · 원하는 순서로 점수를 누르세요. 순위는 현재 합계 기준입니다.':win?'최종 순위 · 20점 만점':'아래에서 동점 조의 점수를 입력하세요. 추가 점수는 합계에 포함되지 않습니다.';
  game.absent??=roster.map(p=>p.num).filter(n=>!groups.flat().includes(n));
  $('restore').hidden=playing || !game.absent.length;
  $('restore').textContent='제외 학생 복귀 ('+game.absent.length+')';
  $('action').disabled=!playing && groups.some(g=>!g.length);
  if(!playing){
    $('info').replaceChildren('다른 조 학생 이름 위로 드래그하면 서로 자리가 바뀝니다.　',icon('transfer'),' 이동·교환　',icon('trash'),' 결석자 제외');
    if($('action').disabled) $('info').append(' · 모든 조에 1명 이상 배정하세요.');
  }
  $('action').textContent=!playing?'경기 시작':win?'우승 발표':'조 편성 수정';
  $('action').onclick=()=>{
    if(win){
      dialog('🏆 '+(leaders[0]+1)+'조 우승!',groups[leaders[0]].map(label).join(' · ')+' ｜ 합계 '+totals[leaders[0]]+'점');
      celebrate();
    }else{
      game.playing=!playing;
      render();
    }
  };
  $('edit').textContent=playing?'조 편성 수정':'출석 수정';
  $('edit').hidden=playing&&!win;
  $('edit').onclick=()=>{
    if(!playing) return attendance();
    game.playing=false;
    render();
  };
  $('cards').replaceChildren();
  groups.forEach((members,i)=>{
    const filled=scores[i].some(v=>v!==null);
    const card=node('article',null,playing&&filled&&ranks[i]===1?'leader':'');
    const title=node('h3',(i+1)+'조');
    title.append(node('em',!playing?members.length+'명':!filled?'미입력':win&&ranks[i]===1?'🏆 우승':ranks[i]+'위'));
    const list=node('div',null,playing?'members':'members editing');
    members.forEach(num=>{
      if(!playing) return list.append(member(i,num));
      list.append(node('span',label(num)));
    });
    card.append(title,list);
    if(playing){
      const row=node('div',null,'scores');
      scores[i].forEach((v,r)=>{
        const b=button('',()=>score(i,r));
        b.append(node('small',(r+1)+'차'),v??'–');
        b.setAttribute('aria-label',(i+1)+'조 '+(r+1)+'차 '+(v??'미입력'));
        row.append(b);
      });
      const sum=node('div',null,'total');
      sum.append(node('small','합계'),filled?totals[i]:'–');
      row.append(sum);
      card.append(row);
    }
    $('cards').append(card);
  });
  $('extra').hidden=!playing||!rounds.length;
  $('extra').replaceChildren();
  rounds.forEach((teams,r)=>{
    const row=node('div');
    row.append(node('b','추가 경기 '+(r+1)+'회 '));
    for(const i of teams) row.append(button((i+1)+'조 · '+(game.extra[r]?.[i]??'입력')+' ',()=>score(i,r+2)));
    $('extra').append(row);
  });
  save();
  $('help').hidden=playing;
  if(!playing && !guideShown){
    guideShown=true;
    showGuide();
  }
}

const guide=$('guide');
let guideShown=false;
function showGuide(){
  window.scrollTo(0,0);
  guide.showModal();
  guide.scrollTop=0;
  positionGuide();
}
function positionGuide(){
  if(!guide.open || getComputedStyle($('arrows')).display==='none') return;
  const top=$('action').getBoundingClientRect().bottom+Math.max(30,innerHeight*.05);
  guide.style.setProperty('--tip-top',top+'px');
  const bottom=Math.max(...['attendanceTip','shuffleTip','startTip'].map(id=>$(id).getBoundingClientRect().bottom));
  guide.style.setProperty('--tip-row',Math.max(bottom+24,innerHeight*.57)+'px');
  const holes=[],arrows=[];
  function point(id,el,side){
    if(!el) return;
    const t=el.getBoundingClientRect(), box=$(id).getBoundingClientRect();
    const rect='<rect x="'+(t.left-2)+'" y="'+(t.top-2)+'" width="'+(t.width+4)+'" height="'+(t.height+4)+'" rx="10"';
    holes.push(rect+' fill="black"/>');
    arrows.push(rect+'/>');
    const x=side==='left'?t.right+9:side==='right'?t.left-9:t.left+t.width/2;
    const y=side?t.top+t.height/2:t.bottom+10;
    const a=side==='left'?box.left:side==='right'?box.right:Math.min(box.right-26,Math.max(box.left+26,x-28));
    const b=side?box.top+box.height/2:box.top;
    const mid=side?((a+x)/2+' '+b+' '+(a+x)/2+' '+y):(a+' '+(b+y)/2+' '+x+' '+(b+y)/2);
    arrows.push('<path d="M'+a+' '+b+' C'+mid+' '+x+' '+y+'" marker-end="url(#tip)"/>');
  }
  point('attendanceTip',$('edit'));
  point('shuffleTip',$('reset'));
  point('startTip',$('action'));
  function nearest(id,selector){
    const box=$(id).getBoundingClientRect();
    const distance=el=>Math.abs(el.getBoundingClientRect().top-box.top-box.height/2);
    return [...document.querySelectorAll(selector)].sort((a,b)=>distance(a)-distance(b))[0];
  }
  point('moveTip',nearest('moveTip','article:nth-child(4n+1) .person'),'left');
  point('removeTip',nearest('removeTip','article:nth-child(4n) .remove'),'right');
  $('holes').innerHTML=holes.join('');
  $('pointers').innerHTML=arrows.join('');
}
$('help').onclick=showGuide;
guide.onclick=()=>guide.close();
window.addEventListener('resize',positionGuide);
new ResizeObserver(positionGuide).observe($('bar'));
