# the old engine's hand-written shaders (ShaderMaterial): fragment part -> one GLSL surface file each, keyed by a hash of the fragment text
import glob,re,json,os
def fnv(s):
    h=2166136261
    for ch in s:h=((h^ord(ch))*16777619)&0xffffffff
    return '%08x'%h
man=[]
import hashlib
for x in json.load(open('/tmp/sm_all.json')):
    fs=x['fs'];h=fnv(fs);n='smf_'+h;f='SM_'+hashlib.md5((x['vs']+x['fs']).encode()).hexdigest()[:6]+'.fs';open('/home/user/eng/ng/gen/'+f[:-3]+'.vs','w').write(x['vs']);open('/home/user/eng/ng/gen/'+f,'w').write(fs)
    if 'main()' not in fs:continue
    body=re.sub(r'void main\(\)\{','vec4 smMain(){vec4 fragOut=vec4(0.);',fs,count=1)
    # close: last } of main -> return
    i=body.rindex('}');body=body[:i]+'\nreturn fragOut;}'+body[i+1:]
    body=body.replace('gl_FragColor','fragOut').replace('gl_FragCoord.xy','fragCoord')
    if 'fragCoord' in body:body='varying vec2 fragCoord;\n'+body
    open(f'/home/user/eng/ng/gen/{n}.glsl','w').write(body);man.append({'h':h,'mod':n,'from':os.path.basename(f)})
json.dump(man,open('/home/user/eng/ng/gen/manifest_sm.json','w'),indent=0);print(man)
