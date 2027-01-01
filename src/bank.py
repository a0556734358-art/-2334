import fluidsynth as fs,numpy as np
s=fs.Synth(samplerate=24000.,gain=1.,**{'synth.chorus.active':False,'synth.reverb.active':False})
i=s.sfload('TimGM6mb.sf2')
with open('bank.raw','wb') as f:
 for prog,notes in [(71,range(55,84,4)),(0,range(48,81,4)),(33,range(28,49,4)),(48,range(48,81,4)),(-1,[36,38,42,46,49,45,50])]:
  for n in notes:
   s.system_reset()
   ch=9 if prog<0 else 0
   s.program_select(ch,i,128 if ch else 0,max(prog,0))
   s.noteon(ch,n,96)
   x=s.get_samples(72000).reshape(-1,2).mean(axis=1)
   x*=np.minimum(1,np.arange(len(x))[::-1]/1500)
   (x/max(abs(x))*29000).astype('<i2').tofile(f)
   s.noteoff(ch,n)
   s.get_samples(48000)
