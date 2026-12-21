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
const dayName=d=>'12월 '+d+'일'+(d===31?' 총정리':'');
const storageKey=d=>'wordforest.december.v1.'+d;
function loadDay(d){
 const ids=words.map((_,i)=>i).filter(i=>d===31||(d===28?i<60:i>=60));
 const steps=d===31?['mem','recall','test']:['mem','recall','match','test'];
 let records={},result=null,storageError=false;
 try{
  const saved=JSON.parse(localStorage.getItem(storageKey(d)));
  if(saved?.records){records=saved.records;result=saved.result}
 }catch{storageError=true}
 return {ids,steps,records,result,storageError,mem:records.mem?[]:shuffle(ids),
  recall:records.recall?[]:shuffle(ids),score:records.match?4000:0};
}
const courses=Object.fromEntries(days.map(d=>[d,loadDay(d)]));
let day,course,state,steps,ids,total;
function selectDay(d){
 day=d;course=courses[d];state=course;
 ({steps,ids}=course);
 total=ids.length;
}
const today=new Date();
selectDay(today.getMonth()===11&&days.includes(today.getDate())?today.getDate():28);
function saveStage(k,completed=true){
 if(completed){
  const time=new Date().toISOString(),record=course.records[k];
  if(record)record.latest=time;
  else course.records[k]={first:time};
 }
 try{
  const {records,result}=course;
  localStorage.setItem(storageKey(day),JSON.stringify({records,result}));
  course.storageError=false;
 }catch{course.storageError=true}
}
const stamp=t=>new Date(t).toLocaleString('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
function historyPanel(){
 const groups=days.map(d=>{
  const c=courses[d];
  const rows=c.steps.flatMap(k=>{
   const rec=c.records[k];
   if(!rec&&!(k==='test'&&c.result))return [];
   const value=k==='test'?Number(c.result.score)+'점 · '+(c.result.pass?'통과':'미통과'):k==='match'?'4,000점':'100%';
   const time=rec?.latest||rec?.first||c.result.time;
   const details=rec?(rec.latest?'<div>최근 복습 '+stamp(rec.latest)+'</div>':'')+'<div>최초 완료 '+stamp(rec.first)+'</div>':'<div>최근 제출 '+stamp(time)+'</div>';
   return [{time:Date.parse(time),html:`<div class="log"><b>${labels[k]} · ${value}</b>${details}</div>`}];
  }).sort((a,b)=>b.time-a.time);
  return {time:rows[0]?.time||0,html:`<section class="dayLog"><h3>${dayName(d)} · ${Object.keys(c.records).length}/${c.steps.length} 완료</h3>${rows.map(r=>r.html).join('')||'<small>아직 기록이 없어요.</small>'}${c.storageError?'<p>기기 저장소를 확인해 주세요.</p>':''}</section>`};
 }).sort((a,b)=>b.time-a.time);
 let legacy='';
 try{
  const old=JSON.parse(localStorage.getItem('wordforest.v1.grade10.가'));
  if(old)legacy=summary(old,'이전 학습 · 날짜 미지정');
 }catch{}
 popup('학습 기록',groups.map(g=>g.html).join('')+legacy);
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
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;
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
 render(`<section class="hero">
 <div class="light"></div><span class="tag">${icon('leaf',16)} 영어 단어장</span>
 <h1>영어 단어 암기</h1>
 </section>
 <div class="dates" role="group" aria-label="학습일 선택">${days.map(d=>{
 const c=courses[d],count=Object.keys(c.records).length;
 return `<button data-act="day:${d}" aria-pressed="${day===d}"><strong>12월 ${d}일</strong><small>${d===31?'총정리':'60단어'} · ${count===c.steps.length?'완료':count+'/'+c.steps.length}</small></button>`;
 }).join('')}</div>
 <div class="row heading"><h2>${day===31?'총정리 · 120단어':'학습 코스'}</h2><b>${finished} / ${steps.length} 단계 완료</b></div>
 <div class="grid enter ${day===31?'finalDay':''}">${steps.map((k,i)=>{
 const value=progress(k);
 return `<button class="step" data-act="go:${k}" style="--tone:${['#169b67','#efa321','#8863db','#488ade'][i]}">
 <svg class="art" viewBox="0 0 58 58" aria-hidden="true">${art[k]}</svg>
 <span class="status">${done(k)?icon('check'):allowed(k)?icon('next'):icon('lock',17)}</span>
 <strong>${labels[k]}</strong><small>${done(k)?'완료 · 복습하기':k==='match'?'3분 · 4,000점':k==='test'?total+'문제 · 80점 이상':total+'단어 · 100%'}</small>
 ${bar(k==='match'?value/40:value)}
 </button>`;
 }).join('')}</div>
 ${btn(next?'go:'+next:'result',(next?labels[next]+(next==='test'&&state.result?' 다시 도전':progress(next)&&next!=='match'?' 이어하기':' 시작하기'):'결과 보기')+icon('next'),'primary')}
 <p class="hint">${course.storageError?'기기 저장에 실패했어요. 기록 화면을 캡처해 주세요.':'완료한 단계는 이 기기에 저장돼요. 진행 중인 단계는 새로고침하면 초기화돼요.'}</p>`);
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
 <span class="face reverse"><strong>${w.ko}</strong><span>${w.example}</span></span></span></button>
 ${audio(id)}<div class="actions hidden">${btn('again','다시 보기')}${btn('know',icon('check')+' 외웠어요','primary')}</div>`:
 `<div class="question"><small>알맞은 뜻을 고르세요</small><h1>${w.en}</h1>${audio(id)}</div>
 ${options(choices(id))}
 <div id="feedback" role="status"></div>`}
 </section>`);
 if(auto)speak(id);
}
function choices(id){return shuffle([id,...shuffle(ids.filter(x=>x!==id)).slice(0,3)])}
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
 saveStage(stage);
 const message=stage==='match'?'4,000점 달성!':labels[stage]+' 100% 완료!';
 home();toast(message);burst($('.hero'),true);
}
function matchStart(){
 begin('match');selected=null;state.score=0;pairs=shuffle(ids);
 end=Date.now()+180000;
 board();clock=setInterval(tick,200);
}
function tick(){
 const left=Math.ceil((end-Date.now())/1000);
 if(left<=0){
  const score=state.score;
  home();popup('시간이 끝났어요',`<p>${score}점 · 목표 4,000점</p>`+btn('startMatch','다시 도전','primary'));
  return false;
 }
 $('.timer').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 return true;
}
function board(){
 const five=pairs.splice(0,5);
 render(stageHeader('<span class="timer"></span>',state.score/40)+`<div class="row heading"><h2 id="score">${state.score}점</h2>목표 4,000점</div>
 <p>영어와 뜻이 맞는 두 카드를 선택하세요.</p>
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
 if(ok){
  state.score+=100;
  $('#score').textContent=state.score+'점';
  if(!reduced.matches){
   $('#score').classList.add('gain');
   $('#score').onanimationend=e=>e.currentTarget.classList.remove('gain');
  }
  $('.bar i').style.width=state.score/40+'%';
  burst(el);burst(first);
  clearInterval(clock);
 }
 await new Promise(resolve=>setTimeout(resolve,ok?285:340));
 busy=false;
 if(stage!=='match')return;
 if(ok){
  for(const b of [el,first])b.disabled=true;
  if(done('match'))return complete();
  if(state.score%500===0)board();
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
function submit(){
 const correct=questions.filter((q,i)=>answers[i]===q.id).length;
 const r={set:'영어 단어 암기',version:1,mem:100,recall:100,
 day,correct,total,
 score:Math.round(correct/total*1000)/10,pass:correct>=total*.8,time:new Date().toISOString()};
 answers=questions=null;
 const kept=reviewing()&&correct<=course.result.correct;
 if(!kept)course.result=r;
 saveStage('test',r.pass);
 result(r,kept);
}
function summary(r,title=dayName(day)){
 return `<article><b>영어 단어 암기 · ${title}</b>
 <h1>${Number(r.score)}점 · ${r.pass?'통과':'미통과'}</h1>
 <p>${Number(r.total)}문제 중 ${Number(r.correct)}개 정답</p>
 <p>암기 100% · 리콜 100%${r.total===120?'':' · 매칭 4,000점'}</p>
 <small>${new Date(r.time).toLocaleString('ko-KR')}</small></article>`;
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
 if(done(k)&&k==='test')return popup('테스트 복습','<p>기존 통과 기록은 유지돼요. 더 높은 점수를 받으면 기록을 갱신해요.</p>'+btn('startTest','복습 시작','primary'));
 if(k==='match')return popup('매칭 도전','<p>3분 안에 영어와 뜻을 40쌍 연결하세요. 한 쌍에 100점이며, 틀려도 감점은 없어요.</p>'+btn('startMatch','시작하기','primary'));
 if(k==='test')return popup('테스트',`<p>${total}문제 중 ${total*.8}개 이상 맞히면 통과해요. 제출하면 이전 결과가 교체돼요.</p>`+btn('startTest','응시하기','primary'));
 begin(k);study();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');
 if(!el||busy)return;
 const [a,v]=el.dataset.act.split(':');
 if(a==='say'||a==='slow')return speak(+v,a==='say'?1:.7);
 if(modal.open)modal.close();
 switch(a){
 case 'close':break;
 case 'home':
  if(stage==='match'||stage==='test')popup('코스로 돌아갈까요?',(reviewing()?'<p>이번 복습만 종료하고 기존 완료 기록은 유지해요.</p>':'<p>진행 중인 '+labels[stage]+' 기록이 사라져요.</p>')+btn('exit','나가기','primary'));
  else home();break;
 case 'exit':answers=questions=null;home();break;
 case 'result':result(course.result);break;
 case 'go':go(v);break;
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
 case 'startMatch':matchStart();break;
 case 'startTest':case 'retry':testStart();break;
 case 'prev':pos--;test();break;
 case 'next':
  if(pos===total-1&&!answers.includes(null))popup('제출할까요?',`<p>${total}문제에 모두 응답했어요.</p>`+btn('submit','제출하고 채점하기','primary')+btn('review','처음부터 검토','plain'));
  else{pos=pos===total-1?answers.indexOf(null):pos+1;test()}
  break;
 case 'review':pos=0;test();break;
 case 'submit':submit();break;
 case 'day':selectDay(Number(v));home();break;
 case 'history':historyPanel();break;
 case 'settings':popup('발음 설정','<p>암기와 리콜에서 새 단어를 자동으로 읽어요. 기기 내 영어 음성이 없으면 데이터를 사용할 수 있어요.</p>'+btn('auto','자동 발음 '+(auto?'끄기':'켜기'),'primary'));break;
 case 'auto':auto=!auto;toast('자동 발음 '+(auto?'켜짐':'꺼짐'));break;
 }
});
home();
