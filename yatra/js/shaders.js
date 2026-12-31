// सारे शेडर। तस्वीर जैसी चीज़ें (धरती, तारे, आकाशगंगा) विज्ञान की हैं; चॉक की रेखाएँ बापूजी के वर्णन की।
const NOISE = `
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float fbm3(vec2 p){ float s=0.,a=.5; for(int i=0;i<3;i++){ s+=a*vnoise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
`;
// चॉक की परत: bodyPx = रेखा की लंबाई के साथ, edge = -1..1 रेखा के आर-पार
const CHALK = `
float chalk(float along,float edge,float seed){
  float streak=fbm3(vec2(along*.09+seed,edge*1.7+seed*3.));
  float grain=vnoise(vec2(along*.85+seed*9.,edge*3.4+seed));
  float body=1.-pow(abs(edge),2.2);
  return smoothstep(.34,.80,body*.62+streak*.42+grain*.26-.16);
}
`;
const HEAD = `#version 300 es
precision highp float;
`;

export const FULL_VS = `${HEAD}
out vec2 vP; uniform vec2 uRes;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); vP=vec2(p.x,p.y)*uRes; }`;

// ---------- पृष्ठभूमि: अंतरिक्ष, या 1998 का ब्लैकबोर्ड ----------
export const BACK_FS = `${HEAD}
in vec2 vP; out vec4 o; uniform vec2 uRes; uniform float uBoard,uT,uDpr; ${NOISE}
void main(){
  vec2 q=vP/uDpr; vec2 c=(vP-.5*uRes)/max(uRes.x,uRes.y);
  vec3 space=vec3(.004,.006,.014)*(1.-dot(c,c));
  float smear=fbm(q*vec2(.0045,.0090)+vec2(3.,1.));
  vec2 w=mat2(.94,.34,-.34,.94)*q; float wipe=fbm3(vec2(w.x*.0028,w.y*.034)+smear*1.4); float wipe2=fbm3(vec2(w.y*.0032+4.,w.x*.026)+smear);
  float dust=vnoise(q*.9)*.5+vnoise(q*2.1)*.5; float hazy=smoothstep(.36,.78,wipe)*.60+smoothstep(.45,.85,wipe2)*.34+smear*.30;
  vec3 board=vec3(.022,.046,.040)+vec3(.105,.125,.118)*hazy*hazy*(.72+.56*dust);
  board*=1.-1.05*dot(c,c);
  o=vec4(mix(space,board,uBoard)+(hash(vP)-.5)/255.,1.);
}`;

// ---------- बिंदु: तारे, आकाशगंगा, ब्रह्माण्डीय जाल ----------
export const PTS_VS = `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aCol;
uniform mat3 uR; uniform float uS,uV,uD,uF,uAsp,uDpr,uGain,uSize,uBreath,uHue,uHueMix,uMax,uT,uTwk; uniform vec3 uC; uniform vec2 uShift;
out vec3 vC; out float vB;
vec3 hue(float h){ return .5+.5*cos(6.2831*(h+vec3(0.,.33,.67))); }
void main(){
  vec3 w=(uR*aPos*uS*uBreath+uC)*uV; float z=uD-w.z;
  gl_Position=vec4(w.x*uF/uAsp+uShift.x*z,w.y*uF+uShift.y*z,0.,z);
  float m=fract(aCol.a*7.13), sz=.55+2.6*pow(m,6.)+.6*m;
  float px=uSize*sz*uDpr*clamp(uD/max(z,.05),.6,3.2);
  float want=px; px=clamp(px,1.2*uDpr,uMax*uDpr); gl_PointSize=px+1.;
  float tw=1.-uTwk*(.5+.5*sin(aCol.a*913.+uT*(.6+2.2*m)));
  vB=uGain*min(1.,want*want/(px*px))*tw*step(.02,z);
  vC=mix(aCol.rgb,hue(uHue)*dot(aCol.rgb,vec3(.4))*1.6,uHueMix);
}`;
export const PTS_FS = `${HEAD}
in vec3 vC; in float vB; out vec4 o;
void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; float a=exp(-d*3.2)-.04; o=vec4(vC*vB*a,0.); }`;

