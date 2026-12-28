# makes one GLSL surface file per distinct old-engine surface from /tmp/surf.json (see pp/dump.js)
import json,hashlib,re,sys
d=json.load(open('/tmp/surf.json'))
def inj(c):
    n,o=c['n'],c['o']
    if o and n.endswith(o):return n[:len(n)-len(o)]
    if o and n.startswith(o):return n[len(o):]
    return n
AO=re.compile(r'uniform sampler2D hmT;.*?return mix\(1\.,a,fxAo\*hmB\.w\);\}',re.S)
RIM=re.compile(r'uniform float fxRim,rmA,rmN;uniform vec3 rmC;')
AOF=re.compile(r'\{float ao=fxAO\(.*?reflectedLight\.directSpecular\*=mix\(1\.,ao,\.6\);\}',re.S)
RIMF=re.compile(r'if\(fxRim\*rmA>0\.\)\{.*?mix\(1\.,\.9,rmN\);\}',re.S)
seen={};out=[]
for x in d:
    if 'vs' in x:
        k='SM_'+hashlib.md5((x['vs']+x['fs']).encode()).hexdigest()[:6]
        if k in seen:continue
        seen[k]=1;open(f'/home/user/eng/ng/gen/{k}.vs','w').write(x['vs']);open(f'/home/user/eng/ng/gen/{k}.fs','w').write(x['fs']);out.append((k,'shader',x['uni']));continue
    h=hashlib.md5(json.dumps(x['chunks'],sort_keys=True).encode()).hexdigest()[:6]
    key=re.sub(r'\W','',x.get('key',''))[:12] or 'x'
    k=f'{key}_{h}'
    if k in seen:continue
    seen[k]=1
    ch={kk:inj(v) for kk,v in x['chunks'].items()}
    head=(ch.get('f:HEAD','')+'\n'+ch.get('f:common',''))
    head=AO.sub('',head);head=RIM.sub('',head)
    rest={}
    for kk,v in ch.items():
        if kk in('f:HEAD','f:common') or kk.startswith('v:'):continue
        v=AOF.sub('',v);v=RIMF.sub('',v).strip()
        if v:rest[kk]=v
    vert={kk:v.strip() for kk,v in ch.items() if kk.startswith('v:')}
    # variables a chunk declares at its top level live on in the later chunks of main(): make them shared
    TYS=r'(?:float|vec2|vec3|vec4|int|bool)'
    hoist=[]
    for kk in list(rest.keys()):
        v=rest[kk];depth=0;o='';i=0
        while i<len(v):
            c=v[i]
            if c=='{':depth+=1
            elif c=='}':depth-=1
            if depth==0:
                m=re.match(r'(?<![\w.])('+TYS+r')\s+([A-Za-z_]\w*(?:\s*=[^;]*?)?(?:\s*,\s*[A-Za-z_]\w*(?:\s*=[^;]*?)?)*);',v[i:])
                if m and (i==0 or not (v[i-1].isalnum() or v[i-1]=='_')):
                    ty=m.group(1);decl=m.group(2)
                    parts=[];d2=0;cur=''
                    for ch2 in decl:
                        if ch2 in '([':d2+=1
                        if ch2 in ')]':d2-=1
                        if ch2==',' and d2==0:parts.append(cur);cur=''
                        else:cur+=ch2
                    parts.append(cur)
                    names=[q.split('=')[0].strip() for q in parts]
                    others=' '.join(vv for k2,vv in rest.items() if k2!=kk)
                    if any(re.search(r'\b'+n+r'\b',others) for n in names):
                        hoist+=[(ty,n) for n in names]
                        asg=[q.strip() for q in parts if '=' in q];o+=(';'.join(asg)+';') if asg else '';i+=m.end();continue
            o+=c;i+=1
        rest[kk]=o
    head+=''.join(f'{t} {n}=0.;' if t=='float' else f'{t} {n}={t}(0.);' for t,n in hoist)+'\n'
    STD='uniform vec3 cameraPosition;uniform mat4 viewMatrix;varying vec3 vViewPosition;varying vec3 vNormal;varying vec2 fragCoord;varying vec3 vColor;varying vec2 vUv;varying vec2 vMapUv;\n'
    g='/* surface '+k+' ('+x['mtype']+', '+x.get('ud','')+') */\n'+STD+head+'\n'
    g=g
    for kk,v in rest.items():
        nm=kk[2:]
        if nm in('color_fragment','map_fragment','alphatest_fragment'):g+=f'/*{nm}*/\nvec4 colorMain_{nm}(vec4 dcIn){{vec4 diffuseColor=dcIn;\n{v}\nreturn diffuseColor;}}\n'
        elif nm=='normal_fragment_maps':g+=f'vec3 normalMain(vec3 nIn){{vec3 normal=nIn;\n{v}\nreturn normal;}}\n'
        elif nm=='roughnessmap_fragment':g+=f'float roughMain(float rIn){{float roughnessFactor=rIn;\n{v}\nreturn roughnessFactor;}}\n'
        elif nm=='metalnessmap_fragment':g+=f'float metalMain(float mIn){{float metalnessFactor=mIn;\n{v}\nreturn metalnessFactor;}}\n'
        elif nm=='emissivemap_fragment':g+=f'vec3 emissiveMain(vec3 eIn,vec4 diffuseColor,vec3 normal){{vec3 totalEmissiveRadiance=eIn;\n{v}\nreturn totalEmissiveRadiance;}}\n'
        else:g+=f'/* UNHANDLED {nm}:\n{v}\n*/\n'
    g+='/* VERTEX\n'+'\n'.join(f'{kk}: {v}' for kk,v in vert.items())+'\n*/\n'
    FIX=[('for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){','for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){for(int z=-1;z<=1;z++){'),('d=min(d,length(o+r-f));}','d=min(d,length(o+r-f));}}}'),('edg),w*=','edg);w*='),
        # the pavement depth helper: no early return (the new shading code cannot leave a function from inside a branch)
        ('float det=dot(q0,p);if(abs(det)<1e-12)return q;','float det=dot(q0,p);det=abs(det)<1e-12?1e-12:det;'),
        # the car paint: per-car colour comes in as vIC (the new materials multiply it in again afterwards, hence the division)
        ('float lpm=0.;float llu=0.;','varying vec3 vIC;float lpm=0.;float llu=0.;'),('{vec3 pc=vec3(1.);','{vec3 pc=vIC;'),('diffuseColor=vec4(diffuseColor.rgb+pc*diffuseColor.a*1.6,1.);','diffuseColor=vec4((diffuseColor.rgb+pc*diffuseColor.a*1.6)/max(pc,vec3(.002)),1.);')]
    for a,b in FIX:g=g.replace(a,b)
    pr=x.get('props',{})
    def ifd(mm):return mm.group(2) if {'USE_COLOR':pr.get('vc'),'USE_MAP':pr.get('map')}.get(mm.group(1)) else ''
    g=re.sub(r'#ifdef (USE_COLOR|USE_MAP)\n(.*?)#endif',ifd,g,flags=re.S)
    g=g.replace('gl_FragCoord.xy','fragCoord').replace('gl_FragCoord','vec4(fragCoord,0.,1.)')
    open(f'/home/user/eng/ng/gen/{k}.glsl','w').write(g);out.append((k,x['mtype'],list(rest.keys())))
for o in out:print(o)
man=[]
for x in d:
    if 'vs' in x:continue
    h=hashlib.md5(json.dumps(x['chunks'],sort_keys=True).encode()).hexdigest()[:6];key=re.sub(r'\W','',x.get('key',''))[:12] or 'x';man.append({'mod':f'{key}_{h}','key':x.get('key','')[:60]})
import collections
u=collections.OrderedDict((m['key'],m['mod']) for m in man)
json.dump([{'key':k,'mod':v} for k,v in u.items()],open('/home/user/eng/ng/gen/manifest.json','w'),indent=0)
