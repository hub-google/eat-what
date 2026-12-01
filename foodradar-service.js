/* EW reads the sole official FoodRadar HF SQLite through the FR origin. */
import {query} from './foodradar-client.js';
let bootPromise,allStores;
const menus=new Map(),indexes=new Map();
export function boot(){
  if(!bootPromise)bootPromise=query('metadata').catch(e=>{bootPromise=null;throw e;});
  return bootPromise;
}
export async function stores(location=null){
  await boot();
  if(location?.enabled)return query('stores',location,'');
  if(!allStores)allStores=query('stores',null,'').catch(e=>{allStores=null;throw e;});
  return allStores;
}
export async function menu(storeUuid){
  await boot();const key=String(storeUuid||'');
  if(!menus.has(key))menus.set(key,query('menu',key).catch(e=>{menus.delete(key);throw e;}));
  return menus.get(key);
}
export async function priceIndex(location=null){
  await boot();const key=JSON.stringify(location?.enabled?location:null);
  if(!indexes.has(key))indexes.set(key,query('priceIndex',location).then(rows=>new Map(rows)).catch(e=>{indexes.delete(key);throw e;}));
  return indexes.get(key);
}
export function foodRadarUrl(){return 'https://fafagoback.github.io/FoodRadar/';}
