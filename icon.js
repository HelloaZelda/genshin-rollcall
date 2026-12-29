export function icon(k){
const color=['#36eedd','#ffc059','#dbaaff'][k]
const diamond=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0 -2L1 0 0 2 -1 0Z" fill="${color}" stroke="#fff6c3" stroke-width=".22"/>`
let wing='<path d="M0 45Q40 15 78 20L58 31 66 30 40 44 47 45 15 59Z" fill="url(#metal)"/><path d="M12 45L55 29 28 46" fill="#264065"/>'
let half=['<path d="M0 -115L14 -65 9 33 0 52" fill="url(#metal)"/><path d="M0 -98L7 -60 0 29" fill="'+color+'"/>'+wing,
'<path d="M-6 0Q-47 -40 -21 -72L-5 -88 -12 -119 20 -81Q-37 -55 12 0Z" fill="url(#metal)"/><path d="M-16 -64L1 -85 -4 -102 -5 -82Z" fill="#384169"/><path d="M-10 -112L55 0" fill="none"/>',
'<path d="M0 -96Q100 -23 32 58L71 18Q69 -42 0 -96Z" fill="url(#metal)"/>'+wing][k]
return `<svg viewBox="-110 -135 220 270"><defs><linearGradient id="metal" x2=".8" y2=".5"><stop stop-color="#ffde92"/><stop offset=".48" stop-color="white"/><stop offset=".53" stop-color="#8fa8cb"/><stop offset="1" stop-color="#fff3cf"/></linearGradient></defs>
<g stroke="#fff1bd" fill="none" opacity=".64"><circle r="84"/><circle r="79" stroke-dasharray="1 5"/><path d="M0 -110L96 0 0 110 -96 0Z"/></g>
<g transform="rotate(${[-24,29,0][k]})" stroke="#ffedba" stroke-width="1.5">
${['<path d="M-6 44H6V100H-6Z" fill="#202856"/>'+diamond(0,103,8),'<path d="M-84 0H80M-84 0L-58 -9V9Z" fill="white"/>'+diamond(0,0,10),'<circle r="46" fill="#544595"/><circle r="37" fill="none"/>'+diamond(0,0,15)+diamond(0,91,9)][k]}
${half}<g transform="scale(${k===1?'1 -1':'-1 1'})">${half}</g>${k!==1?diamond(0,47,10):''}</g></svg>`
}
