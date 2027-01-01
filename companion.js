import {followLyrics} from './karaoke.js'
const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
export function videoId(raw){
 try{
   const u=new URL(raw.trim())
   const host=u.hostname.replace(/^(www|m|music)\./,'')
   const id=host==='youtu.be'?u.pathname.slice(1):host==='youtube.com'?
     (u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]):''
   return /^[\w-]{11}$/.test(id||'')?id:null
 }catch{return null}
}
export function companion(el,btn,backToListen,openSong){
 const panel=el('section','','companion')
 const key='yalla-listening-v1'
 const lessons=JSON.parse(localStorage.getItem(key)||'[]')
 const warning=el('small')
 function save(){
   try{localStorage.setItem(key,JSON.stringify(lessons))}
   catch{warning.textContent='Storage full. Changes may be lost.'}
 }
 function view(...nodes){
   panel.replaceChildren(...nodes,warning)
   if(panel.parentElement)panel.parentElement.scrollTop=0
 }
 const back=()=>btn('← Songs',home,'link')
 function home(){
   view(btn('← Listening',backToListen,'link'),el('h2','Songs'),
     btn('Karaoke',create,'action'))
   for(const item of lessons){
     const row=btn('',()=>practice(item),'list')
     row.append(el('b',item.title),el('small',item.lyrics?'Follow lyrics':'Add lyrics'))
     panel.append(row)
   }
 }
 function field(label,value=''){
   const input=el('input')
   input.placeholder=label;input.setAttribute('aria-label',label);input.value=value
   return input
 }
 function create(){
   const url=field('Paste a YouTube or YouTube Music link'),title=field('Song name (optional)')
   url.type='url'
   url.autocomplete='off';url.spellcheck=false;url.autocapitalize='none'
   url.enterKeyHint='done'
   const options=el('details')
   options.append(el('summary','Song name'),title)
   const error=el('small')
   error.setAttribute('role','alert')
   const lyrics=el('textarea')
   lyrics.placeholder='Paste Hebrew lyrics, one line at a time or all at once'
   lyrics.dir='auto';lyrics.setAttribute('aria-label','Lyrics')
   const submit=btn('Add song',()=>{
       const id=videoId(url.value)
       if(!id){error.textContent='Paste a link to one YouTube video.';return}
       if(!lyrics.value.trim()){error.textContent='Paste lyrics to follow along. YouTube links do not include lyrics.';lyrics.focus();return}
       const item={id,lyrics:lyrics.value.trim(),title:title.value.trim()||'Song '+(lessons.length+1)}
       lessons.unshift(item);save();practice(item)
     },'action')
   view(back(),el('h2','Karaoke'),btn('Transcribe a song file',openSong,'tile'),el('b','YouTube or YouTube Music'),url,error,
     lyrics,el('small','Add your own lyrics. LRC timestamps advance automatically. YouTube opens separately.'),
     submit,options)
 }
 function practice(item){
   const start=item.parts?.[item.index]?.a||0
   const link=el('a','Open YouTube at '+time(start)+' ↗','action')
   link.href='https://www.youtube.com/watch?v='+item.id+'&t='+start+'s'
   link.target='_blank';link.rel='noopener noreferrer'
   const remove=btn('Delete song',()=>{
     if(remove.textContent!=='Confirm delete'){remove.textContent='Confirm delete';return}
     lessons.splice(lessons.indexOf(item),1);save();home()
   },'link')
   function edit(){
     const field=el('textarea')
     field.dir='auto';field.value=item.lyrics||'';field.placeholder='Paste Hebrew lyrics or timed text'
     field.setAttribute('aria-label','Lyrics')
     const submit=btn('Save lyrics',()=>{
       item.lyrics=field.value.trim();save();practice(item)
     },'action')
     field.oninput=()=>submit.disabled=!field.value.trim()
     field.oninput()
     view(item.lyrics?btn('← Back',()=>practice(item),'link'):back(),el('h3',item.title),
       el('b','Add lyrics'),field,submit,el('small','Paste one line at a time or use LRC timestamps. YouTube links do not include lyrics.'),remove)
   }
   if(!item.lyrics)return edit()
   const notes=(item.parts||[]).filter(p=>p.note).map(p=>el('p',time(p.a)+' · '+p.note))
   view(back(),el('h3',item.title),followLyrics(el,btn,item.lyrics,start),link,
     btn('Edit lyrics',edit,'link'),...notes,remove)
 }
 home()
 return panel
}
