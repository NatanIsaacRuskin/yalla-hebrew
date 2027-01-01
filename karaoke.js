// Read timed text supplied with the recording. Keep the original line boundaries.
export function parseCues(text){
 const cues=[]
 const seconds=t=>t.replace(',','.').split(':').reduce((a,n)=>60*a+Number(n),0)
 const add=(start,end,words)=>{
   const [he,...rest]=words.split(/\n|\|/).map(s=>s.trim()).filter(Boolean)
   if(he&&Number.isFinite(start)&&end>start)cues.push({start,end,he,en:rest.join(' ')})
 }
 text=text.replace(/\r/g,'').trim()
 if(text.includes('-->')){
   for(const block of text.split(/\n\s*\n/)){
     const m=block.match(/^([\d:.,]+)\s*-->\s*([\d:.,]+).*\n([\s\S]+)/m)
     if(m)add(seconds(m[1]),seconds(m[2]),m[3].replace(/<[^>]*>/g,''))
   }
 }else for(const line of text.split('\n')){
   const tag=/\[(\d+:\d\d(?:\.\d+)?)\]/g
   for(const m of line.matchAll(tag))add(seconds(m[1]),Infinity,line.replace(tag,''))
 }
 return cues.sort((a,b)=>a.start-b.start)
}

export function karaoke(el,btn,player,cues,jump){
 const box=el('div','','karaoke'),stage=el('div','','lyrics'),controls=el('div','','transport')
 let active=-1,mode=1,previous=-2,loop=false
 const play=btn('Play',()=>player.paused?player.play().catch(()=>{}):player.pause())
 const repeat=btn('Loop',()=>{loop=!loop;repeat.setAttribute('aria-pressed',loop)})
 const cc=btn('',()=>{mode=(mode+1)%(cues.some(c=>c.en)?3:2);draw()})
 const go=i=>{if(cues[i])jump(i)}
 const replay=btn('Replay',()=>go(Math.max(active,0)))
 controls.append(replay,play,repeat)
 const picker=el('details')
 picker.append(el('summary','Jump to a timestamp'))
 for(const [i,c] of cues.entries()){
   const stamp=Math.floor(c.start/60)+':'+String(Math.floor(c.start%60)).padStart(2,'0')
   picker.append(btn(stamp+'  ·  '+c.he,()=>{picker.open=false;go(i)},'cue-time'))
 }
 const seek=delta=>{
   loop=false;repeat.setAttribute('aria-pressed',false)
   player.currentTime=Math.min(player.duration,Math.max(0,player.currentTime+delta))
 }
 const skips=el('div','','transport')
 const speed=btn('1×',()=>{
   player.playbackRate=player.playbackRate===1 ? .8 : 1
   speed.textContent=player.playbackRate===1?'1×':'0.8×'
 })
 skips.append(btn('−5s',()=>seek(-5)),speed,btn('+5s',()=>seek(5)))
 const progress=el('div','','track-progress')
 const bar=el('input'),time=el('small')
 const stamp=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
 bar.type='range';bar.min=0;bar.step=.05;bar.max=player.duration
 bar.setAttribute('aria-label','Song position')
 bar.oninput=()=>seek(Number(bar.value)-player.currentTime)
 progress.append(bar,time)
 box.append(stage,progress,controls,skips,cc,picker)
 function draw(){
   cc.textContent=['Subtitles off','Hebrew','Hebrew + English'][mode]
   stage.replaceChildren()
   if(!mode){stage.append(el('b','Listen without text'));return}
   for(let i=active-1;i<=active+1;i++){
     const c=cues[i]
     if(!c||(i===active&&player.currentTime>=c.end))continue
     const line=el('div','','lyric')
     const he=el('span',c.he)
     he.lang='he';he.dir='rtl'
     const jumpLine=btn('↺',()=>go(i),'jump-line')
     jumpLine.setAttribute('aria-label','Play line '+(i+1))
     line.append(he,jumpLine)
     line.onclick=e=>{if(!e.target.closest('button'))go(i)}
     if(mode===2&&c.en)line.append(el('small',c.en))
     if(i===active)line.setAttribute('aria-current','true')
     stage.append(line)
   }
 }
 function sync(){
   play.textContent=player.paused?'Play':'Pause'
   const t=player.currentTime
   if(Number.isFinite(player.duration)){
     bar.value=t
     const label=stamp(t)+' / '+stamp(player.duration)
     if(time.textContent!==label)time.textContent=label
   }
   if(loop&&active>=0&&(!player.paused||player.ended)&&!player.seeking&&t>=Math.min(cues[active].end,cues[active+1]?.start??player.duration)-.02){
     loop=false;go(active);loop=true;return
   }
   let i=cues.length-1
   while(i>=0&&cues[i].start>t)i--
   active=i
   const visible=i>=0&&t>=cues[i].end?i+.5:i
   if(previous!==visible){previous=visible;draw()}
 }
 let frame
 function tick(){
   cancelAnimationFrame(frame)
   sync()
   if(!player.paused)frame=requestAnimationFrame(tick)
 }
 player.addEventListener('playing',tick)
 const events=['timeupdate','play','pause','seeked','ended']
 events.forEach(e=>player.addEventListener(e,sync))
 sync()
 return {box,reset(clear){active=-1;previous=-2;if(clear){loop=false;repeat.setAttribute('aria-pressed',false)}},stop(){cancelAnimationFrame(frame);player.removeEventListener('playing',tick);events.forEach(e=>player.removeEventListener(e,sync))}}
}

