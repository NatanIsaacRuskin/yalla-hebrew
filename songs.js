import {karaoke,parseCues} from './karaoke.js'
import {companion} from './companion.js'
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function songs(body,el,btn,back){
 body.className='mode-body songs'
 body.replaceChildren(btn('← Listening',back,'link'),el('h2','Songs'))
 const discover=el('a','Find Hebrew songs on YouTube Music ↗','list')
 discover.href='https://music.youtube.com/search?q='+encodeURIComponent('שירים ישראליים')
 discover.target='_blank';discover.rel='noopener noreferrer'
 const input=el('input')
 input.type='file';input.accept='audio/*'
 const player=el('audio')
 player.controls=true;player.hidden=true
 const box=el('div')
 const shelf=el('div'),notice=el('p'),title=el('h3')
 const lessons=companion(el,btn,()=>player.pause())
 player.onplay=lessons.stop
 body.append(lessons.panel,el('h3','Your recordings'),el('p','Choose a recording from Files. Save a copy here for offline practice.'),input,notice,shelf,title,player,box,discover)
 const storage=()=>caches.open('yalla-recordings')
 async function refresh(){
   try{
     const cache=await storage()
     const rows=(await cache.keys()).map(request=>{
       const name=decodeURIComponent(new URL(request.url).pathname.split('/').pop())
       const row=el('div','','row')
       row.append(btn(name,async()=>{
         try{
           const response=await cache.match(request)
           openTrack(new File([await response.blob()],name,{type:response.headers.get('content-type')}),true)
         }catch{notice.textContent='Choose this recording from Files again.'}
       },'tile'),btn('Remove',async()=>{
         try{
           await cache.delete(request)
           notice.textContent='Removed the offline copy. Your section progress is saved.'
           refresh()
         }catch{notice.textContent='Could not remove this recording.'}
       },'link'))
       return row
     })
     shelf.replaceChildren(...(rows.length?[el('h3','On this device'),...rows]:[]))
   }catch{notice.textContent='Offline storage unavailable. You can still play a file.'}
 }
 refresh()
 let url,stop=()=>{}
 function dispose(){
   lessons.stop();stop();player.pause()
   if(url)URL.revokeObjectURL(url)
   url=null
 }
 input.onchange=()=>{
   const file=input.files[0]
   if(!file)return
   input.value=''
   openTrack(file,false)
 }
 function openTrack(file,saved){
   dispose()
   notice.textContent=''
   title.textContent=file.name
   box.replaceChildren(el('small','Opening audio…'))
   player.hidden=false
   player.onerror=()=>{if(url)box.replaceChildren(el('p','Couldn’t open this recording. Try an MP3 or M4A.'))}
   player.onloadedmetadata=()=>{
     const duration=player.duration
     if(!Number.isFinite(duration)||duration<=0)return player.onerror()
     const key='yalla-song/'+file.name+'/'+file.size+'/'+duration
     const data=JSON.parse(localStorage.getItem(key)||'null')||{scores:{},cuts:[0]}
     const cuts=data.cuts
     if(cuts.length===1){
       const count=Math.ceil(duration/20)
       for(let i=1;i<=count;i++)cuts.push(duration*i/count)
     }
     const save=()=>localStorage.setItem(key,JSON.stringify(data))
     let index=-1,end=duration,heard=false,loop=false
     const progress=el('b'),caption=el('p'),list=el('div','','song-list')
     const actions=el('div','','row')
     const rates=el('div','','row')
     const got=btn('Got it',()=>grade(true),'action'),miss=btn('Missed it',()=>grade(false),'tile')
     rates.append(miss,got)
     const repeat=btn('Loop',()=>{loop=!loop;render()},'tile')
     const whole=btn('Full song',()=>play(-1),'tile')
     actions.append(repeat,whole)
     const speed=btn('Slow · 0.8×',()=>{
       player.playbackRate=player.playbackRate===1 ? .8 : 1
       speed.textContent=player.playbackRate===1?'Slow · 0.8×':'Normal · 1×'
     },'link')
     const split=btn('Split at playhead',()=>{
       const t=player.currentTime
       const at=cuts.findIndex(x=>x>t)
       if(at<1||t-cuts[at-1]<1||cuts[at]-t<1){caption.textContent='Move at least one second from a section edge.';return}
       delete data.scores[cuts[at-1]]
       cuts.splice(at,0,t);save();player.pause();index=-1;render()
     },'link')
     const keep=btn('Save on this device',async()=>{
       keep.disabled=true
       try{
         const cache=await storage()
         const path=new URL('./recordings/'+file.size+'/'+encodeURIComponent(file.name),location.href)
         await cache.put(path,new Response(file))
         keep.hidden=true
         refresh()
       }catch{keep.disabled=false;notice.textContent='Could not save the audio. Check available storage.'}
     },'link')
     keep.hidden=saved
     const resume=btn('Practice next section',()=>play(cuts.slice(0,-1).findIndex((_,i)=>score(i)<2)),'action')
     const note=el('textarea')
     note.placeholder='Meaning or words to remember'
     note.setAttribute('aria-label',note.placeholder)
     note.oninput=()=>{
       data.notes??={}
       data.notes[cuts[index]]=note.value
       save()
     }
     const reveal=btn('Check my notes',()=>{note.hidden=!note.hidden},'link')
     const lyrics=el('div'),sub=el('input'),message=el('small')
     sub.type='file';sub.accept='.srt,.vtt,.lrc,text/plain'
     sub.setAttribute('aria-label','Timed subtitles')
     const subtitleKey=key+'/subtitles'
     let display
     function attach(text){
       const cues=parseCues(text).filter(c=>c.start<duration)
       if(!cues.length){message.textContent='No timed lines found for this recording.';return false}
       display?.stop()
       index=-1;loop=false;render()
       display=karaoke(el,btn,player,cues,i=>{
         display.reset()
         index=-1;loop=false;render()
         player.currentTime=cues[i].start
         player.play().catch(()=>{})
       })
       lyrics.replaceChildren(display.box)
       message.textContent=cues.length+' lines · Tap a line to jump'
       return true
     }
     sub.onchange=async()=>{
       const file=sub.files[0]
       if(!file)return
       try{
         const text=await file.text()
         if(box.contains(sub)&&attach(text)){
           try{localStorage.setItem(subtitleKey,text)}catch{message.textContent='Subtitles loaded for this session only.'}
           lyrics.scrollIntoView({block:'nearest'})
         }
       }catch{message.textContent='Could not read subtitles.'}
     }
     box.replaceChildren(lyrics,el('p','Timed subtitles · SRT, VTT or LRC. Put English below Hebrew or after |.'),sub,message,keep,progress,caption,resume,actions,rates,reveal,note,split,speed,list)
     const score=i=>data.scores[cuts[i]]||0
     function render(){
       const parts=cuts.slice(0,-1)
       const done=parts.filter((_,i)=>score(i)>=2).length
       progress.textContent=done+' / '+parts.length+' sections understood twice'
       caption.textContent=index<0?'Tap a section to loop it. Explain what you heard, then rate it.':stamp(cuts[index])+' – '+stamp(end)+' · '+(heard?'How much did you catch?':'Listen through once to rate.')
       resume.hidden=index>=0||done===parts.length
       reveal.hidden=index<0
       if(index<0)note.hidden=true
       repeat.disabled=index<0
       repeat.textContent=loop&&index>=0?'Loop on':'Loop off'
       repeat.setAttribute('aria-pressed',index>=0&&loop)
       rates.hidden=index<0
       got.disabled=miss.disabled=!heard
       list.replaceChildren(...parts.map((start,i)=>{
         const row=btn('',()=>play(i),'list')
         row.append(el('b',stamp(start)+' – '+stamp(cuts[i+1])),el('small',score(i)===2?'✓ Understood':score(i)+' / 2'))
         row.setAttribute('aria-pressed',index===i)
         return row
       }))
     }
     function play(i){
       display?.reset(true)
       index=i;heard=false;loop=i>=0
       note.hidden=true
       note.value=data.notes?.[cuts[i]]||''
       player.playbackRate=i<0||score(i)>0?1:player.playbackRate
       speed.textContent=player.playbackRate===1?'Slow · 0.8×':'Normal · 1×'
       end=i<0?duration:cuts[i+1]
       player.currentTime=i<0?0:cuts[i]
       render()
       player.play().catch(()=>{caption.textContent='Tap play on the audio controls.'})
     }
     function grade(right){
       if(!heard||index<0)return
       data.scores[cuts[index]]=right?Math.min(2,score(index)+1):0
       save()
       if(score(index)<2)return play(index)
       const next=cuts.slice(0,-1).findIndex((_,i)=>i>index&&score(i)<2)
       play(next<0?cuts.slice(0,-1).findIndex((_,i)=>score(i)<2):next)
     }
     function boundary(){
       if(index<0||player.currentTime<end-.025)return
       if(!heard){heard=true;render()}
       if(loop){
         player.currentTime=cuts[index]
         if(player.paused)player.play().catch(()=>{})
       }else player.pause()
     }
     player.ontimeupdate=player.onended=boundary
     stop=()=>{display?.stop();player.ontimeupdate=player.onended=player.onloadedmetadata=null}
     render()
     const savedText=localStorage.getItem(subtitleKey)
     if(savedText)attach(savedText)
     title.scrollIntoView({block:'start'})
   }
   url=URL.createObjectURL(file)
   player.src=url
 }
 return dispose
}
