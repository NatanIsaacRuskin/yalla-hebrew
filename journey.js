const quests=[['Get 10 right',10],['Solve 2 reading clues',2],['Recall 3 different words',3]]
const day=86400000
const date=now=>new Date(now).toLocaleDateString('en-CA')
function daily(s,now){
 if(s.quest?.date!==date(now))s.quest={date:date(now),values:[0,0,0],ids:[]}
 return s.quest
}
function celebrate(text){
 if(typeof document==='undefined')return
 let popup=document.getElementById('milestone')
 if(!popup){
   popup=document.createElement('div')
   popup.id='milestone'
   popup.setAttribute('role','status')
   document.body.append(popup)
 }
 popup.textContent=text
 popup.hidden=false
 clearTimeout(popup.timer)
 popup.timer=setTimeout(()=>popup.hidden=true,2300)
}
export function attempt(s,type,right,level,id,now=Date.now(),depth=1){
 if(type==='produce'&&id){
   s.retained??={}
   const row=s.retained[id]??={}
   if(right){
     if(row.last!=null)row.gap=Math.max(row.gap||0,Math.floor((now-row.last)/day))
     row.last=now
   }else{delete row.last;delete row.gap}
 }
 if(!right)return
 const q=daily(s,now)
 const prior=q.values.slice()
 q.values[0]++
 if(['hunt','context','story'].includes(type))q.values[1]++
 if(type==='produce'&&id&&!q.ids.includes(id)){
   q.ids.push(id)
   q.values[2]++
 }
 const just=quests.findIndex(([,n],i)=>prior[i]<n&&q.values[i]>=n)
 if(just!==-1){
   const all=quests.every(([,n],i)=>q.values[i]>=n)
   if(all)s.questDays=(s.questDays||0)+1
   celebrate(all?'✦ All three quests complete':'✦ '+quests[just][0]+' · Complete')
 }
}
export function memory(s,cards){
 const ids=new Set(cards.map(c=>c.id))
 const active=table=>Object.keys(table||{}).filter(id=>ids.has(id)&&table[id].reps>0)
 const produced=active(s.production)
 const recognized=new Set([...active(s.reviews),...active(s.inference)])
 const at=n=>produced.filter(id=>s.retained?.[id]?.gap>=n)
 const applied=produced.filter(id=>recognized.has(id))
 const due=Object.keys(s.production||{}).filter(id=>ids.has(id)&&s.production[id].due<=Date.now())
   .sort((a,b)=>s.production[a].due-s.production[b].due)
 return [['Recognized',[...recognized]],['Recalled in Hebrew',produced],['Usable in both directions',applied],
   ['Recalled after 7+ days',at(7)],['Recalled after 30+ days',at(30)],['Recall due now',due],
   ['Inferred from context',active(s.inference)],['Used in sentences',active(s.sentences)],
   ['Written by ear',active(s.dictation)],['Conjugated',active(s.conjugation)]]
   .map(([title,list])=>[title,list.length,list])
}
export function questsPanel(state,el){
 const q=daily(state,Date.now())
 const box=el('section','','goals quests')
 box.append(el('b','Today’s quests'),el('small',(state.questDays||0)+' days completed'))
 quests.forEach(([label,n],i)=>{
   const value=Math.min(n,q.values[i])
   const row=el('div')
   row.append(el('span',label),el('b',value===n?'✓':value+' / '+n))
   const meter=el('progress')
   meter.max=n;meter.value=value;meter.setAttribute('aria-label',label)
   box.append(row,meter)
 })
 return box
}
export function journey({state,cards,openWord,page,el,btn,start,screen}){
 screen('My vocabulary','Progress')
 page.append(btn('← Temple',()=>start('temple'),'link'))
 const list=el('section','','goals memory')
 const steps=el('div','','retention-strip')
 for(const [days,title] of [[1,'1 day'],[7,'7 days'],[30,'30 days']]){
   const count=cards.filter(c=>state.production?.[c.id]?.reps&&state.retained?.[c.id]?.gap>=days).length
   const tile=el('div')
   tile.append(el('b',String(count)),el('small',title))
   steps.append(tile)
 }
 list.append(el('h3','What stuck?'),steps,el('small','Words you recalled after at least this long between attempts. A miss restarts that word’s clock.'),el('h3','Core vocabulary'))
 const index=new Map(cards.map(c=>[c.id,c]))
 for(const [label,value,ids] of memory(state,cards)){
   const panel=el('details')
   const row=el('summary')
   row.append(el('span',label),el('b',String(value)))
   panel.append(row)
   let i=0
   const more=btn('Show more',append,'link')
   function append(){
     more.remove()
     if(!value)panel.append(el('small','No words here yet. Keep practicing in the feed.'))
     for(const id of ids.slice(i,i+12)){
       const c=index.get(id)
       panel.append(btn(c.he+' · '+c.en,()=>openWord(c),'list word-link'))
       i++
     }
     if(i<value)panel.append(more)
   }
   panel.ontoggle=()=>{if(panel.open&&panel.childElementCount===1)append()}
   list.append(panel)
 }
 list.append(el('small','Open a word to see when each skill is due for review.'),btn('Review due words',()=>start('due'),'action'))
 page.append(list)
}
