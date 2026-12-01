const assert=require('node:assert/strict');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function waitSite(site){
  for(let attempt=0;attempt<90;attempt++){
    try{
      const options={cache:'no-store',signal:AbortSignal.timeout(15000)};
      const stamp='?verify='+Date.now();
      const [a,b]=await Promise.all([fetch(site+stamp,options),fetch('https://fafagoback.github.io/FoodRadar/consumer-bridge.html'+stamp,options)]);
      if(a.ok&&b.ok&&(await a.text()).includes('ew-effective-deals-4')&&(await b.text()).includes('consumer-bridge.js'))return;
    }catch(e){}
    await sleep(5000);
  }
  assert.fail('新版 Pages 或 FR 唯讀橋接尚未部署');
};
