'use strict';
const $ = id => document.getElementById(id);
const host = 'https://evvdcntejoxrhtnorwhh.supabase.co';
const apikey = 'sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
let room, roster, slots, results, usingNumbers;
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
    roster=data;
    usingNumbers=false;
  }catch{
    roster=Array.from({length:32},(_,i)=>({num:i+1,name:(i+1)+'번'}));
    usingNumbers=true;
  }finally{
    controls.forEach(el=>el.disabled=false);
    $('start').textContent='무작위 대진표 만들기';
  }
  $('team').textContent='3학년 '+room+'반 · '+(usingNumbers?'출석번호 1~32번':roster.length+'명');
  $('setup').hidden=true;
  $('arena').hidden=false;
  $('viewport').scrollTo(0,0);
  draw();
  showGuide();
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
function ask(title,message,action,confirmLabel='확인'){
  const dialog=$('confirm');
  dialog.querySelector('[value="ok"]').textContent=confirmLabel;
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
      const accent=j<4?'var(--gold)':x<450?'var(--blue)':'var(--teal)';
      // Finalists are stacked at center. Route the two semifinals around the trophy.
      const d=j<4?'M450 '+y+' V800':
        'M'+x+' '+y+' H'+((x+px)/2)+' V'+py+' H'+px;
      if(won) lines.push('<path d="'+d+'" style="stroke:'+accent+'"/>');
      else lines.unshift('<path d="'+d+'"/>');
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
  if(usingNumbers) message='명렬을 불러오지 못해 출석번호로 배정했습니다. 승자의 번호를 누르세요.';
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
    bit.style.background=['#0081C8','#FCB131','#00A651','#EE334E','#1E293B'][i%5];
    document.body.append(bit);
    bit.animate([{transform:'translateY(0)'},{transform:'translateY(105vh) rotate(720deg)'}],
      {delay:Math.random()*700,duration:1600+Math.random()*1500}).onfinish=()=>bit.remove();
  }
}
$('showRoster').onclick=()=>{
  $('rosterTitle').textContent='3학년 '+room+'반 명렬';
  $('rosterInfo').textContent=usingNumbers
    ? '명렬을 불러오지 못해 대진표에 사용한 번호만 표시합니다.'
    : '참가자 '+roster.length+'명 · 출석번호순';
  const list=$('rosterList');
  list.replaceChildren();
  list.style.setProperty('--rows',Math.ceil(roster.length/4));
  list.style.setProperty('--mobile-rows',Math.ceil(roster.length/2));
  for(const player of [...roster].sort((a,b)=>a.num-b.num)){
    const item=document.createElement('li');
    const number=document.createElement('span');
    number.textContent=player.num+'번';
    item.append(number);
    if(!usingNumbers) item.append(player.name);
    list.append(item);
  }
  $('rosterDialog').showModal();
  $('rosterDialog').scrollTop=0;
};
$('rosterDialog').onclose=()=>$('rosterList').replaceChildren();
$('reset').onclick=()=>ask('대진표를 다시 섞을까요?','현재 학급의 모든 경기 기록이 삭제되고 대진표가 무작위로 다시 배정됩니다. 되돌릴 수 없습니다.',draw,'다시 섞기');
$('change').onclick=()=>ask('학급을 변경할까요?','현재 대진표와 모든 경기 기록이 삭제됩니다.',()=>{
  roster=slots=results=null;
  $('players').replaceChildren();
  $('status').textContent='';
  $('arena').hidden=true;
  $('setup').hidden=false;
});
$('full').hidden=!document.fullscreenEnabled;
const guide=$('guide');
function showGuide(){
  $('fullTip').hidden=$('full').hidden;
  guide.showModal();
  guide.scrollTop=0;
  positionGuide();
}
function positionGuide(){
  if(!guide.open) return;
  const top=document.querySelector('#arena header').getBoundingClientRect().bottom;
  guide.style.setProperty('--top',top+'px');
  const compact=getComputedStyle($('resetTip')).position==='static';
  const holes=[], pointers=[];
  function pointTo(tipId,target,side){
    const t=target.getBoundingClientRect(), box=$(tipId).getBoundingClientRect();
    const rect='<rect x="'+(t.left-3)+'" y="'+(t.top-3)+'" width="'+(t.width+6)+'" height="'+(t.height+6)+'" rx="10"';
    holes.push(rect+' fill="black"/>');
    pointers.push(rect+'/>');
    let path;
    if(side==='up'){
      const x=t.left+t.width/2, y=t.bottom+10;
      const start=Math.max(box.left+24,Math.min(box.right-24,x-24));
      const mid=(y+box.top)/2;
      path='M'+start+' '+box.top+' C'+start+' '+mid+' '+x+' '+mid+' '+x+' '+y;
    }else{
      const y=t.top+t.height/2;
      path='M'+box.left+' '+(box.top+box.height/2)+' Q'+(box.left-18)+' '+(y-12)+' '+(t.right+10)+' '+y;
    }
    pointers.push('<path d="'+path+'" marker-end="url(#tip)"/>');
  }
  pointTo('resetTip',$('reset'),'up');
  if(!compact){
    pointTo('changeTip',$('change'),'up');
    pointTo('rosterTip',$('showRoster'),'up');
    if(!$('full').hidden) pointTo('fullTip',$('full'),'up');
    pointTo('cupTip',$('cup'),'left');
  }
  const winBox=$('winTip').getBoundingClientRect();
  const players=[...document.querySelectorAll('.slot:enabled:not(.lose)')];
  const distance=el=>Math.abs(el.getBoundingClientRect().top-winBox.top-winBox.height/2);
  const student=players.filter(el=>{
    const r=el.getBoundingClientRect();
    return r.left>=0 && r.right+34<winBox.left && r.top>top && r.bottom<innerHeight-40;
  }).sort((a,b)=>distance(a)-distance(b))[0];
  if(student) pointTo('winTip',student,'left');
  $('holes').innerHTML=holes.join('');
  $('pointers').innerHTML=pointers.join('');
}
$('help').onclick=showGuide;
guide.onclick=()=>guide.close();
window.addEventListener('resize',positionGuide);
new ResizeObserver(positionGuide).observe(document.querySelector('#arena header'));
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.onfullscreenchange=()=>$('full').textContent=document.fullscreenElement?'전체 화면 종료':'전체 화면';
window.addEventListener('beforeunload',e=>{
  if(results?.size){e.preventDefault();e.returnValue=true}
});
