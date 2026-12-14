const publicKey='sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
const $=id=>document.getElementById(id);
const body=document.querySelector('tbody');
const keys=['group','name','note','url','price','qty','shipping'];
const format=n=>n.toLocaleString('ko-KR');
const number=s=>Number(String(s).replace(/[,원\s]/g,''));
const validURL=s=>{try{return /^https?:\/\//i.test(s)&&!(/\s/.test(s))&&!!new URL(s).hostname}catch{return false}};
let rows=[],original=[],past=false,busy=false,loaded=false,dirty=false;
function blank(){
  return {id:crypto.randomUUID(),version:0,item:{group:'',name:'',note:'',url:'',price:'',qty:'',shipping:''}};
}
function fillRows(){
  while(rows.length<6)rows.push(blank());
}
function status(text,error=false){
  $('status').textContent=text;
  $('status').classList.toggle('error',error);
}
function changed(){
  dirty=true;
  status('저장되지 않은 변경사항');
  totals();
}
function totals(){
  let count=0,subtotal=0,fees=0;
  (past?historyItems:rows.map(r=>r.item)).forEach((item,i)=>{
    const active=keys.some(k=>String(item[k]).trim());
    const amount=number(item.price)*number(item.qty);
    const fee=number(item.shipping);
    const valid=[item.price,item.qty,item.shipping].every(s=>/^\d*$/.test(String(s).replace(/[,원\s]/g,'')));
    if(active)count++;
    if(valid){subtotal+=amount; fees+=fee}
    body.rows[i].cells[8].textContent=!active?'':valid?format(amount+fee):'입력 확인';
  });
  $('count').textContent=count+'개';
  $('subtotal').textContent=format(subtotal)+'원';
  $('fees').textContent=format(fees)+'원';
  $('total').textContent=format(subtotal+fees)+'원';
}
function link(parent,url){
  parent.querySelector('a')?.remove();
  if(!validURL(url))return;
  const a=document.createElement('a');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  a.textContent=past?'쿠팡 검색 ↗':'↗';a.title='새 탭에서 열기';
  parent.append(a);
}
function draw(){
  $('current').setAttribute('aria-pressed',!past);
  $('past').setAttribute('aria-pressed',past);
  $('actions').hidden=past;
  $('status').hidden=past;
  $('heading').textContent=past?'작년 구매 목록':'희망 물품';
  $('label').textContent=past?'작년 구매 총액':'예상 총액';
  $('hint').textContent=past?'작년 예산표 기준입니다. 쿠팡 검색 결과에서 현재 가격과 옵션을 확인하세요.':'셀을 눌러 입력하거나 여러 셀을 붙여넣으세요. 저장하면 링크를 가진 모든 사람에게 반영됩니다.';
  body.closest('table').classList.toggle('past',past);
  body.replaceChildren();
  (past?historyItems:rows.map(r=>r.item)).forEach((item,i)=>{
    const tr=body.insertRow();
    tr.insertCell().textContent=i+1;
    keys.forEach((key,j)=>{
      const td=tr.insertCell();
      const numeric=j>=4;
      if(past){
        if(key==='url')link(td,item.url);
        else td.textContent=numeric?format(item[key]):item[key];
        return;
      }
      const input=document.createElement('input');
      input.setAttribute('aria-label',(i+1)+'행 '+document.querySelectorAll('th')[j+1].textContent);
      if(numeric){input.inputMode='numeric';input.className='num'}
      if(!i)input.placeholder=['예) 1반','물품명 입력','색상, 규격 등','https://','0','1','0'][j];
      input.value=numeric&&item[key]!==''&&Number.isInteger(number(item[key]))?format(number(item[key])):item[key];
      if(key==='url'){
        const wrap=document.createElement('div');
        wrap.className='link';td.append(wrap);wrap.append(input);link(wrap,item.url);
      }else td.append(input);
      input.oninput=()=>{
        item[key]=input.value;
        if(key==='url')link(input.parentNode,input.value.trim());
        changed();
      };
      input.onblur=()=>{
        if(numeric&&input.value&&Number.isInteger(number(input.value)))input.value=format(number(input.value));
      };
      input.onpaste=e=>{
        const data=e.clipboardData.getData('text/plain').replace(/\r/g,'').replace(/\n+$/,'');
        if(!/[\t\n]/.test(data))return;
        e.preventDefault();
        const records=data.split('\n').map(line=>line.split('\t'));
        if(i+records.length>500||records.some(line=>line.length+j>7))return status('최대 500행, 배송비 열까지 붙여넣을 수 있습니다.',true);
        records.forEach((line,n)=>{
          if(!rows[i+n])rows.push(blank());
          line.forEach((value,m)=>rows[i+n].item[keys[j+m]]=value.trim());
        });
        draw();changed();focusCell(i,j);
      };
      input.onkeydown=e=>{
        if(e.isComposing)return;
        if(['Enter','ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();
          const target=i+(e.key==='ArrowUp'||e.shiftKey?-1:1);
          if(target===rows.length&&rows.length<500){rows.push(blank());draw()}
          focusCell(target,j);
        }
      };
    });
    tr.insertCell();
    const remove=tr.insertCell();
    if(!past){
      const button=document.createElement('button');
      button.textContent='×';button.title=(i+1)+'행 삭제';
      button.onclick=()=>{
        if(keys.some(k=>String(item[k]))&&!confirm((i+1)+'행을 삭제할까요? 저장하면 모두에게 반영됩니다.'))return;
        rows.splice(i,1);fillRows();draw();changed();
      };
      remove.append(button);
    }
  });
  totals();controls();
}
function focusCell(i,j){body.rows[i]?.cells[j+1].querySelector('input')?.focus()}
function controls(){
  $('save').disabled=$('add').disabled=busy||!loaded;
  $('reload').disabled=busy;
  body.inert=busy||!loaded;
  if(past)body.inert=false;
}
function changes(){
  const delta=original.filter(old=>!rows.some(r=>r.id===old.id)).map(r=>({...r,item:null}));
  rows.forEach(({id,version,item},i)=>{
    const clean=Object.fromEntries(keys.map(k=>[k,String(item[k]).trim()]));
    if(!Object.values(clean).some(Boolean)&&!version)return;
    function fail(j,message){focusCell(i,j);throw Error((i+1)+'행 '+message)}
    if(!clean.name)fail(1,'물품명을 입력하세요.');
    [40,200,500,4096].forEach((limit,j)=>{if(clean[keys[j]].length>limit)fail(j,limit+'자 이내로 입력하세요.')});
    if(clean.url&&!validURL(clean.url))fail(3,'http:// 또는 https://로 시작하는 상품 링크를 입력하세요.');
    for(const k of keys.slice(4)){
      const raw=clean[k].replace(/원$/,'').replace(/,/g,'').trim();
      if(!/^\d{1,9}$/.test(raw)&&!(k==='shipping'&&!clean[k]))fail(keys.indexOf(k),'단가와 수량, 배송비는 정수로 입력하세요.');
      clean[k]=Number(raw);
    }
    if(clean.qty<1||clean.qty>9999)fail(5,'수량은 1~9,999개까지 입력하세요.');
    const before=original.find(r=>r.id===id);
    if(!before||keys.some(k=>before.item[k]!==clean[k]))delta.push({id,version,item:clean});
  });
  return delta;
}
async function sync(save=false){
  if(busy||past)return;
  if(!save&&dirty&&!confirm('저장하지 않은 변경을 버리고 최신 목록을 불러올까요?'))return;
  let delta=[];
  if(save){
    try{delta=changes()}catch(e){return status(e.message,true)}
  }
  busy=true;controls();status(save?'저장 중…':'불러오는 중…');
  try{
    const response=await fetch('https://evvdcntejoxrhtnorwhh.supabase.co/rest/v1/rpc/graduation_sheet',{
      method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},
      body:JSON.stringify({changes:delta}),signal:AbortSignal.timeout(15000)
    });
    const data=await response.json();
    if(!response.ok)throw Error(data.message);
    original=data;rows=structuredClone(data);fillRows();
    dirty=false;loaded=true;draw();status(save?'저장 완료':'최신 목록을 불러왔습니다.');
  }catch(e){
    status(e.message==='row_conflict'?'다른 사람이 같은 행을 변경했습니다. 입력값을 복사한 뒤 새로고침하세요.':
      e.message==='size_limit'?'목록은 최대 500행입니다.':(save?'저장 결과를 확인할 수 없습니다.':'목록을 불러오지 못했습니다.')+' 다시 시도하세요.',true);
  }finally{busy=false;controls()}
}
$('add').onclick=()=>{
  if(rows.length>=500)return status('최대 500행입니다.',true);
  rows.push(blank());draw();focusCell(rows.length-1,0);
};
$('save').onclick=()=>sync(true);
$('reload').onclick=()=>sync();
$('past').onclick=()=>{past=true;draw()};
$('current').onclick=()=>{past=false;draw()};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
document.addEventListener('keydown',e=>{
  if(!past&&loaded&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();sync(true)}
});
fillRows();draw();sync();
