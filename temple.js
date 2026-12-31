import {overall,peak,floor,protectedScore} from './journey.js'
import {stories} from './stories.js'
import {curriculum,topics,path,checkpoint,requiredSets} from './course.js'
export function temple(page,state,cards,locked,sets,course,start){
 const stages=path.map(s=>s.name)
 const level=curriculum(state,sets,locked)-1
 const step=path[level],next=path[level+1]
 const {done,pending,preview}=checkpoint(step,state,sets,locked)
 const intro=next&&next.level<=3?next.lessons[0]:null
 const total=requiredSets+4+Number(!!intro)
 const earned=next?Number(peak(state)>=next.elo)+Math.min(done,requiredSets)+3-pending.length+Number(!!intro&&!!state.read?.[intro]):total
 const box=document.createElement('div')
 box.className='temple'
 box.innerHTML=construction(level,earned,total)+'<h2>Level '+(level+1)+' · '+stages[level]+' · '+overall(state)+' Elo</h2><p>'+topics[level]+'</p><progress aria-label="Level goals" max="'+total+'" value="'+earned+'"></progress>'
 const status=document.createElement('p')
 status.textContent='Peak '+peak(state)+' · Floor '+floor(state)
 box.append(status)
 if(protectedScore(state)){
   const note=document.createElement('small')
   note.textContent='Protected · Misses cost nothing. Review a missed item to recover.'
   box.append(note)
 }
 page.append(box)
 const skills=document.createElement('div')
 skills.className='goals skills'
 const tracks=[['Recognize',state.reviews],['Extra words',state.extraReviews||{}],['Listening',state.listening||{}],['Stories',state.storyMemory||{}],['Hear & spell',state.dictation],['Recall',state.production],['Use in a sentence',state.sentences]]
 const delayed=Object.values(state.production).filter(r=>r.reps>=2).length
 skills.innerHTML='<b>Memory across days</b><div>'+delayed+(delayed===1?' word':' words')+' recalled again after a day or more</div>'
 for(const [name,history] of tracks){
   const rows=Object.values(history)
   const row=document.createElement('div')
   row.textContent=name+' · '+rows.filter(r=>r.reps>0).length+' / '+rows.length
   skills.append(row)
 }
 const hint=document.createElement('small')
 hint.textContent='Last attempt correct / words tried in each skill'
 const review=document.createElement('button')
 review.className='action'
 review.textContent='Review due words'
 review.onclick=()=>start('due')
 skills.append(hint,review)

 if(next){
   const box=document.createElement('div')
   box.className='goals'
   box.innerHTML='<b>To unlock Level '+(level+2)+'</b><div>'+Math.min(done,requiredSets)+' / '+requiredSets+' sets locked · '+(3-pending.length)+' / 3 core lessons read</div>'
   const ratingGoal=document.createElement('div')
   ratingGoal.textContent=(peak(state)>=next.elo?'✓ ':'')+'Peak Elo '+next.elo+(peak(state)<next.elo?' · ' +Number((next.elo-peak(state)).toFixed(2))+' to go':'')
   box.append(ratingGoal)
   const target=preview||pending[0]
   const b=document.createElement('button')
   b.className='action'
   if(target){
     b.textContent='Read · '+course.find(l=>l.id===target).title
     b.onclick=()=>start('grammar',target)
   }else if(done<requiredSets){
     b.textContent='Continue set practice'
     b.onclick=()=>start('sets',step.level)
   }else{
     b.textContent='Practice in Feed'
     b.onclick=()=>start('feed')
   }
   box.append(b)
   page.append(box)
 }
 const summary=document.createElement('div')
 summary.className='overview'
 summary.innerHTML='<span>'+cards.filter(locked).length+' / '+cards.length+' locked</span><span>'+Object.values(state.read||{}).filter(Boolean).length+' / 70 read</span><span>'+(state.written||0)+' written</span>'
 page.append(summary)
 const title=document.createElement('h3')
 title.textContent='Your path'
 page.append(title)
 page.append(skills)
 for(const s of path){
   const unlocked=s.level<=step.level
   const current=s.level===step.level
   const words=cards.filter(c=>c.level===s.level)
   const groups=sets.filter(g=>g.level===s.level)
   const complete=g=>g.words.every(locked)
   const finished=groups.filter(complete).length
   const read=s.lessons.filter(id=>state.read?.[id]).length
   const nextLesson=s.lessons.find(id=>!state.read?.[id])
   const upcoming=groups.find(g=>!complete(g))
   const done=!upcoming&&!nextLesson
   const panel=document.createElement('details')
   panel.className='step'+(current?' current':'')
   panel.open=current
   const label=done?'Reviewed':current?'Current':unlocked?'Unlocked':s.elo+' peak Elo'
   panel.innerHTML='<summary><b>'+s.level+'</b><span>'+s.topic+'<small>'+s.name+' · '+label+'</small></span></summary><p>'+s.goal+'</p>'
   if(unlocked){
     const resume=groups.find(g=>g.id===state.setId&&!complete(g))||upcoming
     function link(title,stat,action){
       const b=document.createElement('button')
       b.className='step-link'
       const value=document.createElement('small')
       value.textContent=stat+' ›'
       b.append(title,value)
       b.onclick=action
       panel.append(b)
     }
     link('Word sets',finished+' / '+groups.length,()=>start('sets',s.level))
     link('Grammar',read+' / '+s.lessons.length+' read',()=>start('grammar',s.level))
     link('Writing',(state.writingLevels?.[s.level]||0)+' correct',()=>start('write',s.level))
     const readings=stories.filter(story=>story.level===s.level)
     const result=document.createElement('small')
     result.textContent='Stories answered correctly · '+readings.filter(story=>state.stories?.[story.text]).length+' / '+readings.length
     panel.append(result)
     if(current&&!next){
       const b=document.createElement('button')
       b.className='action'
       if(nextLesson&&read/s.lessons.length<=finished/groups.length){
         b.textContent='Read · '+course.find(l=>l.id===nextLesson).title
         b.onclick=()=>start('grammar',nextLesson)
       }else if(resume){
         b.textContent='Study · '+resume.title
         b.onclick=()=>start('sets',resume.id)
       }else{
         b.textContent='Practice in Feed'
         b.onclick=()=>start('feed')
       }
       panel.append(b)
     }
   }else{
     const info=document.createElement('small')
     info.textContent=words.length+' words · '+groups.length+' sets · '+s.lessons.length+' lessons'
     panel.append(info)
   }
   page.append(panel)
 }
 const note=document.createElement('p')
 note.textContent='Elo can rise or fall. Your Temple keeps every level you earn. Reach the peak Elo goal, lock five sets and read three core lessons. Past and future also start with an introductory reading. Exercises are optional.'
 page.append(note)
}

