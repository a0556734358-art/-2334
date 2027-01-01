import base64,pathlib
p=pathlib.Path
p('assets/index.html').write_text(p('page').read_text().replace('__BANK__',base64.b64encode(p('bank.ogg').read_bytes()).decode()).replace('__LICENSE__',p('LICENSE').read_text().replace('<','&lt;')))
