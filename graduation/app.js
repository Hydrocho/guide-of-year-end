const publicKey='sb_publishable_89NqMnrNysVre943b1NDuA_8lhSksUZ';
const $=id=>document.getElementById(id);
const body=document.querySelector('tbody');
const expanded=new Set();
const keys=['name','note','url','price','qty','shipping'];
const format=n=>n.toLocaleString('ko-KR');
const endpoint='https://evvdcntejoxrhtnorwhh.supabase.co';
const dialog=$('editor'), form=$('entry');
const amount=i=>i.price*i.qty+i.shipping;
let rows=typeof graduationSnapshot==="undefined"?[]:graduationSnapshot.slice(),past=false,loaded=false,busy=false,editing=null,refreshPending=false;
let message='목록을 불러오는 중입니다.',error=false;
function safeURL(url){
  if(!/^https?:\/\/[^\s]+$/i.test(url))return false;
  try{return Boolean(new URL(url).hostname)}catch{return false}
}
function cleanProductLink(value){
  if(!/^https?:\/\/(?:www\.)?coupang\.com\/vp\/products\/\d+\?/i.test(value))return value;
  return value.replace(/(?:\\+|%5c)&|&amp;|&#38;/gi,'&');
}
function productURL(original){
  const url=new URL(original);
  if(!/^(www\.)?coupang\.com$/.test(url.hostname)||!/^\/vp\/products\/\d+\/?$/.test(url.pathname))return original;
  const compact=new URL(url.pathname,'https://www.coupang.com');
  for(const key of ['itemId','vendorItemId']){
    const value=url.searchParams.get(key);
    if(value!==null){
      if(!/^\d+$/.test(value))return original;
      compact.searchParams.set(key,value);
    }
  }
  return compact.href.length<original.length?compact.href:original;
}
function showLinks(td,item){
  const url=cleanProductLink(item.url);
  const links=document.createElement('div');
  links.className='product-links';
  function add(href,label,parent=links){
    const a=document.createElement('a');
    a.href=href;a.target='_blank';a.rel='noopener noreferrer';
    a.textContent=label;parent.append(a);
  }
  const primary=past?url:productURL(url);
  add(primary,past?'쿠팡 검색 ↗':'상품 보기 ↗');
  if(primary!==url)add(url,'원본 링크 ↗');
  if(!past){
    const help=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='안 열릴 때';
    const copy=document.createElement('button');
    copy.type='button';
    copy.textContent='주소 복사';
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(primary);
        copy.textContent='복사 완료';
        status('복사한 주소를 브라우저 주소창에 붙여넣으세요.');
      }catch{
        window.prompt('주소를 복사해 브라우저 주소창에 붙여넣으세요.',primary);
      }
    };
    help.append(summary,copy);
    if(/(^|\.)coupang\.com$/i.test(new URL(url).hostname)){
      add('https://www.coupang.com/np/search?q='+encodeURIComponent(item.name),'쿠팡 검색 ↗',help);
    }
    links.append(help);
  }
  td.append(links);
}
function status(text,failed=false){
  message=text;error=failed;
  $('status').textContent=past?'작년 예산표 기준입니다. 쿠팡 검색 결과에서 현재 가격과 옵션을 확인하세요.':text;
  $('status').classList.toggle('error',!past&&failed);
}
function controls(){
  $('reload').disabled=busy;
  $('add').disabled=busy||!loaded;
  $('submit').disabled=$('cancel').disabled=busy;
  form.querySelectorAll('input').forEach(input=>input.readOnly=busy);
  body.querySelectorAll('td:last-child button,.submission input').forEach(control=>control.disabled=busy||!loaded);
}
function draw(){
  $('current').setAttribute('aria-pressed',!past);
  $('past').setAttribute('aria-pressed',past);
  $('actions').hidden=$('live').hidden=past;
  $('heading').textContent=past?'작년 구매 목록':'희망 물품';
  $('label').textContent=past?'작년 구매 총액':'예상 총액';
  body.closest('table').classList.toggle('past',past);
  body.replaceChildren();
  const items=past?historyItems:rows.map(r=>r.item);
  let subtotal=0,fees=0;
  items.forEach((item,i)=>{
    const tr=body.insertRow(),row=rows[i];
    const id=past?'past-'+i:row.id;
    tr.insertCell().textContent=i+1;
    keys.forEach(key=>{
      const td=tr.insertCell();
      td.dataset.label={note:'옵션 · 비고',url:'상품 링크',price:'단가(원)',qty:'수량',shipping:'배송비(원)'}[key]||'';
      if(key==='name'){
        const title=document.createElement('span');
        title.textContent=item.name;
        const toggle=document.createElement('button');
        toggle.className='toggle';
        toggle.textContent=item.name;
        function show(open){
          tr.classList.toggle('expanded',open);
          toggle.setAttribute('aria-expanded',open);
        }
        show(expanded.has(id));
        toggle.onclick=()=>{
          if(expanded.has(id))expanded.delete(id);
          else expanded.add(id);
          show(expanded.has(id));
        };
        td.append(title,toggle);
      }else if(key==='url'&&safeURL(item.url)){
        showLinks(td,item);
      }else td.textContent=key==='url'?'—':typeof item[key]==='number'?format(item[key]):item[key]||'—';
    });
    subtotal+=item.price*item.qty;fees+=item.shipping;
    const total=tr.insertCell();
    total.dataset.label='합계(원)';
    total.textContent=format(amount(item));
    const submission=tr.insertCell();
    submission.className='submission';
    submission.dataset.label='품의 상신';
    if(!past){
      const check=document.createElement('input');
      check.type='checkbox';
      check.checked=item.submitted===true;
      check.setAttribute('aria-label',item.name+' 품의 상신');
      check.onchange=()=>sync({id:row.id,version:row.version,item:{...item,submitted:check.checked}});
      submission.append(check);
    }
    const actions=tr.insertCell();
    if(!past)for(const label of ['수정','삭제']){
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>{
        if(label==='수정')openEditor(row);
        else if(confirm(item.name+' 물품을 삭제할까요?'))sync({...row,item:null});
      };
      actions.append(button);
    }
  });
  $('empty').hidden=!!items.length;
  $('empty').textContent=loaded?'아직 등록된 물품이 없습니다. ‘＋ 물품 추가’로 시작하세요.':message;
  $('count').textContent=items.length+'개';
  $('subtotal').textContent=format(subtotal)+'원';
  $('fees').textContent=format(fees)+'원';
  $('total').textContent=format(subtotal+fees)+'원';
  status(message,error);controls();
  if(dialog.open&&!busy&&editing.version&&!rows.some(r=>r.id===editing.id&&r.version===editing.version)){
    $('warning').textContent='다른 사람이 이 물품을 수정하거나 삭제했습니다. 입력값을 복사하고 최신 목록에서 다시 열어 주세요.';
    $('submit').disabled=true;
  }
}
function openEditor(row){
  editing=row||{id:crypto.randomUUID(),version:0};
  form.reset();
  if(row)for(const key of keys)form.elements[key].value=row.item[key];
  $('title').textContent=row?'물품 수정':'물품 추가';
  $('submit').textContent=row?'수정 저장':'물품 등록';
  $('submit').disabled=false;
  $('warning').textContent='';
  estimate();dialog.showModal();
}
function read(){
  const item=Object.fromEntries(keys.map(k=>[k,form.elements[k].value.trim()]));
  // Preserve legacy values required by the existing RPC without grouping purchases.
  item.group=editing?.item?.group??'';
  item.url=cleanProductLink(item.url);
  item.submitted=editing?.item?.submitted===true;
  for(const k of ['price','shipping','qty']){
    const s=item[k].replace(/원$/,'').replaceAll(',','').trim();
    item[k]=k==='shipping'&&!s?0:/^\d{1,9}$/.test(s)?Number(s):NaN;
  }
  return item;
}
function estimate(){
  const item=read();
  $('estimate').textContent=Number.isFinite(amount(item))&&item.qty>0&&item.qty<=9999?format(amount(item))+'원':'—';
}
const normalize=s=>s.replace(/\s/g,'').toLowerCase();
form.oninput=estimate;
form.onsubmit=e=>{
  e.preventDefault();
  if(busy||$('submit').disabled)return;
  const item=read();
  const warn=text=>$('warning').textContent=text;
  if(!item.name)return warn('물품명을 입력하세요.');
  if([...item.url].length>65536)return warn('상품 링크는 65,536자까지 저장할 수 있습니다. 단축 링크를 사용해 주세요.');
  if(item.url&&!safeURL(item.url))return warn('http:// 또는 https://로 시작하는 주소를 입력하세요.');
  if(!Number.isFinite(amount(item))||item.qty<1||item.qty>9999)return warn('단가와 배송비는 9자리 이내의 정수, 수량은 1~9,999개로 입력하세요.');
  const similar=rows.find(r=>r.id!==editing.id&&
    (normalize(r.item.name)===normalize(item.name)||(item.url&&r.item.url===item.url)));
  if(similar){
    if(keys.every(k=>item[k]===similar.item[k]))return warn('같은 내용의 물품이 이미 등록돼 있습니다.');
    if(!confirm('비슷한 물품이 있습니다. '+similar.item.name+' ('+similar.item.qty+'개)\n계속 저장할까요?'))return;
  }
  sync({id:editing.id,version:editing.version,item});
};
$('cancel').onclick=()=>dialog.close();
dialog.oncancel=e=>{if(busy)e.preventDefault()};
function merge(row){
  const index=rows.findIndex(r=>r.id===row.id);
  if(index<0){
    if(!row.item)return false;
    rows.push(row);
  }else{
    if(rows[index].version>=row.version)return false;
    if(row.item)rows[index]=row;
    else rows.splice(index,1);
  }
  return true;
}
async function requestSheet(changes=[],changed_id=null){
  const response=await fetch(endpoint+'/rest/v1/rpc/graduation_public_sheet',{
    method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json'},
    body:JSON.stringify({changes,changed_id}),signal:AbortSignal.timeout(15000)
  });
  const data=await response.json();
  if(!response.ok)throw Error(data.message);
  return data;
}
async function sync(change){
  if(busy){if(!change)refreshPending=true;return}
  busy=true;controls();
  status(change?'저장 중…':'불러오는 중…');
  try{
    rows=await requestSheet(change?[change]:[]);
    loaded=true;
    if(change&&dialog.open)dialog.close();
    status(change?(change.item?'저장했습니다.':'삭제했습니다.'):'최신 목록을 불러왔습니다.');
  }catch(e){
    const reason={
      row_conflict:'이미 저장되었거나 다른 사람이 변경한 물품입니다. 최신 목록을 확인하세요.',
      duplicate_item:'같은 내용의 물품이 이미 등록돼 있습니다.',
      size_limit:'최대 500개까지 등록할 수 있습니다.'
    }[e.message]||(change?'저장 결과를 확인할 수 없습니다. 새로고침 후 확인하세요.':'DB에 연결할 수 없어 저장본을 표시합니다. 연결 후 새로고침을 눌러 주세요.');
    if(change&&dialog.open)$('warning').textContent=reason;
    status(reason,true);
    if(e.message==='row_conflict'||e.message==='duplicate_item')refreshPending=true;
  }finally{
    busy=false;draw();
    if(refreshPending){refreshPending=false;sync()}
    else if(notices.size)onNotice();
  }
}
$('add').onclick=()=>openEditor();
$('reload').onclick=()=>sync();
$('past').onclick=()=>{past=true;draw()};
$('current').onclick=()=>{past=false;draw()};
function live(connected){
  $('live').classList.toggle('online',connected);
  $('live').textContent=connected?'실시간 연결됨':'수동 새로고침';
}
// Serialize row reads so updates arriving during a save cannot overwrite its snapshot.
const notices=new Set();
let reading=false;
async function onNotice(id){
  if(id)notices.add(id);
  if(reading||busy)return;
  reading=true;
  try{
    while(notices.size&&!busy){
      const next=notices.values().next().value;
      notices.delete(next);
      const row=await requestSheet([],next);
      if(busy){notices.add(next);break}
      if(row&&merge(row)){
        status('목록에 새 변경 사항을 반영했습니다.');draw();
      }
    }
  }catch{
    notices.clear();sync();
  }finally{reading=false}
}
function subscribe(){
  const client=window.supabase.createClient(endpoint,publicKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  client.channel('graduation-sheet').on('postgres_changes',
    {event:'*',schema:'public',table:'graduation_notice'},event=>onNotice(event.new.changed_id)).subscribe(state=>{
      live(state==='SUBSCRIBED');
      if(state==='SUBSCRIBED')sync();
    });
}
function startLive(){
  const sdk=document.createElement('script');
  sdk.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  sdk.onload=()=>{try{subscribe()}catch{live(false)}};
  sdk.onerror=()=>live(false);
  document.head.append(sdk);
}
draw();
sync();
startLive();
