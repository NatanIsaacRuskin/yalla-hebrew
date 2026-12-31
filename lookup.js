// Keep lookup separate from scoring. Answer buttons and editable fields own their taps.
const letters=/([א-ת][א-ת֑-ׇ]*)/g
const skip='button,a,textarea,input,select,script,style,summary,.token,.forms,.rt,[contenteditable=true]'
export function enableWords(roots,lookup){
 function wrap(n){
   const parent=n.parentElement
   if(!parent||!/[א-ת]/.test(n.data)||parent.closest(skip))return
   const parts=n.data.split(letters)
   n.replaceWith(...parts.map((s,i)=>{
     if(!(i%2))return s
     const b=document.createElement('button')
     b.type='button';b.className='token';b.lang='he';b.textContent=s
     b.onclick=e=>{
       e.stopPropagation()
       lookup(s,{title:(b.closest('.passage,.details,.lyric')||parent).textContent})
     }
     return b
   }))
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
 ביפו:{e:'in Jaffa',t:'be-ya-FO',parts:'ב־ (in) + יפו (Jaffa)'},
 יפו:{e:'Jaffa',t:'ya-FO'},
 הבית:{e:'the house, the home',t:'ha-BA-yit',parts:'ה־ (the) + בית (house)',base:'בית'},
 ואני:{e:'and I',t:'va-a-NI',parts:'ו־ (and) + אני (I)',base:'אני'},
 אליו:{e:'to him, to it',t:'e-LAV',parts:'אל (toward) + masculine singular suffix'}
}
const prefix={ו:'and',ה:'the',ב:'in',ל:'to',מ:'from',ש:'that',כ:'like'}
export function resolveWord(key,index,dictionary,glossary,hint){
 const word=extra[key]||hint||dictionary[key]||(glossary[key]?{e:glossary[key]}:null)
 const card=index.get(word?.base||key)||index.get(word?.p?.replace(/[^א-ת]/g,''))
 if(card||word?.base)return {card,word}
 const base=key.slice(1)
 if(prefix[key[0]]&&base.length>1){
   const c=index.get(base)
   const meaning=c?.en||dictionary[base]?.e||glossary[base]
   if(meaning)return {card:c,word:word||{e:prefix[key[0]]+' '+meaning,parts:key[0]+'־ ('+prefix[key[0]]+') + '+base}}
 }
 return {word}
}
