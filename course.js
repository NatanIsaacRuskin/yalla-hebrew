const beginnerTier='Missing basics: she, this, days, numbers'
export const path=[
  {xp:0, name:"Foundation", topic:"Talk about today",
   goal:"Introduce yourself, order coffee and describe your routine.",
   tiers:["Survival core", "Everyday verbs", "Caf\u00e9 & food", "Little glue words", "Questions & amounts", "People", beginnerTier],
   lessons:["basics-1", "basics-2", "basics-3", "basics-4", "basics-5", "pres1-1", "pres1-4", "pron-1", "pron-2", "nouns-1", "pres2-1", "pres2-3"]},
  {xp:1000, name:"Steps", topic:"Tell a story",
   goal:"Say what happened, where you were and how you felt.",
   tiers:["Time", "Moving through the day", "How you feel", "More verbs", "Places", "New verbs 1: everyday actions", "Describing things"],
   lessons:["past1-1", "past1-4", "past1-2", "past1-3", "past2-1", "past2-3", "connect-1", "connect-2", "pron-4", "pres1-2", "pres1-3", "pres2-5", "pres2-7"]},
  {xp:3000, name:"Columns", topic:"Make plans",
   goal:"Plan a trip, arrange a time and ask for what you need.",
   tiers:["Getting around", "Numbers & days", "Everyday nouns", "At the shop", "Pi'el verbs", "Hif'il verbs", "Numbers: teens and tens"],
   lessons:["fut1-1", "fut1-4", "fut1-2", "fut1-3", "fut1-5", "fut1-6", "fut2-1", "fut2-4", "nouns-3", "nouns-4", "nouns-5", "nouns-6"]},
  {xp:6000, name:"Sanctuary", topic:"Connect ideas",
   goal:"Explain a choice, compare options and talk about possibilities.",
   tiers:["Talking tools 2: linking ideas", "Daily verbs 1", "Daily verbs 2", "Hif'il and nif'al verbs", "Hitpa'el verbs", "Colours and feelings"],
   lessons:["connect-3", "nuance-1", "nuance-2", "linking-1", "linking-2", "pres2-2", "pres2-4", "pres2-6", "pres2-8", "past2-2", "past2-4", "past2-5", "past2-7"]},
  {xp:10000, name:"Crown", topic:"Handle daily life",
   goal:"Talk about your apartment, family, possessions and health.",
   tiers:["Me, you, with, for", "Family", "Your apartment", "Rent and clothes", "Where things are", "Body and feeling sick", "Daily verbs 3"],
   lessons:["pron-3", "nouns-2", "relative-1", "relative-2", "relative-3", "relative-5", "linking-3", "more-1", "past2-6", "past2-8", "fut2-7", "fut2-10"]},
  {xp:15000, name:"Beacon", topic:"Read and speak naturally",
   goal:"Switch between everyday slang and formal Hebrew.",
   tiers:["Street talk 1", "Street talk 2", "Talking tools 1: fillers", "Weather, time and less", "Months 1", "Months 2, myself, each other"],
   lessons:["reading-1", "reading-2", "fut2-2", "fut2-5", "fut2-8", "fut2-11", "pual-1", "hofal-1"]},
].map((step,i)=>({...step,level:i+1}))
export const goals=path.map(s=>s.xp)
export const topics=path.map(s=>s.topic)
export const levelAt=xp=>goals.filter(n=>xp>=n).length
export const tenses=xp=>['Present','Past','Future'].slice(0,levelAt(xp))
const past=new Set('sa-me-akh.happy et-mol.yesterday kvar.already af-e-khad.nobody kha-val-al-ha-zman.amazing kmo.like ba-sof.in kho-desh.month dav-ka.actually sakh-ha-kol.all al-ha-pa-nim.awful she-a-var.last be-ats-mi.by me-u-le.excellent a-rokh.long nu.come'.split(' '))
const future=new Set('ma-khar.tomorrow nir-e.we-ll be-se-der.ok'.split(' '))
export function prepare(cards){

 for(const c of cards){
   c.level=path.find(s=>s.tiers.includes(c.tier)).level
   if(c.id==='makh-lit.decide'||c.id==='ko-tev.write')c.level=1
   c.level=Math.max(c.level,past.has(c.id)?2:future.has(c.id)?3:1)
   if(c.forms){
     const box=document.createElement('div')
     box.innerHTML=c.table
     c.present=[...box.querySelectorAll('.forms:first-child .he')].map(n=>n.textContent)
   }
 }
}
export function lessonsAt(lessons,xp){
 const level=levelAt(xp)
 const byId=new Map(lessons.map(l=>[l.id,l]))
 return path.slice(0,level).flatMap(step=>step.lessons.map(id=>({...byId.get(id),level:step.level}))).map(l=>({...l,
   blocks:l.blocks.filter(b=>!(level<3&&/\bfuture\b/i.test(b)||level<2&&/\bpast\b/i.test(b)))
 }))
}

export function wordSets(cards){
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

// XP pays for construction. Reading and recall control the playable curriculum.
export const requiredSets=5
export const coreLessons=step=>step.lessons.slice(0,3)
export function checkpoint(step,state,sets,locked){
 const next=path[step.level]
 const groups=sets.filter(g=>g.level===step.level)
 const done=groups.filter(g=>g.words.every(locked)).length
 const pending=coreLessons(step).filter(id=>!state.read?.[id])
 const intro=next&&next.level<=3?next.lessons[0]:null
 const ready=!!next&&state.xp>=next.xp&&done>=requiredSets&&!pending.length
 const preview=ready&&intro&&!state.read?.[intro]?intro:null
 return {done,pending,preview,passed:ready&&!preview}
}
export function curriculum(state,sets,locked){
 for(const step of path){
   if(state.xp<path[step.level]?.xp||!checkpoint(step,state,sets,locked).passed)return step.level
 }
 return path.length
}
