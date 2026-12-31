// Separate practice records keep dictionary imports out of core Temple checkpoints.
import {attempt} from './journey.js'
import {review} from './review.js'
const parts={noun:'Noun',adj:'Adjective',adv:'Adverb',intj:'Interjection',prep:'Preposition'}
const genders={m:'masculine',f:'feminine',mf:'masculine or feminine'}
export function installExtra(words,dictionary){
 for(const v of words){
   v.parts=[parts[v.pos],genders[v.g],v.pl?'Plural · '+v.pl:'','Extra vocabulary · L'+v.level].filter(Boolean).join(' · ')
   dictionary[v.key]??=v
   const pointed=v.p.replace(/[^א-ת]/g,'')
   if(pointed!==v.key)dictionary[pointed]??=v
 }
}
export function extraSource(v,el){
 const link=el('a','Wiktionary contributors · CC BY-SA 4.0 ↗','link')
 link.href='https://en.wiktionary.org/wiki/'+encodeURIComponent(v.key)+'#Hebrew'
 link.target='_blank';link.rel='noopener'
 return link
}
export function extraMenu({words,state,activeLevel,screen,page,el,btn,lookup,start}){
 const stats=state.extraReviews??={}
 const eligible=words.filter(w=>w.level<=activeLevel())
 const due=eligible.filter(w=>stats[w.key]?.due<=Date.now()).sort((a,b)=>stats[a.key].due-stats[b.key].due)
 const fresh=eligible.filter(w=>!stats[w.key])
 const round=[...due,...fresh].slice(0,5)
 screen('Extra vocabulary',eligible.length+' of '+words.length.toLocaleString('en-US')+' available')
 page.append(btn('← Learn',()=>start('sets'),'link'),
   el('p',due.length+' due · '+fresh.length+' new · '+(eligible.length-fresh.length-due.length)+' resting'),
   el('p','Try five words at a time. Reviews come first. These optional rounds leave your core sets unchanged.'))
 if(round.length)page.append(btn('Practice '+round.length+' words',()=>start('extraRound',round),'action'))
 else page.append(el('p','Caught up for now. Come back when your next review is due.'))
 page.append(el('h3','Browse by level'))
 for(let level=1;level<=activeLevel();level++){
   const entries=eligible.filter(w=>w.level===level)
   const panel=el('details','','panel')
   panel.append(el('summary','Level '+level+' · '+entries.length+' words'))
   const more=btn('Show more',append,'link')
   let i=0
   function append(){
     more.remove()
     for(const v of entries.slice(i,i+20)){
       panel.append(btn(v.p+' · '+v.e,()=>lookup(v.p,null,v),'list word-link'))
       i++
     }
     if(i<entries.length)panel.append(more)
   }
   panel.ontoggle=()=>{if(panel.open&&!i)append()}
   page.append(panel)
 }
 const credit=el('a','Sources · CC BY-SA 4.0','link')
 credit.href='extra-license.txt';credit.target='_blank';credit.rel='noopener'
 page.append(credit,el('small','Adapted definitions and forms from English Wiktionary via Kaikki. An accent marks stress in imported readings. Some words have other meanings.'))
}
export function extraCard({slide,hero,prompt,controls,el,btn,lookup,state,award,item}){
 const {word:v,n,total}=item
 const previous=state.extraReviews[v.key]
 const reverse=previous?.reps>0
 const id='extra/'+v.key
 let peek=false
 hero.append(el('div',(previous?'Review':'New word')+' · '+n+' / '+total,'label'),prompt)
 const face=btn(v.p,()=>{peek=true;lookup(v.p,null,v)},'token')
 face.lang='he'
 const heading=el('h2')
 heading.append(reverse?v.e:face)
 prompt.append(heading)
 const reveal=btn(reverse?'Reveal Hebrew':'Reveal meaning',()=>{
   const row=el('div','','row')
   const assisted=peek
   function answer(right){
     const success=right&&!assisted
     const result=review(previous,success,Date.now())
     if(!assisted)attempt(state,reverse?'produce':'flip',right,v.level,id)
     state.extraReviews[v.key]=result
     slide.leave()
     award()
     row.replaceWith(el('b',success?'Review in '+result.days+(result.days===1?' day':' days'):'Review in a minute'))
   }
   row.append(btn('Again',()=>answer(false)),btn(assisted?'With help':'I knew it',()=>answer(true),'tile primary'))
   controls.replaceChildren(reverse?face:el('h3',v.e),el('small',v.parts),row,extraSource(v,el))
 },'action')
 controls.append(el('h3',reverse?'Say it in Hebrew':'What does this mean?'),reveal)
}
