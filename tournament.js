'use strict';
const $ = id => document.getElementById(id);
const eventName = new URLSearchParams(location.search).get('event') === 'cap' ? '뚜껑던지기' : '물병세우기';
document.title = eventName + ' 토너먼트';
document.querySelectorAll('.event').forEach(el => el.textContent = eventName);
const host = 'https://evvdcntejoxrhtnorwhh.supabase.co';
const apikey = 'sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
let room, roster, slots, results;
for(let i=1;i<=10;i++){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=i+'반';
  button.setAttribute('aria-pressed','false');
  button.onclick=()=>{
    room=i;
    for(const item of $('classes').children) item.setAttribute('aria-pressed',String(item===button));
    $('start').disabled=false;
    $('error').textContent='';
  };
  $('classes').append(button);
}
$('entry').onsubmit=async e=>{
  e.preventDefault();
  if(!room || $('start').disabled) return;
  const controls=$('entry').querySelectorAll('button,input');
  controls.forEach(el=>el.disabled=true);
  $('error').textContent='';
  $('start').textContent='명렬 불러오는 중…';
  try{
    const response=await fetch(host+'/rest/v1/rpc/year_end_2026_names',{
      method:'POST',cache:'no-store',signal:AbortSignal.timeout(15000),
      headers:{apikey,'Content-Type':'application/json'},
      body:JSON.stringify({room})
    });
    if(!response.ok) throw new Error('Roster unavailable');
    const data=await response.json();
    if(data.length<2 || data.length>32 || data.some(p=>!p.name))
      return $('error').textContent='3학년 '+room+'반 명렬을 확인하세요. 참가 인원은 2~32명이어야 합니다.';
    roster=data;
    $('team').textContent='3학년 '+room+'반 · '+data.length+'명';
    $('setup').hidden=true;
    $('arena').hidden=false;
    draw();
  }catch{
    $('error').textContent='연결을 확인하고 다시 시도해 주세요.';
  }finally{
    controls.forEach(el=>el.disabled=false);
    $('start').textContent='무작위 대진표 만들기';
  }
};

function shuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
// Binary tree: leaves 32..63, winner of each pair at floor(index/2).
function draw(){
  slots=Array(64).fill(null);
  results=new Map();
  const players=shuffle([...roster]);
  // Distribute empty places evenly across halves and quarters.
  const order=[0];
  for(let step=16;step>=1;step/=2) order.push(...order.map(n=>n+step));
  const mask=Math.floor(Math.random()*32);
  players.forEach((player,i)=>slots[32+(order[i]^mask)]=player);
  render();
}
function resolve(){
  // null = empty branch, undefined = match in progress
  for(let i=31;i>=1;i--){
    const a=slots[2*i], b=slots[2*i+1];
    slots[i]=a===null?b:b===null?a:results.get(i);
  }
}
function ask(title,message,action){
  const dialog=$('confirm');
  dialog.querySelector('h2').textContent=title;
  dialog.querySelector('p').textContent=message;
  dialog.returnValue='';
  dialog.onclose=()=>{if(dialog.returnValue==='ok') action()};
  dialog.showModal();
}
function choose(i){
  const match=i>>1, player=slots[i];
  if(!player || !slots[i^1] || results.get(match)===player) return;
  const affected=[];
  for(let parent=match>>1;parent;parent>>=1){
    if(results.has(parent)) affected.push(parent);
  }
  function apply(){
    affected.forEach(key=>results.delete(key));
    results.set(match,player);
    render(player);
    if(match===1) celebrate();
  }
  if(affected.length) ask('승자를 변경할까요?', '이 대진에 이어진 '+affected.length+'경기의 결과가 취소됩니다. 다른 경기 기록은 유지됩니다.',apply);
  else apply();
}
const rounds=['32강','16강','8강','4강','결승','4강','8강','16강','32강'];
for(const round of rounds){
  const heading=document.createElement('span');
  heading.textContent=round;
  $('labels').append(heading);
}
function point(i){
  const width=2**Math.floor(Math.log2(i));
  const side=i>=width*1.5;
  const col=Math.log2(width)-1;
  return [450+(side?1:-1)*col*100,width===2?(side?1200:400):((i% (width/2))+.5)*3200/width];
}
function render(last){
  resolve();
  const field=$('players'), lines=[];
  field.replaceChildren();
  for(let i=32;i>=2;i/=2){
    for(let j=i;j<2*i;j++){
      const [x,y]=point(j), [px,py]=j<4?[450,800]:point(j>>1);
      const player=slots[j], rival=slots[j^1], winner=slots[j>>1];
      const won=player && player===winner;
      const accent=j<4?'#ffda69':x<450?'#50e7fc':'#ff85c4';
      // Finalists are stacked at center. Route the two semifinals around the trophy.
      const d=j<4?'M450 '+y+' V800':
        'M'+x+' '+y+' H'+((x+px)/2)+' V'+py+' H'+px;
      lines.push('<path d="'+d+'" '+(won?'style="stroke:'+accent+'"':'')+'/>');
      const btn=document.createElement('button');
      btn.className='slot';
      btn.style.left=x/9+'%';
      btn.style.top=y/16+'%';
      btn.style.setProperty('--accent',accent);
      btn.disabled=!player || !rival || Boolean(won);
      if(player){
        btn.textContent=player.name;
        if(player.name?.length>3) btn.classList.add('long');
        if(winner) btn.classList.add(won?'win':'lose');
        btn.title=player.name+(won?' · 승자':winner?' · 승자로 변경':rival?' · 승자로 선택':' · 상대 대기');
        btn.setAttribute('aria-label',rounds[(x-50)/100]+' '+btn.title);
        btn.onclick=()=>choose(j);
      }else{
        btn.classList.add('wait');
        btn.textContent=player===null?(rival===null?'—':'부전승'):'승자 대기';
      }
      field.append(btn);
    }
  }
  $('field').querySelector('svg').innerHTML=lines.join('');
  const cup=document.createElement('div');
  cup.id='cup';
  cup.innerHTML='<b>🏆</b>우승<strong></strong>';
  cup.lastChild.textContent=slots[1]?slots[1].name:'';
  field.append(cup);
  $('count').textContent=results.size+' / '+(roster.length-1)+' 경기 완료';
  const progress=document.querySelector('progress');
  progress.max=roster.length-1;
  progress.value=results.size;
  let message='승자를 누르세요. 결과를 바꾸려면 상대를 누르세요. 기록은 창을 닫으면 사라집니다.';
  if(slots[1]) message='🏆 '+slots[1].name+' 학생의 우승을 축하합니다!';
  else if(last){
    const next=slots.indexOf(last);
    message=last.name+' 진출　·　'+(slots[next^1]?'다음 상대는 '+slots[next^1].name+'입니다.':'다음 상대를 기다리는 중입니다.');
  }
  $('status').textContent=message;
}
function celebrate(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for(let i=0;i<90;i++){
    const bit=document.createElement('span');
    bit.className='confetti';
    bit.style.left=Math.random()*100+'%';
    bit.style.background=['#ffda69','#50e7fc','#ff85c4','#ac87ff'][i%4];
    document.body.append(bit);
    bit.animate([{transform:'translateY(0)'},{transform:'translateY(105vh) rotate(720deg)'}],
      {delay:Math.random()*700,duration:1600+Math.random()*1500}).onfinish=()=>bit.remove();
  }
}
$('reset').onclick=()=>ask('대진표를 새로 만들까요?','현재 학급의 모든 경기 기록이 삭제되고 대진표가 무작위로 다시 배정됩니다. 되돌릴 수 없습니다.',draw);
$('change').onclick=()=>ask('학급을 변경할까요?','현재 대진표와 모든 경기 기록이 삭제됩니다.',()=>{
  roster=slots=results=null;
  $('players').replaceChildren();
  $('status').textContent='';
  $('arena').hidden=true;
  $('setup').hidden=false;
});
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면';
window.addEventListener('beforeunload',e=>{
  if(results?.size){e.preventDefault();e.returnValue=true}
});