// One stone per learning milestone, with a final capstone for completion.
export function construction(level,earned,total){
 const stones=level===path.length-1?10:earned
 const description=level===path.length-1?'Beacon lit · Temple complete':earned+' / '+total+' goals · '+(total-earned)+' left'
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const pillars=[92,120,200,228].map(x=>`<g transform="translate(${x},0)">
   <path fill="url(#limestone)" d="M0 140L2 82H14L16 140Z"/>
   <path d="M5 86L4 138M11 86L12 138" opacity=".5" stroke="#ac6539"/>
   <path d="M-4 142v-5h24v5zm1-58v-5h22v5zM-5 79v-5h26v5z"/>
 </g>`).join('')
 const layers=[
   '<path d="M34 170h268l13 19H21z" fill="#865236"/><path d="M26 169h284v6H26z"/>',
   repeat(3,i=>`<rect x="${43+12*i}" y="${161-9*i}" width="${250-24*i}" height="9" rx="1"/>`),
   pillars,
   '<path d="M144 142V91h48v51h-10v-40h-28v40zM75 66h186v9H75z"/><path d="M158 141v-35h20v35" fill="#6f3a26"/><path d="M168 107v34" stroke="#ffd586"/>',
   '<path d="M64 66l104-40 104 40z"/><path fill="#85462f" d="M96 60l72-27 72 27z"/>'+repeat(13,i=>`<rect x="${82+i*14}" y="67" width="4" height="5"/>`),
   '<circle cx="168" cy="49" r="8" fill="#fff1bc"/><path stroke="#ffe39d" stroke-width="2" d="M168 17V4m-15 16-7-11m37 11 7-11"/><circle class="glow" cx="168" cy="49" r="55" fill="url(#halo)" stroke="none"/>'
 ]
 const sky=level>3?'#38234e':level>1?'#203c60':'#173449'
 return `<svg viewBox="0 0 336 204" role="img" aria-label="Temple construction · ${path[level].name} · ${description}">
 <defs>
 <linearGradient id="evening" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="#b87368"/><stop offset="1" stop-color="#ffd399"/></linearGradient>
 <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset="1" stop-color="#ce844c"/></linearGradient>
 <linearGradient id="limestone"><stop stop-color="#cb8851"/><stop offset=".35" stop-color="#ffecbc"/><stop offset="1" stop-color="#af653f"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fff5ab"/><stop offset="1" stop-color="#ffc355" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="336" height="204" fill="url(#evening)"/>
 ${repeat(33,i=>`<circle cx="${(i*71)%336}" cy="${(i*i*19)%90}" r="${i%3===0?1:.5}" fill="#ffe6c6" opacity=".7"/>`)}
 <circle cx="49" cy="99" r="23" fill="#ffdb9b"/>
 <path fill="#884e57" d="M0 112q40-17 104 10T246 111T336 103v101H0Z"/>
 ${repeat(21,i=>`<g transform="translate(${16*i} ${119+i*13%28})"><path d="M0 62V0h16v62" fill="#503d53"/><path stroke="#ffca86" stroke-dasharray="2 4" d="M4 7h9"/></g>`)}
 <path d="M0 151l83 14h154l99-21v60H0z" fill="#202941"/>
 ${layers.map((d,i)=>`<g fill="url(#gold)" stroke="#81452d" stroke-width=".8" opacity="${i<=level?1:.15}">${d}</g>`).join('')}
 ${repeat(level===path.length-1?10:total,i=>`<rect class="${i===stones-1?'last-stone':''}" x="${39+(level===path.length-1?0:(10-total)*13)+i*26}" y="178" rx="1.5" width="24" height="10" fill="${i<stones?'#ffe09c':'#483541'}" stroke="#af714c"/>`)}
 </svg><div class="stone-count">${description}</div>`
}
