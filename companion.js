import {karaoke} from './karaoke.js'
const clips=[
 [230489,'Where is Tom playing?',['Inside','Outside','At school'],1,'טום משחק בחוץ.','Tom is playing outside.'],
 [230507,'What does Tom need help with?',['Cleaning his room','Finding his phone','Making dinner'],0,'אני צריך לעזור לטום לנקות את חדרו.','I need to help Tom clean his room.'],
 [230596,'What does the speaker want to know?',['Who called','When to leave','What’s happening here'],2,'אני ממש רוצה לדעת מה קורה כאן.','I really want to know what’s happening here.']
]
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
export function companion(el,btn,pause){
 const panel=el('section','','companion')
 const key='yalla-listening-v1'
 const lessons=JSON.parse(localStorage.getItem(key)||'[]')
 const warning=el('small')
 function save(){
   try{localStorage.setItem(key,JSON.stringify(lessons))}
   catch{warning.textContent='Storage full. Changes may be lost.'}
 }
 let audio,display
 function stop(){display?.stop();display=null;audio?.pause();audio=null}
 function view(...nodes){
   stop()
   panel.replaceChildren(...nodes,warning)
 }
 const back=()=>btn('← My lessons',home,'link')
 function home(){
   view(el('h3','Listening lessons'),btn('Try karaoke · Hebrew speech',sing,'action'),
     el('small','Use your own recording and timed subtitles for songs. YouTube links open separately.'),
     btn('Add YouTube link',create),
     btn('Try 3 Hebrew clips',()=>demo(0,0)))
   for(const item of lessons){
     const row=btn('',()=>practice(item),'list')
     row.append(el('b',item.title),el('small',item.parts.filter(p=>p.done).length+' / '+item.parts.length))
     panel.append(row)
   }
 }
 function sing(){
   pause()
   const player=el('audio')
   player.src='audio/230507.mp3'
   const lines=[
     {start:0,he:'אני צריך',en:'I need'},
     {start:.85,he:'לעזור לטום',en:'to help Tom'},
     {start:1.65,he:'לנקות את חדרו.',en:'clean his room.'}
   ].map(c=>({...c,end:Infinity}))
   view(back(),el('small','LISTEN & REPEAT  /  Tap a line to replay it'))
   audio=player
   display=karaoke(el,btn,player,lines,i=>{
     display.reset()
     player.currentTime=lines[i].start
     player.play().catch(()=>{})
   })
   panel.append(display.box,player)
   player.play().catch(()=>{})
 }
 function demo(i,score){
   pause()
   if(i===clips.length)return view(back(),el('h3',score+' / 3 on the first try'),btn('Play again',()=>demo(0,0)))
   const [id,q,options,answer,he,en]=clips[i]
   const player=el('audio'),feedback=el('div')
   player.controls=true
   player.src='audio/'+id+'.mp3'
   const choices=options.map((option,n)=>btn(option,()=>{
     choices.forEach(b=>b.disabled=true)
     const right=n===answer
     feedback.replaceChildren(el('b',right?'Correct':'Answer · '+options[answer]),el('p',he),el('p',en),
       btn(i===2?'See results':'Next clip',()=>demo(i+1,score+Number(right)),'action'))
   },'tile'))
   view(back(),el('small','LISTEN  /  '+(i+1)+' OF 3'),el('h3',q),player,...choices,feedback)
   audio=player
   player.play().catch(()=>{})
 }
 function field(label,value=''){
   const input=el('input')
   input.placeholder=label;input.setAttribute('aria-label',label);input.value=value
   return input
 }
 function create(){
   const url=field('Paste a YouTube or YouTube Music link'),title=field('Lesson name (optional)')
   url.type='url'
   const start=field('Start','0:00'),end=field('End','0:20'),error=el('small')
   const pair=el('div','','row')
   pair.append(start,end)
   view(back(),el('h3','New listening lesson'),url,title,el('small','Start and end in minutes:seconds'),pair,error,
     btn('Create lesson',()=>{
       const id=videoId(url.value)
       if(!id){error.textContent='Paste a link to one YouTube video.';return}
       const parse=v=>/^\d{1,3}:[0-5]\d$/.test(v)?Number(v.split(':')[0])*60+Number(v.slice(-2)):NaN
       const a=parse(start.value),b=parse(end.value)
       if(!(b>a)){error.textContent='Use times like 0:15 and 0:35, with the end after the start.';return}
       const item={id,title:title.value.trim()||'Listening '+(lessons.length+1),parts:[{a,b}],index:0}
       lessons.unshift(item);save();practice(item)
     },'action'))
 }
 function practice(item){
   const {parts,index}=item,p=parts[index]
   const link=el('a','Open YouTube at '+time(p.a)+' ↗','action')
   link.href='https://www.youtube.com/watch?v='+item.id+'&t='+p.a+'s'
   link.target='_blank';link.rel='noopener noreferrer';link.onclick=pause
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
   const remove=btn('Delete lesson',()=>{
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
 return {panel,stop}
}
