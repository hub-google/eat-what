/** FR's public, read-only SQLite bridge. No local database or credentials. */
const ORIGIN='https://fafagoback.github.io';
const CHANNEL='fr-catalog-v1';
const URL=ORIGIN+'/FoodRadar/consumer-bridge.html';
let frame=null,ready=null,sequence=0;
const pending=new Map();
window.addEventListener('message',event=>{
  if(event.origin!==ORIGIN||event.source!==frame?.contentWindow||event.data?.channel!==CHANNEL)return;
  const m=event.data;
  if(m.ready&&ready){ready.resolve();return;}
  const entry=pending.get(m.id);
  if(!entry)return;
  clearTimeout(entry.timer);pending.delete(m.id);
  if(m.ok)entry.resolve(m.value);else entry.reject(new Error(m.error||'FoodRadar 查詢失敗'));
});
function open(){
  if(ready)return ready.promise;
  let resolve,reject;
  const promise=new Promise((a,b)=>{resolve=a;reject=b;});
  ready={promise,resolve,reject};
  frame=document.createElement('iframe');
  frame.hidden=true;
  frame.title='FoodRadar 唯讀資料連線';
  frame.src=URL+'?v=1';
  document.body.append(frame);
  const timer=setTimeout(()=>{
    frame?.remove();frame=null;ready=null;
    reject(new Error('FR 資料連線未就緒，請重新查詢'));
  },30000);
  promise.then(()=>clearTimeout(timer),()=>clearTimeout(timer));
  return promise;
}
export async function query(method,...args){
  await open();
  const id=Date.now()+'-'+(++sequence);
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('FR 查詢逾時，請重新查詢'));},240000);
    pending.set(id,{resolve,reject,timer});
    frame.contentWindow.postMessage({channel:CHANNEL,id,method,args},ORIGIN);
  });
}
