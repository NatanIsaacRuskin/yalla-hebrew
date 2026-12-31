const time=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
function videoId(raw){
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
     btn('Add YouTube link',create,'action'),btn('Karaoke',openSong),
     el('small','YouTube opens separately. Karaoke plays a song and timed lyrics from Files.'))
   for(const item of lessons){
     const row=btn('',()=>practice(item),'list')
     row.append(el('b',item.title),el('small',item.parts.filter(p=>p.done).length+' / '+item.parts.length))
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
   const summary=el('summary','Song name and section times')
   options.append(summary,title)
   url.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit.click()}}
   const start=field('Start','0:00'),end=field('End','0:20'),error=el('small')
   const pair=el('div','','row')
   pair.append(start,end)
   options.append(el('small','Start and end in minutes:seconds'),pair)
   const submit=btn('Add song',()=>{
       const id=videoId(url.value)
       if(!id){error.textContent='Paste a link to one YouTube video.';return}
       const parse=v=>/^\d{1,3}:[0-5]\d$/.test(v)?Number(v.split(':')[0])*60+Number(v.slice(-2)):NaN
       const a=parse(start.value),b=parse(end.value)
       if(!(b>a)){error.textContent='Use times like 0:15 and 0:35, with the end after the start.';return}
       const item={id,title:title.value.trim()||'Song '+(lessons.length+1),parts:[{a,b}],index:0}
       lessons.unshift(item);save();practice(item)
     },'action')
   view(back(),el('h2','Add a song'),el('b','YouTube or YouTube Music'),url,error,submit,options)
 }
 function practice(item){
   const {parts,index}=item,p=parts[index]
   const link=el('a','Open YouTube at '+time(p.a)+' ↗','action')
   link.href='https://www.youtube.com/watch?v='+item.id+'&t='+p.a+'s'
   link.target='_blank';link.rel='noopener noreferrer'
   const note=el('textarea')
   note.dir='auto';note.placeholder='What did you hear? Write the gist or a few Hebrew words.'
   note.setAttribute('aria-label','Listening notes')
   note.value=p.note||''
   note.oninput=()=>{p.note=note.value;save()}
   note.hidden=!!p.note
   const next=btn(index+1<parts.length?'Next section':'Add next '+(p.b-p.a)+' seconds',()=>{
     if(index===parts.length-1)parts.push({a:p.b,b:p.b+(p.b-p.a)})
     item.index++;save();practice(item)
   })
   const remove=btn('Delete song',()=>{
     if(remove.textContent!=='Confirm delete'){remove.textContent='Confirm delete';return}
     lessons.splice(lessons.indexOf(item),1);save();home()
   },'link')
   view(back(),el('h3',item.title),el('small','SECTION '+(index+1)+' / '+parts.length+'   ·   '+time(p.a)+' – '+time(p.b)),
    link,el('small','Pause at '+time(p.b)+' and return here. YouTube plays separately.'),
    el('b','What’s happening in this part?'),
    ...(note.hidden?[btn('Reveal my notes',e=>{note.hidden=false;e?.currentTarget?.remove()},'link')]:[]),note,
    btn(p.done?'✓ Understood · undo':'Mark understood',()=>{p.done=!p.done;save();practice(item)}),
    next,...parts.map(({a,b,done},i)=>btn((done?'✓ ':'')+time(a)+' – '+time(b),()=>{item.index=i;save();practice(item)},'list')),remove)
 }
 home()
 return panel
}
