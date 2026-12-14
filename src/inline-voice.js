import {saveVoiceRecording} from './voice-store.js';
import {preferredAudioType} from './recorded-voice.js';

// Capture never waits for a network request. Completed audio is durable before
// the form can save its reference; navigation leaves it in the recovery archive.
export function createInlineVoice({button,note,status,context,onSaved,onError=()=>{}}){
 let recorder,stream,chunks=[],started=0,stopping=null,acquiring=false,timer;
 const tell=text=>{status.textContent=text;status.hidden=false;note.classList.add('voice-message-active')};note.addEventListener('focus',()=>{if(recorder?.state!=='recording'&&!acquiring&&!stopping){status.hidden=true;note.classList.remove('voice-message-active')}});
 const release=()=>{clearTimeout(timer);stream?.getTracks().forEach(track=>track.stop());stream=null};
 const paint=active=>{button.classList.toggle('listening',active);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',active?'Stop voice recording':'Record voice note');button.textContent=active?'■':'●'};
 async function stop(){if(stopping)return stopping;if(recorder?.state!=='recording')return;stopping=new Promise(resolve=>{recorder.onstop=async()=>{release();paint(false);button.disabled=true;const audio=new Blob(chunks,{type:recorder.mimeType});try{if(!audio.size)throw Error('No sound was captured. Tap the microphone to try again.');const record={...context,id:crypto.randomUUID(),createdAt:started,durationMs:Math.min(92000,Date.now()-started),audio,mimeType:audio.type,text:''};await saveVoiceRecording(record);await onSaved(record);tell('Audio Saved\npress — Save to timeline');}catch(error){tell(error.message||'Audio could not be saved. Please try again.');onError(error)}finally{button.disabled=false;stopping=null;resolve()}};tell('Saving audio on this device…');recorder.stop()});return stopping}
 async function toggle(){if(recorder?.state==='recording')return stop();if(acquiring||stopping)return;acquiring=true;button.disabled=true;tell('Starting microphone…');try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Recording is unavailable in this browser.');stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(!button.isConnected){release();return}chunks=[];const type=preferredAudioType(MediaRecorder);recorder=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),audioBitsPerSecond:64000});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onerror=()=>{void stop()};started=Date.now();recorder.start(1000);paint(true);tell('Recording');timer=setTimeout(()=>void stop(),90000)}catch(error){release();tell(error.message||'Microphone could not start.');onError(error)}finally{acquiring=false;button.disabled=false}}
 return {toggle,stop,get active(){return acquiring||recorder?.state==='recording'||Boolean(stopping)},get acquiring(){return acquiring}};
}

export async function transcribeSavedAudio(record){
 const code=localStorage.getItem('scoutline-voice-access')||'';
 if(!code)throw Error('Transcription needs device activation. Audio is saved; you can finish later.');
 if(record.audio.size>1000000)throw Error('Audio saved. This clip is too large for automatic transcription.');
 const audioBase64=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Audio could not be read'));reader.readAsDataURL(record.audio)});
 const response=await fetch('/api/transcribe-note',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${code}`},body:JSON.stringify({audioBase64,mimeType:record.mimeType,durationMs:record.durationMs}),signal:AbortSignal.timeout(30000)});
 const payload=await response.json();if(!response.ok||typeof payload.text!=='string'||!payload.text.trim())throw Error(payload.error||'No transcript returned. Audio remains saved.');
 return payload.text.trim();
}

export function applyVoiceText(event,records){
 const texts=records.map(r=>r.text).filter(Boolean),base=event.voiceBaseNote||'';
 event.voiceTranscript=texts.join(' ');event.voiceStatus=records.every(r=>r.text)?'ready':'pending';
 if(!event.voiceEdited){event.note=[base,event.voiceTranscript].filter(Boolean).join(' ');event.comment=[event.voiceBaseComment||'',event.voiceTranscript].filter(Boolean).join(' ');}
 return event;
}
