// Keep independent evidence for each skill without changing existing word IDs.
const buckets={context:'inference',produce:'production',transfer:'sentences',dictation:'dictation',
 verb:'conjugation',roots:'roots',gender:'genderChecks',build:'building'}
export function skillStore(state,mode){
 return state[buckets[mode]||'reviews']??={}
}
export function followUp(source,word,enabled,pools,track,now){
 const order={
   context:['transfer','dictation','produce'],
   meaning:['context','produce','verb'],flip:['context','produce','verb'],
   produce:['verb','dictation','transfer'],verb:['transfer','produce'],
   transfer:['dictation','produce'],dictation:['produce','transfer']
 }[source]||[]
 const options=order.filter(t=>enabled(t)&&pools[t]?.includes(word)&&!(track(t)[word.id]?.due>now))
 // Repair a previous miss before stretching into a new modality.
 const rank=t=>track(t)[word.id]?.due??Infinity
 return options.sort((a,b)=>rank(a)-rank(b))[0]
}
export function rankContext(items,known,seen,history,focus,now){
 return items.map(item=>{
   const other=item.text.replace(item.target,'').replace(/[֑-ׇ]/g,'')
   const words=new Set(other.match(/[א-ת]+/g)||[])
   const unknown=[...words].filter(w=>!known(w)).length
   // Minimize new supporting words. Prefer one novel target, not a whole new sentence.
   const score=unknown+3*unknown/Math.max(1,words.size)+(seen(item.id)?2:0)
     +(history[item.id]?.due>now?12:0)-(focus.has(item.id)?3:0)
   return {item,score}
 }).sort((a,b)=>a.score-b.score).map(r=>r.item)
}

export function memoryStage(state,id){
 const row=state.production?.[id]
 if(!row?.reps)return row?'Needs recall practice':'Not recalled yet'
 const gap=state.retained?.[id]?.gap||0
 return gap>=30?'Recalled after a month':gap>=7?'Recalled after a week':gap>=1?'Recalled on a later day':'Recalled in practice'
}
export function skillSummary(state,id,now=Date.now()){
 return [['reviews','Meaning'],['inference','Context'],['production','Recall'],['sentences','Sentence gaps'],
   ['dictation','Dictation'],['conjugation','Conjugation'],['genderChecks','Gender'],['building','Word order']]
   .flatMap(([key,name])=>{
     const skill=state[key]?.[id]
     if(!skill)return []
     const days=Math.ceil((skill.due-now)/86400000)
     const label=days<=0?'Due now':!skill.reps?'Retry soon':days===1?'Within a day':'In '+days+' days'
     return [[name,label]]
   })
}
