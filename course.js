const beginnerTier='Missing basics: she, this, days, numbers'
export const path=[
  {name:"Foundation", topic:"Talk about today",
   goal:"Introduce yourself, order coffee and describe your routine.",
   tiers:["Survival core", "Everyday verbs", "Caf\u00e9 & food", "Little glue words", "Questions & amounts", "People", beginnerTier],
   lessons:["basics-1", "basics-2", "basics-3", "basics-4", "basics-5", "pres1-1", "connect-2", "pres1-4", "pron-1", "pron-2", "nouns-1", "pres2-1", "pres2-3"]},
  {name:"Steps", topic:"Tell a story",
   goal:"Say what happened, where you were and how you felt.",
   tiers:["Time", "Moving through the day", "How you feel", "More verbs", "Places", "New verbs 1: everyday actions", "Describing things"],
   lessons:["past1-1", "past1-4", "past1-2", "past1-3", "past2-1", "past2-3", "connect-1", "pron-4", "pres1-2", "pres1-3", "pres2-5", "pres2-7"]},
  {name:"Columns", topic:"Make plans",
   goal:"Plan a trip, arrange a time and ask for what you need.",
   tiers:["Getting around", "Numbers & days", "Everyday nouns", "At the shop", "Pi'el verbs", "Hif'il verbs", "Numbers: teens and tens"],
   lessons:["fut1-1", "fut1-4", "fut1-2", "fut1-3", "fut1-5", "fut1-6", "fut2-1", "fut2-4", "nouns-3", "nouns-4", "nouns-5", "nouns-6"]},
  {name:"Sanctuary", topic:"Explain and compare",
   goal:"Explain a choice, compare options and talk about possibilities.",
   tiers:["Talking tools 2: linking ideas", "Daily verbs 1", "Daily verbs 2", "Hif'il and nif'al verbs", "Hitpa'el verbs", "Colours and feelings"],
   lessons:["connect-3", "nuance-1", "nuance-2", "linking-1", "linking-2", "pres2-2", "pres2-4", "pres2-6", "pres2-8", "past2-2", "past2-4", "past2-5", "past2-7"]},
  {name:"Crown", topic:"Handle daily life",
   goal:"Talk about your apartment, family, possessions and health.",
   tiers:["Me, you, with, for", "Family", "Your apartment", "Rent and clothes", "Where things are", "Body and feeling sick", "Daily verbs 3"],
   lessons:["pron-3", "nouns-2", "relative-1", "relative-2", "relative-3", "relative-5", "linking-3", "more-1", "past2-6", "past2-8", "fut2-7", "fut2-10"]},
  {name:"Beacon", topic:"Read and speak naturally",
   goal:"Switch between everyday slang and formal Hebrew.",
   tiers:["Street talk 1", "Street talk 2", "Talking tools 1: fillers", "Weather, time and less", "Months 1", "Months 2, myself, each other"],
   lessons:["reading-1", "reading-2", "fut2-2", "fut2-5", "fut2-8", "fut2-11", "pual-1", "hofal-1"]},
].map((step,i)=>({...step,level:i+1}))
export const topics=path.map(s=>s.topic)
export const tenses=level=>['Present','Past','Future'].slice(0,level)
const past=new Set('sa-me-akh.happy et-mol.yesterday kvar.already af-e-khad.nobody kha-val-al-ha-zman.amazing kmo.like ba-sof.in kho-desh.month dav-ka.actually sakh-ha-kol.all al-ha-pa-nim.awful she-a-var.last be-ats-mi.by me-u-le.excellent a-rokh.long nu.come'.split(' '))
const future=new Set('ma-khar.tomorrow nir-e.we-ll be-se-der.ok'.split(' '))
// Highest-use conversational words come first. These bundles teach a
// sentence pattern together, rather than treating every spelling in isolation.
const previousStart=[
 ['I, you and yes or no','אני אתה את כן לא'],
 ['What is this?','זה מה הוא היא מי'],
 ['Ask for something','רוצה צריך יש אין לי'],
 ['Polite requests','שלום תודה בבקשה סליחה אפשר'],
 ['Ask a question','איפה איך למה כמה מתי'],
 ['Talk about us','אנחנו אתם הם של עם'],
 ['Talk about today','היום עכשו פה שם יום'],
 ['Tell someone what you do','עושה הולך בא עובד גר'],
 ['Follow a conversation','יודע מבין מדבר אומר שומע'],
 ['React naturally','טוב בסדר רגע ברור באמת'],
 ['Join two thoughts','גם אבל כי או אם'],
 ['Who owns it?','שלי שלך אותי לנו על'],
 ['Describe an action','יכול רואה חושב אוהב לומד'],
 ['Ask how much','רק עוד קצת הרבה מאוד'],
 ['Order at a café','מים קפה חלב שותה אוכל'],
 ['Make plans','בית עבודה זמן מקום כסף'],
 ['Ask for help','בעיה שאלה אחד משהו מישהו'],
 ['Everyday replies','בטח אולי ממש בדיוק נכון']
].map(([title,keys],i)=>({id:'core-'+i,title,keys:keys.split(' ')}))
// Keep existing IDs when moving sets so saved practice still opens the same words.
const startSets=previousStart.slice()
startSets.splice(3,0,...startSets.splice(10,1))
startSets.splice(7,0,{id:'links-choice',title:'Add detail and compare',keys:['אז','בלי','כמו','אפילו']})
startSets.splice(12,0,{id:'links-reason',title:'Give a reason or purpose',keys:['בגלל','לכן','בשביל','כדי']})
startSets.splice(17,0,{id:'links-time',title:'Put events in order',keys:['לפני','אחרי','עד','תמיד']})
const previousPriority=new Map(previousStart.flatMap((s,i)=>s.keys.map(key=>[key,i])))
const priority=new Map(startSets.flatMap((s,i)=>s.keys.map(key=>[key,i])))
const second=new Set('אפילו לפני עד בין לו בגלל בשביל פשוט שוב אחר כאילו ככה תמיד פעם'.split(' '))
function originalLevel(c){
 const step=path.find(s=>s.tiers.includes(c.tier))
 if(!step)return c.level
 const level=['makh-lit.decide','ko-tev.write'].includes(c.id)?1:step.level
 return Math.max(level,past.has(c.id)?2:future.has(c.id)?3:1)
}
function placement(c,order){
 return {level:order.has(c.key)?1:second.has(c.key)?Math.min(2,c.originalLevel):c.originalLevel,
   priority:order.get(c.key)??(order.size/5+1+(c.frequencyBand||5))}
}
export function prepare(cards){
 for(const c of cards){
   c.originalLevel=originalLevel(c)
   Object.assign(c,placement(c,priority))
   if(c.forms){
     const box=document.createElement('div')
     box.innerHTML=c.table
     c.formSounds=new Map([...box.querySelectorAll('.form')].map(row=>[
       row.querySelector('.he')?.textContent,row.querySelector('.tr')?.textContent
     ]))
     c.present=[...box.querySelectorAll('.forms:first-child .he')].map(n=>n.textContent)
   }
 }
}
export function lessonsAt(lessons,level){
 const byId=new Map(lessons.map(l=>[l.id,l]))
 return path.slice(0,level).flatMap(step=>step.lessons.map(id=>({...byId.get(id),level:step.level}))).map(l=>({...l,
   blocks:l.blocks.filter(b=>!(level<3&&/\bfuture\b/i.test(b)||level<2&&/\bpast\b/i.test(b)))
 }))
}

