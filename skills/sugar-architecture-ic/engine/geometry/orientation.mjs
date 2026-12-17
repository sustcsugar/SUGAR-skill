// SVG linear part [a,b,c,d]. Use exact signed permutations even after nesting.
export const identity=[1,0,0,1]
export function orientation(rotation=0,mirror='none'){
  const [a,b,c,d]=[identity,[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]][rotation%360/90]
  const x=mirror==='horizontal'?-1:1,y=mirror==='vertical'?-1:1
  return [a*x,b*y,c*x,d*y]
}
export function vector([a,b,c,d],x,y){return [a*x+c*y,b*x+d*y]}
export function inverse([a,b,c,d]){return [a,c,b,d]}
export function compose(parent,[a,b,c,d]){
  return [...vector(parent,a,b),...vector(parent,c,d)]
}
export function mapSide(matrix,side){
  const [x,y]=vector(matrix,...({left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1]})[side])
  return x?(x<0?'left':'right'):(y<0?'top':'bottom')
}
export function localSize(n){
  return n.matrix?.[1]?[n.h,n.w]:[n.w,n.h]
}
export function worldPoint(n,u,v){
  const [w,h]=localSize(n)
  const [x,y]=vector(n.matrix,u-w/2,v-h/2)
  return [n.x+n.w/2+x,n.y+n.h/2+y]
}
