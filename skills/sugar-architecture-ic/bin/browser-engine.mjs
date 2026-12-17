export function browserEngine(read){
  return ['geometry/orientation','representation/layouts','representation/validate','representation/scene','representation/engineering','model/library','render/symbols','model/ir','layout/grid','geometry/segments','routing/orthogonal','validation/drc','model/scene','render/layers','render/svg']
    .map(path=>read('engine/'+path+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
}
