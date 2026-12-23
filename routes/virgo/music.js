// The night-drive music of this road: the cue 'city' of wt-game/audio/sound13.js, rendered to media/. media/intro.mp3 holds the
// eight-bar lead-in, which ends at second 21 of the kit's clock; media/music.mp3 is the 48-bar loop that follows on the beat.
// The kit's sound code plays both. Here: the lead-in goes on the music fader after a held chord while the page is still loading when the
// player comes from another scene; the loop gets its exact length in browsers that keep the MP3 encoder's padding; nothing starts or stops with a click.
// Runs once the whole script has been read, before the pictures are decoded.
const MUSIC={off:0};
queueMicrotask(()=>{
 const LOOP=48*240/170,begin=soundStart,play=score,hush=silence,level=()=>(RT.music??1)*.81;let first=1,lead=null;
 const through=(a,from,to,time)=>{const t=audio.currentTime,f=audio.createGain();f.gain.value=from;f.gain.linearRampToValueAtTime(to,t+time);a.disconnect();a.connect(f);f.connect(musicGain);a.fade=f.gain;return t};
 const out=(a,time)=>{const t=audio.currentTime;try{if(a.fade){const v=a.fade.value;a.fade.cancelScheduledValues(t);a.fade.setValueAtTime(v,t);a.fade.linearRampToValueAtTime(0,t+time)}else through(a,1,0,time);a.stop(t+time+.02);a.stop=()=>{}}catch(e){}};
 const exact=b=>{const n=Math.round(LOOP*b.sampleRate),extra=b.length-n,skip=extra>b.sampleRate*.02?Math.min(extra,Math.round(1105/48000*b.sampleRate)):0;if(Math.abs(extra)<2)return b;
  const o=audio.createBuffer(b.numberOfChannels,n,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++)o.copyToChannel(b.getChannelData(c).subarray(skip,skip+n),c);return o};
 soundStart=()=>{begin();if(!audio||!first)return;first=0;musicGain.gain.value=level();decoding=decoding.then(()=>{loops[1]=exact(loops[1])})};
 silence=()=>{if(audio)for(const a of active)if(a.buffer)out(a,.04);hush()};
 score=()=>{play();if(!audio)return;decoding.then(()=>{if(phase!=='play')return;for(const a of active)if(a.buffer)through(a,0,1,lead?.5:.12);if(lead){out(lead,.5);lead=null}}).catch(()=>{})};
 // The page is busy for a few seconds before the road can be drawn, too busy to decode a file. Until then a held chord, the lead-in's own.
 if(arrived&&!testing&&!/[#&]m=/.test(location.hash))try{
  soundStart();const t=audio.currentTime,lp=audio.createBiquadFilter(),m=audio.createChannelMerger(2);lead=audio.createGain();lead.fade=lead.gain;lead.stop=at=>{for(const o of lead.osc)o.stop(at)};
  lp.frequency.setValueAtTime(420,t);lp.frequency.linearRampToValueAtTime(1500,t+6);lead.gain.value=0;lead.gain.linearRampToValueAtTime(.11,t+.4);m.connect(lp);lp.connect(lead);lead.connect(musicGain);
  lead.osc=[49,59,63,64,68].flatMap(n=>[-9,9].map((c,k)=>{const o=audio.createOscillator();o.type='sawtooth';o.frequency.value=440*2**((n-69)/12);o.detune.value=c;o.connect(m,0,k);o.start(t);return o}))
 }catch(e){}
 // The kit turns the music down by half when the run is over. On the way to another scene it stays up until the picture fades.
 // Virgo: no music until the bridge (the script). It comes up over the approach, is full on the deck, and goes quiet for the last of the lane,
 // where they roll in with the lamps out (story.js may hold it at nothing: MUSIC.off)
 const MV=RT.music??1;Object.defineProperty(RT,'music',{get:()=>MUSIC.off?0:MV*(typeof r!=='undefined'&&r&&r.s!==undefined?sm(M.deck-120,M.deck+40,r.s)*(1-.9*sm(M.lodge-160,M.lodge-80,r.s)):0)*(nextUrl&&!stay()&&r&&r.end?.81/(.81-.43*sm(.04,1.78,r.end)):1)})
});
