// 掃「只有一列高、往外凸出的描邊」（y30 以下）。用法：node scan-spurs.mjs <repo 路徑> [git ref，"-" 是工作區] [清單輸出.json]
import path from "node:path"; import fs from "node:fs"; import {pathToFileURL} from "node:url"; import {spawnSync} from "node:child_process";
const [,,clone,ref,outFile]=process.argv;
const {loadMaker,readMaker,readDisk}=await import(pathToFileURL(path.resolve(clone,"tools/maker.mjs")));
const git=n=>{const r=spawnSync("git",["-C",clone,"show",`${ref}:maker/${n}`],{maxBuffer:1<<28,encoding:"utf8"});return r.status?null:r.stdout;};
const m=loadMaker(readMaker(ref&&ref!=="-"?ns=>ns.map(git):readDisk));
const legs=JSON.parse(m.run(`JSON.stringify([...["短褲","長褲","燈籠褲","袴","七分褲","寬褲","運動褲","西裝褲","工作褲","牛仔褲","及膝短褲","吊帶短褲"].map(n=>["bottom",n]),...PARTS.suit.items.filter(hasLegs).map(i=>["suit",i.name])])`));
const res={};const T=[{},{},{}];
for(const [k,n] of legs) for(const body of ["收腰","直筒","寬肩"]) for(const shoes of ["樂福鞋","工作靴","涼拖鞋"]) for(const socks of ["無","過膝襪"]) for(const heads of [3,2.5,2]) for(let dir=0;dir<8;dir++) for(const walk of [0,1,2]){
 const d=m.draw({},{part:{[k]:n,body,shoes,socks,front:"清爽短髮",back:"無",top:"T恤"},heads,dir,walk}).data;
 const at=(x,y)=>d[(y*48+x)*4+3]>0, dark=(x,y)=>{const j=(y*48+x)*4;return d[j]+d[j+1]+d[j+2]<260;};
 for(let y=30;y<47;y++) for(const s of [1,-1]) for(let x=2;x<46;x++) if(at(x,y)&&!at(x+s,y)&&dark(x,y)){let c=0;while(at(x-s*c,y)&&!at(x-s*c,y-1)&&!at(x-s*c,y+1))c++; if(c>=1&&c<9){const q=k+"/"+n+" "+heads; (res[q]??={1:0,2:0,l:[]})[c>=2?2:1]++; res[q].l.push(`${body}/${shoes}/${socks} d${dir}w${walk}(${x},${y})x${c}`);}}
}
let a=0,b=0;for(const [q,v] of Object.entries(res)){console.log(q,"1格",v[1],"2格以上",v[2]);a+=v[1];b+=v[2];}
console.log("合計 1格",a,"2格以上",b); if(outFile)fs.writeFileSync(outFile,JSON.stringify(res,null,1));
