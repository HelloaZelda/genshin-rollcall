import ranks from './rarity.json' with {type:'json'}
export const rank=id=>ranks[id]
export const palette={3:'#58acff',4:'#b175ff',5:'#ffae42'}
export const tone=id=>palette[rank(id)]
export function effect(items,mode,roll=Math.random){
 const highest=Math.max(...items.map(x=>rank(x.id)))
 const special=mode==='auto'?(highest===5&&roll()<.05?'radiance':'normal'):mode
 return {highest,special,color:palette[highest]}
}
