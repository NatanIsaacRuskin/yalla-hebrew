import {videoId} from './companion.js'
let loading
function api(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(loading)return loading
 loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   const timeout=setTimeout(failed,15000)
   function failed(){clearTimeout(timeout);loading=null;script.remove();reject(Error('Player unavailable'))}
   window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);resolve(window.YT)}
   script.onerror=failed
   script.src='https://www.youtube.com/iframe_api'
   document.head.append(script)
 })
 return loading
}

// Only open a user's own uploads on request. The iframe owns playback and captions.
export function personalVideo(panel,el,btn,back){
 let player,timer,watchdog,disposed=false,from=0,to=0
 const url=el('input'),stage=el('div','','video-stage'),status=el('small'),tools=el('div','','video-tools')
 url.type='url';url.placeholder='Paste your upload’s YouTube link';url.autocomplete='off'
 url.setAttribute('aria-label','Link to your own YouTube upload')
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const control=(label,action)=>{
   const b=btn(label,action,'tile')
   tools.append(b)
   return b
 }
 const seek=t=>player.seekTo(Math.max(0,t),true)
 const play=control('Play',()=>player.getPlayerState()===1?player.pauseVideo():player.playVideo())
 control('−5 sec',()=>seek(player.getCurrentTime()-5))
 control('+5 sec',()=>seek(player.getCurrentTime()+5))
 const a=control('Set start',()=>{
   from=player.getCurrentTime()
   a.textContent='From '+stamp(from)
   resetLoop()
 })
 control('Replay',()=>{seek(from);player.playVideo()})
 function resetLoop(){if(to)status.textContent='Loop off';to=0;loop.textContent='Loop to here';loop.setAttribute('aria-pressed','false')}
 const loop=control('Loop to here',()=>{
   if(to)return resetLoop()
   const end=player.getCurrentTime()
   if(end-from<1){status.textContent='Play at least a second past your start point.';return}
   to=end;seek(from);player.playVideo()
   loop.textContent='Stop loop';loop.setAttribute('aria-pressed','true')
   status.textContent='Repeating '+stamp(from)+' – '+stamp(to)
 })
 tools.hidden=true
 const load=btn('Open my video',async()=>{
   const id=videoId(url.value)
   if(!id){status.textContent='Enter a valid YouTube video link.';return}
   url.blur();load.disabled=true;status.textContent='Connecting to YouTube…'
   clearInterval(timer);player?.destroy();player=null;tools.hidden=true
   const slot=el('div')
   stage.replaceChildren(slot)
   const fail=()=>{
     clearTimeout(watchdog);clearInterval(timer);load.disabled=false;tools.hidden=true
     status.textContent='Unable to embed this upload. Check your connection and video embedding permissions.'
   }
   try{
     const YT=await api()
     if(disposed)return
     from=0;resetLoop();a.textContent='Set start';play.textContent='Play'
     watchdog=setTimeout(fail,15000)
     player=new YT.Player(slot,{videoId:id,width:'100%',height:212,
       playerVars:{origin:location.origin,playsinline:1,controls:1,cc_load_policy:1,cc_lang_pref:'he'},
       events:{
         onReady:()=>{
           clearTimeout(watchdog);load.disabled=false;tools.hidden=false
           status.textContent='Use CC for available subtitles. Set a start, then tap Loop to here at the end of a phrase.'
           timer=setInterval(()=>{if(to&&player.getPlayerState()===1&&player.getCurrentTime()>=to)seek(from)},100)
         },
         onStateChange:e=>{play.textContent=e.data===1?'Pause':'Play'},
         onError:fail
       }})
   }catch{fail()}
 },'action')
 url.onkeydown=e=>{if(e.key==='Enter')load.click()}
 panel.append(btn('← Songs',back,'link'),el('h2','Your YouTube uploads'),url,load,stage,tools,status)
 return ()=>{disposed=true;clearTimeout(watchdog);clearInterval(timer);player?.destroy()}
}
