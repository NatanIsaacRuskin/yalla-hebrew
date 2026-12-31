// Keep inference away from the player and the UI thread.
self.onmessage=async({data:samples})=>{
 try{
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   const model=await pipeline('automatic-speech-recognition','Xenova/whisper-base',{
     revision:'64da57285918e20ea79ea5c88eed7197933abaa8',dtype:'q8',device:'wasm'
   })
   postMessage({status:'Listening for Hebrew…'})
   const result=await model(samples,{language:'hebrew',task:'transcribe',return_timestamps:true,chunk_length_s:28,stride_length_s:4})
   const lines=result.chunks.flatMap(({timestamp:[start],text})=>{
     if(!Number.isFinite(start)||!text.trim())return []
     const seconds=Math.floor(start*100)/100
     return ['['+Math.floor(seconds/60)+':'+(seconds%60).toFixed(2).padStart(5,'0')+']'+text.trim()]
   })
   postMessage({lyrics:lines.join('\n')})
 }catch(e){
   console.error(e.message)
   postMessage({error:'Transcription failed. Check your connection and available memory, or try a shorter file.'})
 }
}
