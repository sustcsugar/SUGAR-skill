import {lstatSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname,join,relative,resolve,isAbsolute,sep} from 'node:path'

export function taskDir(category,task,root){
  if(!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(task||'')||/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(task))
    throw Error('Invalid task name')
  const dir=join(root||join('.sugar',category),'architecture-ic',task)
  const rel=relative(process.cwd(),dir)
  if(isAbsolute(rel)||rel.split(sep)[0]==='..')throw Error('Task outside project')
  let path=process.cwd()
  for(const part of rel.split(sep)){
    path=join(path,part)
    if(lstatSync(path,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Linked asset directory')
  }
  return dir
}

export function destinations(task,option){
  if(!task||task.startsWith('--'))throw Error('Missing task name')
  const dirs={}
  for(const key of ['outputs','reports','cache']){
    const root=option('--'+key)
    if(process.argv.includes('--'+key)&&(!root||root.startsWith('--')))throw Error('Missing '+key+' root')
    dirs[key]=taskDir(key,task,root)
  }
  if(new Set(Object.values(dirs).map(d=>resolve(d).toLowerCase())).size!==3)throw Error('Use separate asset roots')
  return dirs
}

export function writeAssets(out,items,dirs,input){
  const files=[]
  for(const [ext,data] of Object.entries(items)){
    const group=['report.json','gray.png'].includes(ext)?'reports':
      ['visual.json','layout.json','scene.json'].includes(ext)?'cache':'outputs'
    const base=dirs?join(dirs[group],'diagram'):out.slice(0,-5)
    const file=base+'.'+ext
    if(input&&resolve(file)===resolve(input))throw Error('Output conflicts with input')
    if(dirs&&lstatSync(file,{throwIfNoEntry:false}))throw Error('Choose a fresh task: '+file)
    files.push([file,data])
  }
  for(const [file,data] of files){
    mkdirSync(dirname(file),{recursive:true})
    writeFileSync(file,data,{flag:dirs?'wx':'w'})
  }
  return files.map(([file])=>file)
}
