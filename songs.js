import {companion} from './companion.js'
import {karaoke,parseCues} from './karaoke.js'

export function songs(body,el,btn,back){
 body.className='mode-body songs'
 let player,display,url,cancel

 function stop(){
   cancel?.()
   display?.stop()
   player?.pause()
   if(url)URL.revokeObjectURL(url)
   player=display=url=null
 }
 function home(){
   stop()
   body.replaceChildren(companion(el,btn,back,openSong))
 }
 function openSong(){
   const audio=el('input'),text=el('input'),stage=el('div'),status=el('small')
   audio.type=text.type='file'
   audio.accept='audio/*';text.accept='.srt,.vtt,.lrc,text/plain'
   audio.setAttribute('aria-label','Song file')
   text.setAttribute('aria-label','Timed lyrics')
   player=el('audio')
   player.controls=true
   player.hidden=true
   const panel=el('section','','companion')
   const editor=el('textarea')
   editor.dir='auto'
   editor.setAttribute('aria-label','Edit timed lyrics')
   const edit=el('details')
   edit.append(el('summary','Correct timed lyrics'),editor,btn('Apply changes',()=>show(editor.value),'tile'))
   edit.hidden=true
   const generate=btn('Transcribe Hebrew',transcribe,'action')
   generate.disabled=true
   const optional=el('details')
   optional.append(el('summary','Already have timed lyrics?'),text,el('small','SRT, VTT or LRC with optional English.'))
   panel.append(btn('← Songs',home,'link'),el('h2','Karaoke'),el('b','Song file'),audio,
     generate,el('small','On-device beta · First download about 100 MB. Keep this screen open. Check for errors. Timed text saves on this device.'),status,stage,edit,player,optional)
   body.replaceChildren(panel)
   let revision=0
   const storageKey=()=>{const f=audio.files[0];return 'yalla-lyrics/'+f.name+'/'+f.size+'/'+f.lastModified}
   let worker
   cancel=()=>{
     revision++
     worker?.terminate();worker=null
     generate.textContent='Transcribe Hebrew'
     status.textContent=''
   }
   async function transcribe(){
     if(worker){cancel();return}
     const file=audio.files[0]
     if(!file)return
     const current=++revision
     function fail(message){cancel();status.textContent=message}
     try{
       worker=new Worker(new URL('./transcribe.js',import.meta.url),{type:'module'})
       generate.textContent='Cancel transcription'
       status.textContent='Preparing audio…'
       worker.onerror=()=>fail('Could not start transcription in this browser.')
       worker.onmessage=({data})=>{
         if(current!==revision)return
         if(data.status){status.textContent=data.status;return}
         if(data.error)return fail(data.error)
         cancel()
         if(!data.lyrics)return fail('No timed lines detected. Try clearer vocals.')
         show(data.lyrics)
       }
       const ctx=new OfflineAudioContext(1,1,16000)
       const buffer=await ctx.decodeAudioData(await file.arrayBuffer())
       if(current!==revision)return
       const samples=buffer.getChannelData(0).slice()
       if(buffer.numberOfChannels>1){
         const right=buffer.getChannelData(1)
         for(let i=0;i<samples.length;i++)samples[i]=(samples[i]+right[i])/2
       }
       status.textContent='Loading Hebrew speech model…'
       worker.postMessage(samples,[samples.buffer])
     }catch{if(current===revision)fail('Could not decode the song. Try a shorter MP3.')}
   }
   async function load(){
     cancel()
     const current=++revision
     display?.stop();stage.replaceChildren();status.textContent=''
     if(!audio.files.length||!text.files.length||!player.duration)return
     try{
       const lyrics=await text.files[0].text()
       if(current!==revision||!panel.isConnected)return
       show(lyrics)
     }catch{status.textContent='Could not read the lyrics file.'}
   }
   function show(lyrics){
       const cues=parseCues(lyrics).filter(c=>c.start<player.duration)
       if(!cues.length){status.textContent='No matching timed lines found.';return}
       display?.stop()
       editor.value=lyrics;edit.hidden=false;edit.open=false
       status.textContent=cues.length+(cues.length===1?' timed line':' timed lines')+' · Check words and timing.'
       try{localStorage.setItem(storageKey(),lyrics)}catch{status.textContent+=' Could not save on this device.'}
       display=karaoke(el,btn,player,cues,i=>{
         display.reset()
         player.currentTime=cues[i].start
         player.play().catch(()=>{})
       })
       stage.replaceChildren(display.box)
       stage.scrollIntoView({block:'nearest'})
   }
   audio.onchange=()=>{
     if(!audio.files.length)return
     cancel();generate.disabled=true;edit.hidden=true;text.value=''
     display?.stop();stage.replaceChildren()
     if(url)URL.revokeObjectURL(url)
     player.src=url=URL.createObjectURL(audio.files[0])
     player.hidden=false
   }
   player.onloadedmetadata=()=>{
     generate.disabled=false
     load()
     if(!text.files.length){
       const saved=localStorage.getItem(storageKey())
       if(saved)show(saved)
     }
   }
   text.onchange=load
   player.onerror=()=>{status.textContent='Try an MP3 or M4A song file.'}
 }
 home()
 return stop
}