// ---------- सूरज और कोमल चमक ----------
export const GLOW_VS = `${HEAD}
uniform vec2 uPos,uRes; uniform float uR; out vec2 vQ;
void main(){ vec2 k=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1))[gl_VertexID]; vQ=k; gl_Position=vec4((uPos+k*uR)/uRes*2.-1.,0.,1.); }`;
export const GLOW_FS = `${HEAD}
in vec2 vQ; out vec4 o; uniform vec3 uCol; uniform float uGain,uCore;
void main(){ float d=length(vQ); if(d>1.) discard; float f=1.-d;
  float g=pow(f,5.)*.55+pow(f,2.2)*.10+smoothstep(uCore,uCore*.55,d)*1.0; o=vec4(uCol*g*uGain,0.); }`;

// ---------- ग्रह ----------
export const BALL_FS = `${HEAD}
in vec2 vQ; out vec4 o; uniform vec3 uCol,uCol2,uSun; uniform float uBand,uSeed,uAlpha,uRing,uPx; ${NOISE}
vec4 over(vec4 a,vec4 b){ return a+b*(1.-a.a); }
void main(){
  float k=uRing>0.?2.35:1.08; vec2 q=vQ*k; float d=length(q), aa=1.4/uPx; float m=smoothstep(1.+aa,1.-aa,d);
  float z=sqrt(max(0.,1.-min(d,1.)*min(d,1.))); vec3 n=vec3(q,z); float l=dot(n,uSun);
  float b=uBand>0.?fbm3(vec2(q.y*7.*uBand+uSeed,q.x*.8+fbm3(q*3.+uSeed))):fbm3(q*3.2+uSeed);
  vec3 col=mix(uCol,uCol2,smoothstep(.3,.7,b))*(.03+1.2*smoothstep(-.12,.95,l)); vec4 ball=vec4(col*m,m); o=ball;
  if(uRing>0.){ vec2 r=vec2(q.x*.95+q.y*.31,(q.y*.95-q.x*.31)/.33); float rr=length(r);
    float g=smoothstep(1.28,1.36,rr)*smoothstep(2.25,2.12,rr)*(1.-.75*smoothstep(.06,.0,abs(rr-1.86)))*(.55+.45*vnoise(vec2(rr*26.,1.)));
    vec4 ring=vec4(vec3(.88,.84,.77)*g*.85,g*.85); o=r.y<0.?over(ring,ball):over(ball,ring); }
  o*=uAlpha;
}`;

