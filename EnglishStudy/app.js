const $ = s => document.querySelector(s);
const main = $('main'), modal = $('dialog');
const paths = {
 history:'M3 4v6h6 M3 10a9 9 0 1 1 1 7 M12 7v5l3 2',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 back:'M15 5l-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7', close:'M6 6l12 12M18 6 6 18',
 audio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 check:'M4 12l5 5L20 6', lock:'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 flip:'M3 9q9-10 18 0m0-5v5h-5M21 15q-9 10-18 0m0 5v-5h5',
 leaf:'M20 3C18 6 4 2 4 13a7 7 0 0 0 7 7C22 20 20 7 20 3ZM3 21l11-11'
};
function icon(k,n=20){return `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
$('nav button').innerHTML=icon('history')+'<span>학습 기록</span>';
$('nav button:last-child').innerHTML=icon('settings');
const art={
 mem:'<g transform="rotate(-15 27 27)"><rect x="4" y="5" width="35" height="42" rx="6" fill="#52b77f"/><rect x="8" y="9" width="35" height="42" rx="6" fill="#98e690"/></g><rect x="16" y="10" width="35" height="42" rx="6" fill="#179963"/><path fill="white" d="M32 19h4l9 22h-5l-2-5h-9l-2 5h-5zm1.5 5-3 8h6z"/>',
 recall:'<path fill="#ffab30" d="M30 5C7 5 6 28 17 36q5 4 5 10h16q0-6 5-10C54 28 53 5 30 5"/><circle cx="27" cy="22" r="15" fill="#ffd754"/><path stroke="white" stroke-width="4" fill="none" d="M23 25l6 6 9-11"/><rect x="22" y="44" rx="4" width="16" height="9" fill="#cb8130"/>',
 match:'<path fill="#9880ee" d="M4 11h13a7 7 0 1 1 13 0h11v12a7 7 0 1 1 0 13v12H28a7 7 0 1 0-13 0H4z"/><path fill="#6851d0" d="M30 11h11v12a7 7 0 1 1 0 13v12H28a7 7 0 0 0-7-10z"/>',
 test:'<rect fill="#509ae4" x="9" y="6" rx="7" width="39" height="48"/><rect fill="white" x="14" y="11" rx="3" width="29" height="37"/><rect fill="#296cba" x="20" y="3" rx="3" width="17" height="12"/><path d="M20 29l6 6 11-12" stroke="#439bec" stroke-width="4" fill="none"/>'
};
const labels={mem:'암기',recall:'리콜',match:'매칭',test:'테스트'};
function shuffle(a){
 const b=[...a];
 for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b;
}
const days=[28,30,31];
const passPercent=90;
const minimumCorrect=count=>Math.ceil(count*passPercent/100);
const keepPass=(prior,next)=>prior?.pass&&(!next.pass||next.correct<=prior.correct);
const dayName=d=>'12월 '+d+'일'+(d===31?' 총정리':'');
// The school schedule is fixed to December 2026 in Korea.
const due=d=>'2026-12-'+d;
const schoolDate=t=>new Date(Date.parse(t)+9*3600000).toISOString().slice(0,10);
let serverDate=null, retryClock=null, midnightTimer;
function checkDate(){
 if(retryClock||document.hidden)return;
 if(busy){setTimeout(checkDate,500);return}
 withServerTime(()=>{});
}
async function readServerTime(){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),6500);
 try{
  const url=new URL('index.html',location.href);
  url.searchParams.set('clock',crypto.getRandomValues(new Uint32Array(4)).join('-'));
  const response=await fetch(url,{method:'HEAD',cache:'no-store',redirect:'error',signal:controller.signal});
  const stamp=Date.parse(response.headers.get('Date'));
  // Pages sets Date at the edge even on a cache hit. Age describes the file.
  if(!response.ok||!Number.isFinite(stamp))throw Error('No server date');
  return new Date(stamp).toISOString();
 }finally{clearTimeout(timer)}
}
// Keep the pending action in memory. An unverified completion never reaches storage.
async function withServerTime(action){
 busy=true;
 const wait=setTimeout(()=>toast('서버 시각을 확인하고 있어요…'),400);
 let time;
 try{time=await readServerTime()}
 catch{
  retryClock=action;
  if(!$('#clockError')){
   if(modal.open)modal.close();
   main.hidden=true;
   main.insertAdjacentHTML('afterend','<article id="clockError"><h2>서버 시각을 확인할 수 없어요</h2><p>인터넷 연결을 확인하고 다시 시도해 주세요. 새로고침하면 저장하지 않은 진도가 사라져요.</p>'+btn('sync','다시 확인하기','primary')+'</article>');
  }
  return;
 }finally{
  clearTimeout(wait);clearTimeout(toastTimer);$('#toast').textContent='';busy=false;
 }
 retryClock=null;
 $('#clockError')?.remove();main.hidden=false;
 const previous=serverDate;
 serverDate=schoolDate(time);
 clearTimeout(midnightTimer);
 midnightTimer=setTimeout(checkDate,Date.parse(serverDate+'T00:00:00+09:00')+86400000-Date.parse(time)+100);
 if(previous&&previous!==serverDate){
  if(modal.open)modal.close();
  answers=questions=selected=null;
  startApp(false);
  popup('날짜가 바뀌었어요','<p>'+todayText()+'. '+availability()+'</p>'+btn('close','확인','primary'));
  return;
 }
 action(time);
}
function todayText(){
 const [y,m,d]=serverDate.split('-').map(Number);
 return '한국 시간 기준 오늘은 '+y+'년 '+m+'월 '+d+'일입니다';
}
function availability(){
 return day?'오늘은 '+dayName(day)+' 활동만 할 수 있어요.':'오늘은 예정된 활동이 없어요.';
}
function dateNotice(d){
 popup('학습 날짜가 달라요','<p>'+todayText()+'.</p><p>'+dayName(d)+' 활동은 지정일에만 참여할 수 있어요. '+availability()+'</p>'+btn('close','확인','primary'));
}
function startApp(checkLink=true){
 for(const d of days)courses[d]=loadDay(d);
 const requested=new URLSearchParams(location.search).get('day');
 const linkedDay=days.find(d=>String(d)===requested);
 day=days.find(d=>due(d)===serverDate);
 course=state=courses[day];
 steps=course?.steps??[];
 ids=course?.ids??[];
 total=ids.length;
 home();
 if(checkLink&&linkedDay&&linkedDay!==day)dateNotice(linkedDay);
}
const schoolTime=t=>new Date(t).toLocaleTimeString('ko-KR',{timeZone:'Asia/Seoul',hour12:false});
const storageKey=d=>'wordforest.december.v2.'+d;
function previousEvents(d,steps){
 const old=JSON.parse(localStorage.getItem('wordforest.december.v1.'+d));
 const events=[];
 for(const k of steps){
  const rec=old?.records?.[k];
  for(const time of new Set([rec?.first,rec?.latest])){
   if(time)events.push({k,time,pass:true});
  }
 }
 const r=old?.result;
 if(r?.time){
  const event=events.find(e=>e.k==='test'&&e.time===r.time);
  const near=event||events.find(e=>e.k==='test'&&Math.abs(Date.parse(e.time)-Date.parse(r.time))<1000&&schoolDate(e.time)===schoolDate(r.time));
  if(near)near.result=r;
  else events.push({k:'test',time:r.time,pass:r.pass,result:r});
 }
 return events.sort((a,b)=>Date.parse(a.time)-Date.parse(b.time));
}
function loadDay(d){
 const ids=words.map((_,i)=>i).filter(i=>d===31||words[i].day===d);
 const steps=d===31?['mem','recall','test']:['mem','recall','match','test'];
 let events=[],result=null,storageError=false;
 try{
  events=JSON.parse(localStorage.getItem(storageKey(d)))??previousEvents(d,steps);
  events=events.filter(e=>steps.includes(e.k)&&Number.isFinite(Date.parse(e.time)));
 }catch{events=[];storageError=true}
 const records={};
 for(const e of events){
  if(e.deck!==deckId)continue;
  if(schoolDate(e.time)!==due(d))continue;
  if(!steps.slice(0,steps.indexOf(e.k)).every(k=>records[k]))continue;
  if(e.pass&&(e.k!=='test'||e.result))records[e.k]=true;
  if(e.result&&!keepPass(result,e.result))result=e.result;
 }
 return {ids,steps,events,records,result,storageError,mem:records.mem?[]:shuffle(ids),
  recall:records.recall?[]:shuffle(ids),score:records.match?4000:0};
}
const courses={};
let day,course,state,steps,ids,total;
function saveStage(k,time,result=null){
 const pass=result?.pass??true;
 course.events.push({k,time,pass,result,deck:deckId,source:'server'});
 if(pass)course.records[k]=true;
 try{
  localStorage.setItem(storageKey(day),JSON.stringify(course.events));
  course.storageError=false;
 }catch{course.storageError=true}
}
function historyPanel(){
 const rows=days.flatMap(d=>courses[d].events.map(e=>({...e,d})));
 let error=days.some(d=>courses[d].storageError);
 try{
  const old=JSON.parse(localStorage.getItem('wordforest.v1.grade10.가'));
  if(old&&Number.isFinite(Date.parse(old.time)))rows.push({k:'test',time:old.time,result:old,pass:old.pass});
 }catch{error=true}
 const groups=new Map();
 for(const e of rows.reverse().sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))){
  const date=schoolDate(e.time);
  if(!groups.has(date))groups.set(date,[]);
  groups.get(date).push(e);
 }
 let html=error?'<p>기기 저장소를 확인해 주세요.</p>':'';
 for(const [date,items] of groups){
  const [year,month,num]=date.split('-').map(Number);
  const scheduled=days.find(d=>due(d)===date);
  const all=scheduled&&courses[scheduled].steps.every(k=>items.some(e=>e.deck===deckId&&e.d===scheduled&&e.k===k&&e.pass));
  html+=`<section class="dayLog"><h3>${year}년 ${month}월 ${num}일</h3>`;
  if(all)html+='<div class="award">🏆 '+dayName(scheduled)+' 정규 학습 완료</div>';
  for(const e of items){
   const onTime=e.deck===deckId&&e.d&&due(e.d)===date&&e.pass;
   const title=e.d?dayName(e.d)+(e.deck!==deckId?' · 이전 단어':e.d===31?'':' 활동'):'날짜 미지정';
   const value=e.k==='test'?(e.result?Number(e.result.score)+'점 · ':'')+(e.pass?'통과':'미통과'):e.k==='match'?'4,000점':'100%';
   html+=`<div class="log${onTime?' onTime':''}"><div class="logLine"><span>${title}</span><time>${schoolTime(e.time)}</time></div>
    <b>${labels[e.k]} · ${value}${onTime?' <em>✓ 지정일 완료</em>':''}</b></div>`;
  }
  html+='</section>';
 }
 popup('학습 기록',html||'<p>아직 기록이 없어요.</p>');
}
const reviewing=()=>state!==course;
function begin(k){
 stage=k;
 // Only the current stage may change during a review.
 if(done(k)){
  state={...course};
  if(k==='mem'||k==='recall')state[k]=shuffle(ids);
 }
}
let stage='home', busy=false, auto=false;
const progress=k=>k==='test'?(state.result?.score||0):k==='match'?state.score:Math.floor(100*(total-state[k].length)/total);
const done=k=>k==='test'?!!state.result?.pass:k==='match'?progress(k)>=4000:!state[k].length;
const allowed=k=>steps.includes(k)&&steps.slice(0,steps.indexOf(k)).every(done);
const btn=(act,title,css='')=>`<button class="${css}" data-act="${act}">${title}</button>`;
const bar=p=>`<div class="bar"><i style="width:${Math.max(0,p)}%"></i></div>`;
let toastTimer, clock, end, pairs, selected, questions, answers, pos;
function toast(t){
 $('#toast').textContent=t;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>$('#toast').textContent='',2600);
}
function popup(title,html){
 modal.innerHTML=`<div class="row"><h2 id="modalTitle">${title}</h2><button aria-label="닫기" data-act="close">${icon('close')}</button></div>`+html;
 modal.showModal();modal.scrollTop=0;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function burst(el,big=false){
 if(reduced.matches)return;
 const r=el.getBoundingClientRect();
 for(let i=0;i<(big?54:18);i++){
  const p=document.createElement('i'),a=Math.random()*Math.PI*2,d=(big?240:95)*(.42+Math.random());
  p.className='spark';
  p.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${['#ffbd2c','#6cc836','#13b882','#ff8955','#aa86ff'][i%5]}`;
  document.body.append(p);
  const point=(t,y)=>`translate(${Math.sin(a)*d*t}px,${Math.cos(a)*d*t+y}px) rotate(${a*160*t}deg)`;
  p.animate([{transform:'scale(.3)'},{transform:point(.75,-d*.45),opacity:1,offset:.45},{transform:point(1,d*.52),opacity:0}],{duration:(big?1100:610)+Math.random()*350,easing:'ease-out'}).finished.then(()=>p.remove());
 }
}
function speak(id,rate=1){
 const synth=window.speechSynthesis;
 if(!synth)return toast('이 브라우저에서는 발음을 지원하지 않아요.');
 synth.cancel();
 const u=new SpeechSynthesisUtterance(words[id].en);
 const voices=synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
 const v=voices.find(v=>v.localService)||voices[0];
 if(v)u.voice=v;
 u.lang=v?.lang||'en-US';u.rate=rate;
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('영어 음성 또는 인터넷 연결을 확인해 주세요.')};
 synth.speak(u);
}
window.speechSynthesis?.getVoices();
const audio=id=>`<div class="audio">${btn('say:'+id,icon('audio')+' 발음')}${btn('slow:'+id,'0.7× 느리게')}</div>`;
function render(html){
 main.innerHTML=html;
 window.scrollTo(0,0);
}
function home(){
 state=course;
 clearInterval(clock);stage='home';window.speechSynthesis?.cancel();
 const next=steps.find(k=>!done(k)), finished=steps.filter(done).length;
 const header=`<section class="hero">
 <div class="light"></div><span class="tag">${icon('leaf',16)} 영어 단어장</span>
 <h1>영어 단어 암기</h1>
 </section>
 <div class="dates" role="group" aria-label="학습일 선택">${days.map(d=>{
 const c=courses[d],count=Object.keys(c.records).length;
 return `<button data-act="day:${d}" aria-pressed="${day===d}"><strong>12월 ${d}일</strong><small>${d===31?'총정리':'60단어'} · ${day===d?'오늘':count===c.steps.length?'완료':'잠김'}</small></button>`;
 }).join('')}</div>`;
 if(!course)return render(header+`<article><h2>오늘은 예정된 활동이 없어요</h2><p>${todayText()}.</p><p>학습은 각 지정일에만 가능합니다.</p>${btn('history','학습 기록 보기','plain')}</article>`);
 render(header+`
 <div class="row heading"><h2>${day===31?'총정리 · 120단어':day===28?'Day 17·18':'Day 19·20'}</h2><b>${finished} / ${steps.length} 단계 완료</b></div>
 <div class="grid enter ${day===31?'finalDay':''}">${steps.map((k,i)=>{
 const value=progress(k);
 return `<button class="step" data-act="go:${k}" style="--tone:${['#169b67','#efa321','#8863db','#488ade'][i]}">
 <svg class="art" viewBox="0 0 58 58" aria-hidden="true">${art[k]}</svg>
 <span class="status">${done(k)?icon('check'):allowed(k)?icon('next'):icon('lock',17)}</span>
 <strong>${labels[k]}</strong><small>${done(k)?'완료 · 복습하기':k==='match'?'3분 · 4,000점':k==='test'?total+'문제 · '+passPercent+'점 이상':total+'단어 · 100%'}</small>
 ${bar(k==='match'?value/40:value)}
 </button>`;
 }).join('')}</div>
 ${btn(next?'go:'+next:'result',(next?labels[next]+(next==='test'&&state.result?' 다시 도전':progress(next)&&next!=='match'?' 이어하기':' 시작하기'):'결과 보기')+icon('next'),'primary')}
 <p class="hint">${course.storageError?'기기 저장에 실패했어요. 기록 화면을 캡처해 주세요.':'학습 기록은 이 기기에 저장돼요. 완료 시 서버 시각을 확인해요.'}</p>`);
}
function stageHeader(info,p){
 return `<div class="row top">${btn('home',icon('back')+' 코스')}<strong><small>${dayName(day)}</small>${labels[stage]}${reviewing()?' 복습':''}</strong><b>${info}</b></div>${bar(p)}`;
}
function study(){
 const queue=state[stage],id=queue[0],w=words[id];
 if(!queue.length)return complete();
 const mem=stage==='mem';
 render(stageHeader((total-queue.length)+' / '+total,progress(stage))+`<section class="enter">
 ${mem?`<button class="flip" data-act="flip"><span class="rotor">
 <span class="face"><strong>${w.en}</strong><small>${icon('flip')} 터치해서 뜻 확인</small></span>
 <span class="face reverse"><strong>${w.meaning}</strong><span>${w.example}</span></span></span></button>
 ${audio(id)}<div class="actions hidden">${btn('again','다시 보기')}${btn('know',icon('check')+' 외웠어요','primary')}</div>`:
 `<div class="question"><small>알맞은 뜻을 고르세요</small><h1>${w.en}</h1>${audio(id)}</div>
 ${options(choices(id))}
 <div id="feedback" role="status"></div>`}
 </section>`);
 if(auto)speak(id);
}
// Keep overlapping senses out of the distractors, especially in the combined test.
const related=[
 ['discriminate','distinguish','identify'],['explain','illustrate'],
 ['grasp','grip','capture'],['receive','embrace'],['keep','continue'],
 ['safeguard','shelter','preserve'],['arrange','prepare'],['adequate','opportune'],
 ['expand','enhance','reinforce'],['cause','result']
];
function choices(id){
 const group=related.find(g=>g.includes(words[id].en));
 const pool=ids.filter(x=>x!==id&&!group?.includes(words[x].en));
 return shuffle([id,...shuffle(pool).slice(0,3)]);
}
function options(arr,pick){
 return '<div class="options">'+arr.map((id,i)=>btn('pick:'+id,`<small>${i+1}</small>${words[id].ko}`,pick===id?'chosen':'')).join('')+'</div>';
}
async function advance(ok){
 busy=true;
 const q=state[stage];
 if(ok)burst($('.flip')||$('.right'));
 const el=$('.enter');
 if(!reduced.matches)await el.animate([{opacity:1},{transform:'translateX(-35px) scale(.97)',opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'}).finished;
 const id=q.shift();if(!ok)q.push(id);
 busy=false;study();
}
function answer(ok,el){
 if($('#feedback').textContent)return;
 const id=state[stage][0],w=words[id];
  document.querySelectorAll('.options button').forEach(b=>b.disabled=true);
  $('[data-act="pick:'+id+'"]').classList.add('right');
 el.classList.add(ok?'right':'wrong');
 if(ok)return advance(true);
 $('#feedback').innerHTML=`<div class="enter"><b>다시 연습해요 · ${w.en} — ${w.ko}</b>${btn('again','다음 단어 '+icon('next'),'primary')}</div>`;
}
function complete(){
 clearInterval(clock);
 withServerTime(finishStage);
}
function finishStage(time){
 saveStage(stage,time);
 const message=stage==='match'?'4,000점 달성!':labels[stage]+' 100% 완료!';
 home();toast(message);burst($('.hero'),true);
}
function matchStart(){
 begin('match');selected=null;state.score=0;pairs=shuffle(ids);
 end=performance.now()+180000;
 board();clock=setInterval(tick,200);
}
function tick(){
 if(retryClock)return false;
 const left=Math.ceil((end-performance.now())/1000);
 if(left<=0){
  const score=state.score;
  home();popup('시간이 끝났어요',`<p>${score}점 · 목표 4,000점</p>`+btn('startMatch','다시 도전','primary'));
  return false;
 }
 $('.timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 return true;
}
function board(){
 if(!pairs.length)pairs=shuffle(ids);
 const five=pairs.splice(0,5);
 render(stageHeader('<span class="timer"></span>',state.score/40)+`<div class="row heading"><h2 id="score">${state.score}점</h2>목표 4,000점</div>
 <p>영어와 뜻을 연결하세요. 정답 +100점 · 오답 -100점</p>
 <div class="pairs enter">${['en','ko'].map(side=>'<div>'+shuffle(five).map(id=>btn(side+':'+id,words[id][side])).join('')+'</div>').join('')}</div>`);
 tick();
}
async function pair(el){
 if(!tick())return;
 const [side,id]=el.dataset.act.split(':');
 if(selected)selected.classList.remove('chosen');
 if(!selected||selected.dataset.act.startsWith(side)){
  selected=selected===el?null:el;
  selected?.classList.add('chosen');return;
 }
 const first=selected;selected=null;busy=true;
 const ok=first.dataset.act.split(':')[1]===id;
 for(const b of [el,first])b.classList.add(ok?'right':'wrong');
 state.score+=ok?100:-100;
 const score=$('#score');
 score.textContent=state.score+'점';
 if(!reduced.matches){
  const delta=document.createElement('span');
  delta.className=ok?'gain':'loss';
  delta.textContent=ok?'+100':'-100';
  score.append(delta);
  delta.onanimationend=()=>delta.remove();
 }
 $('.bar i').style.width=Math.max(0,state.score/40)+'%';
 if(ok){
  burst(el);burst(first);
  clearInterval(clock);
 }
 await new Promise(resolve=>setTimeout(resolve,ok?285:340));
 busy=false;
 if(stage!=='match')return;
 if(ok){
  for(const b of [el,first])b.disabled=true;
  if(done('match'))return complete();
  if(!$('.pairs button:enabled'))board();
  if(stage==='match')clock=setInterval(tick,200);
 }else for(const b of [el,first])b.classList.remove('wrong');
}
function testStart(){
 begin('test');pos=0;answers=Array(total).fill(null);
 questions=shuffle(ids).map(id=>({id,opts:choices(id)}));test();
}
function test(){
 const q=questions[pos],count=answers.filter(a=>a!==null).length;
 render(stageHeader((pos+1)+' / '+total,count/total*100)+`<section class="enter">
 <div class="question"><small>알맞은 뜻을 고르세요</small><h1>${words[q.id].en}</h1></div>
 ${options(q.opts,answers[pos])}
 <div class="actions">${btn('prev','이전')}${btn('next',pos===total-1?'제출 확인':'다음 '+icon('next'),'primary')}</div>
 <p>응답 완료 ${count} / ${total}</p></section>`);
 $('[data-act=prev]').disabled=!pos;
}
function submit(time){
 const correct=questions.filter((q,i)=>answers[i]===q.id).length;
 const r={set:'영어 단어 암기',version:1,mem:100,recall:100,
 day,correct,total,
 score:Math.round(correct/total*1000)/10,pass:correct>=minimumCorrect(total),passPercent,time};
 answers=questions=null;
 const kept=keepPass(course.result,r);
 if(!kept)course.result=r;
 saveStage('test',time,r);
 result(r,kept);
}
function summary(r,title=dayName(day)){
 return `<article><b>영어 단어 암기 · ${title}</b>
 <h1>${Number(r.score)}점 · ${r.pass?'통과':'미통과'}</h1>
 <p>${Number(r.total)}문제 중 ${Number(r.correct)}개 정답</p>
 <p>암기 100% · 리콜 100%${r.total===120?'':' · 매칭 4,000점'}</p>
 <small>${new Date(r.time).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}</small></article>`;
}
function result(r,kept=false){
 state=course;
 stage='result';
 const note=course.storageError?'저장 실패 · 결과를 캡처하세요.':kept?`이번 복습 결과예요. 기존 ${course.result.score}점과 통과 상태는 유지돼요.`:'이 브라우저에 최종 결과를 저장했어요.';
 render(summary(r)+`<p>${note}</p>`+btn('home','코스로 돌아가기','primary')+btn('retry','테스트 다시 보기','plain'));
 if(r.pass)burst($('article'),true);
}
function go(k){
 if(!allowed(k))return toast('앞 단계를 먼저 완료하세요.');
 if(done(k)&&k==='test')return popup('테스트 복습',`<p>기존 통과 기록은 유지돼요. ${passPercent}점 이상으로 기존 점수를 넘으면 기록을 갱신해요.</p>`+btn('startTest','복습 시작','primary'));
 if(k==='match')return popup('매칭 도전','<p>3분 안에 4,000점을 모으세요. 한 쌍을 맞히면 100점을 얻고, 틀릴 때마다 100점을 잃어요. 0점 아래로도 내려갈 수 있어요.</p>'+btn('startMatch','시작하기','primary'));
 if(k==='test')return popup('테스트',`<p>${total}문제 중 ${minimumCorrect(total)}개 이상 맞히면 통과해요(${passPercent}점 이상). 제출하면 이전 결과가 교체돼요.</p>`+btn('startTest','응시하기','primary'));
 begin(k);study();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');
 if(!el||busy)return;
 const [a,v]=el.dataset.act.split(':');
 if(retryClock){
  if(a==='sync')withServerTime(retryClock);
  return;
 }
 if(a==='say'||a==='slow')return speak(+v,a==='say'?1:.7);
 if(modal.open)modal.close();
 switch(a){
 case 'close':break;
 case 'home':
  if(stage==='match'||stage==='test')popup('코스로 돌아갈까요?',(reviewing()?'<p>이번 복습만 종료하고 기존 완료 기록은 유지해요.</p>':'<p>진행 중인 '+labels[stage]+' 기록이 사라져요.</p>')+btn('exit','나가기','primary'));
  else home();break;
 case 'exit':answers=questions=null;home();break;
 case 'result':result(course.result);break;
 case 'go':withServerTime(()=>go(v));break;
 case 'flip':$('.flip').classList.toggle('turned');$('.actions').classList.remove('hidden');break;
 case 'know':case 'again':advance(a==='know');break;
 case 'pick':
  if(stage==='test'){
   answers[pos]=+v;
   $('.chosen')?.classList.remove('chosen');el.classList.add('chosen');
   const n=answers.filter(x=>x!==null).length;
   $('.bar i').style.width=n/total*100+'%';$('.enter p').textContent='응답 완료 '+n+' / '+total;
  }else answer(+v===state.recall[0],el);
  break;
 case 'en':case 'ko':pair(el);break;
 case 'startMatch':withServerTime(matchStart);break;
 case 'startTest':case 'retry':withServerTime(testStart);break;
 case 'prev':pos--;test();break;
 case 'next':
  if(pos===total-1&&!answers.includes(null))popup('제출할까요?',`<p>${total}문제에 모두 응답했어요.</p>`+btn('submit','제출하고 채점하기','primary')+btn('review','처음부터 검토','plain'));
  else{pos=pos===total-1?answers.indexOf(null):pos+1;test()}
  break;
 case 'review':pos=0;test();break;
 case 'submit':withServerTime(submit);break;
 case 'day':withServerTime(()=>{
  if(Number(v)!==day)dateNotice(Number(v));
  else home();
 });break;
 case 'history':historyPanel();break;
 case 'settings':popup('발음 설정','<p>암기와 리콜에서 새 단어를 자동으로 읽어요. 기기 내 영어 음성이 없으면 데이터를 사용할 수 있어요.</p>'+btn('auto','자동 발음 '+(auto?'끄기':'켜기'),'primary'));break;
 case 'auto':auto=!auto;toast('자동 발음 '+(auto?'켜짐':'꺼짐'));break;
 }
});
document.addEventListener('visibilitychange',checkDate);
render('<p>서버 시각을 확인하고 있어요…</p>');
withServerTime(()=>startApp());
