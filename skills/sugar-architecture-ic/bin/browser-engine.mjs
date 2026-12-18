import {palettes} from '../engine/themes.mjs'
export function browserEngine(read){
  const modules=['geometry/orientation','representation/layouts','representation/validate','representation/scene','representation/projection','representation/detail','model/library','render/symbols','model/hierarchy','model/ir','model/design','model/views','layout/grid','geometry/segments','routing/orthogonal','validation/drc','layout/automatic','render/layers','render/svg','render/components','layout/panels','model/passes','routing/networks','render/appearance','validation/grayscale','render/diagram','compiler','model/scene']
  const theme=read('engine/themes.mjs')
  return ['const palettes='+JSON.stringify(palettes),theme.slice(theme.indexOf('export function paletteFor')),
    ...modules.map(path=>read('engine/'+path+'.mjs'))]
    .map(s=>s.replace(/^import .*$/gm,'').replace(/^export \{.*$/gm,'').replace(/^export /gm,'')).join('\n')
}
