const fs=require('fs'), assert=require('assert/strict')
const page=fs.readFileSync('src/page','utf8')
const engine=fs.readFileSync('src/engine.js','utf8')
function part(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)}
const setup={meter:'4/4',lead:71,intro:1,ending:2,cycles:1,variation:'auto',raise:0,trans:0}
const vals={}
const document={getElementById:id=>vals[id]??={value:setup[id],checked:id==='rich'||id==='human'}}
eval(part(page,'const $=','function audio()')+part(engine,'let pcm','function decodeBank')+
 part(page,'function midi()',"$('midi').onclick")+
 part(page,'function demo()', 'function tick()')+`
function resetSong(){chords=harmony()}
demo()
assert.equal(bars,8)
assert.equal(ch(chords[0]),'Am')
assert.equal(ch(chords[7]),'Am')
for(style=0;style<5;style++)for(let meter of ['4/4','2/4','3/4','6/8']){
 $('meter').value=meter
 for(let i=0;i<4;i++){
  $('intro').value=i;$('ending').value=i;$('variation').value=String(i)
  $('cycles').value=2;$('raise').value='1'
  chords=harmony()
  const e=arrange()
  assert(e.length>0 && e.every(o=>o.n>0&&o.n<128&&o.t>=0&&o.d>0&&o.t<seconds))
  assert.equal(midi()[11],9)
  $('back').checked=true;assert(!arrange().some(o=>o.v===0));$('back').checked=false
 }
}
let signal=new Float32Array(44100*4),tones=[57,59,60,62,64,62,60,57]
for(let i=0;i<signal.length;i++){
 let t=i/44100,n=tones[Math.floor(t*2)],f=440*2**((n-69)/12)
 signal[i]=t%.5<.445?.3*Math.sin(2*Math.PI*t*f):0
}
mapTime(detect(signal,44100))
assert.deepEqual(notes.map(o=>o.n),tones)
assert(Math.abs(bpm-120)<=5)
assert.throws(()=>detect(new Float32Array(16000),8000))
console.log('80 arrangement cases, MIDI header, playback mute, pitch, tempo and silence passed')
`)