export function wordSets(cards,starter=startSets,order=priority){
 const byKey=new Map(cards.map(c=>[c.key,c]))
 const sets=starter.map(({title,keys,id})=>({
   id,level:1,title,words:keys.map(k=>byKey.get(k))
 }))
 for(const step of path){
   const pool=cards.filter(c=>c.level===step.level&&!order.has(c.key))
   const groups=new Map()
   for(const c of pool){
     const title=c.tier!==beginnerTier?c.tier:
       c.key.startsWith('יום ')?'Weekdays':
       ['הן','זאת','אלה','הזה'].includes(c.key)?'They, this and these':
       ['כל הזמן','בקר','ערב','אחר הצהרים'].includes(c.key)?'Time of day':'Numbers and money'
     if(!groups.has(title))groups.set(title,[])
     groups.get(title).push(c)
   }
   const rest=[],local=[]
   function split(title,words){
     words.sort((a,b)=>a.priority-b.priority)
     const n=Math.ceil(words.length/5)
     for(let i=0;i<n;i++){
       const group=words.slice(Math.floor(i*words.length/n),Math.floor((i+1)*words.length/n))
       local.push({level:step.level,title:title+(n>1?' · '+(i+1):''),words:group,id:group[0].id})
     }
   }
   for(const [title,words] of groups){
     if(words.length<3)rest.push(...words)
     else split(title,words)
   }
   if(rest.length&&rest.length<3){
     const donor=local.find(g=>g.words.length===5)
     rest.push(...donor.words.splice(-(3-rest.length)))
   }
   if(rest.length)split('Everyday mix',rest)
   const rank=g=>g.words.reduce((n,c)=>n+c.priority,0)/g.words.length
   sets.push(...local.sort((a,b)=>rank(a)-rank(b)))
 }
 return sets
}

