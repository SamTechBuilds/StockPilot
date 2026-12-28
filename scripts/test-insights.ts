/* Logic checks for SalesStockPilot analytics — run with `npm test`. */
import {seed} from '../src/lib/seed';import {statusOf} from '../src/types';
import {window_,delta,daily,velocity,reorder,topProducts,categories,deadStock,receivables,stockValue,profitOf,dayKey} from '../src/lib/insights';
let pass=0,fail=0;const ok=(n:string,c:boolean)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
const s=seed();
const w=window_(s,30);ok('30-day window holds all seed sales',w.cur.bills===s.sales.length);ok('profit below revenue',w.cur.profit<w.cur.revenue&&w.cur.profit>0);
ok('delta math',delta(120,100)===20&&delta(5,0)===null&&delta(50,100)===-50);
const d=daily(s,30);ok('daily length',d.length===30&&d[29].k===dayKey(new Date()));ok('daily sums to window',Math.abs(d.reduce((a,x)=>a+x.revenue,0)-w.cur.revenue)<1);
const v=velocity(s,30);ok('velocity non-negative',Object.values(v).every(x=>x>=0));
const sold=s.sales.flatMap(x=>x.items).reduce((a,i)=>a+i.qty,0);ok('velocity × days = units sold',Math.abs(Object.values(v).reduce((a,x)=>a+x,0)*30-sold)<1e-6);
const r=reorder(s,21,7);ok('all out-of-stock included',s.products.filter(p=>p.qty<=0).every(p=>r.some(x=>x.p.id===p.id)));ok('all low-stock included',s.products.filter(p=>statusOf(p)==='Low Stock').every(p=>r.some(x=>x.p.id===p.id)));
ok('suggestion reaches 2×min',r.every(x=>x.p.qty+x.suggest>=x.p.min*2));ok('suggestion covers target days',r.every(x=>x.p.qty+x.suggest>=Math.ceil(x.perDay*21)));ok('out of stock ranked first',r.findIndex(x=>x.reason!=='Out of stock')===-1||r.slice(r.findIndex(x=>x.reason!=='Out of stock')).every(x=>x.reason!=='Out of stock'));
const longer=reorder(s,45,7);ok('more cover → more units',longer.reduce((a,x)=>a+x.suggest,0)>=r.reduce((a,x)=>a+x.suggest,0));
const t=topProducts(s,30);ok('top sorted',t.every((x,i)=>i===0||x.revenue<=t[i-1].revenue));ok('top units = sold',t.reduce((a,x)=>a+x.units,0)===sold);
const c=categories(s,30);ok('category revenue = item revenue',Math.abs(c.reduce((a,x)=>a+x.revenue,0)-s.sales.reduce((a,x)=>a+x.subtotal,0))<1);
ok('dead stock has stock and no sales',deadStock(s,30).every(x=>x.p.qty>0&&!v[x.p.id]));
const rec=receivables(s);ok('receivables positive',rec.every(x=>x.due>0));ok('receivables = unpaid invoices',rec.length===s.sales.filter(x=>x.total>x.paid).length);
const sv=stockValue(s);ok('retail ≥ cost',sv.retail>=sv.cost);ok('profitOf',s.sales.every(x=>profitOf(x)===x.total-x.items.reduce((a,i)=>a+i.qty*i.cost,0)));
console.log(`${pass} passed, ${fail} failed`);if(fail)process.exit(1);
