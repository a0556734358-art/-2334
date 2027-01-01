// Times in the score are counted in eighth notes. Conversion to seconds happens once.
const zones=__MAP__
let pcm, sections=[],timeline=[],seconds=0,solo=-1
const meters=()=>+$('meter').value.split('/')[0]*8/+$('meter').value.split('/')[1]
const patches=()=>[+$('lead').value,style===2?4:0,style===3?32:33,48,128,style===3?24:25,style===1?73:style===3?21:56,128]
const defaults=[83,57,71,49,73,53,46,52]
const namesMix=['סולן','קלידים','בס','מיתרים','תופים','גיטרה','נשיפה','הקשה']
const pan=[0,-26,0,23,0,38,-36,22],send=[25,23,4,30,9,14,21,12],muted=Array(8).fill(false)
const enabled=i=>!muted[i]&&(solo<0||i===solo)&&!(i===0&&$('back').checked)
const controls=['lead','meter','intro','ending','cycles','variation','space','color','echo','raise']
function arrange(){
 const B=meters(),beat=30/bpm, events=[],tr=+$('trans').value, human=$('human').checked
 let prev=[53,60,65],cursor=0
 sections=[];timeline=[]
 function hit(v,n,t,d,g,slide=0){
  if(!enabled(v)||vol[v]===0)return
  let seed=events.length*15.17+n*4.12+t*11.3
  events.push({v,n:clamp(n,15,104),t:Math.max(0,t*beat+(human?Math.sin(seed)*(v===4?.003:.01):0)),d:d*beat,g:g*(human?1+.047*Math.cos(seed):1),slide})
 }
 function voice(c){
  let a=tri(c).map(n=>48+n).sort((a,b)=>a-b),list=[]
  for(let k=0;k<6;k++){list.push(a);a=[a[1],a[2],a[0]+12]}
  let cost=a=>a.reduce((s,n,j)=>s+Math.abs(n-(prev[j]??67))+.33*Math.abs(n-(53+5*j)),0)
  return prev=list.sort((a,b)=>cost(a)-cost(b))[0]
 }
 const roundCount=+$('cycles').value
 function section(label,count,start,variation,kind,delta){
  sections.push({label,start:cursor*beat,score:start,kind,count})
  for(let i=0;i<count;i++){
   let T=cursor,b=(start+i)%bars,lead=kind==='main',last=i===count-1
   let c=shift(kind==='end'?key:kind==='intro'&&last&&count>1?pc(key+7):chords[b],delta)
   let root=31+pc(c-31),fifth=root+(root>37?-5:7),chord=voice(c),V=variation
   timeline.push({T,b,lead,c})
   const soft=style===1||style===3, fill=(last||b%4===3)&&kind!=='end', pulse=B===6&&$('meter').value==='6/8'?3:2
   let strength=.68+.105*V
   function play(v,n,t,d,g){if(t<B)hit(v,n,T+t,d,g*strength)}
   function drum(n,t,g){play([54,70,75,76,56,60,62,64].includes(n)?7:4,n,t,n===49?7:n===46?1.3:.65,g)}
   function stab(v,t,d,g,delay=.016){chord.forEach((n,j)=>play(v,n,t+j*delay,d,g))}
   if(kind==='end'){
    let type=+$('ending').value
    if(type===2){stab(1,0,.58,.9);stab(6,0,.55,.62);drum(38,0,.8)}
    let accent=type===2?1:0
    stab(1,accent,B*.83,.91,type===3?.23:.035);stab(3,accent,B-.6,.84);play(2,root,accent,B-.7,1)
    if(type===3)for(let k=0;k<6;k++)play(5,chord[k%3]+12*Math.floor(k/3),k*.45,2,.8)
    if(!soft){drum(49,accent,.59);drum(36,accent,1);stab(6,accent,1.5,.55)}
    cursor+=B;continue
   }
   if(lead){
    for(let o of notes.filter(o=>Math.floor(o.t/B)===b)){
     let u=o.t-b*B,n=o.n+delta,d=Math.min(o.d,(count-i)*B-u)
     if(style===0&&V>=2&&u>=.5&&d>=1.5)hit(0,n+1,T+u-.22,.21,.53)
     hit(0,n,T+u,d*.946,.92+.045*(u%pulse===0),human&&d>=1.5?-26:0)
     if(V===3&&u%pulse===0&&n>61)play(6,n-12,u,Math.min(d,1.5),.56)
    }
   }else if(kind==='bridge'||+$('intro').value===3){
    for(let j=0;j<B;j++)play(6,chord[[0,1,2,1,2,1,0,1][j%8]]+12,j,.78,.76)
   }
   if(kind==='intro'&&+$('intro').value===2){
    for(let j=0;j<B;j++){drum(j%2?38:36,j,.8);drum(42,j+.5,.52)}
    if(!last){cursor+=B;continue}
   }
   if(V>0||soft||!lead)stab(3,0,B+.18,.58)
   if(style===1||V===0||kind==='intro'){
    for(let j=0;j<B;j++)play(1,chord[[0,1,2,1,0,2,1,2][j%8]]+(j===4?12:0),j,2.35,j%pulse?.66:.95)
   }else{
    for(let j=0;j<B;j+=pulse){
     let u=style===2?j+(j===0?0:1.5):j+1
     stab(1,u,style===0?.63:1,.81)
     if(pulse===3)stab(1,j+2,.61,.56)
    }
   }
   if(V>0||lead){
    for(let j=0;j<B;j+=pulse){
     let alt=(j/pulse)%2
     if(style!==1||!alt)play(2,alt?fifth:root,j,style===1?3.5:pulse*.74,alt?.82:1)
     if(style===2&&V>=2)play(2,root+12,j+1.5,.38,.6)
     if(style===3||V>=2){
      if(style===3&&V<2){play(5,chord[0],j,1.6,.79);play(5,chord[2],j+1,1,.67)}
      else{stab(5,j,.83,.68,.065);stab(5,j+1.45,.42,.4,.032)}
     }
     if(V===0||style===1&&V===1)continue
     if(style===0||!alt)drum(36,j,.98)
     if(alt||B===4&&j===2)drum(style===3?37:38,j,soft?.55:.85)
     if(style===2&&j===0)drum(36,1.5,.77)
     if(style===4){drum(60,j+1,.67);drum(62,j+1.5,.5);drum(64,j,.8)}
     if(V>=2&&style===0)drum(54,j+1,.54)
    }
    if(V>=1)for(let j=0;j<B;j++){
     drum(soft?70:(j===B-1&&!fill?46:42),j,j%2?.46:.32)
     if(V===3)drum(70,j+.5,.39)
    }
    if(V>=2&&i===0)drum(49,0,.53)
    if(V>=2&&b%2===1&&!fill){stab(6,B-2,.52,.48);stab(6,B-1,.72,.56)}
    if(fill&&V>=1){
     let next=31+pc((last?key:chords[(b+1)%bars])+delta-31)
     play(2,next+(next>root?-1:1),B-.5,.46,.78)
     ;[38,50,47,45].forEach((n,j)=>drum(n,B-2+j*.5,.45+j*.11))
    }
   }
   cursor+=B
  }
 }
 let intro=+$('intro').value
 if(intro)section('פתיחה',intro===1?1:2,0,1,'intro',tr)
 let finalTr=tr
 for(let r=0;r<roundCount;r++){
  if(r===roundCount-1&&r>0&&$('raise').value==='1')finalTr+=2
  if(r>0)section('מעבר',1,Math.max(0,bars-1),2,'bridge',finalTr)
  for(let j=0;j<bars;j+=4){
   let v=$('variation').value==='auto'?Math.min(3,Math.floor((r*bars+j)*3/(roundCount*bars))+(style===1||style===3?0:1)):+$('variation').value
   section('חלק '+('ABCD'[v]),Math.min(4,bars-j),j,v,'main',finalTr)
  }
 }
 if(+$('ending').value)section('סיום',1,0,2,'end',finalTr)
 seconds=cursor*beat+1.9
 return events
}
function decodeBank(){
 if(pcm)return
 let s=atob('__PCM__'),u=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)
 pcm=new Int16Array(u.buffer)
}
async function render(){
 if(cache)return cache
 let ticket=version,events=arrange(),program=patches()
 if(!events.length)throw Error('כל הערוצים מושתקים')
 if(seconds>205)throw Error('העיבוד ארוך מ־205 שניות. בחר פחות סבבים או הגבר את הקצב.')
 decodeBank()
 let ac=new OfflineAudioContext(2,Math.ceil(seconds*44100),44100)
 let master=ac.createDynamicsCompressor(),eq=ac.createBiquadFilter()
 eq.type='highshelf';eq.frequency.value=3300;eq.gain.value=+$('color').value;eq.connect(master)
 master.threshold.value=-16;master.knee.value=9;master.ratio.value=3;master.attack.value=.008;master.release.value=.195;master.connect(ac.destination)
 let room=ac.createConvolver(),ir=ac.createBuffer(2,48510,44100),seed=7
 for(let c=0;c<2;c++){let a=ir.getChannelData(c);for(let i=750;i<a.length;i++){seed=seed*16807%2147483647;a[i]=(seed/1073741824-1)*Math.exp(-6*i/a.length)}}
 room.buffer=ir;room.connect(eq)
 let echo=ac.createDelay(2),feedback=ac.createGain()
 echo.delayTime.value=45/bpm;feedback.gain.value=.24;echo.connect(feedback);feedback.connect(echo);echo.connect(eq)
 let buses=vol.map((x,i)=>{
  let g=ac.createGain(),p=ac.createStereoPanner(),r=ac.createGain(),d=ac.createGain()
  g.gain.value=x/100*[.61,.38,.65,.32,.82,.33,.45,.42][i]
  p.pan.value=pan[i]/100;g.connect(p);p.connect(eq)
  r.gain.value=send[i]*$('space').value/5000;p.connect(r);r.connect(room)
  if(i===0||i===6){d.gain.value=$('echo').value/190;p.connect(d);d.connect(echo)}
  return g
 })
 let buffers=new Map()
 for(let {v,n,t,d,g,slide} of events){
  let layers=zones[program[v]].filter(z=>n>=z[0]&&n<=z[1])
  for(let z of layers){
   let [,,a,end,l,r,rate,root,tune,loop,atten,pos,attack,decay,sustain,rel]=z
   if(!buffers.has(a)){
    let b=ac.createBuffer(1,end-a,rate),x=b.getChannelData(0),max=.01
    for(let k=0;k<x.length;k++){x[k]=pcm[a+k]/32768;max=Math.max(max,Math.abs(x[k]))}
    buffers.set(a,[b,max])
   }
   let [buf,max]=buffers.get(a),s=ac.createBufferSource(),amp=ac.createGain()
   s.buffer=buf;s.playbackRate.value=2**((n-root+tune)/12)
   if(loop&&r>l&&l>=a&&r<=end){s.loop=true;s.loopStart=(l-a)/rate;s.loopEnd=(r-a)/rate}
   if(slide){s.detune.setValueAtTime(slide,t);s.detune.linearRampToValueAtTime(0,t+.06)
    for(let k=.18;k<d;k+=.025)s.detune.setValueAtTime(10*Math.sin(k*32),t+k)}
   let level=g*Math.pow(10,-atten/900)/max/Math.sqrt(layers.length),att=Math.min(d*.44,.16,2**(attack/1200)),tail=clamp(2**(rel/1200)*.5,.05,v===3?.55:.28)
   let hold=level*Math.max(.035,10**(-Math.min(1,d/2**(decay/1200))*sustain/200))
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+att)
   amp.gain.exponentialRampToValueAtTime(Math.max(.00001,hold),t+d)
   amp.gain.exponentialRampToValueAtTime(.00001,t+d+tail)
   s.connect(amp)
   if(Math.abs(pos)>100){let p=ac.createStereoPanner();p.pan.value=clamp(pos/750,-1,1);amp.connect(p);p.connect(buses[v])}else amp.connect(buses[v])
   s.start(t);s.stop(t+d+tail)
  }
 }
 let out=await ac.startRendering()
 if(ticket!==version)throw Error('ההגדרות השתנו. לחץ שוב לנגינה.')
 let peak=.015
 for(let c=0;c<2;c++){let x=out.getChannelData(c);for(let i=0;i<x.length;i++)peak=Math.max(peak,Math.abs(x[i]))}
 for(let c=0;c<2;c++){let x=out.getChannelData(c);for(let i=0;i<x.length;i++)x[i]*=.92/peak}
 return cache=out
}
