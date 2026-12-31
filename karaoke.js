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
 box.append(stage,controls,cc,picker)
 function draw(){
   cc.textContent=['Subtitles off','Hebrew','Hebrew + English'][mode]
   stage.replaceChildren()
   if(!mode){stage.append(el('b','Listen without text'));return}
   for(let i=active-1;i<=active+1;i++){
     const c=cues[i]
     if(!c||(i===active&&player.currentTime>=c.end))continue
     const line=btn('',()=>go(i),'lyric')
     const he=el('span',c.he)
     he.lang='he';he.dir='rtl'
     line.append(he)
     if(mode===2&&c.en)line.append(el('small',c.en))
     if(i===active)line.setAttribute('aria-current','true')
     stage.append(line)
   }
 }
 function sync(){
   play.textContent=player.paused?'Play':'Pause'
   const t=player.currentTime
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
