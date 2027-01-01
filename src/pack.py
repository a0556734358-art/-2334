"""Compile the bundled TimGM preset map for the offline player."""
import base64,json,struct
from pathlib import Path
p=Path
sf=p('TimGM6mb.sf2').read_bytes()
def chunk(name):
 i=sf.index(name.encode())
 return sf[i+8:i+8+struct.unpack_from('<I',sf,i+4)[0]]
def rows(name,fmt):
 return list(struct.iter_unpack('<'+fmt,chunk(name)))
ph=rows('phdr','20sHHHIII')
pb=rows('pbag','HH')
pg=rows('pgen','HH')
inst=rows('inst','20sH')
ib=rows('ibag','HH')
ig=rows('igen','Hh')
sh=rows('shdr','20sIIIIIBbHH')
zones={}
for i,(_,program,bank,b,*_) in enumerate(ph[:-1]):
 if bank and (bank!=128 or program):continue
 group=zones.setdefault(str(program if bank==0 else 128),[])
 for bag in range(b,ph[i+1][3]):
  ins=dict(pg[pb[bag][0]:pb[bag+1][0]])[41]
  for k in range(inst[ins][1],inst[ins+1][1]):
   g=dict(ig[ib[k][0]:ib[k+1][0]])
   _,a,z,l,r,rate,root,correction,*_=sh[g[53]]
   kr=g[43]
   group.append([kr&255,kr>>8,a,z,l+g.get(2,0),r+g.get(3,0),rate,g.get(58,root),(g.get(52,0)+correction)/100,g.get(54,0)&1,g.get(48,0),g.get(17,0),g.get(34,-12000),g.get(36,1200),g.get(37,0),g.get(38,-3200)])
page=p('page').read_text().replace('__ENGINE__',p('engine.js').read_text()).replace('__PCM__',base64.b64encode(chunk('smpl')).decode()).replace('__MAP__',json.dumps(zones,separators=(',',':'))).replace('__LICENSE__',p('LICENSE').read_text().replace('<','&lt;'))
p('assets/index.html').write_text(page)
