// Units represent demonstrated breadth, not the number of taps. Never add two
// stages for one word, or two attempts at the same exercise.
export const stages=[[0,'Unseen'],[10,'Familiar'],[25,'Understood'],[50,'Recalled'],[70,'Applied'],[85,'Retained'],[100,'Internalized']]
export const anchors=[0,300,800,1500,2500,4000,6000,9000,13000]
const day=86400000
export function scale(units){
 const i=anchors.findIndex(v=>v>units)
 if(i<0)return 2400
 return 800+200*(i-1+(units-anchors[i-1])/(anchors[i]-anchors[i-1]))
}
const sum=map=>Object.values(map).reduce((n,v)=>n+v,0)
export function evidence(state){
 const m=state.mastery
 const vocabulary=sum(m.Vocabulary)/100
 const units={Vocabulary:vocabulary}
 for(const k of ['Listening','Grammar','Reading','Writing','Speaking'])units[k]=sum(m[k])
 // A small amount of standalone practice counts immediately. Beyond that,
 // skills grow alongside breadth, so one activity can't carry the curriculum.
 const limit=vocabulary+10
 const production=Math.min(limit,units.Writing+units.Speaking)
 const total=.4*vocabulary+.2*Math.min(limit,units.Listening)+.15*Math.min(limit,units.Grammar)+.15*production+.1*Math.min(limit,units.Reading)
 return {units,total}
}
export function masteryLabel(state,id){
 const value=state.mastery?.Vocabulary[id]||0
 return stages.find(([p])=>p===value)[1]+' · '+value+'%'
}
function raise(map,key,value){
 if(value>(map[key]||0))map[key]=value
}
function record(m,type,id,gap=0,depth=1){
 if(id==null||id==='')return
 const grade={meaning:10,flip:10,match:10,hunt:25,context:25,produce:gap>=30?100:gap>=7?85:50,transfer:70,write:70}[type]
 if(grade)raise(m.Vocabulary,id,grade)
 switch(type){
   case 'context':case 'hunt':raise(m.Reading,'clue/'+id,1);break
   case 'story':raise(m.Reading,'story/'+id,3);break
   case 'listen':raise(m.Listening,'clip/'+id,[0,2,6,10][Math.min(3,depth)]);break
   case 'dictation':raise(m.Listening,'gap/'+id,2);break
   case 'grammar':case 'verb':case 'gender':case 'roots':raise(m.Grammar,type+'/'+id,type==='grammar'?3:1);break
   case 'build':raise(m.Writing,'build/'+id,0.5);break
   case 'write':raise(m.Writing,'write/'+id,3);break
   case 'chat':raise(m.Writing,'chat/'+id,3);break
   case 'speak':raise(m.Speaking,'speak/'+id,2);break
 }
}
const rounded=n=>Math.round(n*100)/100
export const peak=s=>s.peakElo??800
export const floor=s=>Math.max(750,rounded(peak(s)-50))
export const overall=s=>s.elo??800
export const protectedScore=s=>overall(s)<=floor(s)
function score(s){
 const {units,total}=evidence(s)
 s.peakElo=Math.max(peak(s),rounded(scale(total)))
 s.elo=Math.max(floor(s),rounded(s.peakElo-sum(s.mastery.lapses)))
 for(const [name,n] of Object.entries(units)){
   const r=s.ratings[name]
   if(!r&&!n)continue
   const row=s.ratings[name]??={n:0,won:0}
   const value=rounded(scale(n))
   row.delta=rounded(value-(row.score??800))
   row.score=value
   row.peak=value
 }
}
export function initElo(s,cards=[],locked=()=>false){
 if(s.mastery)return
 if(s.peakElo!=null)s.preMasteryRating={peak:s.peakElo,elo:s.elo}
 s.mastery={Vocabulary:{},Reading:{},Listening:{},Writing:{},Speaking:{},Grammar:{},lapses:{}}
 s.ratings??={}
 const m=s.mastery
 // Legacy generic reviews don't distinguish context guesses from multiple choice.
 for(const c of cards){
   const id=c.id
   if(s.reviews?.[id]?.reps)record(m,'meaning',id)
   if(s.sentences?.[id]?.reps)record(m,'transfer',id)
   if(s.production?.[id]?.reps||locked(c))record(m,'produce',id,s.retained?.[id]?.gap||0)
 }
 for(const [field,type] of Object.entries({storyMemory:'story',listening:'listen',speaking:'speak',dictation:'dictation',roots:'roots',extraReviews:'flip'})){
   for(const [id,r] of Object.entries(s[field]||{}))if(r.reps)record(m,type,type==='flip'?'extra/'+id:id,0,r.reps)
 }
 s.peakElo=s.elo=800
 score(s)
 for(const r of Object.values(s.ratings))r.delta=0
}
export function progress(s,type,id,right,now,depth){
 const m=s.mastery
 const prior=m.Vocabulary[id]||0
 if(id==null||id==='')return false
 if(type==='produce'){
   s.retained??={}
   const row=s.retained[id]??={}
   if(right){
     if(row.last!=null)row.gap=Math.max(row.gap||0,Math.floor((now-row.last)/day))
     row.last=now
   }else{delete row.last;delete row.gap}
 }
 const key=type+'/'+id
 if(right){
   record(m,type,id,s.retained?.[id]?.gap||0,depth)
   delete m.lapses[key]
 }else if(!m.lapses[key]&&!protectedScore(s)){
   // Only a previously demonstrated skill can lapse. Losses at the floor
   // are ignored, and fixing a lapse can never raise the high-water mark.
   const demonstrated=({meaning:10,flip:10,match:10,produce:50,transfer:70,write:70,hunt:25,context:25})[type]
   const learned=demonstrated?prior>=demonstrated:
     m.Grammar[key]||m.Reading[key]||m.Writing[key]||m.Speaking[key]||
     (type==='listen'&&m.Listening['clip/'+id])||(type==='dictation'&&m.Listening['gap/'+id])
   if(learned)m.lapses[key]=Math.min(rounded(overall(s)-floor(s)),type==='produce'?.5:.15)
 }
 score(s)
 return m.Vocabulary[id]>prior
}
