import {isDeepStrictEqual as equal} from 'node:util'
import {project} from './layouts.mjs'
export function validateRepresentation(b,v){
  const ids=b.members||[b.id],flat=v.cells.flatMap(c=>c.sources)
  const check=(ok,code)=>{if(!ok)throw Error(code+' '+b.id)}
  check(new Set(flat).size===flat.length,'R002')
  check(flat.length===ids.length&&ids.every(id=>flat.includes(id)),'R001')
  check(equal(flat,ids),'R004')
  const expected=project(b)
  check(v.mode===expected.mode,'R006')
  check(equal(v.layers,expected.layers),'R011')
  check(equal(v.cells.map(c=>c.sources),expected.cells.map(c=>c.sources)),'R005')
  check(v.cells.every((c,i)=>c.text===expected.cells[i].text),'R003')
  check(equal(v.cells,expected.cells),'R012')
  for(const c of [...v.cells,...v.layers])check(c.w>3&&c.h>=11&&c.x>=b.x&&c.y>=b.y&&c.x+c.w<=b.x+b.w+.001&&c.y+c.h<=b.y+b.h+.001,'R011')
}
