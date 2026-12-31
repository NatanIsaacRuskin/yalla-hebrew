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
 body.append(discover,el('p','Choose an audio file from your phone to practice. Audio stays on this device. Reopen the file to resume.'),input,player,box)
 let url,stop=()=>{}
 function dispose(){
   stop();player.pause()
   if(url)URL.revokeObjectURL(url)
   url=null
 }
 input.onchange=()=>{
   const file=input.files[0]
   if(!file)return
   dispose()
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
     box.replaceChildren(progress,caption,actions,rates,split,speed,list)
     const score=i=>data.scores[cuts[i]]||0
     function render(){
       const parts=cuts.slice(0,-1)
       const done=parts.filter((_,i)=>score(i)>=2).length
       progress.textContent=done+' / '+parts.length+' sections understood twice'
       caption.textContent=index<0?'Tap a section to loop it. Explain what you heard, then rate it.':stamp(cuts[index])+' – '+stamp(end)+' · '+(heard?'How much did you catch?':'Listen through once to rate.')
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
       index=i;heard=false;loop=i>=0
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
     stop=()=>{player.ontimeupdate=player.onended=player.onloadedmetadata=null}
     render()
   }
   url=URL.createObjectURL(file)
   player.src=url
 }
 return dispose
}