// ---------- धरती: NASA की तस्वीरें ----------
export const EARTH_FS = `${HEAD}
in vec2 vP; out vec4 o;
uniform sampler2D uDay,uLights,uClouds; uniform vec2 uC; uniform float uRad,uAlpha,uT,uReady,uNight,uDpr,uWave,uWaveAmp,uLift; uniform mat3 uM; uniform vec3 uSun,uYou; ${NOISE}
vec3 tex(sampler2D s,vec2 uv,vec2 dx,vec2 dy){ return textureGrad(s,uv,dx,dy).rgb; }
void main(){
  vec2 q=(vP-uC)/uRad; float d=length(q), px=1.5/uRad; vec4 c=vec4(0.);
  float sd=dot(normalize(vec3(q,.0001)),uSun);
  // वायुमंडल की पतली नीली किनार; धरती का किनारा इसी के ऊपर बैठता है, ताकि बीच में काली रेखा न दिखे
  float h=max(d-1.,0.), lit=mix(.16,1.,smoothstep(-.45,.55,dot(normalize(vec3(q/max(d,.001),.12)),uSun)))*(1.-.55*uNight);
  vec3 air=mix(vec3(.30,.55,1.),vec3(.72,.86,1.),exp(-h/.006))*(exp(-h/.0085)*.85+exp(-h/.032)*.26+exp(-h/.10)*.055)*lit; c=vec4(air,0.);
  if(d<1.){
    float z=sqrt(1.-d*d); vec3 n=vec3(q,z), g=uM*n; float lat=asin(clamp(g.y,-1.,1.)), lon=atan(g.x,g.z);
    vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.1415927); vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
    vec3 land=tex(uDay,uv,dx,dy); float li=tex(uLights,uv,dx,dy).r;
    vec2 cu=uv+vec2(uT*.00006,0.); float cl=tex(uClouds,cu,dx,dy).r;
    float detail=fbm3(uv*vec2(900.,450.))-.45; float water=smoothstep(.17,.03,dot(land,vec3(.8,.7,.55)));
    land*=1.+detail*.35*(1.-water); land=mix(land,vec3(.012,.040,.095)+land*.65,water);
    float l=dot(n,uSun); float day=smoothstep(-.10,.26,l)*(1.-uNight);
    vec3 col=land*1.5*day*(.35+.75*max(l,0.));
    vec3 hv=normalize(uSun+vec3(0,0,1)); col+=vec3(.55,.66,.78)*pow(max(dot(n,hv),0.),42.)*water*day*.55*(1.-cl);
    col=mix(col,vec3(.93,.96,1.)*(.10+.98*max(l,0.))*day,cl*.86*mix(.35,1.,day));
    vec3 lamp=vec3(1.,.84,.60)*pow(li,1.35)*1.9*(1.-cl*.55); // घरों की बत्तियाँ
    col+=lamp*(1.-day)*mix(1.,1.25,uNight); col+=(vec3(.012,.020,.044)+vec3(.05,.075,.13)*land*(1.-water*.6)+vec3(.05,.06,.08)*cl*.5)*(1.-day)*mix(.6,1.9,uNight)*(.35+.65*z);
    if(uWaveAmp>0.){ float a=acos(clamp(dot(g,uYou),-1.,1.)); // आपकी जगह से फैलती परमशांति की लहरें: शुद्ध सफ़ेद
      float w=0.; for(int i=0;i<4;i++){ float r=uWave-float(i)*.62; if(r>0.) w+=exp(-pow((a-r)/.045,2.))*exp(-r*.55); }
      col+=vec3(1.)*w*uWaveAmp*(.38+.9*li); col+=vec3(1.)*exp(-a*a*26.)*uWaveAmp*.38;
      float woke=smoothstep(uWave+.05,uWave-.35,a)*uLift; col+=lamp*woke*.7+vec3(.025,.045,.085)*woke*(1.-water*.7); }
    float rim=pow(1.-z,3.2); col+=mix(vec3(.12,.24,.52),vec3(.34,.58,1.),day)*rim*(.16+.30*uNight+1.0*smoothstep(-.3,.5,l)*(1.-uNight*.8));
    c=vec4(col*uReady+vec3(.010,.022,.050)*(1.-uReady)*(.3+max(l,0.)),1.); c=mix(vec4(air,0.),c,smoothstep(1.,1.-px*1.6,d));
  }
  o=c*uAlpha;
}`;

// ---------- आकाशगंगा की चकती: एक बार बनती है, फिर तस्वीर की तरह घूमती है ----------
export const GALTEX_FS = `${HEAD}
in vec2 vP; out vec4 o; uniform vec2 uRes; ${NOISE}
void main(){
  vec2 p=(vP/uRes*2.-1.)*1.12; float r=length(p), a=atan(p.y,p.x);
  vec2 w=p+.05*(vec2(fbm3(p*5.),fbm3(p*5.+9.))-.45);
  float rr=length(w), aa=atan(w.y,w.x), sp=log(rr+.03)*3.55;
  float n1=fbm(p*7.+3.), n2=fbm(p*19.+11.);
  float s1=.5+.5*cos(2.*(aa+sp)+.3), s2=.5+.5*cos(4.*(aa+sp*.94)+1.2);
  float arm=pow(s1,3.2)*1.0+pow(s2,5.)*.55; arm*=.35+1.25*n1;
  float lane=pow(.5+.5*cos(2.*(aa+sp)+.3+.95),7.)*smoothstep(.10,.28,rr)*(.35+1.1*n2);
  float disc=exp(-r*2.9)*(1.-smoothstep(.72,1.02,r));
  float bar=exp(-pow(length(vec2(p.x*.95+p.y*.30,(p.y*.95-p.x*.30)*2.6))/.17,2.));
  float bulge=exp(-r*r/.006)*.62+exp(-r/.075)*.62;
  vec3 col=vec3(.60,.72,1.)*arm*disc*2.1 + vec3(.80,.84,.95)*disc*.42 + vec3(1.,.975,.95)*(bulge+bar*.55);
  float hii=smoothstep(.70,.86,n2)*pow(s1,3.)*smoothstep(.14,.3,r)*disc; col+=vec3(1.,.42,.55)*hii*1.5;
  col*=1.-.86*clamp(lane*1.35,0.,1.)*(1.-smoothstep(.0,.12,bulge*.25));
  col=1.-exp(-col*1.25); o=vec4(col*smoothstep(1.06,.80,r),1.);
}`;
export const DISC_VS = `${HEAD}
uniform mat3 uR; uniform float uS,uV,uD,uF,uAsp,uExt; uniform vec3 uC; uniform vec2 uShift; out vec2 vQ; out float vZ;
void main(){ vec2 k=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1))[gl_VertexID]; vQ=k;
  vec3 w=(uR*vec3(k.x*uExt,0.,k.y*uExt)*uS+uC)*uV; float z=uD-w.z; vZ=z; gl_Position=vec4(w.x*uF/uAsp+uShift.x*z,w.y*uF+uShift.y*z,0.,z); }`;
