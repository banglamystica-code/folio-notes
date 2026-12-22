'use client';
import {useState,useRef,useEffect, useCallback} from 'react';
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Search,Plus,StickyNote,Star,Trash2,Folder,Settings,Hash,Pin,ArrowDownWideNarrow,PanelLeft,ChevronRight,CloudCheck,Maximize2,Minimize2,Ellipsis,Menu,ChevronLeft,X,Copy,FolderInput,RotateCcw,Check,Download,SquarePen,CloudAlert} from 'lucide-react';
import {seed,migrateWorkspace} from './notes';
import type {Note,Space} from './notes';
import Editor from './Editor';
const colors=['#e58d55','#629de0','#ab84d7','#53aa8b','#d6ae4a'];
const sorts=['Last edited','Oldest first','Title A–Z'];
function date(time:number){const d=new Date(time),now=new Date();if(now.toDateString()===d.toDateString())return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});now.setDate(now.getDate()-1);return now.toDateString()===d.toDateString()?'Yesterday':d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
export default function Home(){
const [space,setSpace]=useState<Space>(),[failed,fail]=useState(false),[status,setStatus]=useState('Saved'),[id,select]=useState(''),[filter,setFilter]=useState('All Notes'),[query,search]=useState(''),[sort,order]=useState(0),[menu,pop]=useState(''),[modal,show]=useState(''),[value,type]=useState(''),[focus,expand]=useState(false),[hide,collapse]=useState(false),[screen,go]=useState('list');
const input=useRef<HTMLInputElement>(null),latest=useRef<Space|null>(null),saving=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),edgeStart=useRef<{x:number,y:number,side:'left'|'right'}|null>(null);
const handleBack=useCallback(()=>{if(modal){show('');return}if(menu){pop('');return}if(screen==='edit'){go('list');expand(false);return}if(screen==='side'){go('list');return}if(focus){expand(false);return}},[modal,menu,screen,focus]);
const offline=process.env.NEXT_PUBLIC_OFFLINE_MODE==='true';
async function save(){
 if(!latest.current)return;const data=latest.current;
 if(offline){try{localStorage.setItem('folio-notes-space-v1',JSON.stringify(data));latest.current=null;setStatus('Saved')}catch{setStatus('Storage full')}return;}
 if(saving.current)return;saving.current=true;
 try{const r=await fetch('/api/workspace',{method:'PUT',body:JSON.stringify(data)});if(!r.ok)throw Error();saving.current=false;if(latest.current!==data){void save();return}latest.current=null;setStatus('Saved')}
 catch{saving.current=false;setStatus('Retry save')}
}
function change(data:Space){setSpace(data);latest.current=data;setStatus('Saving…');clearTimeout(timer.current);timer.current=setTimeout(()=>{void save()},offline?100:350)}
useEffect(()=>{
 let live=true;
 if(offline){try{const stored=localStorage.getItem('folio-notes-space-v1');const initial=stored?migrateWorkspace(JSON.parse(stored) as Space):seed();if(live){setSpace(initial);if(!stored||JSON.stringify(initial)!==stored)localStorage.setItem('folio-notes-space-v1',JSON.stringify(initial))}}catch{if(live){setSpace(seed());fail(true)}}}
 else{fetch('/api/workspace').then(r=>r.json()).then(data=>{if(live)setSpace(data)}).catch(()=>fail(true))}
 function key(e:KeyboardEvent){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();expand(false);collapse(false);go('side');setTimeout(()=>input.current?.focus(),50)}if(e.key==='Escape'){pop('');show('');expand(false)}}
 function leave(e:BeforeUnloadEvent){if(latest.current){e.preventDefault();e.returnValue=true}}
 function flush(){if(document.hidden)void save()}
 window.addEventListener('keydown',key);window.addEventListener('beforeunload',leave);document.addEventListener('visibilitychange',flush);
 return()=>{live=false;window.removeEventListener('keydown',key);window.removeEventListener('beforeunload',leave);document.removeEventListener('visibilitychange',flush)}
},[]);
useEffect(()=>{
 if(!Capacitor.isNativePlatform())return;
 let disposed=false;let backHandle:{remove:()=>Promise<void>}|undefined;
 void App.addListener('backButton',()=>handleBack()).then(handle=>{if(disposed)void handle.remove();else backHandle=handle});
 return()=>{disposed=true;void backHandle?.remove()};
},[handleBack]);
if(!space)return <div className="loading">{failed?<button onClick={()=>location.reload()}>Unable to load notes. Retry</button>:'Opening Folio…'}</div>;
const {notes,folders,name}=space,live=notes.filter(n=>!n.trash),tags=Array.from(new Set(live.flatMap(n=>n.tags)));
const matches=(f:string)=>notes.filter(n=>f==='Trash'?n.trash:!n.trash&&(f==='All Notes'||(f==='Favorites'&&n.star)||n.folder===f||n.tags.some(t=>'#'+t===f)));
const list=matches(filter).filter(n=>[n.title,n.text,n.folder,...n.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)||(sort===2?a.title.localeCompare(b.title):sort===1?a.time-b.time:b.time-a.time));
const note=list.find(n=>n.id===id)??list[0];
function choose(f:string){setFilter(f);search('');select('');go('list');expand(false)}
function update(p:Partial<Note>){select(note.id);change({...space!,notes:notes.map(n=>n.id===note.id?{...n,...p,time:('body'in p||'title'in p)?Date.now():n.time}:n)})}
function add(copy?:Note){const n:Note={body:'',text:'',folder:folders.includes(filter)?filter:folders[0],tags:filter.startsWith('#')?[filter.slice(1)]:[],...copy,id:crypto.randomUUID(),title:copy?copy.title+' (copy)':'',time:Date.now()};change({...space!,notes:[n,...notes]});choose('All Notes');select(n.id);go('edit')}
function dialog(m:string,v=''){type(v);show(m);pop('')}
const valid=value.trim()&&(modal!=='New folder'||!['All Notes','Favorites','Trash',...folders].some(f=>f.toLowerCase()===value.trim().toLowerCase())&&!value.trim().startsWith('#'));
function submit(){const v=value.trim();if(modal==='New folder'){change({...space!,folders:[...folders,v]});choose(v)}if(modal==='Edit tags'){update({tags:Array.from(new Set(v.split(',').map(t=>t.trim().replace(/^#+/,'')).filter(Boolean)))});if(filter.startsWith('#'))setFilter('All Notes')}if(modal==='Settings')change({...space!,name:v});if(modal==='Delete forever?'){change({...space!,notes:notes.filter(n=>n.id!==note.id)});go('list')}show('')}
const toggle=(s:string)=>pop(menu===s?'':s);
const nav=(f:string,I:typeof Folder,color?:string)=><button key={f} className={'nav '+(filter===f?'on':'')} onClick={()=>choose(f)}><I style={{color}}/><span>{I===Hash?f.slice(1):f}</span>{I!==Hash&&<small>{matches(f).length}</small>}</button>;
return <main className={`${hide?'hide':''} ${focus&&note?'focus':''} ${screen}`} onClick={()=>pop('')} onTouchStart={e=>{const t=e.touches[0];edgeStart.current=t.clientX<=24?{x:t.clientX,y:t.clientY,side:'left'}:t.clientX>=window.innerWidth-24?{x:t.clientX,y:t.clientY,side:'right'}:null}} onTouchEnd={e=>{if(!edgeStart.current)return;const t=e.changedTouches[0],dx=t.clientX-edgeStart.current.x,dy=Math.abs(t.clientY-edgeStart.current.y),backward=edgeStart.current.side==='left'?dx>85:dx< -85;if(backward&&dy<70)handleBack();edgeStart.current=null}}>
<aside><div className="brand"><svg width="33" height="36" viewBox="0 0 36 36" fill="none"><rect x="3" y="6" width="23" height="28" rx="5" fill="#FFAD79" transform="rotate(-12 3 6)"/><rect x="10" y="3" width="24" height="29" rx="5" fill="#F56631" stroke="#fff8f2" strokeWidth="1.5"/><path d="M16 11H28M16 16H25M16 21H21" stroke="white" strokeWidth="2.3" strokeLinecap="round"/></svg>Folio<button className="mobile" onClick={()=>go('list')}><X/></button></div>
<button className="primary" onClick={()=>add()}><Plus/>New Note</button>
<label className="search"><Search/><input placeholder="Search" ref={input} value={query} onChange={e=>{search(e.target.value);if(filter!=='Trash')setFilter('All Notes');select('')}} onKeyDown={e=>{if(e.key==='Enter')go('list')}}/>{query?<button onClick={()=>search('')}><X/></button>:<kbd>⌘ K</kbd>}</label>
<nav>{nav('All Notes',StickyNote)}{nav('Favorites',Star)}{nav('Trash',Trash2)}<h4>Folders<button title="New folder" onClick={()=>dialog('New folder')}><Plus/></button></h4>{folders.map((f,i)=>nav(f,Folder,colors[i%5]))}<h4>Tags</h4>{tags.map((t,i)=>nav('#'+t,Hash,colors[(i+3)%5]))}</nav>
<button className="profile" onClick={()=>dialog('Settings',name)}><b>{name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</b><span>{name}</span><Settings/></button></aside>
<section className="notes"><header><button className="mobile" onClick={()=>go('side')}><Menu/></button><h1>{query?'Search results':filter}</h1><button className="mobile" onClick={()=>add()}><SquarePen/></button><button title="Sort notes" onClick={e=>{e.stopPropagation();toggle('sort')}}><ArrowDownWideNarrow/></button>{menu==='sort'&&<div className="popup">{sorts.map((s,i)=><button key={s} onClick={()=>order(i)}>{s}{i===sort&&<Check/>}</button>)}</div>}</header>
{query&&<button className="clear" onClick={()=>search('')}>{query}<X/></button>}
<div className="cards">{[true,false].map(p=>{const group=list.filter(n=>!!n.pin===p);return group.length?<div key={String(p)}><h4>{p?'Pinned':sort?'Notes':'Recent'}</h4>{group.map(n=><button key={n.id} className={'card '+(note===n?'selected':'')} onClick={()=>{select(n.id);go('edit')}}><strong><span>{n.title||'Untitled'}</span>{n.pin&&<Pin/>}</strong><p>{n.text||'Empty note'}</p><footer>{date(n.time)}<em/> <Folder/>{n.folder}</footer></button>)}</div>:null})}{!list.length&&<div className="empty">{query?'No matching notes':'No notes here'}{!query&&filter!=='Trash'&&<button onClick={()=>add()}>Create a note</button>}</div>}</div></section>
<section className="document">{note?<><header><button className="desktop" title="Toggle sidebar" onClick={()=>collapse(!hide)}><PanelLeft/></button><button className="mobile" onClick={()=>go('list')}><ChevronLeft/></button><i/><button className="crumb" onClick={()=>dialog('Move to folder')} disabled={note.trash}><Folder/>{note.folder}</button><ChevronRight/><span>{note.title||'Untitled'}</span><button className="saved" title={status} onClick={save}>{status==='Retry save'?<CloudAlert color="red"/>:<CloudCheck/>}{status!=='Saved'&&status}</button><button title="Toggle favorite" onClick={()=>update({star:!note.star})}><Star className={note.star?'gold':''}/></button><button className="desktop" title="Focus mode" onClick={()=>expand(!focus)}>{focus?<Minimize2/>:<Maximize2/>}</button><button title="Note options" onClick={e=>{e.stopPropagation();toggle('options')}}><Ellipsis/></button>
{menu==='options'&&<div className="popup">{note.trash?<><button onClick={()=>{update({trash:false});go('list')}}><RotateCcw/>Restore</button><button onClick={()=>dialog('Delete forever?')}><Trash2/>Delete forever</button></>:<><button onClick={()=>update({pin:!note.pin})}><Pin/>{note.pin?'Unpin':'Pin'} note</button><button onClick={()=>dialog('Move to folder')}><FolderInput/>Move to folder</button><button onClick={()=>add(note)}><Copy/>Duplicate</button><button onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([note.title+'\n\n'+note.text],{type:'text/plain'}));a.download=(note.title||'Note')+'.txt';a.click();URL.revokeObjectURL(a.href)}}><Download/>Export text</button><button onClick={()=>{update({trash:true});go('list');expand(false)}}><Trash2/>Move to trash</button></>}</div>}</header><Editor key={note.id+!!note.trash} n={note} update={update} tags={()=>dialog('Edit tags',note.tags.join(', '))}/></>:<div className="empty"><StickyNote/>Select a note<button className="mobile" onClick={()=>go('list')}>Back to notes</button></div>}</section>
{modal&&<div className="shade" onMouseDown={()=>show('')}><form onMouseDown={e=>e.stopPropagation()} onSubmit={e=>{e.preventDefault();submit()}}><header>{modal}<button type="button" onClick={()=>show('')}><X/></button></header>{modal==='Move to folder'?folders.map(f=><button className="nav" key={f} type="button" onClick={()=>{update({folder:f});if(folders.includes(filter))setFilter(f);show('')}}><Folder/>{f}{note.folder===f&&<Check/>}</button>):<>{modal==='Delete forever?'?'This note cannot be recovered.':<label>{modal==='Settings'?'Display name':modal==='New folder'?'Folder name':'Tags, separated by commas'}<input autoFocus maxLength={100} value={value} onChange={e=>type(e.target.value)}/></label>}<button disabled={modal!=='Delete forever?'&&modal!=='Edit tags'&&!valid} className="primary">{modal==='Delete forever?'?'Delete':modal==='New folder'?'Create folder':'Save'}</button></>}</form></div>}
</main>}
