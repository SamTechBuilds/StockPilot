import {State,Product,Sale,statusOf} from '../types';
export const dayKey=(d:Date|string)=>{const x=typeof d==='string'?new Date(d):d;const z=new Date(x.getTime()-x.getTimezoneOffset()*60000);return z.toISOString().slice(0,10)};
export const since=(days:number,now=new Date())=>{const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-days+1);return d};
export const cogsOf=(x:Sale)=>x.items.reduce((a,i)=>a+i.qty*i.cost,0);
export const profitOf=(x:Sale)=>x.total-cogsOf(x);
export function window_(st:State,days:number,now=new Date()){const from=since(days,now);const prevFrom=since(days*2,now);
 const cur=st.sales.filter(x=>new Date(x.date)>=from);const prev=st.sales.filter(x=>{const d=new Date(x.date);return d>=prevFrom&&d<from});
 const sum=(a:Sale[])=>({revenue:a.reduce((s,x)=>s+x.total,0),profit:a.reduce((s,x)=>s+profitOf(x),0),bills:a.length,units:a.reduce((s,x)=>s+x.items.reduce((b,i)=>b+i.qty,0),0)});
 return{cur:sum(cur),prev:sum(prev)}}
export const delta=(c:number,p:number)=>p?Math.round((c-p)/p*100):null;
export function daily(st:State,days:number,now=new Date()){return Array.from({length:days},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()-(days-1-i));const k=dayKey(d);const a=st.sales.filter(x=>dayKey(x.date)===k);
 return{k,label:d.toLocaleDateString('en-IN',{day:'numeric',month:'short'}),revenue:a.reduce((s,x)=>s+x.total,0),profit:a.reduce((s,x)=>s+profitOf(x),0),bills:a.length}})}
/** Units sold per day for each product over the last `days` days. */
export function velocity(st:State,days=30,now=new Date()){const from=since(days,now);const m:Record<string,number>={};for(const x of st.sales)if(new Date(x.date)>=from)for(const i of x.items)m[i.productId]=(m[i.productId]||0)+i.qty;
 return Object.fromEntries(st.products.map(p=>[p.id,(m[p.id]||0)/days]))as Record<string,number>}
export type Suggestion={p:Product;perDay:number;cover:number|null;suggest:number;reason:'Out of stock'|'Below minimum'|'Runs out soon'};
/** Reorder plan: bring stock up to `targetDays` of cover, and never below twice the minimum. */
export function reorder(st:State,targetDays=21,leadDays=7,now=new Date()):Suggestion[]{const v=velocity(st,30,now);const out:Suggestion[]=[];
 for(const p of st.products){const perDay=v[p.id]||0;const cover=perDay>0?p.qty/perDay:null;const status=statusOf(p);
  const reason=status==='Out of Stock'?'Out of stock':status==='Low Stock'?'Below minimum':cover!==null&&cover<leadDays?'Runs out soon':null;if(!reason)continue;
  const target=Math.max(Math.ceil(perDay*targetDays),p.min*2);out.push({p,perDay,cover,suggest:Math.max(1,target-p.qty),reason})}
 const rank={'Out of stock':0,'Below minimum':1,'Runs out soon':2};return out.sort((a,b)=>rank[a.reason]-rank[b.reason]||(a.cover??0)-(b.cover??0))}
export function topProducts(st:State,days=30,now=new Date()){const from=since(days,now);const m:Record<string,{id:string;name:string;units:number;revenue:number;profit:number}>={};
 for(const x of st.sales)if(new Date(x.date)>=from)for(const i of x.items){const r=m[i.productId]||(m[i.productId]={id:i.productId,name:i.name,units:0,revenue:0,profit:0});r.units+=i.qty;r.revenue+=i.qty*i.price;r.profit+=i.qty*(i.price-i.cost)}
 return Object.values(m).sort((a,b)=>b.revenue-a.revenue)}
export function categories(st:State,days=30,now=new Date()){const from=since(days,now);const cat=(id:string)=>st.products.find(p=>p.id===id)?.category||'Other';const m:Record<string,{category:string;revenue:number;profit:number;stock:number}>={};
 for(const p of st.products){const r=m[p.category]||(m[p.category]={category:p.category,revenue:0,profit:0,stock:0});r.stock+=p.qty*p.buy}
 for(const x of st.sales)if(new Date(x.date)>=from)for(const i of x.items){const c=cat(i.productId);const r=m[c]||(m[c]={category:c,revenue:0,profit:0,stock:0});r.revenue+=i.qty*i.price;r.profit+=i.qty*(i.price-i.cost)}
 return Object.values(m).sort((a,b)=>b.revenue-a.revenue)}
/** In stock but nothing sold in the window — cash tied up on the shelf. */
export function deadStock(st:State,days=30,now=new Date()){const v=velocity(st,days,now);return st.products.filter(p=>p.qty>0&&!v[p.id]).map(p=>({p,value:p.qty*p.buy})).sort((a,b)=>b.value-a.value)}
export function receivables(st:State){return st.sales.filter(x=>x.total>x.paid).map(x=>({x,due:x.total-x.paid,age:Math.floor((Date.now()-new Date(x.date).getTime())/864e5)})).sort((a,b)=>b.due-a.due)}
export function stockValue(st:State){return{cost:st.products.reduce((a,p)=>a+p.qty*p.buy,0),retail:st.products.reduce((a,p)=>a+p.qty*p.sell,0),units:st.products.reduce((a,p)=>a+p.qty,0)}}