export const DISC_FS = `${HEAD}
in vec2 vQ; in float vZ; out vec4 o; uniform sampler2D uTex; uniform float uGain;
void main(){ vec3 c=texture(uTex,vQ*.5+.5).rgb; o=vec4(c*uGain,0.); }`;

// ---------- चॉक: बोर्ड पर सपाट गोला, या 3D कक्षा ----------
export const CHALK_VS = `${HEAD}
layout(location=0) in vec2 aT; // x: 0..1 रेखा के साथ, y: ±1
uniform vec2 uRes,uShift; uniform vec2 uCp; uniform float uRp,uW,uDraw,uSeed,uMode,uOrb,uS,uV,uD,uF,uAsp,uWob; uniform mat3 uR; uniform vec3 uC;
out float vAlong,vEdge,vT; out float vFade;
vec2 flat_(float t){ float th=1.9+uSeed*2.4-t*6.2831853*1.035;
  float r=uRp*(1.+uWob*(.010*sin(th+uSeed*5.)+.007*sin(2.*th+uSeed*11.)+.0035*sin(5.*th+uSeed*3.))+uWob*.014*(t-.5));
  return uCp+r*vec2(cos(th),sin(th)); }
vec3 orb(float t){ float th=t*6.2831853; vec3 w=(uR*vec3(cos(th)*uOrb,0.,sin(th)*uOrb)*uS+uC)*uV; float z=uD-w.z;
  vec2 n=vec2(w.x*uF/uAsp,w.y*uF)/z+uShift; return vec3((n*.5+.5)*uRes,z); }
void main(){
  float t=aT.x*uDraw; vec2 a,b; float z=1.;
  if(uMode<.5){ a=flat_(t); b=flat_(t+.002); } else { vec3 p=orb(t),q=orb(t+.003); a=p.xy; b=q.xy; z=min(p.z,q.z); }
  vec2 d=b-a; d=d/max(length(d),1e-4); vec2 nrm=vec2(-d.y,d.x);
  float len=uMode<.5?uRp*6.5*t:uOrb*uS*uRp*6.2831*t; float press=.78+.34*sin(t*19.+uSeed*7.)*sin(t*7.3+uSeed);
  float w=uW*(uMode<.5?press:1.); vec2 p=a+nrm*aT.y*w*.5;
  gl_Position=z<.03?vec4(2.,2.,2.,1.):vec4(p/uRes*2.-1.,0.,1.); vAlong=len; vEdge=aT.y; vT=aT.x; vFade=smoothstep(.03,.4,z);
}`;
export const CHALK_FS = `${HEAD}
in float vAlong,vEdge,vT,vFade; out vec4 o; uniform vec3 uCol; uniform float uAlpha,uSeed,uDpr,uMode; ${NOISE}${CHALK}
uniform vec4 uGap; uniform float uGapA; // पंक्ति जहाँ लिखी है, वहाँ चॉक की रेखा हट जाती है
float clearOf(vec2 p){ vec2 g=abs(p-uGap.xy)-uGap.zw; return mix(1.,smoothstep(0.,26.*uDpr,length(max(g,0.))+min(max(g.x,g.y),0.)),uGapA); }
void main(){ float a=chalk(vAlong/uDpr,vEdge,uSeed); if(uMode>.5) a=a*.7+.3*(1.-vEdge*vEdge); a*=uAlpha*vFade*clearOf(gl_FragCoord.xy); o=vec4(uCol*a,a*.0); }`;

