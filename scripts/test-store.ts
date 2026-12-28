/* migrate() checks */
const mem:Record<string,string>={};(globalThis as any).localStorage={getItem:(k:string)=>mem[k]??null,setItem:(k:string,v:string)=>{mem[k]=v}};
const {migrate}=await import('../src/lib/store');const {seed}=await import('../src/lib/seed');
let pass=0,fail=0;const ok=(n:string,c:boolean)=>{if(c)pass++;else{fail++;console.log('FAIL',n)}};
const s=seed();ok('round trip',!!migrate(JSON.parse(JSON.stringify(s))));ok('backup header ok',!!migrate({app:'SalesStockPilot',version:2,...s}));
const noSet:any={...s};delete noSet.settings;const m=migrate(noSet)!;ok('missing settings filled',!!m&&!!m.settings.currency);
ok('reject junk',migrate({products:[]})===null&&migrate(null)===null&&migrate('x')===null);
console.log(`${pass} passed, ${fail} failed`);if(fail)process.exit(1);
