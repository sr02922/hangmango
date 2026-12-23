/* audio.js: all music and sound effects are synthesised live, so there are no audio files to load. */
const TRACKS = [
  // chords are semitones from the root; patterns are 16 steps, numbers index into the chord, "." is a rest
  { id:'orbit',  name:'Low orbit',     mood:'Slow and floaty',      bpm:84,  root:45, chords:[[0,7,12,16],[-4,3,8,12],[-7,0,5,9],[-5,2,7,11]], bass:'0.......0...0...', arp:'0.1.2.3.2.1.3.2.', kick:'x.......x.......', snare:'............x...', hat:'..x...x...x...x.', lead:'sine',     pad:1,  sw:0 },
  { id:'bounce', name:'Zero-G bounce', mood:'Bright and springy',   bpm:112, root:48, chords:[[0,4,7,12],[-3,0,4,9],[5,9,12,17],[7,11,14,19]], bass:'0..0..1.0..0.1..', arp:'0.2.3.2.1.2.3..2', kick:'x...x...x...x...', snare:'....x.......x...', hat:'..x...x...x...xx', lead:'square',   pad:.4, sw:.12 },
  { id:'night',  name:'Night shift',   mood:'Dusty and relaxed',    bpm:76,  root:46, chords:[[0,3,7,10],[5,8,12,15],[-2,2,5,8],[3,7,10,14]], bass:'0.....0...1.....', arp:'3...2..1..2...0.', kick:'x.....x...x.....', snare:'....x.......x..x', hat:'x.x.x.x.x.x.x.x.', lead:'triangle', pad:.8, sw:.22 },
  { id:'chase',  name:'Red alert',     mood:'Fast and tense',       bpm:138, root:40, chords:[[0,3,7,12],[0,3,8,12],[-2,3,7,10],[-4,0,3,8]],  bass:'0.00.00.0.00.01.', arp:'0123210301232103', kick:'x...x...x...x.x.', snare:'....x.......x...', hat:'xxxxxxxxxxxxxxxx', lead:'sawtooth', pad:.3, sw:0 },
  { id:'waltz',  name:'Moon ballet',   mood:'Music box in three',   bpm:96,  root:50, chords:[[0,4,7,12],[-3,0,4,7],[2,5,9,14],[-5,-1,2,7]], bass:'0...........', arp:'3..2..1.2.3.', kick:'x...........', snare:'............', hat:'....x...x...', lead:'sine',     pad:.7, sw:0 },
];
const WORLD_TRACK = ['orbit','bounce','bounce','chase','chase','waltz','night','chase'];

