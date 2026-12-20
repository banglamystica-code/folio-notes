'use client';
import {useEditor,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import {Bold,Italic,Underline,Strikethrough,List,ListOrdered,ListChecks,Link2,Quote,Code2,ChevronDown,CalendarDays,ImagePlus,X,Plus,Undo2,Redo2} from 'lucide-react';
import type {Note} from './notes';
import {useRef} from 'react';
export default function Editor({n,update,tags}:{n:Note,update:(patch:Partial<Note>)=>void,tags:()=>void}){
const upload=useRef<HTMLInputElement>(null);
const editor=useEditor({immediatelyRender:false,shouldRerenderOnTransaction:true,extensions:[StarterKit.configure({link:{openOnClick:'whenNotEditable'}}),TaskList,TaskItem],editable:!n.trash,content:n.body,onUpdate:({editor:e})=>update({body:e.getHTML(),text:e.getText({blockSeparator:' '})})});
function image(file?:File){if(!file)return;const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');const scale=Math.min(1,1600/Math.max(img.width,img.height));canvas.width=img.width*scale;canvas.height=img.height*scale;canvas.getContext('2d')!.drawImage(img,0,0,canvas.width,canvas.height);update({cover:canvas.toDataURL('image/jpeg',.85)});URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(file)}
const run=()=>editor!.chain().focus();
const tool=(Icon:typeof Bold,title:string,active:string,fn:()=>void)=><button title={title} aria-label={title} className={active&&editor?.isActive(active)?'active':''} disabled={!editor} onMouseDown={e=>e.preventDefault()} onClick={fn}><Icon/></button>;
function link(){const value=prompt('Link address',editor?.getAttributes('link').href||'https://');if(value===null)return;if(!value)return run().extendMarkRange('link').unsetLink().run();const href=/^(https?:\/\/|mailto:)/i.test(value)?value:'https://'+value;if(editor?.state.selection.empty&&!editor.isActive('link'))run().insertContent({type:'text',text:href,marks:[{type:'link',attrs:{href}}]}).run();else run().extendMarkRange('link').setLink({href}).run()}
return <div className="scroll"><article>
{n.cover&&<img className="banner" src={n.cover} alt=""/>}
{!n.trash&&<div className={'upload '+(n.cover?'over':'')}><button onClick={()=>upload.current?.click()}><ImagePlus/>{n.cover?'Change':'Add'} cover</button>{n.cover&&<button title="Remove cover" onClick={()=>update({cover:''})}><X/></button>}<input hidden type="file" accept="image/*" ref={upload} onChange={e=>image(e.target.files?.[0])}/></div>}
<input className="title" aria-label="Note title" placeholder="Untitled" autoFocus={!n.title} disabled={n.trash} value={n.title} onChange={e=>update({title:e.target.value})} onKeyDown={e=>{if(e.key==='Enter')editor?.commands.focus('start')}}/>
<div className="meta"><CalendarDays/>{new Date(n.time).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}<i/>{n.tags.map(t=><button key={t} disabled={n.trash} onClick={tags} className="chip">#{t}</button>)}{!n.trash&&<button title="Edit tags" onClick={tags}><Plus/>{!n.tags.length&&'Add tag'}</button>}</div>
{!n.trash&&<div className="toolbar"><label>{editor?.isActive('heading')?'Heading '+editor.getAttributes('heading').level:'Normal text'} <ChevronDown/><select aria-label="Text style" value={editor?.getAttributes('heading').level||0} onChange={e=>{const level=Number(e.target.value) as 1|2|3; if(level)run().setHeading({level}).run();else run().setParagraph().run()}}><option value="0">Normal text</option>{[1,2,3].map(l=><option key={l} value={l}>Heading {l}</option>)}</select></label><i/>
{tool(Bold,'Bold','bold',()=>run().toggleBold().run())}{tool(Italic,'Italic','italic',()=>run().toggleItalic().run())}{tool(Underline,'Underline','underline',()=>run().toggleUnderline().run())}{tool(Strikethrough,'Strikethrough','strike',()=>run().toggleStrike().run())}<i/>
{tool(List,'Bulleted list','bulletList',()=>run().toggleBulletList().run())}{tool(ListOrdered,'Numbered list','orderedList',()=>run().toggleOrderedList().run())}{tool(ListChecks,'Checklist','taskList',()=>run().toggleTaskList().run())}<i/>
{tool(Link2,'Edit link','link',link)}{tool(Quote,'Quote','blockquote',()=>run().toggleBlockquote().run())}{tool(Code2,'Code','code',()=>run().toggleCode().run())}<span style={{flex:1}}/>{tool(Undo2,'Undo','',()=>run().undo().run())}{tool(Redo2,'Redo','',()=>run().redo().run())}</div>}
<EditorContent editor={editor}/></article></div>
}