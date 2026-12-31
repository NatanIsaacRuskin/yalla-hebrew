import {stories} from './stories.js'
import {goals,curriculum,topics,path,checkpoint,requiredSets} from './course.js'
export function temple(page,state,cards,locked,sets,course,start){
 const stages=path.map(s=>s.name)
 const level=curriculum(state,sets,locked)-1
 const next=goals[level+1]
 const pillars=[76,116,206,246].map(x=>'<path d="M'+x+' 151v-68h18v68zM'+(x-4)+' 83v-7h26v7zM'+(x-4)+' 151v6h26v-6z"/>').join('')
 const layers=[
 '<path d="M24 186h292v10H24z"/>',
 '<path d="M34 176h272v10H34zM45 166h250v10H45zM55 156h230v10H55z"/>',
 pillars,
 '<path d="M143 156V87h54v69h-12v-57h-30v57zM59 76V66h222v10z"/>',
 '<path d="M49 66L170 20l121 46z"/><path fill="#795b44" d="M92 59l78-29 78 29z"/>',
 '<circle cx="170" cy="46" r="10" fill="#fff5ac"/><path stroke="#ffdd89" d="M170 14V0m-20 20-9-14m49 14 9-14"/>'
 ]
 const box=document.createElement('div')
 box.className='temple'
 box.innerHTML='<svg viewBox="0 0 340 206" aria-label="Temple construction"><defs><linearGradient id="gold"><stop stop-color="#c4834c"/><stop offset=".48" stop-color="#ffedb2"/><stop offset="1" stop-color="#ecaa63"/></linearGradient></defs>'+layers.map((d,i)=>'<g fill="url(#gold)" stroke="#644429" opacity="'+(i<=level?1:.14)+'">'+d+'</g>').join('')+'</svg><h2>Level '+(level+1)+' · '+stages[level]+' · '+state.xp+' XP</h2><p>'+topics[level]+'</p><progress max="'+(next?next-goals[level]:1)+'" value="'+(next?state.xp-goals[level]:1)+'"></progress>'
 const step=path[level]
 const left=Math.max(0,next-state.xp)
 const status=document.createElement('div')
 status.className='xp-line'
 status.textContent=!next?'All six levels unlocked':left?left.toLocaleString('en-US')+' XP left · '+topics[level+1]:'XP goal met · Finish the learning goals'
 box.append(status)
 page.append(box)
 const skills=document.createElement('div')
 skills.className='goals skills'
 const tracks=[['Recognize',state.reviews],['Hear & spell',state.dictation],['Recall',state.production],['Use in a sentence',state.sentences]]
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
 page.append(skills)
 if(next){
   const {done,pending,preview}=checkpoint(step,state,sets,locked)
   const box=document.createElement('div')
   box.className='goals'
   box.innerHTML='<b>To unlock Level '+(level+2)+'</b><div>'+Math.min(done,requiredSets)+' / '+requiredSets+' sets locked · '+(3-pending.length)+' / 3 core lessons read</div>'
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
   const label=done?'Reviewed':current?'Current':unlocked?'Unlocked':s.xp.toLocaleString('en-US')+' XP'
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
 note.textContent='XP alone cannot unlock a level. Lock five sets and read three core lessons. Past and future also start with an introductory reading. Exercises are optional.'
 page.append(note)
}
