import {build} from '../compiler.mjs'
export function compile(ir,schema,contract=null){
  try{
    const {report,scene}=build(ir,schema,contract)
    return {...report,scene}
  }catch(e){return {ok:false,errors:[{code:e.message.split(' ')[0],subject:e.message}]}}
}
