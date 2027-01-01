// Only the metadata index is read while browsing. Audio stays on this device.
export async function library(action,id,track){
 // WebKit can reject File objects in IndexedDB. Decode only the selected song.
 const bytes=action==='save'?await track.file.arrayBuffer():null
 const db=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('yalla-songs',1)
   req.onupgradeneeded=()=>{
     req.result.createObjectStore('catalog')
     req.result.createObjectStore('audio')
   }
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>resolve(req.result)
 })
 try{
   return await new Promise((resolve,reject)=>{
     const tx=db.transaction(['catalog','audio'],action==='list'||action==='file'?'readonly':'readwrite')
     const catalog=tx.objectStore('catalog'),audio=tx.objectStore('audio')
     let result
     tx.oncomplete=()=>{
       const data=result?.result
       resolve(action==='file'&&data?new Blob([data.bytes],{type:data.type}):data)
     }
     tx.onabort=()=>reject(tx.error)
     if(action==='list')result=catalog.getAll()
     else if(action==='file')result=audio.get(id)
     else if(action==='remove'){catalog.delete(id);audio.delete(id)}
     else if(action==='save'){
       const {file,...info}=track
       catalog.put(info,id)
       audio.put({bytes,type:file.type},id)
     }
   })
 }finally{db.close()}
}

export function coverage(cues,familiar){
 const words=new Set(cues.flatMap(c=>c.he.normalize('NFD').replace(/[֑-ׇ]/g,'').match(/[א-ת]+/g)||[]))
 if(!words.size)return 'No Hebrew detected'
 const known=[...words].filter(familiar).length
 return known+' of '+words.size+' familiar · '+(known/words.size>=.8?'Easy':known/words.size>=.5?'Stretch':'Challenge')
}

// Text-only lookup. No filename, audio, progress or credentials are sent.
export async function lyricsFor({id,title,artist},duration,signal){
 const params=new URLSearchParams({track_name:title})
 if(artist)params.set('artist_name',artist)
 const path=id?'get/'+Number(id):'search?'+params
 const response=await fetch('https://lrclib.net/api/'+path,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(response.status===429)throw Error('Too many searches. Try again later.')
 if(!response.ok)throw Error('Lyrics unavailable. Try a timed file or transcription.')
 const data=await response.json()
 return (id?[data]:data).filter(r=>r&&r.syncedLyrics&&/[א-ת]/.test(r.syncedLyrics)&&
   Math.abs(r.duration-duration)<=3&&(!id||r.id===id)).sort((a,b)=>Math.abs(a.duration-duration)-Math.abs(b.duration-duration))
}

// LRCLIB search summaries only. No lyrics or audio in the release.
export const suggestions=[
 [14128970, "אבא יקר", "ישי ריבו", 169],
 [14128953, "תוכו רצוף אהבה", "ישי ריבו", 200],
 [14128964, "אהלן וסהלן", "ישי ריבו", 184],
 [42057005, "חברות שלך", "עומר אדם", 206],
 [42044323, "נמס ממך", "עומר אדם", 233],
 [29590062, "שני משוגעים", "עומר אדם", 171],
 [31901603, "אמא אם הייתי", "חנן בן ארי", 273],
 [36404193, "החיים שלנו תותים", "חנן בן ארי", 170],
 [36421265, "ניגון הנשמות", "חנן בן ארי", 206],
 [14759830, "דברים הולכים להשתנות", "טונה", 325],
 [14759879, "בון וויאג'", "טונה", 346],
 [14759790, "מטאור בסלואו מושן", "טונה", 238],
 [26193591, "את חסרה לי", "עדן חסון", 169],
 [38257839, "צוחקת ובוכה", "עדן חסון", 189],
 [29346736, "איתך", "עדן חסון", 163],
 [32972721, "מגיבור לאויב", "נועה קירל", 220],
 [28327470, "עיר לבנה", "אריק איינשטיין", 156],
 [21052588, "אני ואתה", "אריק איינשטיין", 207],
 [21044415, "היה לנו טוב נהיה לנו רע", "אריק איינשטיין", 161],
 [16857751, "עוד יום", "אודיה", 166],
 [17039851, "אסטרולוגים רבנים", "אודיה", 158],
 [16866472, "את לא יודעת כמה שאני אוהב אותך", "אודיה", 202],
].map(([id,title,artist,duration])=>({id,title,artist,duration}))
