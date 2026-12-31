import {companion} from './companion.js'
import {karaoke,parseCues} from './karaoke.js'

export function songs(body,el,btn,back){
 body.className='mode-body songs'
 let player,display,url
 function stop(){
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
   panel.append(btn('← Songs',home,'link'),el('h2','Karaoke'),el('b','Song file'),audio,
     el('b','Timed lyrics'),text,el('small','Use SRT, VTT or LRC with Hebrew and optional English.'),status,stage,player)
   body.replaceChildren(panel)
   let revision=0
   async function load(){
     const current=++revision
     display?.stop();stage.replaceChildren();status.textContent=''
     if(!audio.files.length||!text.files.length||!player.duration)return
     try{
       const lyrics=await text.files[0].text()
       if(current!==revision||!panel.isConnected)return
       const cues=parseCues(lyrics).filter(c=>c.start<player.duration)
       if(!cues.length){status.textContent='No matching timed lines found.';return}
       display=karaoke(el,btn,player,cues,i=>{
         display.reset()
         player.currentTime=cues[i].start
         player.play().catch(()=>{})
       })
       stage.append(display.box)
       stage.scrollIntoView({block:'nearest'})
     }catch{status.textContent='Could not read the lyrics file.'}
   }
   audio.onchange=()=>{
     if(!audio.files.length)return
     revision++;display?.stop();stage.replaceChildren()
     if(url)URL.revokeObjectURL(url)
     player.src=url=URL.createObjectURL(audio.files[0])
     player.hidden=false
   }
   player.onloadedmetadata=text.onchange=load
   player.onerror=()=>{status.textContent='Try an MP3 or M4A song file.'}
 }
 home()
 return stop
}