const Sound = (() => {
  let ac, master, mus, sfx, filt, delay, noise, timer=null, step=0, next=0, track=TRACKS[0], tension=0, want=false;
  const vol = { music:.55, sfx:.8 };
  const hz = n => 440*Math.pow(2,(n-69)/12);
  function boot(){
    if(ac) { if(ac.state==='suspended') ac.resume().catch(()=>{}); return true; }
    const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return false;
    try{ ac = new AC(); }catch(e){ return false; }
    master = ac.createDynamicsCompressor(); master.threshold.value=-14; master.connect(ac.destination);
    mus = ac.createGain(); sfx = ac.createGain(); filt = ac.createBiquadFilter(); filt.type='lowpass'; filt.frequency.value=5200;
    delay = ac.createDelay(1); delay.delayTime.value=.27; const fb=ac.createGain(), wet=ac.createGain(); fb.gain.value=.34; wet.gain.value=.3;
    filt.connect(mus); filt.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(mus); mus.connect(master); sfx.connect(master);
    noise = ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    apply(); if(want) start(); return true;
  }
  function apply(){ if(!ac) return; mus.gain.setTargetAtTime(vol.music*vol.music*.8,ac.currentTime,.05); sfx.gain.setTargetAtTime(vol.sfx*vol.sfx,ac.currentTime,.05); }
  function tone(f,t,len,{type='sine',g=.2,to=sfx,a=.005,slide=0,det=0}={}){
    const o=ac.createOscillator(), v=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+len); o.detune.value=det;
    v.gain.setValueAtTime(0.0001,t); v.gain.linearRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(.0001,t+len); o.connect(v); v.connect(to); o.start(t); o.stop(t+len+.03);
  }
  function hiss(t,len,{f=6000,q=1,g=.15,to=sfx,type='bandpass',slide=0}={}){
    const s=ac.createBufferSource(), b=ac.createBiquadFilter(), v=ac.createGain(); s.buffer=noise; b.type=type; b.frequency.setValueAtTime(f,t); if(slide) b.frequency.exponentialRampToValueAtTime(slide,t+len); b.Q.value=q;
    v.gain.setValueAtTime(g,t); v.gain.exponentialRampToValueAtTime(.0001,t+len); s.connect(b); b.connect(v); v.connect(to); s.start(t,Math.random()*.5); s.stop(t+len+.02);
  }
  function tick(){
    const L=track.arp.length;
    while(next<ac.currentTime+.14){
      const s=step%L, bar=Math.floor(step/L), ch=track.chords[bar%track.chords.length], len=60/(track.bpm*(1+tension*.07))/4, t=next+(s%2?track.sw*len:0), N=i=>hz(track.root+ch[i]);
      if(track.bass[s]!=='.') tone(N(+track.bass[s])/ (track.root>44?2:1),t,len*2.6,{type:'triangle',g:.34,to:filt});
      if(track.arp[s]!=='.' && !(bar%8===7&&s>L/2)) tone(N(+track.arp[s])*(bar%4===3?4:2),t,len*2.4,{type:track.lead,g:track.lead==='sine'?.11:track.lead==='triangle'?.12:.032,to:filt});
      if(bar%8>3 && s%4===0) tone(N((bar*3+s/4)%4)*4,t+len*.5,len*3,{type:'sine',g:.04,to:filt});
      if(s===0) ch.forEach((c,i)=>tone(hz(track.root+c+12),t,len*L*1.05,{type:'sawtooth',g:.014*track.pad+.004,to:filt,a:len*3,det:i%2?7:-7}));
      if(track.kick[s]==='x') tone(130,t,.16,{g:.42,slide:42,to:mus});
      if(track.snare[s]==='x'){ hiss(t,.13,{f:1900,q:.7,g:.16,to:mus}); }
      if(track.hat[s]==='x') hiss(t,.035,{f:9000,type:'highpass',g:.045,to:mus});
      if(tension>.6 && s%8===0) { tone(58,t,.12,{g:.4,slide:44,to:mus}); tone(54,t+.16,.12,{g:.3,slide:40,to:mus}); }
      next+=len; step++;
    }
  }
  function start(){ want=true; if(!ac||timer) return; next=ac.currentTime+.08; step=0; timer=setInterval(tick,40); }
  function stop(){ want=false; clearInterval(timer); timer=null; }
  const FX={
    good(n=0){ const t=ac.currentTime, s=[0,2,4,7,9,12,14,16,19][Math.min(n,8)]; tone(hz(67+s),t,.22,{type:'triangle',g:.3}); tone(hz(79+s),t+.06,.28,{type:'sine',g:.2}); },
    bad(){ const t=ac.currentTime; hiss(t,.18,{f:2600,q:.6,g:.5,slide:300}); tone(190,t,.32,{type:'sawtooth',g:.2,slide:62}); tone(880,t,.07,{type:'square',g:.08,slide:220}); },
    win(){ const t=ac.currentTime; [0,4,7,12,16,19,24].forEach((n,i)=>{ tone(hz(60+n),t+i*.075,.5,{type:'triangle',g:.24}); tone(hz(72+n),t+i*.075,.35,{type:'sine',g:.12}); }); hiss(t+.5,.7,{f:7000,type:'highpass',g:.08}); },
    fall(){ const t=ac.currentTime; tone(1150,t,1.05,{type:'sine',g:.22,slide:120}); tone(90,t+1.12,.3,{g:.6,slide:38}); [1.45,1.72,2.0].forEach(x=>hiss(t+x,.09,{f:700,q:2,g:.35})); },
    burp(){ const t=ac.currentTime; for(let i=0;i<9;i++) tone(105-i*3+Math.random()*30,t+i*.045,.07,{type:'sawtooth',g:.24,slide:58}); tone(500,t+.35,.18,{g:.15,slide:1200}); },
    click(){ tone(620,ac.currentTime,.05,{type:'triangle',g:.13,slide:420}); },
    coin(){ const t=ac.currentTime; tone(hz(83),t,.08,{type:'square',g:.07}); tone(hz(88),t+.07,.3,{type:'square',g:.07}); },
    badge(){ const t=ac.currentTime; [72,76,79,84].forEach((n,i)=>tone(hz(n),t+i*.09,.45,{type:'triangle',g:.2})); },
    event(){ const t=ac.currentTime; tone(320,t,.4,{g:.2,slide:1250}); tone(480,t+.12,.4,{g:.14,slide:1700}); },
    chomp(){ const t=ac.currentTime; tone(70,t,.25,{type:'sawtooth',g:.3,slide:40}); hiss(t+.05,.1,{f:500,g:.3}); },
    bonk(){ const t=ac.currentTime; tone(240,t,.16,{type:'square',g:.13,slide:90}); tone(95,t,.2,{g:.4,slide:50}); hiss(t,.05,{f:1400,g:.2}); },
    warp(){ const t=ac.currentTime; hiss(t,1.5,{f:300,q:.8,g:.28,slide:6500}); tone(90,t,1.3,{type:'sawtooth',g:.09,slide:720}); },
    tick(){ tone(1100,ac.currentTime,.04,{type:'square',g:.05}); },
    unlock(){ const t=ac.currentTime; hiss(t,.4,{f:500,slide:7000,g:.15}); [60,67,72,76,84].forEach((n,i)=>tone(hz(n),t+.25+i*.06,.7,{type:'triangle',g:.18})); },
  };
  return { boot, start, stop, vol(m,s){ if(m!=null)vol.music=m; if(s!=null)vol.sfx=s; apply(); },
    track(id){ const n=TRACKS.find(x=>x.id===id); if(n&&n!==track){ track=n; step=0; } }, get current(){ return track.id; },
    tension(x){ tension=x; if(ac) filt.frequency.setTargetAtTime(5200-x*3300,ac.currentTime,.4); },
    hush(b){ if(!ac) return; if(b) ac.suspend().catch(()=>{}); else ac.resume().catch(()=>{}); },
    play(n,...a){ if(ac&&ac.state==='running'&&vol.sfx>0&&FX[n]) FX[n](...a); } };
})();