// ---------- मल्टीवर्स के यूनिवर्स: हर एक का अपना रंग ----------
export const BUB_VS = `${HEAD}
layout(location=0) in vec4 aP; // rad, angle, size, seed
layout(location=1) in vec4 aC; // rgb, layer
uniform mat3 uR; uniform float uS,uV,uD,uF,uAsp,uT,uShow,uRpx,uAlpha; uniform vec3 uC; uniform vec2 uShift; out vec3 vC; out float vS,vPx,vA;
void main(){ float th=aP.y+uT*(.10/(aP.x+.25))*(mod(aC.w,2.)<.5?1.:-1.); vec3 w=(uR*vec3(cos(th)*aP.x,.0,sin(th)*aP.x)*uS+uC)*uV; float z=uD-w.z;
  gl_Position=vec4(w.x*uF/uAsp+uShift.x*z,w.y*uF+uShift.y*z,0.,z); float on=smoothstep(0.,1.,uShow-aC.w);
  float px=2.*aP.z*uS*uRpx*uD/max(z,.05)*(.4+.6*on); gl_PointSize=clamp(px,1.,1000.); vPx=px; vC=aC.rgb; vS=aP.w; vA=on*uAlpha*smoothstep(900.,260.,px); if(on<=0.) gl_Position=vec4(2.,2.,2.,1.); }`;
export const BUB_FS = `${HEAD}
in vec3 vC; in float vS,vPx,vA; out vec4 o; ${NOISE}
void main(){ vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float d=length(q), aa=2./max(vPx,1.); if(d>1.) discard; float z=sqrt(1.-d*d);
  float web=vPx>14.?pow(1.-abs(fbm3(q*3.2+vS*31.)*2.-.95),6.):.35; float fres=pow(1.-z,2.4);
  vec3 c=vC*(.34+.75*web*z)+mix(vC,vec3(1.),.5)*fres*1.25+vec3(1.)*pow(max(dot(normalize(vec3(q,z)),normalize(vec3(-.5,.62,.6))),0.),38.)*.75;
  float m=smoothstep(1.,1.-aa*1.5,d); float a=(.42+.58*fres)*m*vA; o=vec4(c*m*vA,a); }`;

// ---------- पीढ़ियाँ: मल्टीवर्स एक काला बिंदु, उसके बाहर हर पीढ़ी पिछली से उजली, जब तक सब सफ़ेद न हो जाए। फिर बेहद। फिर एक बिंदु। ----------
export const VEIL_FS = `${HEAD}
in vec2 vP; out vec4 o; uniform vec2 uRes,uCp; uniform float uRp,uA,uRm,uShow,uRings,uWhite,uIris,uIrisOn,uDot,uPulse,uT,uDpr,uHalo,uGapA,uGapLum; uniform vec4 uGap; ${NOISE}${CHALK}
void main(){
  vec2 q=vP-uCp; float r=length(q)/uRp, th=atan(q.y,q.x); vec3 col=vec3(0.); float a=0.;
  if(uRings>0.){
    float rw=r*(1.+.010*sin(th+1.)+.006*sin(th*2.+uRm*9.)); float n=log(max(rw,1e-5)/max(uRm,1e-5))*uA; // इस जगह कौन-सी पीढ़ी है
    float ppl=max(r*uRp/uA,1e-3), wpx=2.9*uDpr; float k=floor(max(n,0.));
    float light=pow(clamp((k+1.)/21.,0.,1.),1.5), seen=smoothstep(k+.05,k+.95,uShow)*step(0.,n); light*=seen;
    float kk=floor(n+.5), e=(n-kk)*ppl/(wpx*.5); float on=smoothstep(kk-1.,kk-.35,uShow)*step(.5,kk);
    vec2 gp=abs(vP-uGap.xy)-uGap.zw; float gd=length(max(gp,0.))+min(max(gp.x,gp.y),0.), clr=mix(1.,smoothstep(0.,26.*uDpr,gd),uGapA), pad=mix(1.,smoothstep(-6.*uDpr,64.*uDpr,gd),uGapA); float line=abs(e)<1.?chalk(th*r*uRp/uDpr*.9+kk*37.,e,fract(kk*.37))*on*clr:0.; float cov=clamp(wpx/ppl,0.,1.); line*=1.-smoothstep(.5,1.,cov);
    float dusty=vnoise(q/uDpr*.8)*.5+vnoise(q/uDpr*.21)*.5; float body=light*mix(.72+.42*dusty,1.,smoothstep(.55,.95,light));
    float v=body+line*(1.-light)*.95-line*.085*smoothstep(.55,1.,light); v=mix(uGapLum,clamp(v,0.,1.),pad); col=vec3(v)*uRings; a=v*uRings; }
  vec3 par=vec3(1.); // परम प्रकाश: बिल्कुल शुद्ध सफ़ेद
  if(uWhite>0.){ col=mix(col,par,uWhite); a=mix(a,1.,uWhite); }
  if(uIrisOn>0.){ // अनंत प्रकाश सिमटकर एक बिंदु
    float edge=uIris, soft=max(.004,edge*.22); float m=smoothstep(edge+soft,edge-soft*.3,r);
    col=mix(col*(1.-uIrisOn),par,m*uIrisOn); a=max(a*(1.-uIrisOn),uIrisOn); }
  if(uDot>0.){ // आत्मा: शुद्ध सफ़ेद प्रकाश का एक बिंदु
    float R=.030*(1.+.30*uPulse); float core=smoothstep(R,R*.45,r); float h=exp(-r/(.055*(1.+uPulse*.9)))*.60+exp(-r/(.23*(1.+uPulse*.55)))*.20*uHalo;
    col+=vec3(h+core)*uDot; }
  o=vec4(col+(hash(vP+fract(uT))-.5)/255.*step(.002,a)*(1.-step(.999,col.r)),a);
}`;