// External playback has no media clock available to this page.
export function followLyrics(el,btn,text,start){
 let cues=parseCues(text)
 const timed=cues.length>0
 if(!timed)cues=text.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{
   const [he,en]=s.split('|')
   return {he,en}
 })
 const box=el('div','','karaoke'),stage=el('div','','lyrics')
 let i=0,english=false,origin=0,timer=null,elapsed=start
 function seek(n){
   if(!cues[n])return
   i=n
   if(timed){elapsed=cues[i].start;origin=Date.now()-elapsed*1000}
   draw()
 }
 function draw(){
   stage.replaceChildren()
   for(let n=i-1;n<=i+1;n++){
     if(!cues[n])continue
     const line=el('div','','lyric')
     const he=el('span',cues[n].he)
     he.lang='he';he.dir='rtl';line.append(he,btn('↺',()=>seek(n),'jump-line'))
     if(english&&cues[n].en)line.append(el('small',cues[n].en))
     if(n===i)line.setAttribute('aria-current','true')
     stage.append(line)
   }
 }
 function tick(){
   if(!box.isConnected){clearInterval(timer);return}
   elapsed=(Date.now()-origin)/1000
   let n=i
   while(cues[n+1]?.start<=elapsed)n++
   if(n!==i){i=n;draw()}
   if(i===cues.length-1&&elapsed>=cues[i].start){clearInterval(timer);timer=null;toggle.textContent='Restart lyrics'}
 }
 const toggle=btn('Start lyrics',()=>{
   if(timer){clearInterval(timer);timer=null;toggle.textContent='Resume lyrics';return}
   if(toggle.textContent==='Restart lyrics')seek(0)
   origin=Date.now()-elapsed*1000
   toggle.textContent='Pause lyrics'
   timer=setInterval(tick,100)
 })
 const row=el('div','','transport')
 row.append(btn('Previous',()=>seek(i-1)),btn('Next',()=>seek(i+1)))
 box.append(stage,row)
 if(timed){
   while(cues[i+1]?.start<=start)i++
   box.append(toggle)
 }
 if(cues.some(c=>c.en))box.append(btn('English subtitles',e=>{
   english=!english;e.currentTarget.setAttribute('aria-pressed',english);draw()
 }))
 box.append(el('small',timed?'Use ↺ to resync lyrics. Tap words for meanings.':'Tap words for meanings. Use ↺ to jump to a line.'))
 draw()
 return box
}
