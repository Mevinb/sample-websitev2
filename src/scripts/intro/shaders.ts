// GLSL for the cinematic intro.

// 3D simplex noise — Ashima Arts / Stefan Gustavson (MIT License).
const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const pointsVertex = /* glsl */ `
uniform float uTime;
uniform float uT0;
uniform float uT1;
uniform float uT2;
uniform float uT3;
uniform float uSize;
uniform float uScale;
uniform float uOriginAlpha;
uniform float uDim;
uniform vec3 uMarkCenter;
uniform vec3 uOrbitAxis;

attribute vec3 aField;
attribute vec3 aGrid;
attribute vec3 aColumn;
attribute vec3 aMark;
attribute vec4 aSeed;
attribute vec4 aTint;
attribute vec4 aAlpha;
attribute float aRole;

varying float vTint;
varying float vAlpha;

${noise}

float easeInOut(float t){ return t < 0.5 ? 4.0*t*t*t : 1.0 - pow(-2.0*t + 2.0, 3.0) * 0.5; }
float stagger(float t, float d, float spread){ return easeInOut(clamp((t - d*spread) / (1.0 - spread), 0.0, 1.0)); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
vec3 rotAxis(vec3 p, vec3 k, float a){ float c = cos(a), s = sin(a); return p*c + cross(k, p)*s + k*dot(k, p)*(1.0 - c); }

float terrain(vec2 p){
  float n = snoise(vec3(p*0.065, 1.7))*0.62 + snoise(vec3(p*0.15, 4.2))*0.3 + snoise(vec3(p*0.38, 9.1))*0.08;
  float h = n*2.8 + 0.7;
  float k = h / 1.15;
  float terr = (floor(k) + smoothstep(0.8, 1.0, fract(k))) * 1.15;
  float valley = 0.4 + 0.6*smoothstep(1.5, 10.0, abs(p.y + 3.0));
  return mix(h, terr, 0.85) * valley - 0.8;
}

void main(){
  float r = clamp(length(aField.xz) / 26.0, 0.0, 1.0);
  float t0 = stagger(uT0, r, 0.6);
  float t1 = stagger(uT1, aSeed.x, 0.45);
  float t2 = stagger(uT2, aSeed.y, 0.45);
  float t3 = stagger(uT3, aSeed.z, 0.5);

  vec3 origin = (aSeed.xyz - 0.5) * 0.05;

  vec3 field = aField;
  float h = 0.0;
  if (t1 < 1.0) {
    h = terrain(aField.xz);
    field.y = h + sin(aField.x*0.45 + aField.z*0.25 + uTime*0.9) * 0.07;
  }

  vec3 grid = aGrid;
  grid.y += sin(uTime*0.6 + aSeed.w*6.2831) * 0.04 * step(0.01, aGrid.y);

  vec3 mc = aMark - uMarkCenter;
  if (aRole > 1.5) {
    mc += vec3(sin(uTime*0.05 + aSeed.w*6.2831), cos(uTime*0.04 + aSeed.x*6.2831), sin(uTime*0.03 + aSeed.y*6.2831)) * 1.6;
  } else if (aRole > 0.5) {
    mc = rotAxis(mc, uOrbitAxis, uTime*0.11);
  }
  mc = rotY(mc, sin(uTime*0.32) * 0.09);
  vec3 mark = uMarkCenter + mc;

  vec3 p = mix(origin, field, t0);
  p = mix(p, grid, t1);
  p = mix(p, aColumn, t2);
  p = mix(p, mark, t3);

  float turb = sin(3.14159*t0)*1.3 + sin(3.14159*t1)*0.6 + sin(3.14159*t2)*0.8 + sin(3.14159*t3)*2.6;
  if (turb > 0.001) {
    vec3 q = p*0.11 + vec3(0.0, uTime*0.07, aSeed.w*3.0);
    p += vec3(snoise(q), snoise(q + 19.1), snoise(q - 7.3)) * turb;
  }

  float tint = mix(mix(mix(mix(1.0, aTint.x, t0), aTint.y, t1), aTint.z, t2), aTint.w, t3);
  float fieldA = aAlpha.x * (0.4 + 0.6*smoothstep(-1.4, 2.6, h));
  float alpha = mix(mix(mix(mix(uOriginAlpha, fieldA, t0), aAlpha.y, t1), aAlpha.z, t2), aAlpha.w, t3);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  float sz = uSize * uScale * (0.5 + aSeed.y*0.9) * (26.0 / max(depth, 0.1));
  gl_PointSize = clamp(sz, 1.0, 56.0);
  vTint = tint;
  vAlpha = alpha * uDim * clamp(sz, 0.0, 1.0) * smoothstep(130.0, 32.0, depth) * smoothstep(0.4, 2.0, depth);
}
`;

export const pointsFragment = /* glsl */ `
uniform vec3 uMist;
uniform vec3 uSaffron;
varying float vTint;
varying float vAlpha;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  float a = exp(-d * 3.6) - 0.027;
  if (a <= 0.0) discard;
  gl_FragColor = vec4(mix(uMist, uSaffron, vTint), a * vAlpha);
  #include <colorspace_fragment>
}
`;

export const lineVertex = /* glsl */ `
attribute float aDist;
varying float vDist;
varying float vFade;
void main(){
  vDist = aDist;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vFade = smoothstep(110.0, 18.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

export const lineFragment = /* glsl */ `
uniform vec3 uColor;
uniform float uDraw;
uniform float uAlpha;
varying float vDist;
varying float vFade;
void main(){
  if (vDist > uDraw) discard;
  float lead = smoothstep(uDraw - 0.06, uDraw, vDist);
  gl_FragColor = vec4(uColor * (1.0 + lead*1.5), uAlpha * vFade * (0.55 + 0.45*lead));
  #include <colorspace_fragment>
}
`;

export const beaconVertex = /* glsl */ `
uniform float uSize;
uniform float uScale;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uScale;
}
`;

export const beaconFragment = /* glsl */ `
uniform vec3 uSaffron;
uniform float uIntensity;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  if (d > 1.0) discard;
  float core = exp(-d * d * 60.0);
  float halo = exp(-d * d * 7.0) * 0.55 + exp(-d * 3.0) * 0.25;
  vec3 col = mix(uSaffron, vec3(1.0, 0.86, 0.74), core);
  gl_FragColor = vec4(col, (core + halo) * (1.0 - smoothstep(0.75, 1.0, d)) * uIntensity);
  #include <colorspace_fragment>
}
`;
