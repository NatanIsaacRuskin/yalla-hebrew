import {stories} from './stories.js'
import {curriculum,topics,path,checkpoint} from './course.js'
export function temple(page,state,cards,locked,sets,course,start){
 const stages=path.map(s=>s.name)
 const level=curriculum(state,sets,locked)-1
 const step=path[level],next=path[level+1]
 const {done,pending,preview,intro,groups,passed}=checkpoint(step,state,sets,locked)
 const total=groups.length+step.lessons.length+Number(!!intro)
 const earned=done+step.lessons.length-pending.length+Number(!!intro&&!!state.read?.[intro])
 const box=document.createElement('div')
 box.className='temple'
 box.innerHTML=construction(level,earned,total)+'<h2>Level '+(level+1)+' · '+stages[level]+'</h2><p>'+topics[level]+'</p><progress aria-label="Level goals" max="'+total+'" value="'+earned+'"></progress>'
 const status=document.createElement('p')
 const local=groups.flatMap(g=>g.words)
 status.textContent=local.filter(locked).length+' of '+local.length+' words learned in this level'
 box.append(status)
 page.append(box)
 const goals=document.createElement('section')
 goals.className='goals'
 const heading=passed?'Course complete':next?'To unlock Level '+next.level+' · '+next.topic:'Finish the course'
 goals.innerHTML='<b>'+heading+'</b><div>'+done+' / '+groups.length+' sets · '+(step.lessons.length-pending.length)+' / '+step.lessons.length+' readings'+(intro?(state.read?.[intro]?' · Intro ✓':' · 1 intro'):'')+'</div>'
 const upcoming=groups.find(g=>!g.words.every(locked))
 const target=preview||pending[0]
 const b=document.createElement('button')
 b.className='action'
 if(upcoming&&(!target||done/groups.length<=(step.lessons.length-pending.length)/step.lessons.length)){
   b.textContent='Study · '+upcoming.title
   b.onclick=()=>start('sets',upcoming.id)
 }else if(target){
   b.textContent='Read · '+course.find(l=>l.id===target).title
   b.onclick=()=>start('grammar',target)
 }else{
   b.textContent='Review due words'
   b.onclick=()=>start('due')
 }
 goals.append(b)
 page.append(goals)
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
   const label=done?'Reviewed':current?'Current':unlocked?'Unlocked':'Later'
   panel.innerHTML='<summary><b>'+s.level+'</b><span>'+s.topic+'<small>'+s.name+' · '+label+'</small></span></summary><p>'+s.goal+'</p>'
   if(unlocked){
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
   }else{
     const info=document.createElement('small')
     info.textContent=words.length+' words · '+groups.length+' sets · '+s.lessons.length+' lessons'
     panel.append(info)
   }
   page.append(panel)
 }
 const note=document.createElement('p')
 note.textContent='Recall a core word three times in a row to learn it. Finish every set and reading to move up. Read the introduction before past or future practice. Exercises are optional.'
 page.append(note)
}

// One stone per learning milestone, with a final capstone for completion.
export function construction(level,earned,total){
 const stones=Math.floor(10*earned/total)
 const description=level===path.length-1&&earned===total?'Beacon lit · Temple complete':earned+' / '+total+' steps'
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
 ${repeat(10,i=>`<rect class="${i===stones-1?'last-stone':''}" x="${39+i*26}" y="178" rx="1.5" width="24" height="10" fill="${i<stones?'#ffe09c':'#483541'}" stroke="#af714c"/>`)}
 </svg><div class="stone-count">${description}</div>`
}
