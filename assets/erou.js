/* Scena din deschidere: mașina intră în hală, aripa se deschide în jurul roții, camera intră în compartimentul motor și piesele se desfac acolo. La final mașina se închide la loc. */
ATA3D.hero=async function(el,{calm=false,skip=false,data}={}){
 const{T,cl,mix,ease,TAU,material,envScene,softTex,glowMat,G,HEX}=ATA3D,tick=()=>new Promise(r=>setTimeout(r)),wait=n=>new Promise(r=>setTimeout(r,n)),beat=()=>Promise.race([new Promise(r=>requestAnimationFrame(()=>setTimeout(r))),wait(80)]);
 const small=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;
 const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.25;R.autoClear=false;R.debug.checkShaderErrors=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 const gx=R.getContext(),par=gx.getExtension('KHR_parallel_shader_compile');
 /* shaderele se compilează în paralel, fără ca pagina să stea după fiecare */
 async function shaders(jobs,mats){
  const P=R.info.programs,old=new Set(P),ask=gx.getProgramParameter;gx.getProgramParameter=(p,k)=>k===35718?0:ask.call(gx,p,k);
  try{for(const j of jobs){j();await tick()}}finally{delete gx.getProgramParameter}
  const f=P.filter(p=>!old.has(p)&&p.program),e=performance.now()+9000;if(!par)await wait(Math.min(600,f.length*30));else while(performance.now()<e&&f.some(p=>p.program&&!gx.getProgramParameter(p.program,0x91B1)))await wait(12);
  let n=0,C=null;for(const p of f){if(!p.program)continue;const u=p.getUniforms();C=u.constructor;const q=new C(gx,p.program);u.seq=q.seq;u.map=q.map;p.getAttributes();if(!par||++n%5===0)await tick()}
  if(C)for(const m of mats()){const q=R.properties.get(m);if(q.currentProgram&&q.uniforms)q.uniformsList=C.seqWithValue(q.currentProgram.getUniforms().seq,q.uniforms)}}
 const matsOf=(...L)=>{const s=new Set();for(const o of L)o.traverse(x=>x.material&&s.add(x.material));return s};
 const shape=d=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(d.pos,3));g.setAttribute('normal',new T.BufferAttribute(d.nor,3));g.setAttribute('ao',new T.BufferAttribute(d.ao,1));g.setIndex(new T.BufferAttribute(d.idx,1));g.boundingSphere=new T.Sphere(new T.Vector3(d.s[0],d.s[1],d.s[2]),d.s[3]);return g};
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.25,90),world=new T.Group();scene.add(world);
 const sun=new T.DirectionalLight('#fff6ee',1.9);sun.position.set(-1.6,3.6,3.4);sun.castShadow=true;sun.shadow.mapSize.set(small?1024:2048,small?1024:2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.004;scene.add(sun,sun.target);

 const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:small?2:4});
 const L1=new T.PointLight('#ffd2a6',2.2,3.2,1.6),L2=new T.PointLight('#6fd3ea',2.4,3.4,1.5),L3=new T.DirectionalLight('#dff4fa',.55);
 const bu={t:{value:rt.texture},px:{value:new T.Vector2()},b:{value:1},a:{value:1},l:{value:0}};
 const bm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:bu,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float b,a,l;varying vec2 u;
  void main(){vec4 s=texture2D(t,u);float w=1.;for(int i=1;i<${small?14:24};i++){float f=float(i),r=sqrt(f/${small?14:24}.)*b;vec2 o=vec2(cos(f*2.39996),sin(f*2.39996))*r*px;vec4 c=texture2D(t,u+o);c.rgb=min(c.rgb,vec3(6.));s+=c;w+=1.;}s/=w;
   float v=1.-l*smoothstep(.62,.02,u.x)*.84;v*=1.-.45*smoothstep(.45,1.05,length((u-vec2(.62,.5))*vec2(1.25,1.15)));gl_FragColor=vec4(s.rgb/max(s.a,.001)*v,s.a*a);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
  }`});const bs=new T.Scene(),bq2=new T.Mesh(new T.PlaneGeometry(2,2),bm);bq2.frustumCulled=false;bs.add(bq2);
 /* hala */
 const hall=new T.Group();world.add(hall);const bar=softTex('bar'),lamps=[];
 const hexG=new T.RingGeometry(.9,1,6,1),ceil=[];for(let j=0;j<4;j++)for(let i=-5;i<=5;i++){const m=new T.MeshBasicMaterial({color:'#dff3fb',transparent:true,opacity:0,toneMapped:false,depthWrite:false,side:T.DoubleSide}),o=new T.Mesh(hexG,m);o.position.set(1.6+i*1.80+(j&1?.90:0),3.55,-1.6-j*1.56);o.rotation.set(Math.PI/2,0,Math.PI/6);o.scale.setScalar(.98);hall.add(o);ceil.push([m,(Math.sin(i*12.9+j*78.2)*43758.5%1+1)%1,1-j*.17])}
 for(const[x,y,z,w,h,c,k]of[[-5.2,1.7,-7,.9,5,'#7fd0dc',.34],[-1.4,1.9,-9,.7,5.6,'#bfeaf2',.26],[6.0,1.8,-8,1.0,5.4,'#7fd0dc',.30],[9.6,1.7,-7,.8,5,'#f0a56f',.24],[2.4,3.4,-7,15,3.2,'#6fbccb',.20]]){const m=glowMat(bar,c,k);const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);hall.add(o);lamps.push([m,k])}
 /* inele hexagonale în spatele roții */
 const rings=new T.Group();world.add(rings);const rl=[];for(const[r,z,k]of[[.62,-1.15,.55],[.98,-1.9,.32],[1.5,-2.9,.20]]){const m=new T.MeshBasicMaterial({color:'#2f8296',transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide}),o=new T.Mesh(new T.RingGeometry(r*.988,r,6,1),m);o.position.set(0,.365,.812+z);rings.add(o);rl.push([o,m,k])}
 /* praf în lumină */
 const nd=small?70:150,dp=new Float32Array(nd*3),ds=new Float32Array(nd);for(let i=0;i<nd;i++){dp[i*3]=(Math.random()-.4)*7;dp[i*3+1]=Math.random()*2.6;dp[i*3+2]=(Math.random()-.35)*6;ds[i]=.3+Math.random()**3*1.6}
 const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));dg.setAttribute('s',new T.BufferAttribute(ds,1));
 const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{t:{value:0},k:{value:1},px:{value:1}},vertexShader:'attribute float s;uniform float t,px;varying float a;void main(){vec3 p=position;p.y=mod(p.y+t*.025*s,2.6);p.x+=sin(t*.13+position.z*3.)*.12;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(px*s*16./-v.z,px*9.);a=smoothstep(.0,.3,p.y)*smoothstep(2.6,1.9,p.y)/(1.+s);}',fragmentShader:'uniform float k;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.92,.96,smoothstep(.5,.05,d)*a*k*.5);}'});const dust=new T.Points(dg,dm);dust.frustumCulled=false;scene.add(dust);
 /* podeaua */
 const fs=new T.Scene(),fu={uShade:{value:null},uBox:{value:new T.Vector4()},uX:{value:0},uCarA:{value:1},uA:{value:1},uL:{value:1},uW:{value:0},uC:{value:new T.Vector3()}};
 const fm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:fu,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:HEX+`uniform sampler2D uShade;uniform vec4 uBox;uniform float uX,uCarA,uA,uL,uW;uniform vec3 uC;varying vec3 w;
  void main(){vec2 q=vec2((w.x-uX-uBox.x)/(uBox.y-uBox.x),(-w.z-uBox.z)/(uBox.w-uBox.z));float sh=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)sh=mix(1.,pow(texture2D(uShade,q).r,1.9),uCarA);
   float rw=length((w.xz-vec2(0.,.812))*vec2(1.25,1.));sh*=mix(1.,smoothstep(-.05,.62,rw)*.8+.2,uW);
   float r=length((w.xz-vec2(1.4,.4))*vec2(.62,1.));float pool=exp(-r*r*.085);vec3 V=normalize(cameraPosition-w);float fr=pow(1.-max(V.y,0.),4.);
   vec4 h=hexc(w.xz*.92);float dc=length(cameraPosition-w);float ln=smoothstep(.5-.0016*dc,.5,hexd(h.xy))*(1.-smoothstep(5.,14.,dc));
   vec3 c=mix(vec3(.0040,.0140,.0180),vec3(.0230,.0760,.0930),pool)*(.35+.65*uL);c+=vec3(.045,.11,.13)*fr*.30*uL;c*=1.-ln*.45;c*=mix(.05,1.,sh);
   float ed=1.-smoothstep(5.5,15.,length(w.xz-vec2(1.6,0.)));float a=mix(.93,.70,clamp(fr*1.6,0.,1.))*ed*uA;a=max(a,(1.-sh)*.9*ed*uA);
   gl_FragColor=vec4(pow(c,vec3(1./2.2)),a);}`});
 const floor=new T.Mesh(new T.PlaneGeometry(44,34).rotateX(-Math.PI/2),fm);floor.position.set(1.6,0,0);floor.frustumCulled=false;fs.add(floor);

 /* toate shaderele se compilează o singură dată, în paralel, cât timp modelele încă se despachetează; fiecare material trimite o probă */
 const pm=new T.PMREMGenerator(R),es=envScene();pm._setSize(256);const r0=pm._allocateTargets(),g0=new T.PlaneGeometry(1,1),bl=new T.Mesh(g0,pm._blurMaterial);
 const pr=new T.Group(),pi=new T.Scene(),ps=new T.Scene();scene.environment=pi.environment=r0.texture;pi.add(L1,L2,L3);const s2=sun.clone();ps.add(s2,s2.target,new T.Mesh(g0,new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})));
 for(const m of['otel','etrier','cauciuc','disc'])pr.add(new T.Mesh(g0,material(m)));for(const m of['otel','vopsea_sus','geam','clar','cauciuc','disc','etrier'])pr.add(new T.Mesh(g0,material(m,{car:true})));for(const m of['otel','etrier','disc'])pi.add(new T.Mesh(g0,material(m,{int:true})));pi.add(new T.Mesh(g0,material('otel',{int:true,u:{v:{value:1},cut:{value:-99}}})));
 pr.add(new T.Sprite(new T.SpriteMaterial({map:softTex('dot'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));
 const early=shaders([()=>{scene.add(pr);R.compile(scene,cam);scene.remove(pr);R.compile(fs,cam);R.compile(bs,cam)},()=>{R.setRenderTarget(rt);R.compile(ps,cam);R.compile(pi,cam);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(r0);R.compile(bl,cam);R.compile(es,cam);R.toneMapping=tm;R.setRenderTarget(null)}],()=>matsOf(scene,pr,fs,bs,pi,ps,bl,es));
 const[{roata:DR,masina:DC,interior:DI,motor:DM}]=await Promise.all([data,early]);
 const env=pm.fromScene(es,.034,.1,80).texture;scene.environment=env;pm.dispose();r0.dispose();await tick();

 /* roata, pe grupe */
 const W=new T.Group();W.position.set(0,.365,.812);world.add(W);const gr={},geo={},U={};
 {let c=0;for(const k in DR.parts){const[g,m]=k.split('|');if(!gr[g]){gr[g]=new T.Group();gr[g].name=g;W.add(gr[g]);U[g]={v:{value:1},cut:{value:-99}}}
   const q=shape(DR.parts[k]);geo[k]=q;const o=new T.Mesh(q,material(m,{u:U[g]}));o.castShadow=o.receiveShadow=true;gr[g].add(o);if(++c%12===0)await tick()}}
 /* mașina */
 const car=new T.Group(),shell=new T.Group(),cut={value:0};world.add(car);car.add(shell);const cu=off=>({car:true,u:{v:{value:1},cut},off});
 const sh=DC.umbra,shade=new T.DataTexture(sh.d,sh.w,sh.h,T.RedFormat);shade.minFilter=shade.magFilter=T.LinearFilter;shade.needsUpdate=true;shade.userData=sh.box;fu.uShade.value=shade;fu.uBox.value.set(...sh.box);
 for(const k in DC.parts){const m=k.split('|')[1],o=new T.Mesh(shape(DC.parts[k]),material(m,cu()));o.castShadow=false;o.receiveShadow=false;if(m==='geam'||m==='clar')o.renderOrder=3;shell.add(o)}await tick();
 const spinners=[];for(const[x,z,ry]of[[2.9,.812,0],[0,-.812,Math.PI],[2.9,-.812,Math.PI]]){const g=new T.Group(),q=new T.Group();g.position.set(x,.365,z);g.rotation.y=ry;g.add(q);const off=new T.Vector3(x,.365,z);
  for(const k in geo){const[a,m]=k.split('|');if(!['anvelopa','janta','prezoane','disc','etrier'].includes(a)||(z<0&&a!=='anvelopa'&&a!=='janta'))continue;const o=new T.Mesh(geo[k],material(m,cu(off)));(a==='etrier'?g:q).add(o)}car.add(g);spinners.push([q,ry?-1:1])}
 /* compartimentul motor: se randează separat, puțin neclar, în spatele pieselor */
 const inS=new T.Scene();inS.environment=env;const iw=new T.Group();inS.add(iw);
 {for(const m in DI.parts){const mt=material(m,{int:true});mt.envMapIntensity=m.startsWith('tabla')?.42:.72;iw.add(new T.Mesh(shape(DI.parts[m]),mt))}await tick();
  const g=new T.Group();g.position.set(0,.365,-.812);g.rotation.y=Math.PI;for(const k in geo){const[a,m]=k.split('|');if(['anvelopa','janta','disc','etrier','arc','amortizor','amort_sus','brat','fuzeta'].includes(a)){const q=material(m,{int:true});q.envMapIntensity=.7;g.add(new T.Mesh(geo[k],q))}}iw.add(g)}
 /* motorul, pe piese: o dată clar, în față, și o dată neclar, în fundal */
 const Mo=new T.Group(),Mb=new T.Group(),mo={},mb={},UM={},UB={};world.add(Mo);iw.add(Mb);
 {let c=0;for(const k in DM.parts){const[g,m]=k.split('|');if(!mo[g]){Mo.add(mo[g]=new T.Group());Mb.add(mb[g]=new T.Group());UM[g]={v:{value:0},cut:{value:-99}};UB[g]={v:{value:1},cut:{value:-99}};mo[g].userData.off=new T.Vector3()}
   const q=shape(DM.parts[k]),a=new T.Mesh(q,material(m,{u:UM[g]})),b=new T.Mesh(q,material(m,{int:true,u:UB[g]}));b.material.envMapIntensity=.72;a.castShadow=a.receiveShadow=true;mo[g].add(a);mb[g].add(b);if(++c%12===0)await tick()}}
 /* ce se învârte: centrul axului (y,z) și turația */
 const ZC=.430,GA=[[.052,.028],[.046,.034],[.040,.040],[.034,.046],[.028,.052]],TP=[0,1,2].map(k=>k/3*TAU+Math.PI/2);
 const RT={arbore1:[ZC+.028,0,1],sincron:[ZC+.028,0,1],arbore2:[ZC-.052,0,-.55],volanta:[ZC,0,.5],disc_a:[ZC,0,.5],placa:[ZC,0,.5],turbo_ti:[.545,.305,7],turbo_ci:[.545,.305,7],comp_a:[ZC,.200,2.2],comp_p:[ZC,.200,2.2],solar:[ZC,0,1.4],port:[ZC,0,1.4*18/66],pachet:[ZC,0,1.4*18/66],vilbrochen:[ZC,0,1.5]};for(let i=0;i<5;i++){RT['ga'+i]=[ZC+.028,0,1];RT['gb'+i]=[ZC-.052,0,-GA[4-i][0]/GA[4-i][1]]}
 const turn=(g,c,s,th,ph=0)=>{ // rotire în jurul unui ax paralel cu mașina; ph = rotirea pe orbită
  let y=c,z=s;if(ph){const u=c-ZC;y=ZC+u*Math.cos(ph)-s*Math.sin(ph);z=u*Math.sin(ph)+s*Math.cos(ph)}
  const C=Math.cos(th),Q=Math.sin(th);g.rotation.x=th;g.position.y+=y-(c*C-s*Q);g.position.z+=z-(c*Q+s*C)};
 L1.position.set(.25,.93,.15);L2.position.set(-.5,.30,.45);L3.position.set(1,2.2,2.6);inS.add(L1,L2,L3);
 /* faruri: halouri */
 const halo=softTex('dot'),HL=[];for(const[x,y,z,s]of[[-.72,.640,.55,.56],[-.56,.655,.74,.40],[-.72,.640,-.55,.44]]){const o=new T.Sprite(new T.SpriteMaterial({map:halo,color:'#dff1ff',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));o.position.set(x-.05,y,z);o.scale.setScalar(s*1.5);shell.add(o);HL.push(o)}

 /* stările de scroll: poziții [x,y,z] față de butuc și vizibilitate */
 const O={prezoane:[0,0,0,1],janta:[0,0,0,1],anvelopa:[0,0,0,1],etrier:[0,0,0,1],placute:[0,0,0,1],disc:[0,0,0,1],butuc:[0,0,0,1],rulment:[0,0,0,1],fuzeta:[0,0,0,1],planetara:[0,0,0,1],amortizor:[0,0,0,1],amort_sus:[0,0,0,1],arc:[0,0,0,1],brat:[0,0,0,1],bieleta:[0,0,0,1],furtun:[0,0,0,1]};
 const ART={...O,prezoane:[0,0,1.3,0],janta:[0,0,1.0,0],anvelopa:[0,0,.62,0],etrier:[-.5,0,.4,0],placute:[-.4,0,.4,0],disc:[0,0,.55,0],butuc:[0,0,.20,1],rulment:[0,0,.105,1],furtun:[0,0,0,0],brat:[0,-.085,0,1],bieleta:[.10,-.02,.07,1],planetara:[0,0,-.06,1]};
 const NW=Object.fromEntries(Object.entries(ART).map(([k,v])=>[k,[v[0],v[1],v[2],0]]));
 /* motorul: [x,y,z] = piesă clară, 0 = scoasă din cadru, nimic = rămâne neclară, în fundal */
 const MG=Object.keys(mo),ms=q=>Object.fromEntries(MG.map(g=>{const k=g in q?g:g.replace(/\d+$/,''),v=q[k];return[g,k in q?(v?[...v,1,0]:[0,0,0,0,0]):[0,0,0,0,1]]})),H0=[0,0,0],NE={galerie:0,turbo_t:0,turbo_ti:0,turbo_m:0,turbo_ci:0,turbo_c:0},NA={aer_b:0,aer_c:0,filtru_aer:0},ND={dist_capac:0,came:0,curea_d:0,pinion_v:0,rola:0,pompa_a:0},NF={filtru_ulei:0,filtru_b:0},NC={compresor:0,comp_p:0,comp_a:0,conducta_ac:0,uscator:0},NB={buson:0,bujii:0},NI={injectoare:0,rampa:0},NQ={cutie_c:0,arbore:0,ga:0,gb:0,sincron:0,coroana_p:0,solar:0,sat:0,port:0,pachet:0},NK={curea_a:0,alternator:0};
 /* ce stă ascuns sub un capac închis nu se mai desenează */
 const IN=Object.fromEntries(MG.map(g=>[g,/^(piston|vilbrochen)/.test(g)?'chiuloasa':/^(ga\d|gb\d|arbore|sincron|coroana_p|solar|sat\d|port|pachet|disc_a|placa|rulment_p|volanta)/.test(g)?'cutie_c':/^(came|curea_d|pinion_v|rola|pompa_a)/.test(g)?'dist_capac':0]));
 const EN={bloc:H0,chiuloasa:H0,capac:H0,baie:H0};
 const S=[
  {az:-37,el:8,s:.60,m:1.04,t:[.01,.055,0],f:1,o:O,k:ms({})},
  {az:-33,el:7,s:.515,m:1.06,t:[.02,.135,-.10],o:ART,k:ms({})},
  {az:27,el:17,s:.53,m:1.08,t:[-.08,.285,-.50],o:NW,k:ms({...EN,...NC,...NE,...NK,aer_b:H0,filtru_aer:[0,.10,0],aer_c:[0,.215,0],filtru_ulei:[.02,-.02,.17],filtru_b:[.01,0,.05],bujii:[0,.17,0],buson:[0,.13,0]})},
  {az:52,el:10,s:.42,m:1.05,t:[-.20,.195,-.76],o:NW,k:ms({...EN,...NA,...NC,...NK,...NE,...NI,buson:H0,bujii:H0,dist_capac:[-.06,-.03,.35],curea_d:[-.075,0,0],came:H0,pinion_v:H0,rola:[-.02,0,0],pompa_a:H0})},
  {az:24,el:19,s:.40,m:1.12,t:[.075,.41,-.77],o:NW,k:ms({bloc:H0,chiuloasa:H0,capac:H0,...NA,...NE,...NC,...NK,buson:H0,bujii:H0,injectoare:[0,.135,0],rampa:[0,.185,.02]})},
  {az:25,el:9,s:.74,m:.90,t:[.09,.19,-.80],o:NW,k:ms({...NA,...NE,...NC,...NK,...NF,...ND,...NI,bujii:0,buson:[0,.36,0],capac:[0,.36,0],chiuloasa:[0,.215,0],piston:[0,.10,0],bloc:H0,vilbrochen:[0,-.155,0],baie:[0,-.235,0]})},
  {az:-9,el:9,s:.37,m:1.10,t:[.455,.175,-.40],o:NW,k:ms({...NA,...NC,galerie:H0,turbo_t:[-.175,0,.12],turbo_ti:[-.08,0,.12],turbo_m:[0,0,.12],turbo_ci:[.075,0,.12],turbo_c:[.175,0,.12]})},
  {az:29,el:12,s:.47,m:1.08,t:[-.33,.135,-.50],o:NW,k:ms({...NA,...NF,compresor:[.13,0,.04],comp_p:[.055,0,.05],comp_a:[-.02,0,.06],conducta_ac:H0,uscator:H0,condensator:H0})},
  {az:-47,el:12,s:.37,m:1.05,t:[.61,.065,-.80],o:NW,k:ms({...NE,...NQ,...NA,...NC,bloc:H0,volanta:H0,disc_a:[.115,0,0],placa:[.24,0,0],rulment_p:[.37,0,0]})},
  {az:-23,el:14,s:.385,m:1.2,t:[.90,.055,-.80],o:NW,k:ms({...NE,...NA,...NC,cutie_c:0,rulment_p:0,arbore1:[0,.03,0],ga:[0,.03,0],sincron:[0,.03,0],arbore2:H0,gb:H0,coroana_p:[.07,0,0],solar:[.07,0,0],sat:[.07,0,0],port:[.115,0,0],pachet:[.165,0,0]})},
  {az:36,el:6,s:2.24,m:1.18,t:[1.5,.25,-.812],f:1,o:O,k:ms({}),w:1}];
 const SUS=new Set(['fuzeta','planetara','amortizor','amort_sus','arc','brat','bieleta','furtun']);let full=false;const names=Object.keys(O),AX=new T.Vector3(-.0585,.980,-.187).normalize(),B0=new T.Vector3(.012,.135,-.085); // axa amortizorului
 /* etichete ancorate de piese; la motor, în coordonatele mașinii */
 const TAGS=[[],
  [['Arc și amortizor','arc',[-.075,.36,-.13]],['Rulment și butuc','butuc',[-.02,.074,-.012]],['Bieletă','bieleta',[.150,.050,-.27]],['Braț și pivot','brat',[.09,-.175,-.20]]],
  [['Filtru de aer','filtru_aer',[-.27,.725,.32]],['Bujii','bujii',[.255,.79,-.03]],['Filtru de ulei','filtru_ulei',[.01,.375,.262]],['Ulei de motor','buson',[.345,.795,-.08]]],
  [['Curea de distribuție','curea_d',[-.262,.60,.088]],['Pinioane','came0',[-.272,.700,.055]],['Rolă întinzătoare','rola',[-.273,.56,-.066]],['Capac','dist_capac',[-.284,.62,.03]]],
  [['Rampă comună','rampa',[.02,.834,.108]],['Injector','injectoare',[.035,.70,.050]],['Conductă de înaltă presiune','rampa',[.255,.866,.080]],['Senzor de presiune','rampa',[-.262,.822,.110]]],
  [['Chiulasă','chiuloasa',[.40,.645,.15]],['Pistoane','piston0',[-.185,.575,.04]],['Bloc motor','bloc',[.40,.50,.14]],['Arbore cotit','vilbrochen',[-.27,.43,.01]]],
  [['Turbina','turbo_t',[.40,.60,.385]],['Ax și palete','turbo_ti',[.408,.565,.31]],['Lagăr cu ulei','turbo_m',[.462,.590,.312]],['Compresor','turbo_c',[.525,.60,.40]]],
  [['Condensator','condensator',[-.668,.56,.30]],['Filtru uscător','uscator',[-.575,.60,.52]],['Compresor de AC','compresor',[-.20,.455,.248]],['Ambreiaj compresor','comp_a',[-.345,.45,.225]]],
  [['Volantă','volanta',[.445,.55,.05]],['Disc','disc_a',[.460,.515,.05]],['Placă de presiune','placa',[.485,.32,.075]],['Rulment de presiune','rulment_p',[.53,.455,.02]]],
  [['Cutie manuală','gb2',[.69,.350,.03]],['Sincroane','sincron',[.656,.490,.026]],['Cutie automată','coroana_p',[.90,.49,.03]],['Lamele','pachet',[.975,.375,.03]]],[]];
 let Wd=0,Hd=0,mob=false,lv0=0;
 const size=()=>{Wd=el.clientWidth;Hd=el.clientHeight;if(!Wd||!Hd)return;mob=Wd<=820;const pr=Math.min(devicePixelRatio||1,mob?1.75:2,Math.sqrt(3.4e6/(Wd*Hd)));if(!lv0)R.setPixelRatio(Math.max(1,pr));lv0=innerWidth;R.setSize(Wd,Hd,false);{const q=R.getPixelRatio()*(small?.55:.66);rt.setSize(Math.round(Wd*q),Math.round(Hd*q))}cam.aspect=Wd/Hd;dm.uniforms.px.value=Math.max(1,pr)*Hd/420};
 new ResizeObserver(size).observe(el);size();el.append(R.domElement);
 const END=3.7;let I=calm||skip?END:0,spin=0,px=0,py=0,mx=0,my=0,time=0,bounce=0,lastStep=0;const v3=new T.Vector3(),v4=new T.Vector3(),tgt=new T.Vector3(),q0=new T.Quaternion();
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}},{passive:true});
 const nmat=[];scene.traverse(o=>{if(o.material?.userData?.u&&o.parent&&o.material.customProgramCacheKey().startsWith('false,true'))nmat.push(o)});
 function draw(p,vel=0,dt=.016){
  if(!Wd)return;time+=dt;const i=Math.min(S.length-2,Math.floor(p)),u=cl((p-i-(mob?.36:.12))/(mob?.58:.76)),W5=S[i+1].w,t=W5?ease(cl(u/.46)):ease(u),tc=W5?ease(cl((u-.30)/.70)):t,a=S[i],b=S[i+1],L=(k)=>mix(a[k],b[k],tc);
  I=Math.min(END,I+dt*(p>.03?3.2:1));
  const lit=cl(I/.55),zm=ease(cl((I-1.35)/1.9)),d0=cl(I/1.3),dx=9*(1-d0)**2.5,op=I<1.3?0:.02+5.2*cl((I-1.3)/1.9)**1.7,R0=W5&&u>.42?mix(5.2,0,cl((u-.42)/.50)**.62):op,inn=R0<5.1,ins=R0>.001;
  if(!calm){px+=(mx-px)*.05;py+=(my-py)*.05;spin-=vel*.0016+dt*.10*zm}
  // mașina
  car.visible=inn;car.position.x=dx;const st=Math.max(0,I-.98),pit=I<.98?.004*cl(I*3):.017*Math.exp(-st*3.1)*Math.cos(st*9.5);shell.rotation.z=calm?0:pit;shell.position.y=-Math.abs(pit)*.6;
  cut.value=R0;const roll=-dx/.365;for(const[g,k]of spinners)g.rotation.z=-roll*k;
  const hl=cl((1.05-R0)/.3)*(.85+.15*Math.sin(time*2.1));for(const h of HL)h.material.opacity=hl*.55;
  W.position.x=dx;
  // piesele
  for(const k of names){const A=a.o[k],B=b.o[k],g=gr[k];if(!g)continue;g.position.set(mix(A[0],B[0],t),mix(A[1],B[1],t),mix(A[2],B[2],t));let v=mix(A[3],B[3],t);if(A[3]!==B[3])v=B[3]?cl((t-.28)/.72):1-cl(t/.72);U[k].v.value=v;g.visible=v>.002&&(full||R0>.001||!SUS.has(k))}
  const sp=spin-roll;for(const k of['anvelopa','janta','prezoane','disc','butuc'])gr[k].rotation.z=sp;gr.placute.rotation.z=gr.etrier.rotation.z=0;
  // motorul
  {const pm=ease(cl((u-.12)/.88)),th=calm?0:time;for(const g of MG){const A=a.k[g],B=b.k[g],G_=mo[g],F=(x,y,c,d,h)=>x===y?x:y?cl((h-c)/.45):1-cl((h-d)/.45);
    const v=F(A[3],B[3],.05,B[4]?.42:.06,t),w=F(A[4],B[4],.35,B[3]?.42:.06,t);UM[g].v.value=v;UB[g].v.value=w;const on=v>.002&&p>.02,z=IN[g],bl=w>.002&&!(z&&a.k[z][4]&&b.k[z][4]);G_.visible=full||on;mb[g].visible=full||bl;if(!on&&!bl&&!full)continue;
    const o=G_.userData.off.set(mix(A[0],B[0],pm),mix(A[1],B[1],pm),mix(A[2],B[2],pm));G_.position.copy(o);
    const q=RT[g];if(q)turn(G_,q[0],q[1],on?th*q[2]:0);else if(g.startsWith('sat')){const i=+g[3],fc=on?th*1.4*18/66:0,fs=on?th*1.4:0;turn(G_,ZC+.0398*Math.sin(TP[i]),-.0398*Math.cos(TP[i]),fc-(fs-fc)*1.2,fc)}
    else if(g.startsWith('piston'))G_.position.y+=.034*(Math.cos(+g[6]*TAU/3+(on?th*1.5:0))-1);
    mb[g].position.copy(G_.position);mb[g].rotation.x=G_.rotation.x}}
  // arcul lucrează când ajungem la amortizor
  if(p>.55&&p<1.6){bounce+=dt}else bounce=0;const bq=calm?0:.055*Math.exp(-bounce*1.15)*Math.cos(bounce*7.2)*cl(bounce*4),cq=(p>.4&&p<1.7)?bq+.012*Math.sin(time*1.7):0;
  gr.amort_sus.position.addScaledVector(AX,-cq);{const g=gr.arc,k=1-cq/.27;q0.setFromUnitVectors(v3.set(0,1,0),AX);const zp=g.position.clone();g.matrixAutoUpdate=false;v4.copy(B0).addScaledVector(AX,.181);const m=g.matrix.makeTranslation(zp.x,zp.y,zp.z);const Q=new T.Matrix4().makeRotationFromQuaternion(q0),Qi=Q.clone().invert();m.multiply(new T.Matrix4().makeTranslation(v4.x,v4.y,v4.z)).multiply(Q).multiply(new T.Matrix4().makeScale(1,k,1)).multiply(Qi).multiply(new T.Matrix4().makeTranslation(-v4.x,-v4.y,-v4.z));g.matrixWorldNeedsUpdate=true}
  // camera
  const asp=cam.aspect,az0=mob?58:38,el0=mob?5.5:5,az=T.MathUtils.degToRad(mix(az0-I*1.6,L('az'),zm)-px*16*zm-px*5*(1-zm)),e_=T.MathUtils.degToRad(mix(el0,L('el'),zm)+py*9*zm);
  const sv=(W5?Math.exp(mix(Math.log(a.s),Math.log(b.s),tc)):L('s'))*(mob?mix(a.m||1,b.m||1,tc):1),h1=mob?sv*.91/Math.min(asp,.60):sv*Math.max(1,mix(1.42,1.80,cl(p))/asp),h0=mob?2.12/asp*.92:Math.max(2.70/asp,1.20),hs=Math.exp(mix(Math.log(h0),Math.log(h1),zm)),fov=mix(26,W5?mix(40,26,tc):40,zm),D=hs/Math.tan(T.MathUtils.degToRad(fov/2));if(cam.fov!==fov)cam.fov=fov;
  tgt.set(mix(mob?.95:1.5,mix(a.t[0],b.t[0],tc),zm),mix(mob?.60:.70,.365+mix(a.t[1],b.t[1],tc),zm),mix(0,.812+mix(a.t[2],b.t[2],tc),zm));
  cam.position.set(tgt.x-Math.sin(az)*Math.cos(e_)*D,Math.max(.09,tgt.y+Math.sin(e_)*D),tgt.z+Math.cos(az)*Math.cos(e_)*D);cam.lookAt(tgt);cam.near=Math.max(.05,D*.08);cam.far=D+40;
  cam.setViewOffset(Wd,Hd,mob?(asp>.62?-Wd*.11*zm*(1-cl(p)):0):-Wd*mix(.195,asp<1.5?.225:.2,cl(p))*zm,mob?Hd*mix(.02,mix(-.012,.118,cl(p)),zm):-Hd*.045*(1-zm),Wd,Hd);cam.updateMatrixWorld();
  sun.position.set(tgt.x-1.5,tgt.y+3.4,tgt.z+2.7);sun.target.position.copy(tgt);{const r=mix(3.6,hs*1.55,zm),c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=.5;c.far=9;c.updateProjectionMatrix()}
  // lumini
  R.toneMappingExposure=mix(.25,1.22,ease(lit))*(1);for(const[m,r,k]of ceil){const on=cl((I-.04-r*.42)/.05),fl=on<1?on*(Math.sin(I*90*r)>.2?1:.2):1;m.opacity=mob?0:fl*k*.95*cl(1-R0/2)}for(const[m,k]of lamps)m.opacity=k*lit*cl(1-R0/2.5);
  for(const[o,m,k]of rl){m.opacity=0;o.rotation.z=time*.03*(k>.4?1:-1)+px*.3}rings.position.set(mix(a.t[0],b.t[0],t),mix(a.t[1],b.t[1],t),mix(a.t[2],b.t[2],t));
  dm.uniforms.t.value=time;dm.uniforms.k.value=lit;
  const fa=cl(1.0-R0/3.2),spun=spinners[1];cam.updateProjectionMatrix();
  for(const o of nmat)o.material.userData.nm&&o.material.userData.nm.value.copy(o.normalMatrix);
  if(ins){L1.position.x=.25+px*.9;L1.position.y=.93-py*.3;L1.intensity=2.2*(1+.04*Math.sin(time*2.3));G.fog.value.y=D+.1;iw.position.copy(shell.position);const sp2=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0x051d25,W5?cl(1.15-tc*2.4):ease(cl((zm-.6)/.38)));R.clear();if(p>1.2&&!W5){cam.near=D*(.74+.17*cl(p-8));cam.updateProjectionMatrix()}R.render(inS,cam);if(p>1.2&&!W5){cam.near=Math.max(.05,D*.08);cam.updateProjectionMatrix()}R.setClearColor(0,0);R.shadowMap.autoUpdate=sp2;bu.b.value=mix(.0,(p>.05||zm>.9)?1:zm,zm)*mix(.45,1,cl(p))*(W5?1-tc:1)*Hd*.0085;bu.px.value.set(1/Wd,1/Hd);bu.l.value=mob?0:zm*(W5?1-tc:1)}
  R.setRenderTarget(null);R.clear();spun[0].parent.visible=!ins;
  if(fa>.01){ // imaginea din podea
   G.mir.value=1;G.flip.value=-1;world.scale.y=-1;const si=sun.intensity;sun.intensity=0;R.shadowMap.autoUpdate=false;dust.visible=false;R.render(scene,cam);world.scale.y=1;G.mir.value=0;G.flip.value=1;sun.intensity=si;R.shadowMap.autoUpdate=true;dust.visible=true;world.updateMatrixWorld(true);
   fu.uX.value=dx;fu.uCarA.value=cl(1-R0/4.5);fu.uW.value=0;fu.uA.value=fa;fu.uL.value=lit;R.clearDepth();R.render(fs,cam);R.clearDepth()}
  if(ins){const cv=bu.l.value;bu.a.value=cl(R0/.05);R.render(bs,cam);R.clearDepth()}
  R.render(scene,cam);
 }
 function tags(step){const l=TAGS[step]||[];return l.map(([n,g,c])=>{v3.set(...c);if(mo[g]){Mo.updateWorldMatrix(true,false);v3.add(mo[g].userData.off).applyMatrix4(Mo.matrixWorld).project(cam);return[n,(v3.x*.5+.5)*Wd,(-v3.y*.5+.5)*Hd,v3.z]}gr[g].updateWorldMatrix(true,false);const r=gr[g].rotation.z;if(r)v3.applyAxisAngle(v4.set(0,0,1),-r);v3.applyMatrix4(gr[g].matrixWorld).project(cam);return[n,(v3.x*.5+.5)*Wd,(-v3.y*.5+.5)*Hd,v3.z]})}
 /* pregătire înainte de intro: shaderele, modelele și texturile ajung pe placa video cât se vede încărcarea, apoi se alege calitatea */
 async function warm(){
  const c=gx,keep=I,WGS=c.SYNC_GPU_COMMANDS_COMPLETE!==undefined;
  // așteaptă placa video fără să oprească pagina
  const done=()=>new Promise(r=>{if(!WGS){const p=new Uint8Array(4);c.readPixels(0,0,1,1,c.RGBA,c.UNSIGNED_BYTE,p);return r()}const s=c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE,0),e=performance.now()+4000,q=new MessageChannel();c.flush();q.port1.onmessage=()=>{if(c.getSyncParameter(s,c.SYNC_STATUS)===c.SIGNALED||performance.now()>e){c.deleteSync(s);q.port1.close();r()}else setTimeout(()=>q.port2.postMessage(0),1)};q.port2.postMessage(0)});
  const pass=async()=>{
   await shaders([()=>{R.setRenderTarget(null);R.compile(scene,cam)},()=>{R.compile(fs,cam);R.compile(bs,cam)},()=>{R.setRenderTarget(rt);R.compile(inS,cam)}],()=>matsOf(scene,fs,bs,inS));R.setRenderTarget(null);
   // modelele urcă în tranșe mici, desenate într-un colț de 2 pixeli
   const all=[];for(const s of[scene,inS])s.traverse(o=>{if(o.isMesh||o.isSprite)all.push([o,o.frustumCulled])});
   full=true;for(const[o]of all){o.frustumCulled=false;o.layers.set(5)}
   R.setScissorTest(true);R.setScissor(0,0,2,2);rt.scissorTest=true;rt.scissor.set(0,0,2,2);I=1.6;
   for(let k=0;k<all.length;){const L=[];let n=0;while(k<all.length&&(n<110000&&L.length<30||!L.length)){const o=all[k++][0];n+=o.geometry?.attributes.position?.count||0;o.layers.set(0);L.push(o)}draw(0,0,0);await done();for(const o of L)o.layers.set(5)}
   for(const[o]of all)o.layers.set(0);R.setScissorTest(false);rt.scissorTest=false;rt.scissor.set(0,0,rt.width,rt.height);
   for(const t of[1.15,END]){I=t;draw(0,0,0);await done()}
   full=false;for(const[o,f]of all)o.frustumCulled=f};
  await pass();
  if(!calm&&!skip)for(let k=0;k<2;k++){const m=[];for(const t of[1,1.7,1,1.7]){I=t;const a=performance.now();draw(0,0,0);await done();m.push(performance.now()-a);await tick()}m.sort((a,b)=>a-b);if((m[1]+m[2])/2<(k?26:15))break;lower();if(lvl===2)await pass();else{I=1;draw(0,0,0);await done()}}
  I=keep;draw(0,0,0);await done();
 }
 let lvl=0;const lower=()=>{if(++lvl===1)R.setPixelRatio(Math.max(.75,R.getPixelRatio()*.72));else if(lvl===2){R.shadowMap.enabled=false;sun.castShadow=false;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});R.setPixelRatio(Math.max(.6,R.getPixelRatio()*.8))}size()};
 return{draw,warm,tags,TAGS,lower,seek:t=>{I=t},get intro(){return I},END,R,scene,cam,gr,info:()=>R.info.render};
};
