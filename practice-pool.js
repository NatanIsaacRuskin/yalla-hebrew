// A failed attempt alone isn't evidence that a learner can use the word.
export function studied(c,state,locked){
 return !!(locked(c)||state.recalls?.[c.id]||state.production[c.id]?.reps||
   state.reviews[c.id]?.reps||state.inference?.[c.id]?.reps||state.sentences[c.id]?.reps||state.dictation[c.id]?.reps)
}
export function closestTexts(items,text,known){
 const score=item=>{
   const words=new Set(text(item).replace(/[֑-ׇ]/g,'').match(/[א-ת]+/g))
   const hits=[...words].filter(known).length
   return hits?hits/words.size:0
 }
 const ranked=items.map(item=>({item,score:score(item)})).sort((a,b)=>b.score-a.score)
 if(!ranked[0]?.score)return items
 return ranked.filter(x=>x.score>0).slice(0,Math.max(4,Math.ceil(items.length/2))).map(x=>x.item)
}
