const $=s=>document.querySelector(s),d=$('dialog'),stories=lessons.filter(l=>l.story),featured=[stories[0],stories[6],stories[18],stories[24],stories[38]]
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+['M3 10L12 3L21 10V21H15V14H9V21H3Z','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21','M12 2L15 9L22 10L17 15L18 22L12 19L6 22L7 15L2 10L9 9Z','M7 4L20 12L7 20Z','M15 5L8 12L15 19','M9 5L16 12L9 19'][n]+'" '+(n===3?'fill="currentColor"':'')+'/></svg>'
let mode=0,f=0,autoMovie=false
$('#pdf').insertAdjacentHTML('afterbegin',icon(1))
for(let i=1;i<=12;i++)$('select').add(new Option('Unit '+i+' · '+lessons.find(l=>l.unit===i).u,i))
function catalog(m){
 mode=m;$('nav').innerHTML=['Home','Stories','Activities'].map((t,i)=>`<button class="${m===i?'active':''}" onclick="go(${i})">${icon(i)} ${t}</button>`).join('')
 $('#hero').hidden=m!==0;$('#heading').textContent=['Explore Stories','All Stories','Activities'][m];$('input').placeholder=m===2?'Search activities':'Search stories';$('input').value=$('select').value='';list();scrollTo(0,0)
}
function banner(i){
 f=(i+5)%5;let l=featured[f]
 $('#hero').innerHTML=`<img id=art src="${l.imgs[0]}" alt=""><span class=spark>✦</span><small class=label>★ &nbsp; Featured story</small><h1>${l.title}</h1><div class=ref>${icon(1)} ${l.ref}</div><div class=actions><button class=primary onclick="watch(${l.w})">${icon(3)} Watch story</button><button class=white onclick="read(${l.w})">${icon(1)} Read story</button></div><div class=dots>${featured.map((x,k)=>`<button aria-label="${x.title}" class="${k===f?'on':''}" onclick="banner(${k})"><i></i></button>`).join('')}</div><div class=arrows><button aria-label="Previous feature" onclick="banner(f-1)">${icon(4)}</button><button aria-label="Next feature" onclick="banner(f+1)">${icon(5)}</button></div>`
}
function list(){
 let q=$('input').value.toLowerCase(),unit=$('select').value
 $('#grid').innerHTML=(mode===2?lessons:stories).filter(l=>(!unit||l.unit==unit)&&[l.title,l.u,l.ref,l.date,'week '+l.w,l.kind].join(' ').toLowerCase().includes(q)).map(l=>{
 let pic=l.imgs[0]||stories.find(x=>x.unit===l.unit&&x.imgs.length).imgs.at(-1)
 return `<button class=card onclick="${mode===2?'activity':'read'}(${l.w})"><img loading=lazy src="${pic}" alt=""><small class=tag>Week ${String(l.w).padStart(2,'0')}</small>${l.story&&mode!==2?'<span class="film">▶ &nbsp;'+Math.ceil(window.cues[l.w].at(-1)[0]/60)+' min</span>':''}<div class=info><small>${mode===2?l.date:l.ref}</small><h3>${l.title}</h3></div></button>`
 }).join('')||'No matching lessons. Try another search.'
}

function split(l){return window.cues[l.w].slice(1,-2).map(x=>x[1])}
function watch(w){autoMovie=true;location.hash='week/'+w+'/movie'}
