'use client'
import {useRef,useState,useEffect} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
import {ToolFrame} from '@/components/Layout'
type Point={x:number,y:number}
const defaults=[{x:.24,y:.7},{x:.76,y:.7},{x:.96,y:.96},{x:.04,y:.96}]
type Edit={mask:Uint8Array,corners:Point[]}
function compute<T>(payload:object,err:string){return new Promise<T>((resolve,reject)=>{
 const worker=new Worker('/finish.js'); const timer=setTimeout(()=>stop(),30000)
 function stop(result?:T){clearTimeout(timer);worker.terminate();if(result)resolve(result);else reject(Error(err))}
 worker.onerror=()=>stop();worker.onmessage=e=>stop(e.data);worker.postMessage(payload)
})}
function draw(image:ImageData){const c=document.createElement('canvas');c.width=image.width;c.height=image.height;c.getContext('2d')!.putImageData(image,0,0);return c}
export default function Editor({u}:{u:UiStrings}){
 const file=useRef<HTMLInputElement>(null),canvas=useRef<HTMLCanvasElement>(null),stroke=useRef<Point|null>(null)
 const [photo,setPhoto]=useState<ImageData>(),[edit,setEdit]=useState<Edit>({mask:new Uint8Array(),corners:defaults}),[history,hist]=useState<Edit[]>([]),[output,setOutput]=useState<ImageData>(),[busy,wait]=useState(''),[error,fail]=useState(''),[mode,tool]=useState('auto'),[id,target]=useState(1),[zoom,scale]=useState(1),[size,radius]=useState(15),[wall,paint]=useState(0),[floor,tile]=useState(0),[original,compare]=useState(false),[overlay,show]=useState(true),[drag,over]=useState(false),[room,type]=useState('room'),[sample,demo]=useState(false),[saved,save]=useState(false)
 const w=photo?.width||0,h=photo?.height||0,{mask,corners}=edit,selected=mask.some(Boolean),data=photo?.data
 const name=[mask.includes(1)?wall?u.sage:u.paint:'',mask.includes(2)?floor?u.nut:u.oak:''].filter(Boolean).join(' + ')
 useEffect(()=>{if(!photo||!canvas.current)return;const image=new ImageData(new Uint8ClampedArray((original?photo:output||photo).data),w,h)
 if(!original&&overlay)mask.forEach((m,i)=>{if(m)[m===1?40:248,m===1?227:130,128].forEach((v,k)=>image.data[4*i+k]=.47*v+.53*image.data[4*i+k])});canvas.current.getContext('2d')!.putImageData(image,0,0)},[photo,output,edit,original,overlay,w,h,mask])
 function change(next:Edit){hist([...history.slice(-10),edit]);setEdit(next);setOutput(undefined);show(true);compare(false);save(false);fail('')}
 async function load(f?:File){if(busy||photo&&!confirm(u.swap))return;fail('');wait(u.busy)
 try{if(f&&!['image/jpeg','image/png'].includes(f.type))throw Error(u.invalid)
 const p=await compute<ImageData>({file:f||await (await fetch('/sample.png')).blob()},u.invalid),w=p.width,h=p.height,mask=await compute<Uint8Array>({suggest:true,w,h,data:p.data,mask:new Uint8Array(w*h)},u.fail)
 setPhoto(p);demo(!f);change({mask,corners:defaults});hist([]);scale(1);tool('auto');target(1);paint(0);tile(0);type('room');if(!f)await render(p,{mask,corners:defaults},0,0)
 }catch(e){fail(e instanceof Error?e.message:u.load)}finally{wait('')}}
 async function render(p=photo,s=edit,a=wall,b=floor){if(!p||!s.mask.some(Boolean)){fail(u.none);return}wait(u.applying);fail('');try{const pixels=await compute<Uint8ClampedArray>({w:p.width,h:p.height,data:p.data,...s,wall:a,floor:b},u.fail);setOutput(new ImageData(new Uint8ClampedArray(pixels),p.width,p.height));show(false);compare(false);save(false);tool('auto')}catch{fail(u.fail)}finally{wait('')}}
 function point(e:React.PointerEvent){const r=canvas.current!.getBoundingClientRect();return{x:Math.min(.99999,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(.99999,Math.max(0,(e.clientY-r.top)/r.height))}}
 function brush(p:Point,first=false){const a=stroke.current||p,next=mask.slice(),n=Math.ceil(Math.hypot((p.x-a.x)*w,(p.y-a.y)*h))||1
 for(let t=0;t<=n;t++){const x=Math.floor((a.x+(p.x-a.x)*t/n)*w),y=Math.floor((a.y+(p.y-a.y)*t/n)*h);for(let j=Math.max(0,y-size);j<=Math.min(y+size,h-1);j++)for(let i=Math.max(0,x-size);i<=Math.min(x+size,w-1);i++)if((i-x)**2+(j-y)**2<=size**2)next[j*w+i]=mode==='erase'?0:id}
 stroke.current=p;if(first)change({...edit,mask:next});else setEdit({...edit,mask:next})}
 async function tap(e:React.PointerEvent<HTMLCanvasElement>){if(busy||original||mode==='persp')return;const p=point(e);if(mode!=='auto'){e.currentTarget.setPointerCapture(e.pointerId);brush(p,true);return}wait(u.busy);try{change({...edit,mask:await compute<Uint8Array>({mask,data,w,h,id,seed:Math.floor(p.y*h)*w+Math.floor(p.x*w)},u.fail)})}catch{fail(u.load)}finally{wait('')}}
 async function download(share=false){if(!output||!photo)return;fail('');wait(u.exporting);try{const c=document.createElement('canvas');c.width=Math.max(w*2,440);c.height=h+58;const ctx=c.getContext('2d')!;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(draw(photo),c.width/4-w/2,0);ctx.drawImage(draw(output),c.width*.75-w/2,0);ctx.fillStyle='#102f2a';ctx.font='bold 16px sans-serif';ctx.fillText(u.before,10,h+24);ctx.fillText('1. '+u.after,c.width/2+10,h+24);ctx.fillText(name,c.width/2+10,h+46,c.width/2-18)
 const blob=await new Promise<Blob>((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png'));const files=[new File([blob],'room.png',{type:'image/png'})];if(share){await navigator.share({files})}else{const link=document.createElement('a');link.download='room.png';link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}save(true)}catch(e){if((e as Error).name!=='AbortError')fail(u.saveError)}finally{wait('')}}
 function preset(a:number,b:number){paint(a);tile(b);if(output)void render(photo,edit,a,b)}
 const [sharing,enabled]=useState(false);useEffect(()=>enabled(!!navigator.canShare?.({files:[new File(['a'],'room.png',{type:'image/png'})]})),[])
 const buttons=(keys:(keyof UiStrings)[],current:string,press:(key:string)=>void)=>keys.map(k=><button key={k} aria-pressed={k===current} onClick={()=>press(k)}>{u[k]}</button>)
 return <div id="tool" data-tool="room-finish" data-capability="room-finish" data-operation="room-finish" data-state={busy?'working':error?'error':output?'result':photo?'ready':'idle'} data-shipsite-sample={sample||undefined}>
 <ToolFrame id="room-finish" label={u.image}><input ref={file} type="file" accept="image/jpeg,image/png" hidden aria-label={u.choose} id="rphoto" data-tool-input="rphoto" name="rphoto" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/>
 {!photo?<div className={'ss-drop stage '+(drag?'drag-over':'')} onDragOver={e=>{e.preventDefault();over(true)}} onDragLeave={()=>over(false)} onDrop={e=>{e.preventDefault();over(false);if(e.dataTransfer.files.length)void load(e.dataTransfer.files[0])}}><img src="/sample.svg" alt={u.illustration}/><div className="picker"><button data-choose className="ss-primary" onClick={()=>file.current?.click()}>{u.choose}</button><button className="ss-secondary" data-shipsite-sample id="sample" onClick={()=>load()}>{u.sample}</button><span>{u.hint}</span></div></div>:<fieldset disabled={!!busy} className="studio">
 <div className="viewport"><div style={{width:zoom*100+'%',position:'relative'}}><canvas ref={canvas} width={w} height={h} aria-label={u.image} style={{touchAction:mode==='auto'?'auto':'none'}} onPointerDown={tap} onPointerMove={e=>{if(stroke.current&&e.currentTarget.hasPointerCapture(e.pointerId))brush(point(e))}} onLostPointerCapture={()=>stroke.current=null}/>
 {mode==='persp'&&!original&&corners.map((c,i)=><button key={i} className="handle" aria-label={`${u.corner} ${i+1}`} style={{left:c.x*100+'%',top:c.y*100+'%'}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);change(edit)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))setEdit({...edit,corners:corners.map((v,k)=>i===k?point(e):v)})}}>{i+1}</button>)}</div></div>
 <div className="rack"><div className="row">{buttons(['wall','floor'],id===1?'wall':'floor',k=>{target(k==='wall'?1:2);compare(false);tool('auto')})}</div>
 <div className="row">{id===1?buttons(['paint','sage'],wall?'sage':'paint',k=>preset(+(k==='sage'),floor)):buttons(['oak','nut'],floor?'nut':'oak',k=>preset(wall,+(k==='nut')))}</div>
 <details><summary>{u.options}</summary><div className="row">{buttons(['auto','add','erase','persp'],mode,k=>{tool(k);compare(false);show(k!=='persp')})}</div>
 {['add','erase'].includes(mode)&&<label>{u.size} <output>{size}</output><input type="range" value={size} min={1} max={60} onChange={e=>radius(+e.target.value)}/></label>}
 <div className="row"><button onClick={()=>{show(!overlay);compare(false)}}>{overlay?u.hide:u.show}</button><button disabled={!history.length} onClick={()=>{change(history.at(-1)!);hist(history.slice(0,-1))}}>{u.undo}</button><button onClick={()=>change({mask:new Uint8Array(w*h),corners:defaults})}>{u.reset}</button></div>
 <label>{u.type}<select value={room} onChange={e=>{const v=e.target.value;type(v);preset(+(v==='bed'),+(v==='kitchen'))}}>{(['room','bed','kitchen'] as const).map(k=><option key={k} value={k}>{u[k]}</option>)}</select></label><label>{u.style}<select value={wall*2+floor} onChange={e=>preset(+e.target.value>>1,+e.target.value%2)}>{[u.natural,u.dark,u.fresh,u.forest].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label></details>
 <label>{u.zoom} <output>{zoom}×</output><input type="range" min="1" max="4" step=".25" value={zoom} onChange={e=>scale(+e.target.value)}/></label>
 {!output?<><span>{u.check}</span><button data-tool-run className="ss-primary" aria-disabled={!selected} onClick={()=>render()}>{selected?u.apply:u.none}</button></>:<div data-tool-output="room-finish" className="rack"><strong>{u.before} / {u.after}: {name} ({w} × {h})</strong><div className="row">{buttons(['original','preview'],original?'original':'preview',k=>{compare(k==='original');show(false);tool('auto')})}</div><button className="ss-primary" onClick={()=>download()}>{u.download}</button>{sharing&&<button onClick={()=>download(true)}>{u.share}</button>}{saved&&<span role="status">{u.saved}</span>}</div>}
 <button onClick={()=>file.current?.click()}>{u.replace}</button></div></fieldset>}
 {busy&&<div role="progressbar" aria-label={busy}>{busy}</div>}{error&&<p role="alert">{error}</p>}</ToolFrame></div>
}
