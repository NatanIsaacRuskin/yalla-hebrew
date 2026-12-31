// SM-2 with binary grades. The original Word Bank owns locks and mnemonics.
export function review(previous, correct, now) {
  // Early successes reinforce a card without stretching its due date.
  if(correct&&previous?.reps>0&&previous.due>now)return previous
  const {ease=2.5,days=0,reps=0}=previous||{}
  const interval=correct?(reps===0?1:reps===1?3:Math.min(365,Math.round(days*ease))):0
  return {last:now,misses:(previous?.misses||0)+(correct?0:1),ease:Math.max(1.3,ease-(correct?0:.32)),days:interval,reps:correct?reps+1:0,
    due:now+(correct?interval*86400000:60000)}
}

export const pick=a=>a[Math.floor(Math.random()*a.length)]
export function shuffled(a){
  const copy=[...a]
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export function choose(pool,history,stars,progress,reviews){
  const now=Date.now()
  const weights=pool.map(c=>{
    const r=reviews[c.id]
    const locked=progress[c.id]?.lk||progress[c.id+'~inf']?.lk
    const late=r?Math.max(0,(now-r.due)/86400000):0
    let due=locked?1:3
    if(r)due=r.due>now ? .04/Math.max(1,r.days)
      : (r.reps?6:12)*(1+Math.min(3,late/Math.max(1,r.days)))
    return due*(stars[c.key]?3:1)*(history.slice(-Math.min(30,pool.length-1)).includes(c.id) ? .001 : 1)
  })
  let n=Math.random()*weights.reduce((a,b)=>a+b,0)
  return pool.find((c,i)=>(n-=weights[i])<0)||pool.at(-1)
}
