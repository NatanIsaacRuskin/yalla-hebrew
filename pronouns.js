// The deck stores I, he, she, they. Use the inflected stems, never the infinitive.
const subjects=[
 ['I (m)','אֲנִי'],['I (f)','אֲנִי'],['You (m)','אַתָּה'],['You (f)','אַתְּ'],
 ['He','הוּא'],['She','הִיא'],['We (m / mixed)','אֲנַחְנוּ'],['We (f)','אֲנַחְנוּ'],
 ['You all (m / mixed)','אַתֶּם'],['You all (f)','אַתֶּן'],['They (m / mixed)','הֵם'],['They (f)','הֵן']
]
export function paradigm(c){
 if(c.persons)return [
   [0,1,0,1,0,1,2,3,2,3,2,3],
   [0,0,1,2,3,4,5,5,6,7,8,8],
   [0,0,1,2,3,1,4,4,5,5,6,6]
 ].map((indices,i)=>indices.map(j=>c.persons[i][j]))
 const [,past,future]=c.forms
 const pair=h=>{const tr=c.formSounds.get(h);return [h,/[A-Z]/.test(tr)?tr:tr.toUpperCase()]}
 const [i,he,she,they]=past.map(pair)
 const [will,willHe,willShe,willThey]=future.map(pair)
 const stem=i[0].replace(/ת[ִּ]+י$/u,'')
 const sound=i[1].slice(0,-3)
 const suffix=stem.endsWith('ְ')?'ּ':''
 const gave=i[0]==='נָתַתִּי'
 const youM=[stem+'תָ'+suffix,sound+'-ta']
 const youF=[stem.replace(/([חע])ְ$/,'$1')+'תְ'+(/[חע]ְ$/.test(stem)?'':suffix),sound+'T']
 const we=[gave?'נָתַנּוּ':stem.endsWith('נְ')?stem.slice(0,-2)+'נּוּ':stem+'נוּ',gave?'na-TA-nu':sound.replace(/N$/,'')+'-nu']
 // Everyday spoken pronunciation keeps the singular stem in the plural.
 function plural(f){
   const ending=f?'ן':'ם'
   return [stem+'תֶ'+suffix+ending,sound.toLowerCase()+(f?'-TEN':'-TEM')]
 }
 const prefix=(pair,letter,latin)=>[letter+pair[0].slice(1),latin+pair[1].slice(1)]
 const willWe=prefix(willHe,'נ','n')
 const willYou=prefix(willThey,'תּ','t')
 const willYouF=[willYou[0].replace(/וּ$/, 'ִי'),willYou[1].replace(/U$/,'I').replace(/u$/,'i')]
 return [
   [0,1,0,1,0,1,2,3,2,3,2,3].map(n=>pair(c.present[n])),
   [i,i,youM,youF,he,she,we,we,plural(false),plural(true),they,they],
   [will,will,willShe,willYouF,willHe,willShe,willWe,willWe,willYou,willYou,willThey,willThey]
 ]
}
export function showPronouns(forms,c,el){
 const rows=paradigm(c)
 const groups=[...forms.querySelectorAll('.forms')].filter(row=>row.querySelector('.flabel').textContent.includes('tense'))
 if(groups.length!==3)return
 for(let t=0;t<3;t++){
   const panel=el('details','','persons')
   const label=groups[t].querySelector('.flabel').textContent
   panel.append(el('summary',label,'flabel'))
   panel.open=t===0
   subjects.forEach(([name,pronoun],j)=>{
     const line=el('div','','person')
     const [word,tr]=rows[t][j]
     const text=el('span',pronoun+' '+word,'he')
     text.dir='rtl'
     text.lang='he'
     line.append(el('small',name),text,el('span',tr,'tr'))
     panel.append(line)
   })
   groups[t].replaceWith(panel)
 }
 forms.querySelector('.forms')?.remove() // Infinitive already heads the card.
}

// Reference cards expand the lookup index without changing course IDs or progress.
const forgive={
 id:'reference/forgive',key:'לסלוח',reference:true,he:'לִסְלוֹחַ',tr:'lis-LO-akh',
 en:'to forgive',gender:'',root:'ס-ל-ח forgive',binyan:'Pa’al',
 sentence:['סְלַח לִי, אַתָּה יוֹדֵעַ מָה הַשָּׁעָה?','SLAKH li, a-TA yo-DE-a ma ha-sha-A?','Excuse me, do you know what time it is?'],
 commands:[
  ['סְלַח','SLAKH','one man'],['סִלְחִי','sil-KHI','one woman'],['סִלְחוּ','sil-KHU','a group']
 ],
 persons:[
  [['סוֹלֵחַ','so-LE-akh'],['סוֹלַחַת','so-LA-khat'],['סוֹלְחִים','sol-KHIM'],['סוֹלְחוֹת','sol-KHOT']],
  [['סָלַחְתִּי','sa-LAKH-ti'],['סָלַחְתָּ','sa-LAKH-ta'],['סָלַחְתְּ','sa-LAKHT'],['סָלַח','sa-LAKH'],['סָלְחָה','sal-KHA'],['סָלַחְנוּ','sa-LAKH-nu'],['סָלַחְתֶּם','sa-LAKH-tem'],['סָלַחְתֶּן','sa-LAKH-ten'],['סָלְחוּ','sal-KHU']],
  [['אֶסְלַח','es-LAKH'],['תִּסְלַח','tis-LAKH'],['תִּסְלְחִי','tis-le-KHI'],['יִסְלַח','yis-LAKH'],['נִסְלַח','nis-LAKH'],['תִּסְלְחוּ','tis-le-KHU'],['יִסְלְחוּ','yis-le-KHU']]
 ],
 forms:true,
 table:['Present','Past','Future'].map(t=>'<div class="forms"><span class="flabel">'+t+' tense</span></div>').join('')
}
export const references=[forgive]
export function installReferences(index,dictionary){
 for(const c of references){
   for(const [p,t] of [[c.he,c.tr],...c.persons.flat()]){
     const key=p.replace(/[^א-ת]/g,'')
     index.set(key,c)
     dictionary[key]??={p,t,e:c.en}
   }
   for(const [p,t,who] of c.commands){
     const key=p.replace(/[^א-ת]/g,'')
     index.set(key,c)
     dictionary[key]={p,t,e:'forgive',parts:'Command to '+who+'. Add לִי (me) to say “excuse me.”'}
   }
 }
}
