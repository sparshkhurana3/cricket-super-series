const vm=require('vm'),fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
let js=html.slice(html.indexOf('<script>')+8,html.indexOf('</script>'));
const k=js.lastIndexOf('}');js=js.slice(0,k)+';window.__d={S:()=>S,NET,UI,sim:simMatch,G,GK,pickWx,table};'+js.slice(k);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reg={};
class FConn{constructor(){this.h={};this.open=false}on(e,f){(this.h[e]=this.h[e]||[]).push(f)}emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a))}
 send(d){const o=this.other;if(!this.open)throw new Error('closed');const c=JSON.parse(JSON.stringify(d));setTimeout(()=>o.open&&o.emit('data',c),1)}
 close(){if(!this.open)return;this.open=false;const o=this.other;setTimeout(()=>{if(o.open){o.open=false;o.emit('close')}this.emit('close')},1)}}
class FPeer{constructor(id){this.id=id||'r'+Math.random().toString(36).slice(2);this.h={};this.open=false;this.conns=[];
 setTimeout(()=>{if(this.destroyed)return;if(reg[this.id]){this.emit('error',{type:'unavailable-id'});return}reg[this.id]=this;this.open=true;this.emit('open',this.id)},3)}
 on(e,f){(this.h[e]=this.h[e]||[]).push(f)}emit(e,...a){(this.h[e]||[]).forEach(f=>f(...a))}
 connect(id){const a=new FConn(),b=new FConn();a.other=b;b.other=a;this.conns.push(a);
  setTimeout(()=>{const t=reg[id];if(!t){this.emit('error',{type:'peer-unavailable'});return}t.conns.push(b);t.emit('connection',b);a.open=b.open=true;a.emit('open');b.emit('open')},3);return a}
 destroy(){this.destroyed=true;if(reg[this.id]===this)delete reg[this.id];this.conns.forEach(c=>c.close())}}
function mkEnv(name,storage){
 const els0={};const mk=id=>({id,innerHTML:'',hidden:false,textContent:'',value:'',className:'',insertAdjacentHTML(p,h){this.innerHTML=h+this.innerHTML},querySelectorAll:()=>[],contains:()=>false,offsetHeight:100,classList:{add(){},remove(){}},style:{setProperty(){}}});
 const els=new Proxy(els0,{get:(o,k)=>o[k]||(o[k]=mk(String(k)))});const L={};const ls=storage||{};
 const doc={getElementById:id=>els[id]||(els[id]=mk(id)),addEventListener:(t,f)=>(L[t]=L[t]||[]).push(f),activeElement:null,hidden:false,body:{classList:{add(){},remove(){}},style:{setProperty(){}}},head:{appendChild(){}}};
 const sb={document:doc,localStorage:{getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{ls[k]=String(v)},removeItem:k=>{delete ls[k]}},location:{search:'',href:'http://x/'},navigator:{},setTimeout,clearTimeout,URLSearchParams,console,Peer:FPeer,prompt(){},JSON,Math,Date,Promise,Array,Object,String,Number,Set,Map};
 sb.window=sb;sb.addEventListener=(t,f)=>{};sb.scrollTo=()=>{};
 vm.createContext(sb);vm.runInContext(js,sb);
 const e={name,els,L,sb,d:sb.__d,ls,get S(){return sb.__d.S()},get html(){return els.app.innerHTML},
  click(a,v,x){const b={dataset:{a,v:v==null?undefined:String(v),x:x==null?undefined:String(x)},disabled:false,textContent:''};(L.click||[]).forEach(f=>f({target:{closest:()=>b}}));return b},
  change(sel,dataKey,val,idx){const t={closest:s=>s===sel?{dataset:{[dataKey]:String(idx)},value:String(val)}:null};(L.change||[]).forEach(f=>f({target:t}))},
  has(s){return e.html.includes(s)}};
 return e}
module.exports={mkEnv,sleep,reg};
