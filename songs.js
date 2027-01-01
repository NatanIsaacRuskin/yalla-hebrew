import {personalVideo} from './video.js'
import {companion} from './companion.js'
import {karaoke,parseCues} from './karaoke.js'
import {library,coverage,lyricsFor,suggestions} from './song-store.js'

const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function songs(body,el,btn,back,familiar){
 body.className='mode-body songs'
 let player,display,url,cancel,revision=0
 function stop(){
   revision++
   cancel?.();cancel=null
   display?.stop()
   if(player){
     player.onloadedmetadata=player.onerror=null
     player.pause();player.removeAttribute('src');player.load()
   }
   if(url)URL.revokeObjectURL(url)
   player=display=url=null
 }
 function view(){
   stop()
   const panel=el('section','','companion collection')
   body.replaceChildren(panel);body.scrollTop=0
   return panel
 }
 function row(track,open,hint){
   const b=btn('',open,'track')
   const copy=el('span')
   copy.dir='auto'
   copy.append(el('b',track.title),el('small',[track.artist,clock(track.duration)].filter(Boolean).join(' · ')))
   b.append(el('i',track.lyrics?'▶':'＋'),copy,el('small',hint))
   return b
 }
 async function home(){
   const panel=view(),version=revision
   panel.append(btn('← Listening',back,'link'),el('h2','Songs'),btn('Add a song',()=>openSong(),'action'))
   panel.append(btn('My YouTube uploads',()=>{const host=view();cancel=personalVideo(host,el,btn,home)},'tile'))
   const saved=el('div','','track-list')
   panel.append(saved)
   let tracks=[]
   try{tracks=await library('list')}
   catch{saved.append(el('small','Device storage unavailable. You can still preview a song.'))}
   if(version!==revision)return
   if(tracks.length)saved.append(el('h3','Ready to play'))
   for(const track of tracks){
     const b=row(track,async()=>{
       b.disabled=true
       try{
         const file=await library('file',track.key)
         if(version!==revision)return
         if(!file)throw Error()
         openSong(track,file)
       }catch{b.disabled=false;b.lastChild.textContent='Could not load file'}
     },coverage(parseCues(track.lyrics),familiar))
     saved.append(b)
   }
   const picks=suggestions.filter(s=>!tracks.some(t=>t.id===s.id))
   if(picks.length){
     panel.append(el('h3','Synced picks'),el('small','Choose a title, then add your audio file once. LRCLIB supplies timed lyrics only.'))
     for(const track of picks)panel.append(row(track,()=>openSong(track),'Add audio'))
   }
   if(localStorage.getItem('yalla-listening-v1'))panel.append(btn('Previous links',()=>{
     view().append(companion(el,btn,home,()=>openSong()))
   },'link'))
 }
 function openSong(pick={},savedFile){
   const panel=view(),session=revision
   let file=savedFile,title=pick.title,artist=pick.artist,sourceId=pick.id
   const status=el('small'),stage=el('div'),tools=el('div','','song-tools')
   status.setAttribute('role','status')
   const heading=el('h3',title||'Add a song')
   heading.dir='auto'
   const audio=el('input'),text=el('input'),editor=el('textarea')
   audio.type=text.type='file';audio.accept='audio/*';text.accept='.srt,.vtt,.lrc,text/plain'
   audio.setAttribute('aria-label','Song file');text.setAttribute('aria-label','Timed lyrics')
   editor.dir='auto';editor.setAttribute('aria-label','Edit timed lyrics')
   const edit=el('details')
   edit.append(el('summary','Adjust timed lyrics'),editor,btn('Preview changes',()=>show(editor.value)))
   edit.hidden=true
   player=el('audio');player.preload='metadata';player.controls=true;player.hidden=true
   const generate=btn('Transcribe Hebrew',transcribe)
   const results=el('div','','track-list')
   const query=el('input'),by=el('input')
   query.placeholder='Song title';by.placeholder='Artist (optional)'
   for(const input of [query,by]){input.dir='auto';input.setAttribute('aria-label',input.placeholder)}
   const search=btn('Find synced lyrics',()=>find(), 'action')
   const optional=el('details')
   optional.append(el('summary','Import lyrics or transcribe'),el('small','Timed LRC, SRT or VTT · English is optional.'),text,generate,
     el('small','On-device transcription is experimental. First model download is about 100 MB.'))
   tools.append(query,by,search,results,optional);tools.hidden=true
   panel.append(btn('← Songs',home,'link'),heading)
   if(!file){
     const fields=el('div','','song-import')
     panel.append(fields)
     fields.append(el('small',pick.id?artist+' · '+clock(pick.duration)+' · Choose the matching audio to request timed lyrics from LRCLIB.':'Choose a file you own. Only the title and artist are sent when you search LRCLIB.'),audio)
   }
   panel.append(status,stage,player,tools,edit)
   if(savedFile){
     const remove=btn('Remove from device',()=>{
       remove.textContent='Confirm removal'
       remove.onclick=async()=>{
         try{await library('remove',pick.key);if(session===revision)home()}
         catch{status.textContent='Could not remove this song.'}
       }
     },'link')
     panel.append(remove)
   }
   let sequence=0,worker,request
   function interrupt(){
     sequence++
     request?.abort();request=null
     worker?.terminate();worker=null
     generate.textContent='Transcribe Hebrew'
     search.disabled=false
   }
   cancel=interrupt
   async function find(id){
     interrupt()
     const current=sequence
     if(!query.value.trim()){query.focus();return}
     results.replaceChildren()
     request=new AbortController()
     search.disabled=true
     status.textContent='Looking for a timed Hebrew version…'
     const controller=request
     const timeout=setTimeout(()=>controller.abort(),15000)
     try{
       const matches=await lyricsFor({id,title:query.value.trim(),artist:by.value.trim()},player.duration,request.signal)
       if(current!==sequence)return
       status.textContent=matches.length?'Choose a version to preview.':'No timed Hebrew match within 3 seconds. Check the title or import lyrics.'
       function select(r){
         title=r.trackName;artist=r.artistName;sourceId=r.id
         heading.textContent=title
         show(r.syncedLyrics)
       }
       if(matches.length===1)return select(matches[0])
       for(const r of matches)results.append(row({title:r.trackName,artist:r.artistName,duration:r.duration},()=>select(r),r.albumName||'Preview'))
     }catch(e){if(current===sequence)status.textContent=e.name==='AbortError'?'Search timed out. Try again.':e.message}
     finally{clearTimeout(timeout);if(current===sequence)search.disabled=false}
   }
   async function transcribe(){
     if(worker){interrupt();return}
     interrupt()
     if(!file)return
     const current=++sequence
     function fail(message){interrupt();status.textContent=message}
     try{
       worker=new Worker(new URL('./transcribe.js',import.meta.url),{type:'module'})
       generate.textContent='Cancel transcription'
       status.textContent='Preparing audio…'
       worker.onerror=()=>fail('Could not start transcription in this browser.')
       worker.onmessage=({data})=>{
         if(current!==sequence)return
         if(data.status){status.textContent=data.status;return}
         if(data.error)return fail(data.error)
         interrupt()
         if(!data.lyrics)return fail('No timed lines detected. Try clearer vocals.')
         show(data.lyrics)
       }
       const ctx=new OfflineAudioContext(1,1,16000)
       const buffer=await ctx.decodeAudioData(await file.arrayBuffer())
       if(current!==sequence)return
       const samples=buffer.getChannelData(0).slice()
       if(buffer.numberOfChannels>1){
         const right=buffer.getChannelData(1)
         for(let i=0;i<samples.length;i++)samples[i]=(samples[i]+right[i])/2
       }
       status.textContent='Loading Hebrew speech model…'
       worker.postMessage(samples,[samples.buffer])
     }catch{if(current===sequence)fail('Could not decode the song. Try a shorter MP3.')}
   }
   function show(lyrics,stored=false){
     interrupt()
     const cues=parseCues(lyrics).filter(c=>c.start>=0&&c.start<player.duration)
     if(!cues.length){status.textContent='No matching timed lines found.';return}
     display?.stop()
     editor.value=lyrics;edit.hidden=false;edit.open=false
     player.hidden=true;tools.hidden=true;results.replaceChildren()
     status.textContent=coverage(cues,familiar)
     display=karaoke(el,btn,player,cues,i=>{
       display.reset()
       player.currentTime=cues[i].start
       player.play().catch(()=>{status.textContent='Tap Play to resume.'})
     })
     stage.replaceChildren(display.box)
     if(!stored){
       const save=btn('Save to my songs',async()=>{
         save.disabled=true
         try{
           const key=pick.key||crypto.randomUUID()
           await library('save',key,{key,id:sourceId,title:title||query.value.trim()||file.name,artist:artist||by.value.trim(),duration:player.duration,file,lyrics})
           if(session===revision)home()
         }catch{save.disabled=false;status.textContent='Could not save. Check available device storage.'}
       },'action')
       stage.append(save,el('small','Check the timing before saving. Audio and lyrics stay on this device.'))
       if(!savedFile)stage.append(btn('Choose other lyrics',()=>{
         player.pause();display.stop();stage.replaceChildren();edit.hidden=true;tools.hidden=false;player.hidden=false
         title=artist=sourceId=undefined;heading.textContent='Add a song'
       },'link'))
     }
     body.scrollTop=0
   }
   function attach(){
     interrupt()
     display?.stop();stage.replaceChildren();tools.hidden=true;edit.hidden=true
     text.value='';results.replaceChildren()
     player.pause()
     if(url)URL.revokeObjectURL(url)
     status.textContent='Opening audio…'
     player.src=url=URL.createObjectURL(file)
   }
   audio.onchange=()=>{
     if(audio.files.length){file=audio.files[0];title=pick.title;artist=pick.artist;sourceId=pick.id;attach()}
   }
   player.onloadedmetadata=()=>{
     if(!file||!Number.isFinite(player.duration))return
     if(savedFile)return show(pick.lyrics,true)
     tools.hidden=false;player.hidden=false
     query.value=title||file.name.replace(/\.[^.]+$/,'')
     by.value=artist||''
     status.textContent='Check the title and artist before searching.'
     const cached=localStorage.getItem('yalla-lyrics/'+file.name+'/'+file.size+'/'+file.lastModified)
     if(!pick.id&&cached&&parseCues(cached).length)return show(cached)
     if(pick.id){
       if(Math.abs(pick.duration-player.duration)<=3)find(pick.id)
       else status.textContent='This file is '+clock(player.duration)+'. The selected version is '+clock(pick.duration)+'. Choose a closer version or search manually.'
     }
   }
   text.onchange=async()=>{
     if(!text.files.length)return
     interrupt()
     const current=sequence
     try{const lyrics=await text.files[0].text();if(current===sequence)show(lyrics)}
     catch{if(current===sequence)status.textContent='Could not read this file.'}
   }
   player.onerror=()=>{status.textContent='Try an MP3 or M4A file.'}
   if(savedFile)attach()
 }
 home()
 return stop
}
