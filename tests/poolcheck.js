const {mkEnv}=require('./harness.js');
const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
let js=html.slice(html.indexOf('<script>')+8,html.indexOf('</script>'));const k=js.lastIndexOf('}');
js=js.slice(0,k)+';window.__x={POOL_ODI,POOL_T,POOL_20,CAPS_T,CAPS_20};'+js.slice(k);
const vm=require('vm');
const mk=()=>{const el=()=>({innerHTML:'',hidden:false,textContent:'',value:'',classList:{add(){},remove(){}},style:{setProperty(){}},querySelectorAll:()=>[],contains:()=>false});
 const sb={document:{getElementById:()=>el(),addEventListener(){},body:{classList:{add(){},remove(){}},style:{setProperty(){}}},head:{appendChild(){}}},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},location:{search:'',href:''},navigator:{},setTimeout,clearTimeout,URLSearchParams,console,JSON,Math,Date,Promise,Array,Object,String,Number,Set,Map};sb.window=sb;sb.addEventListener=()=>{};sb.scrollTo=()=>{};sb.Peer=function(){};vm.createContext(sb);vm.runInContext(js,sb);return sb.__x};
const X=mk();
for(const [nm,pool,caps] of [['ODI',X.POOL_ODI,{}],['Test',X.POOL_T,X.CAPS_T],['T20',X.POOL_20,X.CAPS_20]]){
 const c={};pool.forEach(p=>c[p.r]=(c[p.r]||0)+1);
 const names=pool.map(p=>p.n);const dup=names.filter((n,i)=>names.indexOf(n)!==i);
 const bad=pool.filter(p=>[p.bat,p.bowl,p.fd,p.pos,p.pos2,p.agg].some(v=>typeof v!=='number'||isNaN(v))||!p.s||!['pace','swing','med','off','leg','lsp'].includes(p.bt));
 const missing=Object.keys(caps).filter(n=>!names.includes(n));
 console.log(nm,pool.length,JSON.stringify(c),'dups',dup,'bad rows',bad.map(p=>p.n),'cap names not in pool',missing,'captains',pool.filter(p=>p.cap).length,'WK flagged',pool.filter(p=>p.wk).length,'openers',pool.filter(p=>p.op).length,'nb',pool.filter(p=>p.nb).length,'dth',pool.filter(p=>p.dth).length);
}
