// 找鞋子上緣附近「上下都沒有東西、寬兩格以上」的單列凸刺，列出 6c94eed 與現在兩版。用法：node leg-spikes.mjs
import { maker } from "./lib.mjs";
for (const ref of ["6c94eed", null]) { const m = maker(ref), names = JSON.parse(m.run("JSON.stringify({bottom:PARTS.bottom.items.map(i=>i.name),suit:PARTS.suit.items.map(i=>i.name)})")), out = {};
 for (const k of ["bottom","suit"]) for (const n of names[k]) for (const heads of [3,2.5,2]) for (let dir=0;dir<8;dir++) for (const walk of [1,2]) { const d = m.draw({}, { part: { [k]: n, front:"清爽短髮", back:"無", socks:"無", shoes:"樂福鞋" }, heads, dir, walk }).data, at=(x,y)=>d[(y*48+x)*4+3]>0;
  for (let y=36;y<45;y++) for (const s of [1,-1]) for (let x=2;x<46;x++) if (at(x,y)&&!at(x+s,y)) { let c=0; while(at(x-s*c,y)&&!at(x-s*c,y-1)&&!at(x-s*c,y+1)) c++; if (c>=2) (out[k+"/"+n+" "+heads] ||= []).push(`d${dir}w${walk}(${x},${y})x${c}`); } }
 console.log("==", ref || "現在"); for (const [k,v] of Object.entries(out)) console.log(k, v.join(" ")); }
