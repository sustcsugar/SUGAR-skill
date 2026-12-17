import {instancePlans} from '../representation/scene.mjs'
import {symbolPorts} from './library.mjs'
// Only the keywords used in the bundled schema are needed at runtime.
export function normalize(ir,schema){
  const errors=[],fail=(code,subject)=>errors.push({code,subject})
  function check(v,s,path){
    if(s.$ref) return check(v,schema.$defs[s.$ref.split('/').pop()],path)
    if(s.const!==undefined && v!==s.const || s.enum && !s.enum.includes(v)) return fail('S_VALUE',path)
    switch(s.type){
      case 'object':
        if(!v || typeof v!=='object'||Array.isArray(v))return fail('S_OBJECT',path)
        for(const k of s.required||[])if(!Object.hasOwn(v,k))fail('S_REQUIRED',path+'.'+k)
        for(const [k,x] of Object.entries(v)){
          const child=Object.hasOwn(s.properties||{},k)?s.properties[k]:s.additionalProperties
          if(!child)fail('S_FIELD',path+'.'+k)
          else check(x,child,path+'.'+k)
        }
        break
      case 'array':
        if(!Array.isArray(v)||v.length<s.minItems||v.length>s.maxItems)return fail('S_ARRAY',path)
        v.forEach((x,i)=>check(x,s.items,path+'['+i+']'));break
      case 'string':
        if(typeof v!=='string'||!v.trim()||v.length>s.maxLength||!new RegExp(s.pattern).test(v))fail('S_TEXT',path)
        break
      case 'number':
        if(!Number.isFinite(v)||v<s.minimum||v>s.maximum)fail('S_NUMBER',path)
        break
      case 'integer':
        if(!Number.isInteger(v)||v<s.minimum||v>s.maximum)fail('S_INTEGER',path)
        break
      case 'boolean':if(typeof v!=='boolean')fail('S_BOOLEAN',path)
    }
  }
  check(ir,schema.$defs.portGraph,'$')
  if(errors.length)return {errors}
  const groups=instancePlans(ir)
  const nodes=[], ports=new Map(), ids=new Set(), used=new Set(), edges=[]
  function expand(list,parent){
    const children=[]
    for(const raw of list){
      const m={...raw,ports:symbolPorts(raw,fail)}
      if(ids.has(m.id))fail('M_DUPLICATE',m.id)
      ids.add(m.id)
      if((m.type==='group')!==!!m.modules || (m.modules && m.repeat>1))fail('M_GROUP',m.id)
      const count=m.members?.length??m.repeat??1
      if(m.members&&(m.repeat||m.modules||m.box)||count===1&&(m.representation||m.target))fail('R002',m.id)
      for(let i=0;i<count;i++){
        const id=m.members?.[i]??(m.id+(m.repeat>1?'['+i+']':''))
        const edit=Object.hasOwn(ir.edits||{},id)?ir.edits[id]:{}
        const node={...m,id,parent,rotation:edit.rotation??m.rotation??0,mirror:edit.mirror??m.mirror??"none",label:edit.label??(m.label+(count>1?' '+i:'')),edit}
        for(const key of ['members','representation','target'])delete node[key]
        nodes.push(node);children.push(node)
        if(m.modules && !(m.repeat>1))node.children=expand(m.modules,id)
        const names=new Set()
        for(const p of m.ports||[]){
          if(names.has(p.id))fail('P_DUPLICATE',id+'.'+p.id)
          names.add(p.id)
          for(let j=0;j<(p.count||1);j++){
            const key=id+'.'+p.id+(p.count>1?'['+j+']':'')
            ports.set(key,{...p,key,node})
          }
        }
      }
    }
    return children
  }
  const roots=expand(ir.modules,null)
  const byId=new Map(nodes.map(n=>[n.id,n])),claimed=new Set(),names=new Set()
  if(byId.size!==nodes.length)fail('M_DUPLICATE','instances')
  for(const g of groups){
    if(names.has(g.id)||byId.has(g.id))fail('R002',g.id)
    names.add(g.id)
    const first=byId.get(g.members[0])
    for(const id of g.members){
      const n=byId.get(id)
      if(!n||!first||n.children||n.parent!==first.parent||n.type!==first.type||n.symbol!==first.symbol||claimed.has(id))fail('R002',id)
      claimed.add(id)
    }
    if(g.target&&!g.members.includes(g.target))fail('R009',g.id)
    if(g.representation.mode==='array-detail'&&!g.target)fail('R009',g.id)
  }
  for(const id of Object.keys(ir.display||{}))if(!names.has(id))fail('R001',id)
  if(!ir.canvas&&!roots.length)fail('M_EMPTY','modules')
  for(const n of nodes)if(!!n.box!==!!ir.canvas||n.box&&n.repeat>1)fail('M_CANVAS',n.id)
  for(const k of Object.keys(ir.edits||{}))if(!nodes.some(n=>n.id===k))fail('M_EDIT',k)
  function resolve(name){
    const matches=name.includes('*')?[...ports.values()].filter(p=>new RegExp('^'+name.replace(/[.\[\]]/g,'\\$&').replaceAll('*','[0-9]+')+'$').test(p.key)):ports.has(name)?[ports.get(name)]:[]
    if(!matches.length)fail('P_UNKNOWN',name)
    return matches
  }
  for(const e of ir.connections){
    const a=resolve(e.from),b=resolve(e.to)
    if(a.length!==b.length){fail('P_COUNT',e.from+' → '+e.to);continue}
    a.forEach((src,i)=>{
      const dst=b[i],key=src.key+' → '+dst.key
      if(src.node===dst.node)fail('P_LOOP',key)
      if(src.direction==='in'||dst.direction==='out'||e.kind==='interface'&&(src.direction!=='io'||dst.direction!=='io'))fail('P_DIRECTION',key)
      if(src.role&&src.role===dst.role)fail('P_ROLE',key)
      for(const field of ['width','protocol'])if(src[field]&&dst[field]&&src[field]!==dst[field])fail('P_'+field.toUpperCase(),key)
      for(const p of [src,dst]){
        if(used.has(p.key))fail('P_REUSED',p.key)
        used.add(p.key)
      }
      if(e.bits&&[src,dst].some(p=>p.width&&p.width!==e.bits))fail('P_WIDTH',key)
      edges.push({...e,src,dst,key,...(e.id&&a.length>1?{id:e.id+'['+i+']'}:{})})
    })
  }
  return {errors,roots,nodes,edges,ports,groups}
}