// Used once to protect completed checkpoints when upgrading the original deck.
export function priorSets(cards){
 return originalSets(cards.filter(c=>!c.id.startsWith('noun.')&&!c.id.startsWith('verb.')).map(c=>({...c,level:c.originalLevel})))
}
function originalSets(cards){
 const sets=[]
 for(const step of path){
   const pool=cards.filter(c=>c.level===step.level)
   const extras=pool.filter(c=>!step.tiers.includes(c.tier))
   const combine=extras.length<3?step.tiers.find(t=>t==='Everyday verbs')||step.tiers.at(-1):null
   for(const tier of step.tiers){
     const list=pool.filter(c=>c.tier===tier)
     if(tier===combine)list.push(...extras.splice(0))
     if(list.length<3){extras.push(...list);continue}
     if(tier===beginnerTier){
       // Keep the original set IDs so an in-progress session still resumes.
       split('She, they, this & these',list.slice(0,5))
       split('Time of day',list.slice(5,9),'ha-ze.this')
       split('Days of the week',list.slice(9,13))
       split('Numbers & money',list.slice(13))
     }else split(tier,list)
   }
   if(extras.length>=3)split('More practice',extras)
   else if(extras.length)throw Error('Unassigned vocabulary in level '+step.level)
   function split(title,list,existingId){
     const n=Math.ceil(list.length/5)
     for(let i=0;i<n;i++){
       const words=list.slice(Math.floor(i*list.length/n),Math.floor((i+1)*list.length/n))
       sets.push({level:step.level,title:title+(n>1?' · '+(i+1):''),words,id:existingId||words[0].id})
     }
   }
 }
 return sets
}

const goals=[
 ['listen',5,'Understand different clips','Listen without captions and answer correctly.'],
 ['speak',3,'Speak back','Say the Hebrew before playing the clip. Compare and self-check.'],
 ['write',3,'Write sentences','Write or say your answer, then check it. Use three different verbs without hints.']
]
export function languageGoals(state,level){
 return goals.map(([type,total,title,tip])=>{
   const ids=state.applied?.[level]?.[type]||[]
   const count=Math.min(total,ids.length)
   return {type,total,title,tip,count,complete:count===total,ids}
 })
}
export function credit(state,level,type,id){
 const goal=languageGoals(state,level).find(g=>g.type===type)
 if(!goal||goal.complete||goal.ids.includes(id))return ''
 const levels=state.applied??={}
 const row=levels[level]??={}
 row[type]=[...goal.ids,id]
 return 'Level '+level+' · '+(goal.count+1)+' / '+goal.total
}
// Preserve levels already earned under the readings-and-sets rules.
export function migrateApplied(state,sets,locked){
 if(state.applied)return
 for(const step of path){
   if(step.level<state.legacyLevel)continue
   const check=checkpoint(step,state,sets,locked)
   if(!check.ready||check.preview)break
   if(step.level===path.length)state.finishedBeforeSkills=true
   else state.legacyLevel=step.level+1
 }
 state.applied={}
}

