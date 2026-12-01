const assert=require('node:assert/strict');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function waitSite(site){
  for(let attempt=0;attempt<90;attempt++){
    try{
      const [a,b]=await Promise.all([fetch(site+'?verify='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)}),fetch('https://fafagoback.github.io/FoodRadar/consumer-bridge.html?verify='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)})]);
      if(a.ok&&b.ok&&(await a.text()).includes('fr-catalog-v1')&&(await b.text()).includes('consumer-bridge.js'))return;
    }catch(e){}
    await sleep(5000);
  }
  assert.fail('新版 Pages 或 FR 唯讀橋接尚未部署');
};
