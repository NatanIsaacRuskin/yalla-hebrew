// Coordinates are percentages within one frame of the 3 × 2 photo sheet.
const apple=['תַּפּוּחַ','apple','ta-PU-akh','m.']
const table=['שׁוּלְחָן','table','shul-KHAN','m.']
const windowTag=['חַלּוֹן','window','kha-LON','m.']
const chair=['כִּיסֵּא','chair','ki-SE','m.']
const tree=['עֵץ','tree','ETS','m.']
const posts=[
 ['dana','House hunting with Dana','Tel Aviv · Apartment 01',[
 ['מַה יֵּשׁ עַל הַשּׁוּלְחָן?',"What’s on the table?", [20,34,'מְקָרֵר','fridge','me-ka-RER','m.'],[84,20,...windowTag],[72,69,...chair],[21,87,...table],[51,86,...apple]],
 ['יֵשׁ הַרְבֵּה אוֹר בַּסָּלוֹן.',"There’s a lot of light in the living room.",[23,58,'סַפָּה','sofa','sa-PA','f.'],[83,24,'מְנוֹרָה','lamp','me-no-RA','f.'],[55,67,...table],[35,89,'שָׁטִיחַ','rug','sha-TI-akh','m.']],
 ['הַמִּטָּה לְיַד הַחַלּוֹן.',"The bed is next to the window.",[79,29,...windowTag],[46,73,'מִטָּה','bed','mi-TA','f.'],[24,55,'כָּרִית','pillow','ka-RIT','f.']],
 ['אֵיפֹה הַמַּגֶּבֶת?',"Where’s the towel?",[40,29,'מַרְאָה','mirror','mar-A','f.'],[82,49,'מַגֶּבֶת','towel','ma-GE-vet','f.'],[42,78,'כִּיּוֹר','sink','ki-YOR','m.']],
 ['אֲנִי אוֹהֶבֶת אֶת הַמִּרְפֶּסֶת.',"I love the balcony.",[20,71,...chair],[51,67,...table],[79,29,'יָם','sea','YAM','m.']],
 ['אָז לִקְחַת אֶת הַדִּירָה?',"So, should I take the apartment?",[29,53,...apple],[69,74,'מַפְתְּחוֹת','keys','maf-te-KHOT','m. plural'],[76,28,'קָפֶה','coffee','ka-FE','m.']]
 ]],
 ['aviv','Aviv on the farm','From the orchard to Tel Aviv',[
 ['מַה גָּדֵל עַל הָעֵץ?',"What grows on the tree?",[38,48,...apple],[21,15,'עָלֶה','leaf','a-LE','m.'],[80,75,'שָׁמַיִם','sky','sha-MA-yim','m. plural']],
 ['הַסַּל כְּבָר מָלֵא.',"The basket is already full.",[37,69,'סַל','basket','SAL','m.'],[80,39,'סֻלָּם','ladder','su-LAM','m.'],[32,45,...apple]],
 ['אֲנִי בַּשּׁוּק.',"I’m at the market.",[28,57,'עַגְבָנִיּוֹת','tomatoes','ag-va-ni-YOT','f. plural'],[76,56,'מְלָפְפוֹנִים','cucumbers','me-la-fe-fo-NIM','m. plural']],
 ['מִיץ תַּפּוּחִים טָרִי!',"Fresh apple juice!",[32,54,'מִיץ','juice','MITS','m.'],[74,58,...apple],[46,87,...table]],
 ['אֲנִי חוֹזֵר הַבַּיְתָה.',"I’m heading home.",[54,52,'מַשָּׂאִית','truck','ma-sa-IT','f.'],[19,23,...tree],[51,84,'דֶּרֶךְ','road','DE-rekh','f.']],
 ['וְעוֹד תַּפּוּחַ אֶחָד לְדָנָה.',"And one more apple for Dana.",[48,38,...apple],[68,23,'יָד','hand','YAD','f.'],[45,85,'שַׂקִּית','bag','sa-KIT','f.']]
 ]]
]
export function photoPost(stream,ui,state,save,practice=false){
 const slide=document.createElement('article')
 slide.dataset.game='photos'
 slide.className='photo-post'
 slide.innerHTML='<div class="photo-head"><b></b><div><h3></h3><small></small></div><span></span></div><div class="frames"></div><div class="photo-dots"></div><div class="photo-caption" dir="rtl"></div><button class="photo-translate" aria-expanded="false"></button><small class="photo-help">Tap photo for tags · Swipe sideways</small>'
 const get=s=>slide.querySelector(s)
 const frames=get('.frames'),dots=get('.photo-dots')
 let pos=0
 function render(index){
   const [name,title,place,photos]=posts[index]
   get('h3').textContent=title
   get('.photo-head small').textContent=place
   get('b').textContent=name==='dana'?'D':'A'
   slide.dataset.author=name
   frames.replaceChildren()
   dots.replaceChildren()
   pos=0
   function update(i){
     pos=i
     const translation=get('.photo-translate')
     function reveal(show){
       translation.setAttribute('aria-expanded',show)
       translation.textContent=show?photos[i][1]:'Translate sentence'
       translation.setAttribute('aria-label',show?photos[i][1]+' Hide translation':'Translate sentence')
     }
     reveal(false)
     translation.onclick=()=>reveal(translation.getAttribute('aria-expanded')==='false')
     get('.photo-head span').textContent=(i+1)+' / '+photos.length
     get('.photo-caption').textContent=photos[i][0]
     Array.from(dots.children).forEach((dot,k)=>dot.setAttribute('aria-current',i===k))
   }
   photos.forEach(([caption,english,...tags],i)=>{
     const frame=document.createElement('div')
     frame.className='photo-frame'
     frame.style.backgroundImage='url('+name+'.webp)'
     frame.style.backgroundPosition=(i%3*50)+'% '+(i<3?0:100)+'%'
     const reveal=document.createElement('button')
     reveal.setAttribute('aria-label','Show Hebrew tags on photo '+(i+1))
     reveal.setAttribute('aria-pressed','false')
     reveal.onclick=()=>reveal.setAttribute('aria-pressed',frame.classList.toggle('tagged'))
     frame.append(reveal)
     for(const [x,y,word,e,t,gender] of tags){
       const tag=document.createElement('button')
       tag.className='token photo-tag'
       tag.lang='he'
       tag.dataset.formSound=t
       tag.textContent=word
       tag.style.left=x+'%'
       tag.style.top=y+'%'
       tag.onclick=()=>ui.lookup(word,{title:caption,story:1,photo:{name,i,x,y,t}},{e,t,parts:'Noun · '+gender})
       frame.append(tag)
     }
     frames.append(frame)
     const dot=document.createElement('button')
     dot.setAttribute('aria-label','Photo '+(i+1))
     dot.onclick=()=>frames.scrollLeft=i*frames.clientWidth
     dots.append(dot)
   })
   frames.scrollLeft=0
   frames.onscroll=()=>{
     const i=Math.round(frames.scrollLeft/frames.clientWidth)
     if(i!==pos&&photos[i])update(i)
   }
   update(0)
 }
 const index=practice?0:state.photoNext||0
 render(index)
 if(practice){
   const swap=document.createElement('button')
   swap.className='photo-swap'
   function change(i){
     swap.textContent='Next · '+posts[1-i][1]+' →'
     swap.onclick=()=>{render(1-i);change(1-i)}
   }
   change(0)
   slide.append(swap)
 }else slide.activate=()=>{
   slide.activate=null
   state.photoNext=(index+1)%posts.length
   state.photoLast=Date.now()
   save()
 }
 stream.append(slide)
 return slide
}