export const coreLessons=step=>step.lessons
export function checkpoint(step,state,sets,locked){
 const next=path[step.level]
 const groups=sets.filter(g=>g.level===step.level)
 const done=groups.filter(g=>g.words.every(locked)).length
 const pending=step.lessons.filter(id=>!state.read?.[id])
 const intro=next&&next.level<=3?next.lessons[0]:null
 const ready=groups.length>0&&done===groups.length&&!pending.length
 const preview=ready&&intro&&!state.read?.[intro]?intro:null
 const goals=languageGoals(state,step.level)
 const missing=goals.find(g=>!g.complete)
 const passed=ready&&!preview&&(!missing||state.finishedBeforeSkills)
 return {done,pending,preview,intro,groups,ready,goals,skill:ready&&!preview&&!passed?missing:null,passed}
}
export function curriculum(state,sets,locked){
 for(const step of path){
   if(step.level<state.legacyLevel)continue
   if(!checkpoint(step,state,sets,locked).passed)return step.level
 }
 return path.length
}

// Snapshot the level reached under the old set layout before moving vocabulary.
// A saved set that was split follows its first unfinished word.
export function upgradeOrder(state,cards,sets,locked){
 if(state.connectorOrder)return
 if(state.tierPath||state.peakElo!=null||state.xp||state.setId){
   const previous=cards.map(c=>({...c,...placement(c,previousPriority),source:c}))
   const groups=wordSets(previous,previousStart,previousPriority)
   const known=c=>locked(c.source)
   const oldPath=path.map(s=>({...s,lessons:s.lessons.filter(id=>id!=='connect-2')}))
   oldPath[1].lessons.push('connect-2')
   if(state.tierPath){
     for(const step of oldPath.slice(0,-1)){
       if(step.level<state.legacyLevel)continue
       const intro=step.level<=2&&path[step.level].lessons[0]
       if(groups.some(g=>g.level===step.level&&!g.words.every(known))||
          step.lessons.some(id=>!state.read?.[id])||(intro&&!state.read?.[intro]))break
       state.legacyLevel=step.level+1
     }
   }else migrateLevels(state,groups,known)
   const saved=groups.find(g=>g.id===state.setId)
   const next=saved?.words.find(c=>!known(c))||saved?.words[0]
   if(next)state.setId=sets.find(g=>g.words.includes(next.source))?.id
 }
 state.connectorOrder=true
}
// Only the one-time upgrade reads old scores, to retain already-open levels.
export function migrateLevels(state,sets,locked){
 if(state.tierPath)return
 const thresholds=state.mastery?[800,810,825,845,870,900]:state.peakElo!=null?[1000,1050,1100,1150,1200,1250]:[0,1000,3000,6000,10000,15000]
 const prior=state.peakElo??state.xp??0
 let level=state.legacyLevel||1
 while(level<path.length&&prior>=thresholds[level]){
   const {done,intro}=checkpoint(path[level-1],state,sets,locked)
   if(Math.max(done,state.previousSets?.[level]||0)<5||
      path[level-1].lessons.slice(0,3).some(id=>!state.read?.[id])||
      (intro&&!state.read?.[intro]))break
   level++
 }
 state.legacyLevel=level
 state.tierPath=true
}
