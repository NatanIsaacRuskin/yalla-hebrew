// Keep lookup separate from scoring. Answer buttons and editable fields own their taps.
const letters=/([א-ת][א-ת֑-ׇ]*)/g
const skip='button,a,textarea,input,select,script,style,summary,.token,.forms,.rt,[contenteditable=true]'
// Buttons are atomic bidi units. Give each complete Hebrew run a direction
// before splitting it into individual taps, including punctuation and spaces.
export function wordButtons(n,make){
 const split=text=>text.split(letters).map((part,i)=>i%2?make(part):part)
 if(n.parentElement.closest('[dir=rtl]'))return n.replaceWith(...split(n.data))
 n.replaceWith(...n.data.split(/([א-ת][א-ת֑-ׇ]*(?:[ ,־״׳]+[א-ת][א-ת֑-ׇ]*)*[?!.,]?)/gu).map((text,i)=>{
   if(!(i%2))return text
   const run=document.createElement('bdi')
   run.dir='rtl';run.lang='he'
   run.append(...split(text))
   return run
 }))
}
export function enableWords(roots,lookup){
 function wrap(n){
   const parent=n.parentElement
   if(!parent||!/[א-ת]/.test(n.data)||parent.closest(skip))return
   wordButtons(n,s=>{
     const b=document.createElement('button')
     b.type='button';b.className='token';b.lang='he';b.textContent=s
     b.onclick=e=>{
       e.stopPropagation()
       const song=b.closest('.songs .lyric')
       if(song)song.closest('.songs').querySelector('audio')?.pause()
       lookup(s,song?{song:true,title:'Song practice'}:{title:(b.closest('.passage,.details,.lyric')||parent).textContent})
     }
     return b
   })
 }
 function visit(node){
   if(!node.isConnected)return
   if(node.nodeType===3)return wrap(node)
   if(node.nodeType!==1||node.closest(skip))return
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
   const texts=[]
   while(walker.nextNode())texts.push(walker.currentNode)
   texts.forEach(wrap)
 }
 const observer=new MutationObserver(records=>{
   for(const r of records)for(const n of r.addedNodes)visit(n)
 })
 for(const root of roots)observer.observe(root,{childList:true,subtree:true})
}

