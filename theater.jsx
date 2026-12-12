import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Vector3,PerspectiveCamera,Group,Mesh,OctahedronGeometry,MeshBasicMaterial,WebGLRenderer,Scene,AmbientLight,DirectionalLight,MeshStandardMaterial,BoxGeometry} from 'three'
function Magic({video}){
 const ref=useRef()
 useEffect(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const canvas=ref.current,scene=new Scene(),camera=new PerspectiveCamera(40,16/9,.1,100)
 camera.position.z=7
 let renderer
 try{renderer=new WebGLRenderer({canvas,alpha:true,antialias:true})}catch{
 canvas.width=960;canvas.height=540
 const ctx=canvas.getContext('2d'),v=video.current
 if(!ctx)return
 let frame
 function paint(){
 let t=v.currentTime;ctx.clearRect(0,0,960,540)
 ctx.fillStyle='#ffdc7d'
 for(let i=0;i<22;i++){
 let x=(i%2?860:18)+i*17%75,y=540-(i*139+t*39)%560
 ctx.font=(12+5*Math.sin(i+t*2))+'px serif';ctx.fillText('✦',x,y)
 }
 if(t>0&&t<2.3){
 ctx.globalAlpha=Math.min(1,t*5,(2.3-t)*2)
 camera.updateMatrixWorld()
 for(let i=0;i<10;i++){
 const angle=.2+Math.min(1,Math.max(0,(t-i*.11)*1.9))*(i<5?2.62-i*.04:.04*i)
 ctx.beginPath()
 for(let [x,y] of [[0,-.62],[.97,-.62],[.97,.62],[0,.62]]){
 let pt=new Vector3(x,y,0).applyAxisAngle(new Vector3(0,1,0),-angle)
 pt.y-=1.05;pt.y+=pt.z*.23;pt.project(camera);ctx.lineTo(480+480*pt.x,270-270*pt.y)
 }
 ctx.closePath();ctx.fillStyle=i===0||i===9?'#8152be':'#fff1cd';ctx.fill();ctx.strokeStyle='#aa7f50';ctx.stroke()
 }
 ctx.globalAlpha=1
 }
 if(!v.paused)frame=requestAnimationFrame(paint)
 }
 function run(){cancelAnimationFrame(frame);paint()}
 v.addEventListener('play',run);v.addEventListener('seeked',run);run()
 return ()=>{cancelAnimationFrame(frame);v.removeEventListener('play',run);v.removeEventListener('seeked',run)}
 }
 renderer.setSize(960,540,false)
 const starShape=new OctahedronGeometry(.055),gold=new MeshBasicMaterial({color:0xffdf89}),stars=[]
 for(let i=0;i<24;i++){
 let star=new Mesh(starShape,gold);star.position.set((i%2?1:-1)*(3.09+i%5*.25),0,0);scene.add(star);stars.push(star)
 }
 const book=new Group();scene.add(book);book.rotation.x=.45
 const geo=new BoxGeometry(1.7,2.1,.085),paper=new MeshStandardMaterial({color:0xffedbf}),cover=new MeshStandardMaterial({color:0x8650ca})
 let leaves=[]
 for(let i=0;i<10;i++){
 let pivot=new Group(),leaf=new Mesh(geo,i===0||i===9?cover:paper)
 leaf.position.x=.85;leaf.position.z=0;pivot.add(leaf);book.add(pivot);leaves.push(pivot)
 }
 scene.add(new AmbientLight(0xfff6ff,1.8));let sun=new DirectionalLight(0xffeddb,3);sun.position.set(2,5,4);scene.add(sun)
 let id
 function draw(){
 const v=video.current;if(!v)return
 let t=v.currentTime
 book.visible=t>0&&t<2.3
 book.position.set(-.5*Math.max(0,1-t),-.95,0)
 book.scale.setScalar(.65*Math.min(1,t*6,Math.max(0,(2.3-t)*2)))
 leaves.forEach((leaf,i)=>{let a=Math.min(1,Math.max(0,(t-i*.11)*1.8));leaf.rotation.y=-.15-(i<5?2.85-i*.045:1.7*(1-a))*a-.02*i})
 stars.forEach((s,i)=>{s.position.y=((t*.42+i*1.62)%5.5)-2.75;s.rotation.y=t+i;s.scale.setScalar(.65+.42*Math.sin(i+t*3));s.scale.y*=2})
 renderer.render(scene,camera);if(!v.paused)id=requestAnimationFrame(draw)
 }
 const el=video.current;function start(){cancelAnimationFrame(id);draw()}
 el.addEventListener('play',start);el.addEventListener('seeked',start);start()
 return ()=>{cancelAnimationFrame(id);el.removeEventListener('play',start);el.removeEventListener('seeked',start);[starShape,gold,geo,paper,cover,renderer].forEach(x=>x.dispose())}
 },[])
 return <canvas ref={ref} className="magic"/>
}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
function Theater({l,auto}){
 const video=useRef(),panel=useRef(),[t,time]=useState(0),[dur,duration]=useState(0),[on,playing]=useState(false),[cc,caption]=useState(true),[mute,silence]=useState(false),[done,end]=useState(false),[error,fail]=useState(false)
 const cues=window.cues[l.w],pos=Math.max(0,cues.findLastIndex(x=>x[0]<=t))
 const play=()=>{let v=video.current;if(v.paused)v.play().catch(()=>playing(false));else v.pause()}
 const seek=n=>{video.current.currentTime=n;time(n);end(false)}
 useEffect(()=>{if(auto)play();panel.current.scrollIntoView({block:'center'})},[])
 return <div className="cinema" ref={panel}>
 <div className="screen">
 <video playsInline preload="metadata" ref={video} src={l.w+'.mp4'} muted={mute} onError={()=>fail(true)} onPlay={()=>{playing(true);end(false)}} onPause={()=>playing(false)} onTimeUpdate={e=>time(e.target.currentTime)} onLoadedMetadata={e=>duration(e.target.duration)} onEnded={()=>end(true)} onClick={play}/>
 <Magic video={video}/>
 {!on&&!done&&!error&&<button className="bigplay" aria-label="Play full video" onClick={play}>▶</button>}
 {done&&<div className="finish"><h3>{l.verse}</h3><p>{l.v}</p><button className="primary" onClick={()=>window.activity(l.w)}>Play games →</button> <button className="white" onClick={()=>{seek(0);play()}}>Replay</button></div>}
 {error&&<div className="finish">Video unavailable. <button className="white" onClick={()=>window.read(l.w)}>Read story</button></div>}
 </div>
 {cc&&<div className="subtitle" key={pos}>{cues[pos][1]}</div>}
 <div className="controls">
 <input aria-label="Story timeline" type="range" min="0" max={dur||1} step=".05" value={t} onChange={e=>seek(+e.target.value)}/>
 <div><button onClick={play} aria-label={on?'Pause':'Play'}>{on?'Ⅱ':'▶'}</button>
 <button onClick={()=>seek(cues[Math.max(0,pos-(t-cues[pos][0]<1?1:0))][0])} aria-label="Replay sentence">↶</button>
 <button onClick={()=>seek(cues[pos+1]?.[0]??dur)} aria-label="Next sentence">↷</button>
 <span>{clock(t)} / {clock(dur)}</span>
 <button onClick={()=>silence(!mute)}>{mute?'Unmute':'Mute'}</button>
 <button aria-pressed={cc} aria-label="Captions" onClick={()=>caption(!cc)}>CC</button>
 <select aria-label="Speed" defaultValue="1" onChange={e=>video.current.playbackRate=+e.target.value}>{[.75,1,1.25,1.5].map(n=><option key={n} value={n}>{n}×</option>)}</select>
 <button aria-label="Full screen" onClick={()=>document.fullscreenElement?document.exitFullscreen():panel.current.requestFullscreen?panel.current.requestFullscreen():video.current.webkitEnterFullscreen?.()}>⛶</button></div>
 </div></div>
}
let root
window.closeMovie=()=>{root?.unmount();root=null}
window.openMovie=(node,l,auto)=>{root=createRoot(node);root.render(<Theater l={l} auto={auto}/>)}
