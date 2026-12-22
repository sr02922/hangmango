/* scene.js: the 3D stage. A small WebGL2 renderer with no libraries, plus every model and animation.
   The game talks to it through the Stage object at the bottom of this file. */

const WORLDS = [
  { name:'Lagoon Drift',     rule:'The first letter is on the house.',                     sky:['#06354a','#0fa39c','#d6f5b0'], accent:'#ff7a3d', planet:['#ff9d5c','#ffe3a8'], ring:true,  prop:'rock',    pc:'#2f7f86' },
  { name:'Tangerine Rings',  rule:'Comets visit twice as often. Tap them.',                sky:['#8c1d2f','#f4662f','#ffd884'], accent:'#0f9ea8', planet:['#fff0c9','#f2a65a'], ring:true,  prop:'chunk',   pc:'#ffe0a6' },
  { name:'Bubblegum Belt',   rule:'Four right in a row mends one strand.',                 sky:['#7a1650','#f2649a','#ffe0d1'], accent:'#1a9fb8', planet:['#7fe0d6','#fff6e6'], ring:false, prop:'donut',   pc:'#ffd1dc' },
  { name:'Thunder Giant',    rule:'Two keys jam after every guess.',                       sky:['#0c1a55','#2c5fd6','#a9e3ff'], accent:'#ffc61a', planet:['#ffe36e','#ff9e3d'], ring:false, prop:'cloud',   pc:'#dcecff' },
  { name:'Ember Moon',       rule:'The rope starts with one strand fewer.',                sky:['#2a0710','#a81f1c','#ff9b45'], accent:'#ffb02e', planet:['#3b1517','#ff5b2e'], ring:false, prop:'ember',   pc:'#3a1418' },
  { name:'Glass Tundra',     rule:'Vowels stay frozen until you land two consonants.',     sky:['#2a5f9e','#8fd3ee','#ffffff'], accent:'#e8447a', planet:['#ffffff','#9ad7f0'], ring:true,  prop:'crystal', pc:'#c9f1ff' },
  { name:'Fern World',       rule:'The pack name is hidden.',                              sky:['#0d3b2c','#3f9b45','#eaf59b'], accent:'#ff5d4d', planet:['#2f7d3a','#c7e86b'], ring:false, prop:'pod',     pc:'#a7d948' },
  { name:'Gulp\'s Doorstep', rule:'Gulp is awake. Stall too long and he snaps a strand.',  sky:['#050409','#3b1a2e','#e8a13a'], accent:'#ffcf3f', planet:['#1b1220','#e2a03f'], ring:true,  prop:'shard',   pc:'#4a3140' },
];

const CREW = [
  { id:'mango',  name:'Mango',     cost:0,    bg:'#12a59c', line:'Fixes satellites. Forgets to look down.' },
  { id:'apple',  name:'Apple',     cost:300,  bg:'#ffc83d', line:'Newton\'s former colleague.' },
  { id:'cat',    name:'Cat',       cost:500,  bg:'#ff8f6b', line:'Eight lives left. Very calm about it.' },
  { id:'dog',    name:'Dog',       cost:500,  bg:'#57b7e8', line:'Would fetch a comet if you threw one.' },
  { id:'banana', name:'Banana',    cost:800,  bg:'#e2558c', line:'Slips a lot. Not on purpose.' },
  { id:'jackal', name:'Jackal',    cost:1200, bg:'#1c7a6e', line:'Laughs at danger, then checks the rope.' },
  { id:'snake',  name:'Snake',     cost:1600, bg:'#f3a92f', line:'Borrowed the arms and legs.' },
  { id:'junior', name:'Gulp Jr',   cost:-1,   bg:'#f25c3b', line:'Clear all eight worlds and he switches sides.' },
];
const ROPES = [
  { id:'classic', name:'Orange braid', cost:0,   c:['#ff6a2b','#fff1d8'] },
  { id:'candy',   name:'Candy cane',   cost:150, c:['#e8213d','#ffffff'] },
  { id:'mint',    name:'Mint floss',   cost:150, c:['#0fb89f','#d7fff3'] },
  { id:'vine',    name:'Jungle vine',  cost:300, c:['#3f8f2b','#b6de4a'] },
  { id:'cable',   name:'Power cable',  cost:300, c:['#1c2a4d','#38c6ff'] },
  { id:'noodle',  name:'Ramen',        cost:450, c:['#ffd873','#f3b23c'] },
  { id:'rainbow', name:'Rainbow',      cost:800, c:['#ff3b3b','#ff9f1c','#ffe14d','#2ec46d','#2b8cff','#c64dff'] },
  { id:'gold',    name:'Solid gold',   cost:1500,c:['#ffcf40','#fff0a8'] },
];
const HULLS = [
  { id:'white', name:'Factory white', cost:0,   c:['#f4f6f5','#ff5a2c'] },
  { id:'lemon', name:'Lemon cab',     cost:200, c:['#ffd02e','#1b1740'] },
  { id:'rose',  name:'Rose tin',      cost:200, c:['#ff8fb0','#ffffff'] },
  { id:'navy',  name:'Night bus',     cost:400, c:['#22357a','#ffd02e'] },
  { id:'moss',  name:'Moss truck',    cost:400, c:['#5e8f3a','#fff1c9'] },
  { id:'chrome',name:'Lava shuttle',  cost:900, c:['#2a1a1e','#ff4a1c'] },
];