const extra={
 משום:{p:'מִשּׁוּם',t:'mi-SHUM',e:'because of',parts:'מִשּׁוּם שֶׁ־ (because) introduces a reason. The שֶׁ־ attaches to the following word. In לֹא יָכוֹל (cannot), לֹא supplies the negative.'},
 כש:{p:'כְּשֶׁ',t:'kshe-',e:'when (in a statement)',parts:'Attaches to the next word. כְּשֶׁאֲנִי (when I). Use מָתַי (when) to ask a question.'},
 ולהעביד:{p:'וּלְהַעֲבִיד',t:'u-le-ha-a-VID',e:'and to make someone work',parts:'וּ (and) comes before the shva in לְהַעֲבִיד (to make someone work). In everyday speech you may hear ve-le-ha-a-VID.',root:'ע-ב-ד work · Hif’il'},

 המפתחות:{base:'מפתח',p:'הַמַּפְתְּחוֹת',e:'the keys',t:'ha-maf-te-KHOT',parts:'הַ (the) + מַפְתְּחוֹת (keys) · masculine plural with an ־וֹת ending'},
 מפתחות:{base:'מפתח',p:'מַפְתְּחוֹת',e:'keys',t:'maf-te-KHOT',parts:'Masculine plural · singular מַפְתֵּחַ (key)'},
 השולחן:{base:'שלחן',p:'הַשּׁוּלְחָן',e:'the table',t:'ha-shul-KHAN',parts:'הַ (the) + שׁוּלְחָן (table)'},
 שולחן:{base:'שלחן',p:'שׁוּלְחָן',e:'table',t:'shul-KHAN'},
 בסלון:{base:'סלון',p:'בַּסָּלוֹן',e:'in the living room',t:'ba-sa-LON',parts:'בַּ (in the) + סָלוֹן (living room)'},
 מצביעה:{p:'מַצְבִּיעָה',e:'points',t:'mats-bi-A',parts:"Feminine singular · Hif'il · לְהַצְבִּיעַ (to point or vote)",root:'צ-ב-ע · point with a finger',related:[['אֶצְבַּע','finger'],['הַצְבָּעָה','vote'],['מַצְבִּיעַ','points (m)']]},

 ביפו:{p:'בְּיָפוֹ',e:'in Jaffa',t:'be-ya-FO',parts:'ב־ (in) + יפו (Jaffa)'},
 יפו:{p:'יָפוֹ',e:'Jaffa',t:'ya-FO'},
 הבית:{p:'הַבַּיִת',e:'the house, the home',t:'ha-BA-yit',parts:'ה־ (the) + בית (house)',base:'בית'},
 ואני:{p:'וַאֲנִי',e:'and I',t:'va-a-NI',parts:'ו־ (and) + אני (I)',base:'אני'},
 אליו:{p:'אֵלָיו',e:'to him, to it',t:'e-LAV',parts:'אל (toward) + masculine singular suffix'}
}
const prefix={ו:'and',ה:'the',ב:'in',ל:'to',מ:'from',ש:'that',כ:'like'}
export function resolveWord(key,index,dictionary,glossary,hint){
 const word=extra[key]||hint||dictionary[key]||(glossary[key]?{e:glossary[key]}:null)
 const card=index.get(word?.base||key)||index.get(word?.p?.replace(/[^א-ת]/g,''))
 if(card||word?.base||word?.parts)return {card,word}
 const base=key.slice(1)
 if(prefix[key[0]]&&base.length>1){
   const c=index.get(base)
   const meaning=c?.en||dictionary[base]?.e||glossary[base]
   if(meaning)return {card:c,word:word||{e:prefix[key[0]]+' '+meaning,parts:key[0]+'־ ('+prefix[key[0]]+') + '+base}}
 }
 return {word}
}

// Live choices must still answer on a normal tap. A stationary hold inspects
// the word under the finger without firing the choice's click handler.
export function choiceLookup(root,lookup){
 let pending,held
 function cancel(){if(pending)clearTimeout(pending.timer);pending=null}
 root.addEventListener('pointerdown',e=>{
   cancel();if(held)delete held.dataset.inspecting
   held=null
   const choice=e.target.closest('button:is(.option,.branch,.tile.he,.pairs .tile,.tiles .tile)')
   if(!choice||!/[א-ת]/.test(choice.textContent))return
   const {clientX:x,clientY:y}=e
   const pos=document.caretPositionFromPoint?.(x,y)
   const range=pos?null:document.caretRangeFromPoint?.(x,y)
   const text=pos?.offsetNode||range?.startContainer
   const offset=pos?.offset??range?.startOffset
   let word=choice.textContent.match(/[א-ת][א-ת֑-ׇ]*/)?.[0]
   if(text?.nodeType===3&&choice.contains(text)){
     const part=[...text.data.matchAll(/[א-ת][א-ת֑-ׇ]*/g)].find(m=>m.index<=offset&&m.index+m[0].length>=offset)
     if(part)word=part[0]
   }
   pending={x,y,timer:setTimeout(()=>{
     if(!choice.isConnected)return
     held=choice;choice.dataset.inspecting=''
     lookup(word,{title:choice.textContent})
   },450)}
 })
 root.addEventListener('pointermove',e=>{
   if(pending&&Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>10)cancel()
 })
 for(const type of ['pointerup','pointercancel','scroll'])root.addEventListener(type,cancel,true)
 root.addEventListener('contextmenu',e=>{if(pending||held)e.preventDefault()})
 root.addEventListener('click',e=>{
   if(held?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();delete held.dataset.inspecting;held=null}
 },true)
}
