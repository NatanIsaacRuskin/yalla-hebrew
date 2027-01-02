import {curriculum,path,checkpoint} from './course.js'

const highlights=[
 'Present tense, questions, and joining ideas with “if” and “because”',
 'Past tense, describing feelings, and saying “that” or “who”',
 'Future tense, requests, numbers, and telling time',
 'Comparisons, “not yet,” “used to,” and “what if”',
 'Possession, prepositions, and longer sentences about home and health',
 'Street slang, formal language, and passive verbs'
]
function node(tag,text,cls){
 const element=document.createElement(tag)
 if(text)element.textContent=text
 if(cls)element.className=cls
 return element
}
function button(label,action,cls){
 const b=node('button',label,cls)
 b.onclick=action
 return b
}
export function nextTask(step,state,sets,locked){
 const check=checkpoint(step,state,sets,locked)
 const {groups,pending,preview,done}=check
 const read=step.lessons.length-pending.length
 const unfinished=groups.filter(g=>!g.words.every(locked))
 const group=unfinished.find(g=>g.id===state.setId)||unfinished.find(g=>g.words.some(c=>locked(c)||state.recalls[c.id]))||unfinished[0]
 const target=preview||pending[0]
 const study=group&&(!target||done/groups.length<=read/step.lessons.length)
 return {...check,read,group,target,study}
}
export function temple(page,state,cards,locked,sets,course,start){
 const level=curriculum(state,sets,locked)-1
 const step=path[level],next=path[level+1]
 const {done,pending,preview,intro,groups,passed,goals:skills,skill}=checkpoint(step,state,sets,locked)
 const total=skills.length+groups.length+step.lessons.length+Number(!!intro)
 const read=step.lessons.length-pending.length
 const earned=(passed?skills.length:skills.filter(g=>g.complete).length)+done+read+Number(!!intro&&!!state.read?.[intro])
 const lesson=id=>course.find(l=>l.id===id).title
 const local=groups.flatMap(g=>g.words)
 const box=node('section','','temple')
 box.innerHTML=construction(level,earned,total)
 const heading=node('div')
 heading.append(node('h2','Level '+step.level+' · '+step.name),node('strong',step.topic),
   node('p',local.filter(locked).length+' of '+local.length+' words learned in this level'))
 const meter=node('progress')
 meter.max=total;meter.value=earned
 meter.setAttribute('aria-label','Level steps completed')
 heading.append(meter)
 const art=node('div')
 art.append(box.querySelector('svg'),box.querySelector('.stone-count'))
 box.append(art,heading)
 page.append(box)

 const goals=node('section','','goals next-goal')
 const {group,target,study}=nextTask(step,state,sets,locked)
 const nextLabel=passed?'Course complete':skill?'Up next · Apply your Hebrew':study?'Set '+(groups.indexOf(group)+1)+' of '+groups.length:preview?'Final reading':'Reading '+(step.lessons.indexOf(target)+1)+' of '+step.lessons.length
 goals.append(node('small',(passed?'': 'Up next · ')+nextLabel,'road-label'))
 if(passed){
   goals.append(node('h3','Keep your Hebrew fresh'),button('Review due words',()=>start('due'),'action'))
 }else if(skill){
   goals.append(node('h3',skill.title),node('p',skill.tip),button('Practice now →',()=>start('feed',skill.type),'action'))
 }else if(study){
   const remaining=group.words.filter(c=>!locked(c)).length
   goals.append(node('h3',group.title),
     node('p',remaining+(remaining===1?' word left':' words left')+' · Recall each in Hebrew three times in a row without hints.'),
     button('Study this set →',()=>start('sets',group.id),'action'))
 }else{
   goals.append(node('h3',lesson(target)),node('p',preview?'Read this introduction before Level '+next.level+'.':'Mark the lesson read at the bottom. Practice questions are optional.'),
     button('Open reading →',()=>start('grammar',target),'action'))
 }
 page.append(goals)
 const checks=node('section','','road-checks')
 checks.append(node('h3',passed?'Level complete':next?'To unlock Level '+next.level+' · '+next.topic:'To finish Level 6'))
 function task(text,complete,open){
   const el=open?button('',open,'road-task'):node('div','','road-task')
   el.append(node('b',complete?'✓':'○'),node('span',text))
   if(open)el.append(node('strong','›'))
   if(complete)el.classList.add('done')
   checks.append(el)
 }
 task(done+' / '+groups.length+' sets completed',!group,()=>start('sets',step.level))
 task(read+' / '+step.lessons.length+' grammar readings',!pending.length,()=>start('grammar',step.level))
 if(!passed)for(const g of skills)task(g.count+' / '+g.total+' · '+g.title,g.complete,()=>start('feed',g.type))
 if(intro){
   const finished=state.read?.[intro]
   task(lesson(intro)+(finished?' · Read':preview?' · Ready':' · After sets and readings'),finished,
     preview||finished?()=>start('grammar',intro):null)
 }
 checks.append(node('small','Use different clips without captions. Speak back is self-graded. Write or self-check sentences with different verbs without hints. Daily review and grammar quizzes are optional.'))
 page.append(checks)
 const route=node('section','','road')
 route.append(node('h3','Your learning path'))
 for(const s of path){
   const unlocked=s.level<=step.level,current=s===step
   const check=checkpoint(s,state,sets,locked)
   const panel=node('details','','step'+(current?' current':''))
   panel.open=current
   const label=check.passed?'Complete':current?'You are here':unlocked?'Unlocked':s===next?'Next':'Later'
   const summary=node('summary'),copy=node('span')
   copy.append(node('small',s.name+' · '+label,'road-label'),node('strong',s.topic),node('small',highlights[s.level-1]))
   summary.append(node('b',String(s.level)),copy)
   panel.append(summary,node('p',s.goal))
   if(unlocked){
     const link=(title,stat,action)=>{
       const b=button(title,action,'step-link')
       b.append(node('small',stat+' ›'))
       panel.append(b)
     }
     link('Word sets',check.done+' / '+check.groups.length,()=>start('sets',s.level))
     link('Grammar',s.lessons.length-check.pending.length+' / '+s.lessons.length+' read',()=>start('grammar',s.level))
     if(current&&!passed)for(const g of skills)link(g.title,g.count+' / '+g.total,()=>start('feed',g.type))
   }else{
     panel.append(node('p','Opens after Level '+(s.level-1)+' · '+check.groups.flatMap(g=>g.words).length+' words in '+check.groups.length+' sets'))
   }
   const details=node('details','','road-lessons')
   details.append(node('summary','See all '+s.lessons.length+' readings'))
   for(const id of s.lessons){
     const title=(state.read?.[id]?'✓  ':'')+lesson(id)
     details.append(unlocked?button(title,()=>start('grammar',id),'road-lesson'):node('div',title,'road-lesson'))
   }
   panel.append(details)
   route.append(panel)
 }
 page.append(route)
 const remembered=cards.filter(c=>locked(c)&&state.retained?.[c.id]?.gap>=7).length
 const review=node('section','','road-checks')
 review.append(node('h3','What stuck?'),node('p',remembered+' of '+cards.filter(locked).length+' learned words recalled after a gap of at least 7 days.'),
   node('small','Three recalls finish a word in a set. Later reviews check your memory without holding up the next level.'))
 page.append(review)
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