const Stage = (() => {
  /* ---------- maths ---------- */
  const hex = h => [1,3,5].map(i => Math.pow(parseInt(h.substr(i,2),16)/255, 2.2));
  const mix = (a,b,t) => a + (b-a)*t, clamp = (x,a=0,b=1) => Math.max(a, Math.min(b,x));
  const damp = (a,b,k,dt) => mix(a,b,1-Math.exp(-k*dt));
  const ID = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  function mul(a,b,o=new Float32Array(16)){
    for(let c=0;c<4;c++) for(let r=0;r<4;r++)
      o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
    return o;
  }
  function trs(p,r,s){
    const [x,y,z]=r, cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
    return new Float32Array([
      s[0]*(cy*cz), s[0]*(cx*sz+sx*sy*cz), s[0]*(sx*sz-cx*sy*cz), 0,
      s[1]*(-cy*sz), s[1]*(cx*cz-sx*sy*sz), s[1]*(sx*cz+cx*sy*sz), 0,
      s[2]*sy, s[2]*(-sx*cy), s[2]*(cx*cy), 0,
      p[0],p[1],p[2],1]);
  }
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

  let gl, cv, W=1,H=1, prog={}, geo={}, quad, ok=false, quality='auto', autoScale=1, still=false;

  /* ---------- shaders ---------- */
  const VS=`#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t;
  uniform mat4 M,VP; out vec3 vN,vW,vL; out vec2 vT;
  void main(){ vec4 w=M*vec4(p,1.); vW=w.xyz; vL=p; vT=t; vN=transpose(inverse(mat3(M)))*n; gl_Position=VP*w; }`;
  const NOISE=`
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
  const HEAD=`#version 300 es
  precision highp float; in vec3 vN,vW,vL; in vec2 vT; out vec4 o;
  uniform vec3 eye,skyT,skyM,skyB,col,col2; uniform float T;
  vec3 tone(vec3 c){c=c/(1.+c*.18);return pow(clamp(c,0.,1.),vec3(1./2.2));}
  vec3 env(vec3 r){float y=r.y*.5+.5;return mix(mix(skyB,skyM,smoothstep(0.,.5,y)),mix(skyM,vec3(1.1),.35),smoothstep(.5,1.,y));}`;
  const FS={
    vinyl:HEAD+`uniform vec4 g; uniform float rough,emit,flash; // g: gradient axis xy, offset, width
    void main(){ vec3 N=normalize(vN),V=normalize(eye-vW),L=normalize(vec3(-.45,.75,.6)),R=reflect(-V,N);
      float k=smoothstep(g.z-g.w,g.z+g.w,dot(vL.xy,g.xy)); vec3 c=mix(col,col2,k);
      float d=dot(N,L), wrap=smoothstep(-.35,.95,d);
      vec3 amb=mix(skyB,skyT,.5-N.y*.5)*.32+vec3(.16);
      vec3 q=c*(amb+vec3(1.12,1.07,1.)*wrap);
      float fr=pow(1.-max(dot(N,V),0.),4.);
      float box=smoothstep(.90-.18*rough,.93+.02*rough,dot(R,normalize(vec3(-.42,.72,.62))));
      float strip=smoothstep(.93,.95,dot(R,normalize(vec3(.75,.15,.6))));
      q+=env(R)*(.05+.55*fr)*(1.-rough*.75)+vec3(1.)*(box*.55+strip*.13)*(1.-rough);
      q+=skyM*fr*.28; q=mix(q,c*1.25,emit); q=mix(q,vec3(1.4,.25,.2),flash*.55);
      o=vec4(tone(q),1.); }`,
    glass:HEAD+`void main(){ vec3 N=normalize(vN),V=normalize(eye-vW),R=reflect(-V,N); float fr=pow(1.-max(dot(N,V),0.),2.6);
      float win=smoothstep(.955,.975,dot(R,normalize(vec3(-.62,.92,.02))))*.9+.35*smoothstep(.975,.99,dot(R,normalize(vec3(.85,.35,-.1))));
      vec3 c=env(R)*.8+vec3(.15); o=vec4(tone(mix(c,vec3(1.2),clamp(win,0.,1.))),clamp(.05+fr*.62+win*.75,0.,.95)); }`,
    planet:HEAD+NOISE+`void main(){ vec3 N=normalize(vN),V=normalize(eye-vW),L=normalize(vec3(-.6,.55,.45));
      vec3 q=normalize(vL); float w=fbm(vec2(atan(q.z,q.x)*1.6+T*.012,q.y*3.));
      float b=fbm(vec2(q.y*7.+w*2.6,w*1.4+3.)); vec3 c=mix(col,col2,smoothstep(.28,.68,b));
      c*=.86+.28*smoothstep(.45,.55,fract(q.y*4.+w)); float d=smoothstep(-.25,.9,dot(N,L));
      float fr=pow(1.-max(dot(N,V),0.),3.); vec3 r=c*(d*1.15+.05)+skyM*(.18+fr*1.1*(d+.2));
      o=vec4(tone(r),1.); }`,
    ring:HEAD+NOISE+`void main(){ float r=vT.y; float s=fbm(vec2(r*26.,1.))*1.2; float a=smoothstep(0.,.08,r)*smoothstep(1.,.9,r)*smoothstep(.12,.6,s);
      o=vec4(tone(mix(col,col2,s)),a*.8); }`,
    disc:HEAD+NOISE+`uniform float heat; void main(){ float r=vT.y,a=vT.x*6.28318; float sp=T*(1.5+heat*2.)/(r+.35);
      vec2 u=vec2(cos(a+sp+r*3.),sin(a+sp+r*3.))*(1.2+r*2.); float f=fbm(u*2.2+r*4.);
      float al=smoothstep(0.,.05,r)*pow(1.-r,1.25)*(.35+1.35*f);
      vec3 c=mix(vec3(1.7,1.5,1.15),mix(col,col2,smoothstep(.2,.9,r)),smoothstep(0.,.35,r)); c+=vec3(.9,.15,.02)*heat*(1.-r);
      o=vec4(tone(c),clamp(al*1.25,0.,1.)); }`,
    gulp:HEAD+NOISE+`uniform float heat; void main(){ vec3 N=normalize(vN),V=normalize(eye-vW); float fr=1.-max(dot(N,V),0.);
      float n=fbm(vL.xy*2.5+T*.25); vec3 c=vec3(.006,.004,.012); c+=mix(col,vec3(1.3,.2,.05),heat)*(pow(fr,3.2)*1.1+pow(fr,9.)*1.2);
      c+=vec3(.10,.08,.16)*smoothstep(.4,1.,dot(N,normalize(vec3(-.4,.8,.5))))*(.6+n*.6);
      o=vec4(tone(c),1.); }`,
    glow:HEAD+`uniform float alpha; void main(){ float d=length(vT-.5)*2.; float a=pow(max(0.,1.-d),2.4); o=vec4(tone(col),a*alpha); }`,
    part:`#version 300 es
    precision mediump float; in vec3 vN; in vec4 vC; out vec4 o;
    void main(){ float d=dot(normalize(vN),normalize(vec3(-.4,.8,.6)))*.35+.75; o=vec4(vC.rgb*d,vC.a); }`,
    sky:`#version 300 es
    precision highp float; in vec2 vT; out vec4 o; uniform vec3 skyT,skyM,skyB; uniform float sd;`+NOISE+`
    void main(){ vec2 p=vT*vec2(3.2,3.2)+sd*7.3; float a=fbm(p+fbm(p*1.3+4.)*1.6),b=fbm(p*1.7-a*1.8+9.);
      float y=vT.y+(a-.5)*.42; vec3 c=mix(skyB,skyM,smoothstep(-.02,.42,y)); c=mix(c,skyT,smoothstep(.38,1.02,y));
      c+=skyB*pow(b,3.)*1.15*(1.-smoothstep(.1,.95,y)*.45); c=mix(c,skyT*.55,smoothstep(.55,.85,a)*.42);
      c+=skyM*smoothstep(.62,.66,b)*.10;
      for(int i=0;i<3;i++){ float s=70.+float(i)*55.; vec2 g=vT*s,id=floor(g); float r=h21(id+float(i)*17.+sd); vec2 q=fract(g)-.5-(vec2(h21(id+3.),h21(id+8.))-.5)*.6;
        c+=vec3(1.)*step(.955,r)*smoothstep(.16,.0,length(q))*(.35+.65*fract(r*91.))*smoothstep(.12,.7,vT.y+.2);}
      c=c/(1.+c*.12); o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.); }`,
    blit:`#version 300 es
    precision highp float; in vec2 vT; out vec4 o; uniform sampler2D A,B; uniform float k; uniform vec4 cover;
    void main(){ vec2 u=(vT-.5)*cover.xy+.5+cover.zw; vec4 a=texture(A,u),b=texture(B,u); float w=smoothstep(k*1.5-.5,k*1.5,length(vT-.5)*.9);
      o=mix(b,a,w); }`,
  };
  const VQ=`#version 300 es
  layout(location=0) in vec3 p; out vec2 vT; void main(){vT=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}`;
  const VP_=`#version 300 es
  layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=3) in vec4 a; layout(location=4) in vec4 b; layout(location=5) in vec4 c;
  uniform mat4 VP; out vec3 vN; out vec4 vC;
  void main(){ float s=sin(b.x),k=cos(b.x),s2=sin(b.y),k2=cos(b.y); mat3 R=mat3(k,s,0.,-s,k,0.,0.,0.,1.)*mat3(k2,0.,-s2,0.,1.,0.,s2,0.,k2);
    vN=R*n; vC=c; gl_Position=VP*vec4(a.xyz+R*(p*vec3(1.,b.z,b.w)*a.w),1.); }`;

  function compile(vs,fs){
    const p=gl.createProgram();
    for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const h=gl.createShader(t); gl.shaderSource(h,s.trim()); gl.compileShader(h);
      if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p,h);
    }
    gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u={}, n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){ const a=gl.getActiveUniform(p,i).name; u[a]=gl.getUniformLocation(p,a); }
    return {p,u};
  }

  /* ---------- geometry: every shape is a parametric surface ---------- */
  function surf(fn,nu,nv,flip){
    const P=[],N=[],Tx=[],I=[],e=1e-3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,p=fn(u,v), vv=clamp(v,e*2,1-e*2);
      const a=fn(u-e,vv),b=fn(u+e,vv),c=fn(u,vv-e),d=fn(u,vv+e);
      const s=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],t=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];
      let n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]]; const l=(Math.hypot(...n)||1)*(flip?-1:1);
      P.push(...p); N.push(n[0]/l,n[1]/l,n[2]/l); Tx.push(u,v);
      if(i<nu&&j<nv){const q=j*(nu+1)+i; I.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1);}
    }
    return mesh(P,N,Tx,I);
  }
  function mesh(P,N,Tx,I){
    const vao=gl.createVertexArray(); gl.bindVertexArray(vao);
    [[P,3],[N,3],[Tx,2]].forEach(([d,s],i)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,s,gl.FLOAT,false,0,0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    gl.bindVertexArray(null); return {vao,n:I.length};
  }
  const TAU=Math.PI*2;
  // v runs bottom to top, u runs around; f(theta 0..pi from bottom) gives [radius, y]
  const lathe=(f,nu=28,nv=20,mod)=>surf((u,v)=>{ const [r,y]=f(v),a=-u*TAU; const p=[r*Math.cos(a),y,r*Math.sin(a)]; return mod?mod(p,u,v):p; },nu,nv);
  const ball=(mod,nu=32,nv=22)=>lathe(v=>[Math.sin(v*Math.PI),-Math.cos(v*Math.PI)],nu,nv,mod);
  const capsule=(len,r=1)=>lathe(v=>{ const a=v*Math.PI; return [r*Math.sin(a),-r*Math.cos(a)+(v>.5?len/2:-len/2)]; },18,16);
  const profile=pts=>lathe(v=>{ const x=v*(pts.length-1),i=Math.min(pts.length-2,Math.floor(x)),t=x-i,s=t*t*(3-2*t); return [mix(pts[i][0],pts[i+1][0],s),mix(pts[i][1],pts[i+1][1],t)]; },36,pts.length*5);
  const torus=(r,arc=1,nu=40,nv=10)=>surf((u,v)=>{ const a=u*TAU*arc,b=v*TAU,q=1+r*Math.cos(b); return [q*Math.cos(a),q*Math.sin(a),r*Math.sin(b)]; },nu,nv);
  const tube=(curve,r,nu=40,nv=8)=>surf((u,v)=>{ const p=curve(u),q=curve(u+.004),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1; const z=d.map(x=>x/l);
      const up=Math.abs(z[1])<.9?[0,1,0]:[1,0,0]; let x=[up[1]*z[2]-up[2]*z[1],up[2]*z[0]-up[0]*z[2],up[0]*z[1]-up[1]*z[0]]; const m=Math.hypot(...x)||1; x=x.map(k=>k/m);
      const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],a=v*TAU; return [0,1,2].map(i=>p[i]+r*(x[i]*Math.cos(a)+y[i]*Math.sin(a))); },nu,nv);
  const pw=(x,e)=>Math.sign(x)*Math.pow(Math.abs(x),e);
  const rbox=()=>surf((u,v)=>{ const a=-u*TAU,b=(v-.5)*Math.PI,c=pw(Math.cos(b),.35); return [c*pw(Math.cos(a),.35),pw(Math.sin(b),.35),c*pw(Math.sin(a),.35)]; },32,18);
  const ringG=()=>surf((u,v)=>{ const a=u*TAU,r=1+v; return [r*Math.cos(a),0,r*Math.sin(a)]; },72,6);
  const faceted=(rough,sx=1,sy=1)=>{ // low-poly rock with flat normals
    const P=[],N=[],T=[],I=[],pt=[]; const g=(1+Math.sqrt(5))/2;
    [[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].forEach(p=>{ const l=Math.hypot(...p),k=1+(rnd()-.5)*rough; pt.push([p[0]/l*k*sx,p[1]/l*k*sy,p[2]/l*k*sx]); });
    [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].forEach(f=>{
      const [a,b,c]=f.map(i=>pt[i]),s=b.map((x,i)=>x-a[i]),t=c.map((x,i)=>x-a[i]); const n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n);
      for(const p of [a,b,c]){ I.push(P.length/3); P.push(...p); N.push(n[0]/l,n[1]/l,n[2]/l); T.push(0,0); } });
    return mesh(P,N,T,I);
  };

  /* ---------- scene graph ---------- */
  const node=(m,mat,p=[0,0,0],r=[0,0,0],s=1)=>({m,mat,p:[...p],r:[...r],s:Array.isArray(s)?[...s]:[s,s,s],k:[],v:true});
  const add=(a,...b)=>{ a.k.push(...b.filter(Boolean)); return a; };
  const M=(c,x={})=>({sh:'vinyl',col:hex(c),col2:hex(x.c2||c),g:x.g||[0,1,99,1],rough:x.rough??.35,emit:x.emit||0});
  const GLASS={sh:'glass'};

  let G={};           // named nodes
  let world=0, crew='mango', rope='classic', hull='white';
  let sky, skyA, skyB2, skyK=1;

  function buildGeo(){
    geo={ ball:ball(), lo:ball(null,14,10), cap:capsule(1.4), cap2:capsule(2.6), box:rbox(), ring:ringG(), torus:torus(.16), thin:torus(.07), donut:torus(.42,1,28,14),
      smile:torus(.17,.5,20,8), cone:profile([[0,0],[1,0],[.96,.12],[.5,1],[.0,1.9]].map(([a,b])=>[a,b])),
      saucer:profile([[0,-.62],[.7,-.6],[1.25,-.42],[2.02,-.06],[2.06,.07],[1.35,.36],[.85,.52],[0,.56]]),
      cyl:profile([[0,-1],[1,-1],[1,-.96],[1,.96],[1,1],[0,1]]),
      mango:ball(p=>{ const y=p[1]; return [p[0]*(1-.16*y)+.16*y*y-.05,y*1.13,p[2]*.95*(1-.13*y)]; }),
      apple:ball(p=>{ const r=Math.hypot(p[0],p[2]); return [p[0]*1.08*(1+.08*p[1]),p[1]*(1-.34*Math.exp(-r*r*7)),p[2]*1.05*(1+.08*p[1])]; },32,26),
      banana:lathe(v=>[Math.pow(Math.sin(v*Math.PI),.55)*.52*(1-.35*Math.pow(Math.abs(v-.5)*2,3)),(v-.5)*2.9],24,26,p=>[p[0]+.34*p[1]*p[1]*.62-.2,p[1],p[2]]),
      hood:ball(p=>[p[0]*(1+.32*Math.exp(-Math.pow((p[1]+.35)*2.2,2))),p[1],p[2]*(p[2]>0?1:.55)]),
      strap:tube(t=>{ const a=mix(-1.15,1.5708,clamp(t)); return [.97*Math.cos(a),.97*Math.sin(a),-.12]; },.05),
      strand:tube(t=>{ const a=t*TAU*1.6; return [Math.cos(a),-t,Math.sin(a)]; },.5,96,7),
      rock:faceted(.5), chunk:faceted(.25,1,.55), crystal:faceted(.1,.42,1.5), shard:faceted(.9,.6,1.3), ember:faceted(.45),
      quad:mesh([-1,-1,0,1,-1,0,1,1,0,-1,1,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]),
    };
  }

  /* ---------- characters ---------- */
  const EYE_W=()=>M('#ffffff',{rough:.15}), INK=()=>M('#130f1f',{rough:.12});
  function face(o={}){
    const f=node(), x=o.x||.2, y=o.y??.07, z=o.z||.47, e=o.e||.15;
    const eyes=[-1,1].map(s=>{ const g=node(null,null,[s*x,y,z],[0,s*.25,0]); g.ball=node(geo.ball,o.white||EYE_W(),[0,0,0],[0,0,0],[e,e*1.18,e*.62]);
      g.pup=node(null,null,[0,0,e*.45]); add(g.pup,node(geo.ball,INK(),[0,0,0],[0,0,0],[e*.62,e*.74,e*.32]),node(geo.lo,M('#ffffff',{emit:1}),[-e*.2,e*.28,e*.27],[0,0,0],e*.2)); add(g,g.ball,g.pup); return g; });
    const brow=[-1,1].map(s=>node(geo.cap,M(o.brow||'#3a2016',{rough:.6}),[s*x,y+e*1.75,z-.02],[0,0,1.57],[.026,.055,.026]));
    const mc=o.mouth||'#4a1220', my=y-(o.my||.24), mz=z+(o.mz??.05);
    const smile=node(geo.smile,M(mc),[0,my+.06,mz],[0,0,Math.PI],[.12,.1,.12]);
    const oh=node(geo.ball,M(mc),[0,my,mz-.02],[0,0,0],[.075,.1,.05]);
    const grin=node(null,null,[0,my,mz-.03]); add(grin,node(geo.ball,M(mc),[0,0,0],[0,0,0],[.16,.12,.06]),node(geo.ball,M('#ff6f7d'),[0,-.06,.03],[0,0,0],[.09,.05,.04]),node(geo.box,EYE_W(),[0,.075,.035],[0,0,0],[.1,.025,.03]));
    const ck=o.cheek===null?[]:[-1,1].map(s=>node(geo.ball,M(o.cheek||'#ff7d6b',{rough:.8}),[s*(x+.16),y-.16,z-.09],[0,s*.6,0],[.075,.05,.03]));
    add(f,...eyes,...brow,smile,oh,grin,...ck); Object.assign(f,{eyes,brow,smile,oh,grin,browY:y+e*1.75}); return f;
  }
  const leaf=(p,r,s,c='#3e9b35')=>node(geo.ball,M(c,{c2:'#8fd14a',g:[1,0,0,1]}),p,r,s);
  const HEADS={
    mango(h){ const f=face({z:.5,x:.19}); add(h,node(geo.mango,M('#ffa617',{c2:'#ff4a2b',g:[.7,.75,.55,.75]}),[0,0,0],[0,0,-.12],.56),node(geo.cap,M('#6b4423',{rough:.8}),[.12,.66,0],[0,0,-.3],[.03,.05,.03]),leaf([.3,.68,0],[0,0,.25],[.2,.035,.09]),f); return f; },
    apple(h){ const f=face({z:.53}); add(h,node(geo.apple,M('#e3202f',{c2:'#ff8a4a',g:[.2,-1,.75,.4]}),[0,-.02,0],[0,0,0],.57),node(geo.cap,M('#5a3a1e',{rough:.8}),[.02,.5,0],[0,0,-.2],[.035,.09,.035]),leaf([.2,.6,0],[0,0,.4],[.17,.035,.09]),f); return f; },
    banana(h){ const f=face({z:.31,x:.14,e:.125,my:.21}); f.p=[-.08,.04,0]; add(h,node(geo.banana,M('#ffd21f',{c2:'#ffe96b',g:[1,0,.1,.5]}),[0,0,0],[0,0,0],[.6,.5,.62]),node(geo.ball,M('#5a3f1c',{rough:.8}),[.24,.71,0],[0,0,0],[.07,.09,.07]),node(geo.ball,M('#5a3f1c',{rough:.8}),[.24,-.71,0],[0,0,0],[.06,.06,.06]),f); return f; },
    cat(h){ const c='#5d6f96',f=face({z:.5,cheek:null,white:M('#eaff8a',{rough:.15}),mz:.1,my:.26,brow:'#36425f'});
      add(h,node(geo.ball,M(c),[0,0,0],[0,0,0],[.6,.52,.54]),node(geo.ball,M('#f3f5fb'),[0,-.17,.36],[0,0,0],[.24,.17,.22]),node(geo.ball,M('#ff7f94'),[0,-.07,.58],[0,0,0],[.05,.035,.035]));
      for(const s of [-1,1]){ add(h,node(geo.cone,M(c),[s*.33,.33,0],[0,0,-s*.35],[.19,.2,.11]),node(geo.cone,M('#ff9fb0'),[s*.33,.345,.05],[0,0,-s*.35],[.11,.15,.08])); for(const j of [0,1]) add(h,node(geo.cap2,M('#ffffff'),[s*.37,-.14-j*.08,.45],[0,s*.5,1.57+s*(j?.12:-.08)],[.008,.05,.008])); }
      add(h,f); return f; },
    dog(h){ const c='#f0c98c',f=face({z:.5,cheek:null,mz:.17,my:.31,brow:'#6b3f22'});
      add(h,node(geo.ball,M(c),[0,0,0],[0,0,0],[.57,.55,.54]),node(geo.ball,M('#fff3df'),[0,-.17,.4],[0,0,0],[.25,.19,.26]),node(geo.ball,INK(),[0,-.07,.65],[0,0,0],[.085,.06,.05]),node(geo.ball,M('#8a5230'),[.2,.08,.36],[0,.3,0],[.22,.24,.16]));
      h.ears=[-1,1].map(s=>node(null,null,[s*.45,.35,0],[0,0,s*.35])); h.ears.forEach(e=>add(h,add(e,node(geo.ball,M('#8a5230'),[0,-.24,0],[0,0,0],[.13,.32,.2])))); add(h,f); return f; },
    jackal(h){ const c='#d98a35',f=face({z:.47,x:.21,cheek:null,mz:.24,my:.29,brow:'#4a2a16'});
      add(h,node(geo.ball,M(c,{c2:'#a65c25',g:[0,1,.35,.4]}),[0,-.04,0],[0,0,0],[.52,.5,.5]),node(geo.cone,M('#f7d9a8'),[0,-.16,.26],[1.57,0,0],[.25,.24,.19]),node(geo.ball,INK(),[0,-.13,.71],[0,0,0],[.06,.05,.05]));
      for(const s of [-1,1]) add(h,node(geo.cone,M('#a65c25'),[s*.27,.27,-.02],[0,0,-s*.2],[.15,.3,.1]),node(geo.cone,M('#331a10'),[s*.27,.3,.06],[0,0,-s*.2],[.09,.22,.075])); add(h,f); return f; },
    snake(h){ const f=face({z:.45,x:.22,y:.16,cheek:null,white:M('#ffe14d',{rough:.15}),my:.36,mz:.07,brow:'#1f5a26'});
      add(h,node(geo.hood,M('#4fb53b',{c2:'#c9e86b',g:[0,-1,.15,.5]}),[0,0,0],[0,0,0],[.5,.56,.5])); for(const q of [[-.3,-.12,.3],[.3,-.12,.3],[0,.46,.24]]) add(h,node(geo.ball,M('#1f7a35'),q,[0,q[0],0],[.09,.09,.06]));
      h.tongue=node(null,null,[0,-.24,.5]); add(h.tongue,node(geo.cap2,M('#e8213d'),[0,0,.09],[1.57,0,0],[.018,.05,.01]),node(geo.cap,M('#e8213d'),[-.03,0,.22],[1.57,0,.5],[.014,.04,.01]),node(geo.cap,M('#e8213d'),[.03,0,.22],[1.57,0,-.5],[.014,.04,.01])); add(h,h.tongue,f); return f; },
    junior(h){ const f=face({z:.49,x:.2,e:.17,cheek:null,white:M('#ffe9a8',{rough:.15}),mouth:'#c41c33',brow:'#e2a03f'}); add(h,node(geo.ball,{sh:'gulp',col:hex('#ff9d3c')},[0,0,0],[0,0,0],.53),node(geo.ring,{sh:'disc',col:hex('#ffb03a'),col2:hex('#ff3d1c'),k:.4},[0,-.02,0],[.32,0,.12],.41),f); return f; },
  };
  function buildHero(id){
    const h=node(), acc={mango:'#0fa39c',apple:'#2f9b46',cat:'#ff7a3d',dog:'#2b7de0',banana:'#c23b8f',jackal:'#12807a',snake:'#ff5d4d',junior:'#ffb02e'}[id];
    const suit=()=>M('#f5f6f4',{rough:.4}), A=()=>M(acc,{rough:.3});
    const body=node(null,null,[0,-1.02,0]);                       // pivot at the head centre
    const head=node(); h.face=HEADS[id](head); h.head=head;
    const helm=node(geo.ball,GLASS,[0,0,0],[0,0,0],.86);
    add(body,head,node(geo.torus,A(),[0,-.68,0],[1.57,0,0],[.5,.5,.62]),
      node(geo.cap,suit(),[0,-1.03,0],[0,0,0],[.4,.28,.33]), node(geo.torus,A(),[0,-1.2,0],[1.57,0,0],[.36,.31,.36]),
      node(geo.box,M('#dfe4e6'),[0,-.98,.31],[-.08,0,0],[.17,.1,.05]), node(geo.ball,M('#ff4a2e',{emit:.5}),[-.08,-.98,.37],[0,0,0],.032), node(geo.ball,M('#ffd02e',{emit:.5}),[0,-.98,.375],[0,0,0],.032), node(geo.ball,M('#2ec46d',{emit:.5}),[.08,-.98,.37],[0,0,0],.032),
      node(geo.box,A(),[0,-.95,-.4],[0,0,0],[.33,.36,.17]),
      node(geo.strap,A(),[0,0,0]),node(geo.strap,A(),[0,0,0],[0,Math.PI,0]),
      node(geo.torus,M('#ffd02e',{rough:.2}),[0,1.03,-.1],[0,0,0],.11));
    h.arm=[-1,1].map(s=>{ const a=node(null,null,[s*.36,-.86,0],[0,0,s*.5]); add(a,node(geo.cap,suit(),[0,-.22,0],[0,0,0],[.115,.17,.115]),node(geo.torus,A(),[0,-.4,0],[1.57,0,0],[.1,.1,.12]),node(geo.ball,A(),[0,-.5,0],[0,0,0],[.135,.145,.135])); return a; });
    h.leg=[-1,1].map(s=>{ const a=node(null,null,[s*.18,-1.28,0]); add(a,node(geo.cap,suit(),[0,-.18,0],[0,0,0],[.135,.17,.135]),node(geo.torus,A(),[0,-.36,0],[1.57,0,0],[.12,.12,.14]),node(geo.ball,A(),[0,-.47,.06],[0,0,0],[.155,.12,.21])); return a; });
    add(body,...h.arm,...h.leg,helm); h.body=body; h.helm=helm; add(h,body); return h;
  }

  function buildScene(){
    G.root=node(); G.props=node(); G.stage=node();
    // Crane ship
    G.ship=node(null,null,[0,3.95,0]); buildShip();
    // Rope pivot, strands and hero
    G.pivot=node(null,null,[0,3.12,0]); G.strands=node(); add(G.pivot,G.strands); G.hero=null;
    // Gulp
    const g=G.gulp=node(null,null,[0,-4.2,0]); const b=g.b=node(null,null,[0,0,0],[-.3,0,0]);
    g.skin={sh:'gulp',col:hex('#ff9d3c'),heat:0}; g.disc={sh:'disc',col:hex('#ffb03a'),col2:hex('#ff3d1c'),heat:0};
    add(b,node(geo.ball,g.skin,[0,0,0],[0,0,0],1.55));
    g.eyes=[-1,1].map(s=>{ const e=node(null,null,[s*.52,.72,1.12],[-.25,s*.3,0]); e.w=node(geo.ball,EYE_W(),[0,0,0],[0,0,0],[.36,.4,.24]); e.pup=node(null,null,[0,0,.17]); add(e.pup,node(geo.ball,INK(),[0,0,0],[0,0,0],[.16,.19,.1]),node(geo.lo,M('#ffffff',{emit:1}),[-.05,.08,.08],[0,0,0],.045)); e.lid=node(geo.ball,M('#1a1022',{rough:.5}),[0,.3,.04],[0,0,0],[.42,.16,.3]); add(e,e.w,e.pup,e.lid); return e; });
    g.mouth=node(null,null,[0,-.14,1.46],[.1,0,0]); g.mb=node(geo.ball,M('#8e0f25',{c2:'#3a0410',g:[0,1,.1,.8]}),[0,0,0],[0,0,0],[.78,.3,.3]); g.tong=node(geo.ball,M('#ff6476'),[0,-.16,.2],[0,0,0],[.36,.14,.14]);
    g.teethT=[-2,-1,0,1,2].map(i=>node(geo.cone,EYE_W(),[i*.24,.2,.27-i*i*.035],[Math.PI,0,0],[.1,.13-Math.abs(i)*.015,.07]));
    g.teethB=[-1,1].map(i=>node(geo.cone,EYE_W(),[i*.34,-.2,.24],[0,0,0],[.09,.1,.07]));
    add(g.mouth,g.mb,g.tong,...g.teethT,...g.teethB); add(b,...g.eyes,g.mouth);
    g.ringN=node(geo.ring,g.disc,[0,-.15,0],[.3,0,.1],1.72); add(g,b,g.ringN);
    g.halo=node(geo.quad,{sh:'glow',col:hex('#ff9d3c'),alpha:.55},[0,0,-1.8],[0,0,0],4.6);
    // Backdrop
    G.planet=node(geo.ball,{sh:'planet',col:hex('#ffffff'),col2:hex('#ffffff')},[6,2,-26],[.25,0,-.3],4); G.pring=node(geo.ring,{sh:'ring',col:hex('#ffffff'),col2:hex('#ffffff')},[6,2,-26],[.5,0,-.35],5.4);
    G.phalo=node(geo.quad,{sh:'glow',col:[1,1,1],alpha:.5},[6,2,-27],[0,0,0],9);
    G.bubble=node(geo.ball,GLASS,[1.7,-1,1.2],[0,0,0],1.15); G.bubble.v=false;
    G.tw=[...Array(26)].map(()=>{ const n=node(geo.quad,{sh:'glow',col:[1.2,1.2,1.2],alpha:1},[(rnd()-.5)*34,(rnd()-.2)*16,-18],[0,0,0],.2+rnd()*.35); n.ph=rnd()*9; return n; });
    add(G.root,G.planet,G.props,G.ship,G.pivot,G.gulp,G.bubble);
    setCrew(crew); buildProps(); buildStrands(6);
  }
  function buildShip(){
    const c=HULLS.find(x=>x.id===hull).c, s=G.ship; s.k=[]; const A=()=>M(c[1],{rough:.25});
    s.spin=node(null,null,[0,0,0]);
    for(let i=0;i<10;i++){ const a=i/10*TAU; const l=node(geo.ball,M(i%2?'#ffd02e':'#5ff0df',{emit:1}),[Math.cos(a)*1.72,-.2,Math.sin(a)*1.72],[0,0,0],.095); l.lamp=i; add(s.spin,l); }
    s.pilot=node(null,null,[0,.62,.1]); add(s.pilot,node(geo.ball,M('#ffb8a0'),[0,0,0],[0,0,0],[.3,.3,.28]),...[-1,1].map(q=>node(geo.ball,INK(),[q*.1,.04,.26],[0,0,0],[.04,.055,.03])),node(geo.smile,INK(),[0,-.06,.27],[0,0,Math.PI],.06),node(geo.torus,A(),[0,.1,0],[1.35,0,0],[.29,.27,.3]));
    add(s,node(geo.saucer,M(c[0],{rough:.22})),node(geo.torus,A(),[0,.0,0],[1.57,0,0],[2.02,2.02,.45]),s.spin,s.pilot,
      node(geo.cyl,M('#3a3f55',{rough:.3}),[0,-.68,0],[0,0,0],[.42,.14,.42]),node(geo.cyl,A(),[0,-.82,0],[0,0,1.57],[.2,.32,.2]),
      ...[-1,1].map(q=>node(geo.cap,M('#3a3f55'),[q*1.15,-.5,.1],[0,0,q*.35],[.16,.14,.16])));
    s.dome=node(geo.ball,GLASS,[0,.5,0],[0,0,0],[.8,.74,.8]); s.k.push(s.dome);
    G.jets=[-1,1].map(q=>node(geo.quad,{sh:'glow',col:hex('#8ff3ff'),alpha:.8},[q*1.22,-.85,.1],[0,0,0],.55)); s.k.push(...G.jets);
  }
  function buildStrands(max){
    const c=ROPES.find(x=>x.id===rope).c; G.strands.k=[]; G.max=max;
    for(let i=0;i<max;i++){ const n=node(geo.strand,M(c[i%c.length],{rough:.3}),[0,0,0],[0,i/max*TAU,0],[.075,1,.075]); G.strands.k.push(n); }
  }
  function buildProps(){
    seed=101+world*77; const w=WORLDS[world]; G.props.k=[];
    const shape={rock:'rock',chunk:'chunk',donut:'donut',cloud:'ball',ember:'ember',crystal:'crystal',pod:'ball',shard:'shard'}[w.prop];
    for(let i=0;i<24;i++){
      const z=-5-rnd()*14, s=.14+rnd()*.5, x=(rnd()-.5)*(17-z*.75), y=(rnd()-.45)*(9-z*.35), big=i<4?1.9:1;
      const mat=w.prop==='donut'?M(['#ffd1dc','#8ce8de','#fff3b8','#ff8fb4'][i%4],{rough:.25}):w.prop==='ember'?M(w.pc,{c2:'#ff6a1f',g:[.3,-1,.45,.18],rough:.7}):M(w.pc,{c2:w.prop==='pod'?'#ff7d5c':w.sky[1],g:[.2,-1,.35,.6],rough:w.prop==='crystal'?.08:.6});
      const n=node(geo[shape],mat,[x,y,z],[rnd()*6,rnd()*6,rnd()*6],s*big);
      if(w.prop==='cloud'){ n.r=[0,0,0]; n.s=[s*2*big,s*big,s*big]; add(n,node(geo.ball,mat,[-.45,.45,0],[0,0,0],[.5,.8,.7]),node(geo.ball,mat,[.35,.35,.1],[0,0,0],[.45,.7,.7])); }
      if(w.prop==='pod') add(n,node(geo.ball,M('#3f8f2b'),[0,.95,0],[0,0,.5],[.6,.12,.25]));
      Object.assign(n,{y0:y,ph:rnd()*9,sp:(rnd()-.5)*.4,fl:w.prop==='cloud'}); G.props.k.push(n);
    }
    G.planet.mat.col=hex(w.planet[0]); G.planet.mat.col2=hex(w.planet[1]); G.pring.mat.col=hex(w.planet[1]); G.pring.mat.col2=hex(w.planet[0]); G.pring.v=w.ring; G.phalo.mat.col=hex(w.sky[2]);
  }

  /* ---------- sky textures ---------- */
  const skyTex=[];
  function paintSky(i){
    if(skyTex[i]) return skyTex[i];
    const S=1024,t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,S,S,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    gl.viewport(0,0,S,S); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); const p=prog.sky; gl.useProgram(p.p); const w=WORLDS[i].sky.map(hex);
    gl.uniform3fv(p.u.skyT,w[0]); gl.uniform3fv(p.u.skyM,w[1]); gl.uniform3fv(p.u.skyB,w[2]); gl.uniform1f(p.u.sd,i+1); drawGeo(geo.quad);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.deleteFramebuffer(f); return skyTex[i]=t;
  }
  const drawGeo=g=>{ gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_SHORT,0); };

  /* ---------- particles (instanced confetti) ---------- */
  const PN=260, parts=[]; let pbuf,pvao,pdata=new Float32Array(PN*12);
  function initParts(){
    pvao=gl.createVertexArray(); gl.bindVertexArray(pvao);
    const P=[],N=[],I=[]; [[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].forEach(n=>{ const a=n[0]?[0,1,0]:[1,0,0],b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],q=P.length/3; [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>{ for(let k=0;k<3;k++)P.push((n[k]+a[k]*i+b[k]*j)*.5); N.push(...n); }); I.push(q,q+1,q+2,q,q+2,q+3); });
    [[P,3],[N,3]].forEach(([d,s],i)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i,s,gl.FLOAT,false,0,0); });
    pbuf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,pbuf); gl.bufferData(gl.ARRAY_BUFFER,pdata.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<3;i++){ gl.enableVertexAttribArray(3+i); gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,48,i*16); gl.vertexAttribDivisor(3+i,1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  function burst(at,n,cols,o={}){
    for(let i=0;i<n&&parts.length<PN;i++){ const a=Math.random()*TAU,u=Math.random()*2-1,s=(o.speed||4)*(.4+Math.random()*.8),q=Math.sqrt(1-u*u);
      parts.push({p:[at[0]+(Math.random()-.5)*(o.spread||.2),at[1]+(Math.random()-.5)*(o.spread||.2),at[2]+.3],v:[Math.cos(a)*q*s,u*s+(o.up||1.5),Math.sin(a)*q*s*.6],c:hex(cols[i%cols.length]).map(x=>Math.pow(x,1/2.2)),s:(o.size||.13)*(.6+Math.random()*.8),r:Math.random()*6,w:(Math.random()-.5)*14,l:0,t:(o.life||1.4)*(.7+Math.random()*.6),g:o.g??-5,sh:o.shape||[1.5,.18]}); }
  }

  /* ---------- state driven by the game ---------- */
  const st={ left:6,max:6,len:.75,ang:0,av:0,mood:'idle',moodT:0,act:null,actT:0,shake:0,heat:0,look:[0,0],gape:0,rev:0 };
  let region={x:0,y:0,w:1,h:1}, VP=ID(), eye=[0,0,20], cam={cx:0,cy:0,u:1}, camT={cx:0,cy:0,u:1}, par=[0,0];
  const HS=1.2, lenFor=()=>.5+1.45*(1-st.left/st.max);

  function setCrew(id){ crew=id; if(!gl) return; if(G.hero) G.pivot.k=G.pivot.k.filter(x=>x!==G.hero); G.hero=buildHero(id); G.pivot.k.push(G.hero); }
  function setWorld(i,snap){ if(!ok){world=i;return;} if(i===world&&skyA){return;} const o=world; world=i; skyA=paintSky(o); skyB2=paintSky(i); skyK=snap?1:0; buildProps(); }
  function setStrands(left,max,snap){ if(max!==st.max||!G.strands||G.strands.k.length!==max){ st.max=max; if(ok) buildStrands(max);} st.left=left; if(snap) st.len=lenFor(); }
  function reset(){ st.act=null; st.actT=0; st.mood='idle'; if(!ok) return; G.hero.p[0]=0; G.hero.s=[1,1,1]; G.hero.body.r=[0,0,0]; G.bubble.v=false; if(!G.pivot.k.includes(G.hero)) G.pivot.k.push(G.hero); st.gape=0; }
  function mood(m,t=1){ st.mood=m; st.moodT=t; }
  const heroPos=()=>[Math.sin(st.ang)*(st.len+1.2),3.12-Math.cos(st.ang)*(st.len+1.2),0];
  function act(a){
    if(!ok) return; const h=heroPos();
    if(a==='good'){ mood('happy',.9); st.av+=(Math.random()-.5)*.5; burst(h,10,['#ffd02e','#ffffff',WORLDS[world].accent],{speed:3}); }
    if(a==='bad'){ mood('hurt',1.1); st.av+=(Math.random()<.5?-1:1)*1.5; st.shake=1; st.gape=1; const c=ROPES.find(x=>x.id===rope).c; burst([0,2.7,.2],22,c,{speed:3.6,shape:[.35,.35],size:.12}); }
    if(a==='mend'){ mood('happy',1.2); burst([0,2.6,.2],20,['#2ec46d','#ffffff','#a8ffd0'],{speed:2,g:0,shape:[1,1],size:.09}); }
    if(a==='pet'){ mood('happy',1); st.av+=(Math.random()<.5?-1:1)*1.1; burst(h,8,['#ff6f8d','#ffd02e'],{speed:2.4}); }
    if(a==='win'){ st.act='win'; st.actT=0; const c=['#ffd02e','#ff5a2c','#ffffff','#19c3b2','#ff7bac','#4a7dff']; burst(h,80,c,{speed:7,up:3,life:2.2,spread:1}); setTimeout(()=>burst([-2,2,0],50,c,{speed:6,up:3,life:2.2}),260); setTimeout(()=>burst([2,2,0],50,c,{speed:6,up:3,life:2.2}),480); }
    if(a==='lose'){ st.act='lose'; st.actT=0; st.lx=heroPos(); burst([0,2.6,0],26,ROPES.find(x=>x.id===rope).c,{speed:4,shape:[.35,.35]}); }
    if(a==='event') burst([0,3,0],24,['#ffffff','#ffd02e','#5ff0df'],{speed:4,g:-1,shape:[1,1],size:.09});
  }

  /* ---------- per-frame animation ---------- */
  let T=0,last=0,blink=2,slow=0,frames=0;
  function step(dt){
    T+=dt; const h=G.hero, f=h.face, calm=still?.25:1; st.actT+=dt; st.moodT-=dt; if(st.moodT<=0&&st.mood!=='idle') st.mood='idle';
    const lost=1-st.left/st.max, danger=st.left<=Math.max(1,Math.round(st.max*.34))&&!st.act;
    st.heat=damp(st.heat,danger?1:lost*.35,2.5,dt); st.shake=Math.max(0,st.shake-dt*2.4); st.gape=Math.max(danger?.45:0,st.gape-dt*1.1);
    // pendulum
    st.av+=(-st.ang*5.5-st.av*.75+Math.sin(T*.9)*.16*calm)*dt; st.ang=clamp(st.ang+st.av*dt*(still?.4:1),-.5,.5);
    let target=lenFor(); if(st.act==='win') target=.32; st.len=damp(st.len,target,st.act==='win'?3.4:7,dt);
    G.ship.p[1]=3.95+Math.sin(T*1.1)*.06*calm; G.ship.r=[.1,0,Math.sin(T*.7)*.03*calm-st.ang*.12]; G.ship.spin.r[1]=T*.35*calm; G.ship.pilot.r=[.1,Math.sin(T*.5)*.4,0]; G.ship.pilot.p[1]=.62+(st.mood==='hurt'?.06*Math.sin(T*40):0);
    G.pivot.p[1]=G.ship.p[1]-.83; G.pivot.r[2]=st.ang;
    G.strands.v=st.act!=='lose'; const thick=.06+.008*st.max;
    G.strands.k.forEach((n,i)=>{ n.v=i<st.left; n.s=[thick,st.len+.02,thick]; n.r[1]=i/st.max*TAU+T*.15; });
    // hero body
    const b=h.body, arms=h.arm, legs=h.leg; let aL=[-.0,0,-.55],aR=[0,0,.55],lg=[Math.sin(T*2)*.16*calm,-Math.sin(T*2)*.16*calm],sc=1+Math.sin(T*2.2)*.008;
    h.p[1]=-st.len; const wig=Math.sin(T*1.7)*.12*calm; aL[2]-=wig; aR[2]+=wig; aL[0]=Math.sin(T*1.3)*.2*calm; aR[0]=-Math.sin(T*1.1)*.2*calm;
    let look=[Math.sin(T*.6)*.02,Math.sin(T*.43)*.01],m='smile',br=0;
    if(danger){ m='oh'; br=.35; look=[Math.sin(T*3)*.01,-.045]; const k=Math.sin(T*13)*.16*calm; aL=[0,0,-2.3+k]; aR=[0,0,2.3+k]; lg=[Math.sin(T*9)*.5*calm,-Math.sin(T*9)*.5*calm]; }
    if(st.mood==='hurt'){ m='oh'; br=.5; look=[0,-.05]; const k=Math.sin(T*26)*.35; aL=[k,0,-2.5]; aR=[-k,0,2.5]; lg=[Math.sin(T*20)*.7,-Math.sin(T*20)*.7]; sc=1.03; }
    if(st.mood==='happy'){ m='grin'; br=-.15; aR=[0,0,2.6+Math.sin(T*14)*.3]; aL=[0,0,-.8]; look=[0,.03]; }
    b.r=[0,Math.sin(T*.5)*.18*calm,0]; b.s=[1,1,1];
    if(st.act==='win'){ m='grin'; br=-.2; aL=[0,0,-2.7+Math.sin(T*11)*.35]; aR=[0,0,2.7+Math.sin(T*11)*.35]; lg=[Math.sin(T*11)*.6,-Math.sin(T*11)*.6]; const t=st.actT; b.r[1]=still?0:t<1.1?(1-Math.pow(1-t/1.1,3))*TAU:Math.sin(T*3)*.25; sc=1+Math.abs(Math.sin(T*5.5))*.035; }
    const gu=G.gulp; let mo=.16+st.gape*.42+st.heat*.1, tilt=-.3-.12*st.heat, gs=1+st.heat*.1+Math.sin(T*1.5)*.012, sq=1;
    if(st.act==='lose'){
      const t=st.actT, y0=-st.len; m='oh'; br=.5; const k=Math.sin(T*24)*.4; aL=[k,0,-2.6]; aR=[-k,0,2.6]; lg=[k*1.5,-k*1.5];
      if(t<1.15){ const q=t/1.15; h.p[1]=mix(y0+.15*Math.sin(q*3),-6.1,q*q*q); b.r[2]=still?0:q*q*5; const s=mix(HS,.18,Math.pow(q,3)); h.s=[s,s,s]; mo=.35+.5*Math.min(1,q*1.6); tilt=mix(-.3,-.95,Math.min(1,q*1.8)); h.v=true; }
      else if(t<2.5){ h.v=false; mo=.06; tilt=-.2; sq=1+Math.sin((t-1.15)*16)*.07*(2.5-t); gs=1.12; }
      else { h.v=true; if(!st.spat){ st.spat=true; burst([.4,-3,1.4],18,['#ffffff','#bff5ff'],{speed:4,up:3,g:0,shape:[1,1],size:.1}); st.onBurp&&st.onBurp(); }
        const q=clamp((t-2.5)/.9),e=1-Math.pow(1-q,3); mo=.16+.55*(1-q); h.s=[.8,.8,.8]; const bx=mix(0,.2,e),by=mix(-3.1,-.35,e)+Math.sin(T*1.4)*.1*calm;
        h.p[0]=bx; h.p[1]=by-3.12+.8; b.r=[Math.sin(T*.8)*.2,Math.sin(T*.6)*.5,Math.sin(T*.9)*.35*calm]; b.p[1]=-1.02; m='smile'; br=.1; look=[Math.cos(T*4)*.04,Math.sin(T*4)*.04]; G.pivot.r[2]=0; aL=[0,0,-1.2]; aR=[0,0,1.2+Math.sin(T*6)*.4]; lg=[.3,-.2];
        G.bubble.v=true; const bs=1.36*e*(1+Math.sin(T*2)*.015); G.bubble.p=[bx,by-.4,.0]; G.bubble.s=[bs,bs*(1+Math.sin(T*2.3)*.02),bs]; }
    } else { h.v=true; h.s=[sc*HS,(2-sc)*HS,sc*HS]; st.spat=false; }
    const ez=(n,r,k=14)=>{ for(let i=0;i<3;i++) n.r[i]=damp(n.r[i],r[i],k,dt); };
    ez(arms[0],aL); ez(arms[1],aR); ez(legs[0],[lg[0],0,-.06]); ez(legs[1],[lg[1],0,.06]);
    // face
    blink-=dt; const bl=blink<0?Math.abs(Math.cos(clamp(-blink/.16)*Math.PI)):1; if(blink<-.16) blink=1.5+Math.random()*3.5;
    st.look[0]=damp(st.look[0],look[0]+par[0]*.03,9,dt); st.look[1]=damp(st.look[1],look[1],9,dt); const wide=m==='oh'?1.2:1;
    f.eyes.forEach(e=>{ e.s=[wide,wide*Math.max(.08,bl),1]; e.pup.p[0]=st.look[0]; e.pup.p[1]=st.look[1]; });
    f.brow.forEach((n,i)=>{ n.r[2]=1.57+(i?1:-1)*-br; n.p[1]=f.browY+Math.abs(br)*.07+(wide-1)*.15; });
    f.smile.v=m==='smile'; f.oh.v=m==='oh'; f.grin.v=m==='grin'; f.oh.s=[.075+.015*Math.sin(T*20),.1+.02*Math.sin(T*17),.05];
    if(h.head.ears) h.head.ears.forEach((e,i)=>e.r[2]=(i?1:-1)*(.35+Math.sin(T*3)*.05+Math.abs(st.av)*.25)); if(h.head.tongue) h.head.tongue.s=[1,1,(T%2.6)<.4?1+.3*Math.sin(T*40):.05];
    h.head.r=[st.act?0:-look[1]*2,Math.sin(T*.7)*.08,-st.ang*.4];
    // Gulp
    gu.p=[Math.sin(T*.4)*.1*calm,-4.2+st.heat*.22+Math.sin(T*.8)*.07*calm,0]; gu.s=[gs/Math.sqrt(sq),gs*sq,gs/Math.sqrt(sq)]; gu.b.r[0]=damp(gu.b.r[0],tilt,8,dt); gu.b.r[1]=Math.sin(T*.5)*.12*calm;
    gu.skin.heat=st.heat; gu.disc.heat=st.heat; gu.mb.s[1]=damp(gu.mb.s[1],mo,12,dt); const my=gu.mb.s[1];
    gu.teethT.forEach((n,i)=>n.p[1]=my*.72-Math.abs(i-2)*.045*(my*2)); gu.teethB.forEach(n=>n.p[1]=-my*.72); gu.teethT.concat(gu.teethB).forEach(n=>n.v=my>.13); gu.tong.p[1]=-my*.55; gu.tong.s[1]=my*.42;
    const hx=Math.sin(st.ang)*.5, ly=.09; const gb=Math.sin(T*.37)>.985?.1:1; gu.eyes.forEach((e,i)=>{ e.pup.p[0]=damp(e.pup.p[0],hx*.25,8,dt); e.pup.p[1]=ly+Math.sin(T*.9)*.01; e.w.s[1]=.4*gb; e.pup.s[1]=gb; e.lid.p[1]=damp(e.lid.p[1],st.act==='lose'&&st.actT>1.15?.12:.36-.1*st.heat,6,dt); e.lid.r[2]=(i?-1:1)*-(.1+.35*st.heat); });
    gu.ringN.r=[.3+Math.sin(T*.6)*.03,0,.1+Math.sin(T*.45)*.04];
    // backdrop
    for(const n of G.props.k){ if(!n.fl){ n.r[0]+=n.sp*dt*calm; n.r[1]+=n.sp*1.3*dt*calm; } n.p[1]=n.y0+Math.sin(T*.4+n.ph)*.25*calm; }
    G.jets.forEach((n,i)=>{ const s=.5+Math.sin(T*22+i)*.05; n.s=[s,s*1.5,s]; });
    for(let i=parts.length;i--;){ const p=parts[i]; p.l+=dt; if(p.l>p.t){parts.splice(i,1);continue;} p.v[1]+=p.g*dt; const d=Math.exp(-1.1*dt); for(let k=0;k<3;k++){p.v[k]*=d;p.p[k]+=p.v[k]*dt;} p.r+=p.w*dt; }
    skyK=Math.min(1,skyK+dt*.9);
  }

  /* ---------- drawing ---------- */
  let cur=null, tr=[], WS;
  function use(name,m){ const p=prog[name]; if(cur!==p){ cur=p; gl.useProgram(p.p); const u=p.u; if(u.VP)gl.uniformMatrix4fv(u.VP,false,VP); if(u.eye)gl.uniform3fv(u.eye,eye); if(u.skyT)gl.uniform3fv(u.skyT,WS[0]); if(u.skyM)gl.uniform3fv(u.skyM,WS[1]); if(u.skyB)gl.uniform3fv(u.skyB,WS[2]); if(u.T)gl.uniform1f(u.T,T); }
    return p.u; }
  function paint(n,W4){ const m=n.mat,u=use(m.sh); gl.uniformMatrix4fv(u.M,false,W4); if(u.col)gl.uniform3fv(u.col,m.col); if(u.col2)gl.uniform3fv(u.col2,m.col2||m.col); if(u.g)gl.uniform4fv(u.g,m.g); if(u.rough)gl.uniform1f(u.rough,m.rough); if(u.emit)gl.uniform1f(u.emit,m.emit); if(u.heat)gl.uniform1f(u.heat,m.heat||0); if(u.alpha)gl.uniform1f(u.alpha,m.alpha); if(u.flash)gl.uniform1f(u.flash,0); drawGeo(n.m); }
  const SEE={glass:1,disc:1,ring:1,glow:1};
  function walk(n,P){ if(!n.v) return; const W4=mul(P,trs(n.p,n.r,n.s)); if(n.m){ if(SEE[n.mat.sh]) tr.push([n,W4]); else paint(n,W4); } for(const k of n.k) walk(k,W4); }
  function camera(dt){
    const cw=cv.clientWidth||1,ch=cv.clientHeight||1; camT.u=Math.min(region.w/6.2,region.h/9.9); camT.cx=region.x+region.w/2; camT.cy=region.y+region.h/2;
    if(cam.u===1||!dt) Object.assign(cam,camT); else for(const k in cam) cam[k]=damp(cam[k],camT[k],5,dt);
    const f=1/Math.tan(.29), dist=ch/cam.u/2*f, near=dist*.2, far=dist+60, sh=st.shake*st.shake*(still?0:.12);
    eye=[par[0]*.5+Math.sin(T*61)*sh,par[1]*.3+Math.cos(T*53)*sh,dist];
    const a=cw/ch, P=new Float32Array([f/a,0,0,0, 0,f,0,0, 0,0,-(far+near)/(far-near),-1, 0,0,-2*far*near/(far-near),0]);
    P[8]=-(2*cam.cx/cw-1); P[9]=(2*cam.cy/ch-1);              // slide the picture so the hero sits in the free area
    const cyaw=-eye[0]/dist, cp=eye[1]/dist; VP=mul(P,mul(trs([0,0,0],[cp,cyaw,0],[1,1,1]),trs([-eye[0],-eye[1]-.42,-eye[2]],[0,0,0],[1,1,1])));
    // planet sits in the emptier corner of the whole screen
    const zz=26, k=(dist+zz)/dist, u=cam.u/k, land=cw>ch; const X=((land?cw*.93:cw*.9)-cam.cx)/u, Y=(cam.cy-(land?ch*.2:ch*.1))/u, R=(land?ch*.24:cw*.2)/u;
    G.planet.p=[X,Y,-zz]; G.planet.s=[R,R,R]; G.pring.p=[X,Y,-zz]; G.pring.s=[R*1.25,R*1.25,R*1.25]; G.phalo.p=[X,Y,-zz-1]; G.phalo.s=[R*2.1,R*2.1,1];
  }
  function draw(){
    WS=WORLDS[world].sky.map(hex); cur=null; tr=[]; gl.viewport(0,0,cv.width,cv.height);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    const p=prog.blit; gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,skyA||skyB2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,skyB2); gl.uniform1i(p.u.A,0); gl.uniform1i(p.u.B,1); gl.uniform1f(p.u.k,skyK*1.05);
    const a=cv.width/cv.height; gl.uniform4f(p.u.cover,a>1?.94:.94*a,a>1?.94/a*1.0+(a>1?(.94-.94/a)*.55:0):.94,par[0]*.012,-par[1]*.008); drawGeo(geo.quad);
    gl.activeTexture(gl.TEXTURE0);
    const tw=G.tw; gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE); for(const n of tw){ n.mat.alpha=.25+.55*Math.max(0,Math.sin(T*1.4+n.ph)); paint(n,trs(n.p,n.r,n.s)); } paint(G.phalo,trs(G.phalo.p,G.phalo.r,G.phalo.s));
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    walk(G.root,ID()); if(G.pring.v) tr.unshift([G.pring,trs(G.pring.p,G.pring.r,G.pring.s)]);
    gl.enable(gl.BLEND); gl.depthMask(false); const gh=G.gulp.halo; gl.blendFunc(gl.SRC_ALPHA,gl.ONE); paint(gh,trs([G.gulp.p[0],G.gulp.p[1],-1.8],[0,0,0],[4.4,4.4,1])); gh.mat.alpha=.35+.35*st.heat;
    for(const [n,m] of tr){ gl.blendFunc(gl.SRC_ALPHA,n.mat.sh==='glow'?gl.ONE:gl.ONE_MINUS_SRC_ALPHA); if(n.mat.sh==='glass'){ gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); } paint(n,m); gl.disable(gl.CULL_FACE); }
    if(parts.length){ gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true); parts.forEach((q,i)=>{ const e=clamp((q.t-q.l)*4); pdata.set([q.p[0],q.p[1],q.p[2],q.s*e,q.r,q.r*.7,q.sh[0],q.sh[1],q.c[0],q.c[1],q.c[2],1],i*12); }); const pp=prog.part; gl.useProgram(pp.p); gl.uniformMatrix4fv(pp.u.VP,false,VP); gl.bindBuffer(gl.ARRAY_BUFFER,pbuf); gl.bufferSubData(gl.ARRAY_BUFFER,0,pdata.subarray(0,parts.length*12)); gl.bindVertexArray(pvao); gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0,parts.length); cur=null; }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function resize(){ const q={low:1,medium:1.4,high:2.5,auto:2}[quality]||2, d=Math.min(window.devicePixelRatio||1,q)*(quality==='auto'?autoScale:1); const w=Math.max(1,Math.round(cv.clientWidth*d)),h=Math.max(1,Math.round(cv.clientHeight*d)); if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;} }
  let paused=false, onFrame=null;
  function loop(t){ requestAnimationFrame(loop); if(document.hidden||paused) { last=t; return; } const raw=(t-last)/1000; last=t; const dt=clamp(raw,0,.05);
    frames++; if(quality==='auto'&&frames>40&&raw<.5){ slow=mix(slow,raw,.04); if(slow>.030&&autoScale>.5){ autoScale=Math.max(.5,autoScale-.15); slow=.016; frames=0; } }
    resize(); step(dt); camera(dt); draw(); onFrame&&onFrame(dt); }

  function init(canvas,o={}){
    cv=canvas; Object.assign(st,{}); if(o.crew)crew=o.crew; if(o.rope)rope=o.rope; if(o.hull)hull=o.hull; if(o.world)world=o.world;
    try{
      gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}); if(!gl) return false;
      for(const k in FS) prog[k]=compile(k==='sky'||k==='blit'?VQ:k==='part'?VP_:VS,FS[k]);
      buildGeo(); initParts(); buildScene(); skyA=skyB2=paintSky(world); ok=true;
    }catch(e){ console.error('3D stage could not start:',e); gl=null; return false; }
    cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); paused=true; }); cv.addEventListener('webglcontextrestored',()=>location.reload());
    addEventListener('pointermove',e=>{ par=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2]; },{passive:true});
    requestAnimationFrame(t=>{last=t;loop(t);}); return true;
  }
  /* A still picture of a crew member, for the hangar cards. */
  const shots={};
  function portrait(id){
    if(shots[id]) return shots[id]; if(!ok) return ''; const S=220, bg=hex(CREW.find(c=>c.id===id).bg).map(x=>Math.pow(x,1/2.2)); const w=cv.width,h=cv.height, o={VP,eye,T}; const n=buildHero(id); T=0;
    cv.width=S; cv.height=S; gl.viewport(0,0,S,S); gl.clearColor(...bg,1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    n.face.oh.v=n.face.smile.v=false; n.arm[1].r[2]=2.5; n.arm[0].r[2]=-.7; n.body.r[1]=.25; if(n.head.tongue) n.head.tongue.s[2]=1;
    const f=5.7,d=9.5; eye=[0,0,d]; const P=new Float32Array([f,0,0,0,0,f,0,0,0,0,-1.5,-1,0,0,-8,0]); VP=mul(P,trs([0,1.42,-d],[0,0,0],[1,1,1])); WS=['#4b4f66','#c9d3dd','#ffffff'].map(hex); cur=null; tr=[]; walk(n,ID());
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.CULL_FACE); for(const [a,m] of tr){ if(a.mat.sh!=='glass')gl.disable(gl.CULL_FACE); paint(a,m); gl.enable(gl.CULL_FACE);} gl.disable(gl.CULL_FACE); gl.depthMask(true);
    const c=document.createElement('canvas'); c.width=c.height=S; c.getContext('2d').drawImage(cv,0,0); shots[id]=c.toDataURL('image/jpeg',.9); cv.width=w; cv.height=h; VP=o.VP; eye=o.eye; T=o.T; cur=null; if(G.root){ draw(); } return shots[id];
  }
  function heroScreen(){ if(!ok) return null; const p=heroPos(), v=[p[0],p[1]+.2,0,1], q=[0,1,3].map(i=>VP[i]*v[0]+VP[4+i]*v[1]+VP[8+i]*v[2]+VP[12+i]); return {x:(q[0]/q[2]*.5+.5)*cv.clientWidth,y:(.5-q[1]/q[2]*.5)*cv.clientHeight,u:cam.u}; }
  return { init, act, reset, setCrew, setWorld, setStrands, portrait, heroScreen, WORLDS,
    setRope(id){ rope=id; if(ok) buildStrands(st.max); }, setHull(id){ hull=id; if(ok) buildShip(); },
    setRegion(r){ region=r; }, setStill(b){ still=b; }, setQuality(q){ quality=q; autoScale=1; frames=0; },
    set onBurp(f){ st.onBurp=f; }, set onFrame(f){ onFrame=f; }, get ok(){ return ok; },
    test:{ st, tick(s){ for(let t=0;t<s;t+=1/30){ step(1/30); } resize(); camera(0); draw(); }, pause(b){ paused=b; } } };
})();