// ---------- चॉक की धूल, जो रुककर तारे बन जाती है ----------
export const DUST_VS = `${HEAD}
layout(location=0) in vec4 aD; uniform vec2 uRes,uCp; uniform float uRp,uTd,uDrawT,uDpr,uAlpha,uScale; out float vA;
void main(){ float t0=aD.x*uDrawT; float age=max(uTd-t0,0.); float th=1.9+uTd*0.-aD.x*6.2831853;
  vec2 p=vec2(cos(th),sin(th))*(1.+(aD.y-.5)*.03); float stop=1.-exp(-age*1.05);
  p+=vec2((aD.z-.5)*.34,-(.12+.95*aD.w*aD.w))*stop*(.55+.75*aD.y); vec2 s=uCp+p*uRp*uScale;
  gl_Position=vec4(s/uRes*2.-1.,0.,1.); float star=smoothstep(1.6,4.5,age); float px=mix(1.1+1.6*aD.y,1.+2.2*pow(aD.z,5.),star)*uDpr; gl_PointSize=px+1.;
  vA=step(.0001,age)*smoothstep(0.,.15,age)*mix(.55,.35+.65*aD.w,star)*uAlpha; }`;
export const DUST_FS = `${HEAD}
in float vA; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; o=vec4(vec3(.95,.97,1.)*vA*(1.-d),0.); }`;

// ---------- सामूहिक संकल्प: एक के बाद एक जलती रोशनियाँ ----------
export const SOUL_VS = `${HEAD}
layout(location=0) in vec4 aG; // unit vector, seed
uniform mat3 uMi; uniform vec2 uC,uRes; uniform float uRad,uWave,uDpr,uAlpha,uT; uniform vec3 uYou; out float vA;
void main(){ vec3 n=uMi*aG.xyz; float a=acos(clamp(dot(aG.xyz,uYou),-1.,1.)); float on=smoothstep(0.,.25,uWave-a-aG.w*.55);
  vec2 s=uC+n.xy*uRad; gl_Position=vec4(s/uRes*2.-1.,0.,1.); float flash=exp(-pow(max(uWave-a-aG.w*.55,0.)*2.2,2.));
  gl_PointSize=(2.6+3.2*aG.w+5.*flash*on)*uDpr; vA=on*smoothstep(.02,.22,n.z)*uAlpha*(.62+.28*sin(uT*1.3+aG.w*50.)+.5*flash); }`;
export const SOUL_FS = `${HEAD}
in float vA; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=dot(q,q); if(d>1.) discard; o=vec4(vec3(1.)*vA*(exp(-d*7.)+.28*exp(-d*2.)-.04),0.); }`;
