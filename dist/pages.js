const page=$('article'),movies=stories.map(l=>l.w),names=['home','stories','activities']
let lesson,pool,section,gameIndex=0,locked=false
function go(m){location.hash=names[m];if(!page.hidden||mode!==m)route()}
function read(w){location.hash='week/'+w}
function activity(w){location.hash='week/'+w+'/games'}
function jump(part){location.hash='week/'+lesson.w+'/'+part}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function route(){
 window.closeMovie()
 let [path,n,tab]=location.hash.slice(1).split('/'),l=path==='week'?lessons[+n-1]:null
 let same=l&&lesson===l&&!page.hidden
 page.hidden=!l;$('main').hidden=!!l
 if(!l){catalog(Math.max(0,names.indexOf(path)));document.title='Bethel Kids · Sunday School 2027';return}
 lesson=l;pool=stories.filter(x=>(l.w>=51||x.unit===l.unit)&&x.w<=l.w)
 section=tab==='movie'&&movies.includes(l.w)?'movie':tab==='games'||!l.story?'games':'story'
 let a=section==='games',pic=l.imgs[0]||pool.find(x=>x.imgs.length)?.imgs[0]
 document.title=l.title+' · Bethel Kids'
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('active',i===(a?2:1)))
 page.innerHTML=`<button class=back onclick="go(${a?2:1})">← All ${a?'activities':'stories'}</button>
 <div class=cover><div><small class=label>Week ${l.w} · ${l.date}</small><h1>${l.title}</h1><strong>${l.ref||l.kind}</strong>
 <div class=actions>${l.story?`<button class=primary onclick="watch(${l.w})">${icon(3)} Play story</button>`:''}<a class=white href="${l.page}.pdf" target=_blank>Worksheet ↗</a></div></div><img alt="" src="${pic}"></div>
 <div class=tabs>${[['story','Read story'],['movie','Watch video'],['games',l.story?'Games':'Activity day']].filter(([id])=>id==='games'||id==='story'&&l.story||id==='movie'&&movies.includes(l.w)).map(([id,t])=>`<button class="${id===section?'active':''}" onclick="jump('${id}')">${t}</button>`).join('')}</div>
 <section id=content></section><div class="row end">${l.w>1?`<button onclick="read(${l.w-1})">← Week ${l.w-1}</button>`:'<span></span>'}${l.w<52?`<button class=soft onclick="read(${l.w+1})">Week ${l.w+1} →</button>`:''}</div>`
 let c=$('#content')
 if(a)games(0)
 else if(section==='movie'){
 page.querySelector('.cover').remove()
 c.innerHTML=`<div class=movie><div class=cinematitle><small>Week ${l.w} · ${l.ref}</small><h3>${l.title}</h3></div><div id=player></div><div class=actions><button class=soft onclick="read(${l.w})">Read story</button><button class=primary onclick="activity(${l.w})">Play games →</button></div></div>`
 window.openMovie($('#player'),l,autoMovie);autoMovie=false
 }
 else{
 let lines=split(l)
 c.innerHTML='<div class=paper>'+lines.map((s,i)=>{let j=l.imgs.findIndex((_,k)=>Math.floor(k*lines.length/l.imgs.length)===i);return (j<0?'':'<img loading=lazy alt="" src="'+l.imgs[j]+'">')+'<p>'+s+'</p>'}).join('')+`<blockquote><small>Memory verse · ${l.v}</small><br>${l.verse}</blockquote><div class=actions><button class=primary onclick="activity(${l.w})">Play story games →</button></div></div>`
 }
 if(same||a&&l.story)$('.tabs').scrollIntoView();else scrollTo(0,0)
}
catalog(0)
window.onhashchange=route
function games(i){
 gameIndex=i
 let types=lesson.story?['Verse builder','Picture pairs','Spot changes','Story order']:['Unit quiz','Picture pairs','Spot changes','Verse builder']
 $('#content').innerHTML=`<div class=game><small>${lesson.story?'Story games':lesson.w>=51?'Year review':lesson.u}</small><div class=actions>${types.map((t,j)=>`<button class="${i===j?'active':'white'}" onclick="games(${j})">${t}</button>`).join('')}</div><div id=task></div><div id=message role=status></div><button class=soft onclick="games(gameIndex)">↻ Restart</button> <button class=primary onclick="games((gameIndex+1)%4)">Next game →</button></div>`
 let base=lesson.story?lesson:shuffle(pool)[0]
 let pics=lesson.story?[...base.imgs]:[...new Set([...base.imgs,...pool.flatMap(x=>x.imgs)])]
 if(pics.length===1)pics.push('perfume2.webp')
 ;({'Verse builder':verse,'Picture pairs':pairs,'Spot changes':spot,'Unit quiz':quiz,'Story order':sequence}[types[i]])(base,pics)
}
function say(s){$('#message').textContent=s}
function win(){say('★ Well done! You finished this game.')}
function verse(l){
 let words=l.verse.replace(/[“”]/g,'').split(' '),order=shuffle(words.map((_,i)=>i)),used=[]
 $('#task').innerHTML=`<h3>${l.v}</h3><p>Tap or drag the words into verse order.</p><div class=slots></div><div class=actions id=bank></div><details><summary>Show verse</summary>${l.verse}</details>`
 function add(i){
 if(!order.includes(i)||used.includes(i))return
 if(words[i]!==words[used.length])return say('Try another word. Open the verse for a clue.')
 used.push(i);$('#word'+i).disabled=true;$('#word'+i).style.opacity=.35;$('.slots').textContent=used.map(x=>words[x]).join(' ')
 if(used.length===words.length)win();else say(used.length+' / '+words.length)
 }
 for(let i of order){let b=document.createElement('button');b.textContent=words[i];b.id='word'+i;b.className='soft';b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i));b.onclick=()=>add(i);$('#bank').append(b)}
 $('.slots').ondragover=e=>e.preventDefault();$('.slots').ondrop=e=>{e.preventDefault();add(Number(e.dataTransfer.getData('text/plain')))}
}
function pairs(l,pics){
 let cards=pics.slice(0,4),first=null,count=0,busy=false
 $('#task').innerHTML='<h3>Find the matching pictures</h3><p>Turn over two cards at a time.</p><div class=board></div>'
 shuffle([...cards,...cards]).forEach((src,i)=>{
 let b=document.createElement('button');b.textContent='✦';b.ariaLabel='Card '+(i+1);$('.board').append(b)
 b.onclick=()=>{if(busy||b===first||b.disabled)return;b.innerHTML='<img alt="" src="'+src+'">'
 if(!first){first=b;return}
 let prev=first;first=null
 if(prev.innerHTML===b.innerHTML){for(let el of [prev,b]){el.disabled=true;el.className='found'}if(++count===cards.length)win();else say(count+' of '+cards.length+' pairs')}
 else{busy=true;setTimeout(()=>{prev.textContent=b.textContent='✦';busy=false},850)}}
 })
}
function spot(l,pics){
 let count=0,loc=shuffle([[16,18],[50,20],[83,22],[15,70],[56,82],[84,68]]),icons=['🌼','🦋','⭐','🍃','🐞','🌸']
 $('#task').innerHTML='<h3>Find three differences</h3><p>Tap the extra decorations in the second picture.</p><div class=pictures>'+[3,6].map(n=>'<div><img alt="Story scene" src="'+pics.at(-1)+'">'+loc.slice(0,n).map(([x,y],i)=>`<button style="left:${x}%;top:${y}%" data-i="${i}">${icons[i]}</button>`).join('')+'</div>').join('')+'</div>'
 document.querySelectorAll('.pictures button').forEach(b=>b.onclick=()=>{if(count===3)return;if(+b.dataset.i<3)return say('That appears in both pictures.');b.className='hit';b.disabled=true;if(++count===3)win();else say(count+' of 3 found')})
}
function sequence(l){
 let lines=split(l),items=[lines[0],lines[Math.floor(lines.length/2)],lines.at(-1)],n=0
 $('#task').innerHTML='<h3>What happened first?</h3><p>Choose the events in story order.</p>'
 for(let i of shuffle([0,1,2])){let b=document.createElement('button');b.className='answer';b.textContent=items[i];$('#task').append(b);b.onclick=()=>{if(i!==n)return say('Look for an earlier event.');b.disabled=true;b.style.background='#dcf8dc';b.textContent=++n+'. '+items[i];if(n===3)win();else{$('#task h3').textContent='What happened next?';say(n+' / 3')}}}
}
function quiz(){
 let deck=shuffle(pool).slice(0,5),n=0
 function question(){
 let l=deck[n];$('#task').innerHTML=`<h3>Which story has this memory verse?</h3><blockquote>${l.verse}</blockquote>`
 for(let x of shuffle([l,...shuffle(pool.filter(x=>x!==l)).slice(0,2)])){
 let b=document.createElement('button');b.className='answer';b.textContent=x.title;$('#task').append(b)
 b.onclick=()=>{if(x!==l)return say('Try again. The reference is '+l.v);if(++n===deck.length){$('#task').innerHTML='<h3>'+n+' verses matched!</h3>';win()}else{say(n+' of '+deck.length+' matched');question()}}}
 }question()
}
route()
