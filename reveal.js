const elements=[
 ['#56dcce',[3,5,7,22,26,43,47,53,59,75,76,83,93,104,108,109]],
 ['#439aff',[14,25,33,41,54,60,66,70,72,87,89,95,102]],
 ['#c496ff',[6,20,31,42,52,56,58,65,68,71,97,98,105,110,111]],
 ['#ff7643',[16,21,23,29,32,44,46,48,49,50,79,84,90,92,96,106]],
 ['#92d567',[67,69,73,77,78,81,82,99,101]],
 ['#f2b457',[27,30,34,38,55,57,64,94,91,100,103]]
]
export const auraColor=id=>elements.find(row=>row[1].includes(id))?.[0]||'#85d8ff'
export function dial(){
 const marks=Array.from({length:48},(_,i)=>{
 const shape=i%6===0?'M0 -206L5 -189 0 -170 -5 -189Z':i%3?'M0 -186V-191':'M0 -178V-194'
 return '<path transform="rotate('+i*7.5+')" d="'+shape+'"/>'
 }).join('')
 return '<svg class="orbit" viewBox="-210 -210 420 420" fill="none" stroke="currentColor" stroke-width=".65"><circle r="189"/><circle r="184"/><circle r="159" stroke-dasharray="1 7"/>'+marks+'<path opacity=".55" d="M0 -184L184 0 0 184 -184 0Z M130 -130H-130V130H130Z"/></svg>'
}
export const stars=length=>Array.from({length},(_,i)=>'<span style="--n:'+i+'">★</span>').join('')
