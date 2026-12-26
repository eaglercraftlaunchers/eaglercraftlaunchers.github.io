/*!
 * TopographicFlow renderer from ReactDrops (https://github.com/crisjavr/reactdrops),
 * bundled for plain HTML. Used under the ReactDrops Component License 1.0,
 * included in full below and in vendor/REACTDROPS-LICENSE.
 *
 * ReactDrops Component License 1.0
 *
 * Copyright (c) 2026 ReactDrops
 *
 * 1. Scope and definitions
 *
 * This license applies to ReactDrops software and associated documentation that
 * expressly carry this license or are distributed under a LICENSE file containing
 * it (the "Software"). "Licensor" means the copyright holder granting rights in
 * the Software, and only to the extent that holder has authority to grant them.
 * "You" means the individual or entity exercising these rights.
 *
 * An "End Product" is a website, application, service, or other finished project
 * whose primary purpose is something other than providing reusable components,
 * source code, templates, or development assets to others.
 *
 * 2. Permitted uses
 *
 * Subject to this license, Licensor grants You a worldwide, non-exclusive,
 * royalty-free license to use, copy, modify, and incorporate the Software into
 * unlimited personal, internal, and commercial End Products. You may charge for
 * End Products, subscriptions, development services, and work for clients.
 *
 * You may distribute the Software as an integrated part of an End Product,
 * including in browser-delivered JavaScript. You may provide End Product source
 * code to a client, and share the Software with employees and contractors who
 * need it to develop or maintain End Products. Those recipients may use the
 * Software for those purposes subject to this license. This permission does not
 * authorize them to redistribute the Software as a reusable development asset.
 *
 * 3. Restricted redistribution
 *
 * Unless You obtain separate written permission from Licensor, You may not sell,
 * sublicense, publish, share, or otherwise redistribute the Software, or a
 * substantial portion of it, whether unchanged or modified:
 *
 * (a) as a standalone component, component library, UI kit, source-code bundle,
 *     registry, or other collection of reusable development assets;
 * (b) as part of a theme, template, starter project, or similar product offered
 *     to multiple recipients for reuse in their own projects; or
 * (c) through a builder or generation service that offers the Software as
 *     reusable blocks or source-code exports for others' projects.
 *
 * These restrictions apply to paid and free redistribution. Renaming, restyling,
 * repackaging, translating, or modifying the Software does not remove them.
 * Building separate finished websites or applications for multiple clients is
 * permitted; offering a reusable template or kit containing the Software is not.
 *
 * Public source-code hosting by Licensor is not permission to republish the
 * Software under another license. This license does not override any separate
 * rights granted directly by Licensor or applicable code-hosting terms.
 *
 * 4. Notices and ownership
 *
 * Retain this license and applicable copyright and third-party notices in source
 * copies of the Software and permitted source distributions. No visible credit
 * or ReactDrops logo is required in an End Product's user interface.
 *
 * Licensor retains ownership of its Software. You retain rights in Your own
 * contributions, subject to the license for any incorporated Software. No rights
 * to trademarks, trade names, or logos are granted by this license.
 *
 * 5. Third-party materials and separate grants
 *
 * Dependencies, fonts, images, videos, and other third-party materials remain
 * subject to their respective licenses. Separately identified third-party code
 * is licensed under its stated terms, and these restrictions do not limit rights
 * granted by its copyright holders. Retain all required third-party notices.
 * Demo media are not licensed by this document; obtain Your own permission or
 * replace them with media You are entitled to use.
 *
 * This license does not revoke rights granted under other valid licenses. It does
 * not assert ownership of third-party work or grant rights Licensor lacks.
 *
 * 6. Termination
 *
 * The permissions granted here continue unless terminated for a material breach.
 * If You fail to cure a material breach within 30 days after receiving written
 * notice from Licensor, Your permissions terminate. On termination, cease uses
 * and distributions requiring this license. Rights under independently granted
 * licenses and rights that applicable law does not allow to be restricted remain
 * unaffected. Sections 3 through 7 survive termination.
 *
 * 7. Disclaimer
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. TO THE MAXIMUM EXTENT
 * PERMITTED BY APPLICABLE LAW, LICENSOR AND CONTRIBUTORS SHALL NOT BE LIABLE FOR
 * ANY CLAIM, DAMAGES, OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT, OR OTHERWISE,
 * ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR ITS USE.
 *
 * This license does not limit rights or exceptions that applicable law makes
 * non-waivable. No other permissions are granted by implication.
 */
(()=>{var At=`#version 300 es
precision highp float;
uniform float uSeed, uPixelRatio;
out vec4 color;
vec4 randomMote(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+uSeed*.013);
  q+=dot(q,q.yzx+33.33);
  return fract(vec4((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x,q.x*q.y*q.z)*vec4(1.,1.13,1.37,1.71));
}
void main() {
  const float spacing=1.15;
  vec2 pixels=gl_FragCoord.xy/uPixelRatio, home=floor(pixels/spacing);
  float exposure=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) {
    vec2 cell=home+vec2(x,y);
    vec4 r=randomMote(cell);
    vec2 offset=pixels-(cell+r.xy)*spacing;
    float angle=r.w*6.2831853;
    vec2 local=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*offset;
    vec2 radius=mix(vec2(.22,.27),vec2(.31,.40),r.zw);
    // Integrate approximately over a device pixel rather than enlarging noise
    // texels. Conserved energy gives soft footprints at both DPR 1 and 2.
    vec2 filtered=sqrt(radius*radius+vec2(1./(12.*uPixelRatio*uPixelRatio)));
    float energy=(radius.x*radius.y)/(filtered.x*filtered.y);
    vec2 distance=local/filtered;
    float peak=.3+.65*r.z;
    exposure+=exp(-.5*dot(distance,distance))*peak*energy;
  }
  float grain=1.-exp(-2.2*exposure);
  color=vec4(grain,0.,0.,1.);
}`;function bt(t,i,E){var v,m;let G=t.createProgram(),S=t.createTexture(),R=t.createFramebuffer(),e=[],o,g,r,p,y=()=>{for(let a of e)t.deleteShader(a);t.deleteProgram(G),t.deleteTexture(S),t.deleteFramebuffer(R)};try{if(!G||!S||!R)throw new Error("Grain cache unavailable");for(let[M,A]of[[t.VERTEX_SHADER,i],[t.FRAGMENT_SHADER,At]]){let x=t.createShader(M);if(!x)throw new Error("Grain shader unavailable");if(e.push(x),t.shaderSource(x,A),t.compileShader(x),!t.getShaderParameter(x,t.COMPILE_STATUS))throw new Error((v=t.getShaderInfoLog(x))!=null?v:"Grain compilation failed");t.attachShader(G,x)}if(t.linkProgram(G),!t.getProgramParameter(G,t.LINK_STATUS))throw new Error((m=t.getProgramInfoLog(G))!=null?m:"Grain linking failed");let a=t.getUniformLocation(G,"uSeed"),l=t.getUniformLocation(G,"uPixelRatio");return t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,S),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,t.R8,1,1,0,t.RED,t.UNSIGNED_BYTE,null),{prepare(M,A,x,w,T){if(!(!T||o===M&&g===A&&Object.is(r,x)&&Object.is(p,w))){if(t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,S),t.texImage2D(t.TEXTURE_2D,0,t.R8,M,A,0,t.RED,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,R),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,S,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE)throw t.bindFramebuffer(t.FRAMEBUFFER,null),new Error("Grain framebuffer unavailable");t.useProgram(G),t.bindBuffer(t.ARRAY_BUFFER,E),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.viewport(0,0,M,A),t.uniform1f(a,w),t.uniform1f(l,x),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),o=M,g=A,r=x,p=w}},destroy:y}}catch(a){throw y(),a}}function vt(t,i,E,G){let S=document.createElement("canvas");S.width=Math.max(1,Math.round(t*E)),S.height=Math.max(1,Math.round(i*E));let R=S.getContext("2d");if(!R)return S;let e=R.createImageData(S.width,S.height),o=new Float32Array(S.width*S.height),g=(Math.round(G)^2654435769)>>>0,r=()=>(g^=g<<13,g^=g>>>17,g^=g<<5,(g>>>0)/4294967296),p=new Float32Array(16);for(let y=0;y<i;y+=1.15)for(let v=0;v<t;v+=1.15){let m=(v+r()*1.15)*E,a=(y+r()*1.15)*E,l=(.22+.09*r())*E,M=(.27+.13*r())*E,A=Math.sqrt(l*l+1/12),x=Math.sqrt(M*M+1/12),w=(.3+.65*r())*l*M/(A*x),T=Math.max(0,Math.floor(m-3*A)),b=Math.min(S.width-1,Math.ceil(m+3*A)),u=Math.max(0,Math.floor(a-3*x)),n=Math.min(S.height-1,Math.ceil(a+3*x));for(let f=T;f<=b;f++){let C=(f+.5-m)/A;p[f-T]=Math.exp(-.5*C*C)}for(let f=u;f<=n;f++){let C=(f+.5-a)/x,I=w*Math.exp(-.5*C*C);for(let s=T;s<=b;s++)o[f*S.width+s]+=I*p[s-T]}}for(let y=0;y<o.length;y++)e.data[y*4]=e.data[y*4+1]=e.data[y*4+2]=255,e.data[y*4+3]=Math.round(255*(1-Math.exp(-2.2*o[y])));return R.putImageData(e,0,0),S}function ot(t,i){let E=o=>t[i?(o+t.length)%t.length:Math.max(0,Math.min(t.length-1,o))],G=(o,g,r)=>({x:(o.x+4*g.x+r.x)/6,y:(o.y+4*g.y+r.y)/6}),S=i?0:-1,R=G(E(S-1),E(S),E(S+1)),e=[];for(let o=S;o<t.length;o++){let g=E(o),r=E(o+1),p=E(o+2);e.push({control1:{x:(2*g.x+r.x)/3,y:(2*g.y+r.y)/3},control2:{x:(g.x+2*r.x)/3,y:(g.y+2*r.y)/3},end:G(g,r,p)})}return{start:R,segments:e}}function Tt(t,i,E,G,S=Xe(G)){let R=(Math.round(G)*.61803398875%1+1)%1*Math.PI*2,e=p=>t.points[t.closed?(p+t.points.length)%t.points.length:Math.max(0,Math.min(t.points.length-1,p))],o=t.points.map((p,y)=>{let v=e(y-1),m=e(y+1),a=Math.hypot(m.x-v.x,m.y-v.y);return{x:a>1e-8?-(m.y-v.y)/a:0,y:a>1e-8?(m.x-v.x)/a:0}}),g=t.points.map((p,y)=>{let v=e(y-1),m=e(y+1),a=m.x-v.x,l=m.y-v.y,M=Math.hypot(a,l);if(M<1e-8)return{cosine:{x:0,y:0},sine:{x:0,y:0}};let A=-l/M,x=a/M,w=p.x-v.x,T=p.y-v.y,b=m.x-p.x,u=m.y-p.y,n=Math.abs(w*u-T*b),f=n<1e-8?1/0:Math.hypot(w,T)*Math.hypot(b,u)*M/(2*n),C=p.x/i,I=p.y/i,s=2/i,d=(S(C+A*s,I+x*s,0,E)-S(C-A*s,I-x*s,0,E))/(2*s),h=-i*d/(d*d+.25),F=(.11+.02*E)*(.7+.3*Math.cos(.6*C-.4*I+R)),L=.035*Math.sin(.3*C+.55*I+R+.7),B=Math.abs(h)*(Math.abs(F)+2*Math.abs(L)),z=Math.min(i*.14,f*.22);for(let re=0;re<t.points.length;re++){let H=Math.abs(y-re);if(t.closed&&(H=Math.min(H,t.points.length-H)),H<5||A*o[re].x+x*o[re].y>-.7)continue;let ve=p.x-t.points[re].x,pe=p.y-t.points[re].y;.18*Math.max(Math.abs(ve),Math.abs(pe))>=z||(z=Math.min(z,.18*Math.hypot(ve,pe)))}let q=B>0?Math.min(1,z/B):0,j=h*F*q,be=h*L*q;return{cosine:{x:A*be,y:x*be},sine:{x:A*j,y:x*j}}}),r=Math.max(4,Math.min(18,Math.round(2*(i*.035/8)**2)));for(let p=0;p<r;p++)g=g.map((y,v)=>{if(!t.closed&&(v===0||v===g.length-1))return y;let m=g[(v+g.length-1)%g.length],a=g[(v+1)%g.length];return{cosine:{x:(m.cosine.x+2*y.cosine.x+a.cosine.x)/4,y:(m.cosine.y+2*y.cosine.y+a.cosine.y)/4},sine:{x:(m.sine.x+2*y.sine.x+a.sine.x)/4,y:(m.sine.y+2*y.sine.y+a.sine.y)/4}}});return{rest:ot(t.points,t.closed),cosine:ot(g.map(p=>p.cosine),t.closed),sine:ot(g.map(p=>p.sine),t.closed)}}var Lt=Array.from({length:16},(t,i)=>{let E=(i+1)/16,G=1-E;return[G**3,3*G*G*E,3*G*E*E,E**3]});function rt(t,i,E=0){let G=[],S=0,R=!1,e=(i!=null?i:0)+E,o=(r,p,y)=>[r.x,r.y,p.x,p.y,y.x,y.y],g=(r,p)=>{let y=(x,w)=>x.map((T,b)=>T+(w[b]-T)*p),v=y(r[0],r[1]),m=y(r[1],r[2]),a=y(r[2],r[3]),l=y(v,m),M=y(m,a),A=y(l,M);return[[r[0],v,l,A],[A,M,a,r[3]]]};for(let r=0;r<t.rest.segments.length;r++){let p=[o(r?t.rest.segments[r-1].end:t.rest.start,r?t.cosine.segments[r-1].end:t.cosine.start,r?t.sine.segments[r-1].end:t.sine.start),...["control1","control2","end"].map(x=>o(t.rest.segments[r][x],t.cosine.segments[r][x],t.sine.segments[r][x]))];if(i===void 0){G.push(...p.flat(),r===0?1:0);continue}let y=[0],v=0,[m,a]=p[0];for(let[x,w,T,b]of Lt){let u=x*p[0][0]+w*p[1][0]+T*p[2][0]+b*p[3][0],n=x*p[0][1]+w*p[1][1]+T*p[2][1]+b*p[3][1];v+=Math.hypot(u-m,n-a),y.push(v),m=u,a=n}let l=x=>{if(x>=v)return 1;let w=1;for(;y[w]<x;)w++;return(w-1+(x-y[w-1])/Math.max(1e-12,y[w]-y[w-1]))/16},M=0,A=0;for(;M<v-1e-9;){let x=(S+M+1e-9)%e,w=x<i,T=(w?i:e)-x,b=Math.min(v,M+T),u=l(b);if(w){let n=u===1?p:g(p,u)[0],f=A===0?n:g(n,A/u)[1];G.push(...f.flat(),R?0:1)}R=w,M=b,A=u}S+=v}return new Float64Array(G)}function Mt(t,i,E,G=E){let S=[0],R=t.length+(i?1:0);for(let v=1;v<R;v++){let m=t[v-1],a=t[v%t.length];S.push(S[v-1]+Math.hypot(a.x-m.x,a.y-m.y))}let e=S.at(-1);if(e<.01)return t;let o=Math.max(i?8:2,Math.ceil(e/E)),g=[],r=1;for(let v=0;v<o+(i?0:1);v++){let m=v/o*e;for(;r<S.length-1&&S[r]<m;)r++;let a=t[r-1],l=t[r%t.length],M=(m-S[r-1])/Math.max(1e-10,S[r]-S[r-1]);g.push({x:a.x+(l.x-a.x)*M,y:a.y+(l.y-a.y)*M})}let p=g,y=Math.max(2,Math.min(128,Math.round(2*(G/E)**2)));for(let v=0;v<y;v++)p=p.map((m,a,l)=>{if(!i&&(a===0||a===l.length-1))return m;let M=l[(a+l.length-1)%l.length],A=l[(a+1)%l.length];return{x:(M.x+2*m.x+A.x)/4,y:(M.y+2*m.y+A.y)/4}});return p}var Ct=t=>t*t*t*(t*(t*6-15)+10),nt=(t,i,E)=>t+(i-t)*E;function Xe(t){let i=new Uint8Array(512),E=Array.from({length:256},(n,f)=>f),G=(Math.round(t)^2654435769)>>>0,S=()=>{G+=1831565813;let n=Math.imul(G^G>>>15,G|1);return n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296};for(let n=255;n>0;n--){let f=Math.floor(S()*(n+1));[E[n],E[f]]=[E[f],E[n]]}for(let n=0;n<512;n++)i[n]=E[n&255];let R=new Float64Array(256),e=new Float64Array(256);for(let n=0;n<256;n++){let f=S()*Math.PI*2;R[n]=Math.cos(f),e[n]=Math.sin(f)}let o=()=>({broad:new Float64Array(1024),detail:new Float64Array(1024)}),g=(n,f)=>{let C=Math.cos(f),I=Math.sin(f);for(let s=0;s<512;s++){let d=R[i[s]],h=e[i[s]];n[s*2]=d*C-h*I,n[s*2+1]=d*I+h*C}},r=(n,f)=>{g(n.broad,.3*Math.sin(f)),g(n.detail,.3*Math.cos(f))},p=(n,f,C)=>{let I=Math.floor(n),s=Math.floor(f),d=n-I,h=f-s,F=Ct(d),L=(i[I&255]+(s&255))*2,B=(i[I+1&255]+(s&255))*2;return nt(nt(C[L]*d+C[L+1]*h,C[B]*(d-1)+C[B+1]*h,F),nt(C[L+2]*d+C[L+3]*(h-1),C[B+2]*(d-1)+C[B+3]*(h-1),F),Ct(h))},y=o(),v=o(),m=o(),a=NaN,l=0,M=0,A=0,x=0,w=0,T=0,b=0,u=(n,f,{broad:C,detail:I})=>.96*p(n,f,C)+.12*p(.8*n-.6*f+29,.6*n+.8*f-17,I);return(n,f,C,I)=>{C!==a&&(a=C,l=(C+18)*.02%(Math.PI*2),r(y,l),r(v,l+.7),r(m,l-1.3),M=Math.cos(l),A=Math.sin(l),x=Math.cos(2*l),w=Math.sin(2*l),T=.32*(x-1),b=.32*w);let s=1.25,d=.23*I,h=0,F=0;for(let L=0;L<2;L++){let B=n*s+h+17*L,z=f*s+F-9*L,q=L?x:M,j=L?w:A;h=d*u(B+.55*q,z+.55*j,L?v:y),F=d*u(.6*B-.8*z-13-.42*q,.8*B+.6*z+8-.42*j,m)}return 1.6*u(n*s+h+T,f*s+F+b,y)}}function Ve(t,i,E,G,S,R){let e=[],o=G/(i-1),g=S/(E-1),r=(i-1)*E,p=1/R,y=Math.ceil(R),v=Array.from({length:2*y+1},(b,u)=>(u-y)*p+.037),m=v.map(()=>[]);for(let b=0;b<E-1;b++)for(let u=0;u<i-1;u++){let n=b*i+u,f=t[n],C=t[n+1],I=t[n+i+1],s=t[n+i],d=Math.min(f,C,I,s),h=Math.max(f,C,I,s),F=Math.max(0,Math.floor((d-.037)*R)+y);for(;v[F]<=d;)F++;for(;v[F]<=h;F++)m[F].push(n)}let a=new Int32Array(r+i*(E-1)).fill(-1),l=[],M=[],A=[],x=[],w=(b,u)=>{M[b]<0?M[b]=u:A[b]=u,M[u]<0?M[u]=b:A[u]=b},T=[0,0,0,0];for(let b=-y;b<=y;b++){let u=v[b+y],n=l.length,f=0,C=(s,d,h,F,L,B,z)=>{if(d>=u!=h>=u){if(a[s]<n){let q=(u-d)/(h-d);a[s]=l.length,l.push({x:(F+B*q)*o,y:(L+z*q)*g}),M.push(-1),A.push(-1),x.push(!1)}T[f++]=a[s]}};for(let s of m[b+y]){let d=Math.floor(s/i),h=s-d*i,F=t[s],L=t[s+1],B=t[s+i+1],z=t[s+i];f=0,C(s-d,F,L,h,d,1,0),C(r+s+1,L,B,h+1,d,0,1),C(s-d+i-1,B,z,h+1,d+1,-1,0),C(r+s,z,F,h,d+1,0,-1),f===2?w(T[0],T[1]):f===4&&((F-u)*(B-u)-(L-u)*(z-u)>=0?(w(T[0],T[1]),w(T[2],T[3])):(w(T[0],T[3]),w(T[1],T[2])))}let I=s=>{let d=[],h=s,F=!1;for(;h>=0&&!x[h];){x[h]=!0,d.push(l[h]);let L=M[h],B=A[h];if(d.length>2&&(L===s||B===s)){F=!0;break}h=L>=0&&!x[L]?L:B}if(d.length>2){if(F){let L=0;for(let B=0;B<d.length;B++){let z=d[B],q=d[(B+1)%d.length];L+=z.x*q.y-q.x*z.y}L<0&&d.reverse()}e.push({points:d,closed:F,level:b})}};for(let s=n;s<l.length;s++)A[s]<0&&!x[s]&&I(s);for(let s=n;s<l.length;s++)x[s]||I(s)}return e}var Et=`#version 300 es
layout(location=0) in vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0., 1.); }`,Pt=`#version 300 es
precision highp float;
precision highp sampler2D;
precision highp sampler2DArray;
uniform sampler2D uHeight, uGrain;
uniform sampler2DArray uCuts;
uniform vec2 uGrid, uExtent, uCanvasSize;
uniform float uGrainAmount;
uniform float uGradientDiffusion;
uniform float uMargin, uRatio, uCosine, uSine, uDensity, uWidth, uOpacity;
uniform float uDashLength, uDashGap;
uniform vec4 uStamps[1];
uniform highp int uStampCount;
uniform float uPointerRadius, uPointerLift, uHoverTime;
uniform highp int uHoverEffect;
uniform vec2 uPointerDrag;
uniform int uStyle, uLevelOffset, uLayers[41], uGradientEnabled, uGradientStops;
uniform vec3 uLineColor, uAccentColor, uGradientColors[8];
out vec4 color;
vec4 weights(float t) {
  float t2=t*t, t3=t2*t;
  return vec4(1.-3.*t+3.*t2-t3, 4.-6.*t2+3.*t3, 1.+3.*t+3.*t2-3.*t3, t3)/6.;
}
// Four hardware bilinear taps evaluate a tensor cubic B-spline exactly.
// The height and its first two spatial derivatives stay continuous at cells.
vec3 surface(vec2 uv) {
  vec2 p=uv*(uGrid-1.), cell=floor(p), f=fract(p);
  vec4 x=weights(f.x), y=weights(f.y);
  vec2 gx=vec2(x.x+x.y,x.z+x.w), gy=vec2(y.x+y.y,y.z+y.w);
  vec2 px=cell.x+vec2(-1.+x.y/gx.x,1.+x.w/gx.y);
  vec2 py=cell.y+vec2(-1.+y.y/gy.x,1.+y.w/gy.y);
  vec3 a=texture(uHeight,(vec2(px.x,py.x)+.5)/uGrid).rgb;
  vec3 b=texture(uHeight,(vec2(px.y,py.x)+.5)/uGrid).rgb;
  vec3 c=texture(uHeight,(vec2(px.x,py.y)+.5)/uGrid).rgb;
  vec3 d=texture(uHeight,(vec2(px.y,py.y)+.5)/uGrid).rgb;
  return mix(mix(a,b,gx.y),mix(c,d,gx.y),gy.y);
}
// Reconstruct the material phase smoothly too; bilinear derivatives would
// make cut strength flicker at atlas texel boundaries during deformation.
vec2 cutPhase(vec2 uv, float layer) {
  vec2 grid=vec2(textureSize(uCuts,0).xy), p=uv*grid-.5;
  vec2 cell=floor(p), f=fract(p);
  vec4 x=weights(f.x), y=weights(f.y);
  vec2 gx=vec2(x.x+x.y,x.z+x.w), gy=vec2(y.x+y.y,y.z+y.w);
  vec2 px=cell.x+vec2(-1.+x.y/gx.x,1.+x.w/gx.y);
  vec2 py=cell.y+vec2(-1.+y.y/gy.x,1.+y.w/gy.y);
  vec2 a=texture(uCuts,vec3((vec2(px.x,py.x)+.5)/grid,layer)).rg;
  vec2 b=texture(uCuts,vec3((vec2(px.y,py.x)+.5)/grid,layer)).rg;
  vec2 c=texture(uCuts,vec3((vec2(px.x,py.y)+.5)/grid,layer)).rg;
  vec2 d=texture(uCuts,vec3((vec2(px.y,py.y)+.5)/grid,layer)).rg;
  return mix(mix(a,b,gx.y),mix(c,d,gx.y),gy.y)*2.-1.;
}
vec3 elevationColor(float height) {
  float intervals=float(uGradientStops-1);
  if (uGradientDiffusion<=0.) {
    float position=height*intervals;
    int segment=min(int(floor(position)),uGradientStops-2);
    return mix(uGradientColors[segment],uGradientColors[segment+1],
      smoothstep(0.,1.,position-float(segment)));
  }
  // Widen transitions in elevation space. Their overlapping weights blend
  // neighboring colors while retaining the exact terrain and contour height.
  float halfWidth=(1.+3.*uGradientDiffusion)/intervals*.5;
  vec3 terrain=uGradientColors[0];
  for (int i=0; i<7; i++) {
    if (i>=uGradientStops-1) break;
    float center=(float(i)+.5)/intervals;
    terrain+=(uGradientColors[i+1]-uGradientColors[i])
      *smoothstep(center-halfWidth,center+halfWidth,height);
  }
  return terrain;
}
void main() {
  // Canvas coordinates are top-down; the cached terrain covers overscan too.
  vec2 pixels=vec2(gl_FragCoord.x/uRatio, (uExtent.y-2.*uMargin)-gl_FragCoord.y/uRatio);
  // The pointer reshapes the contours; heights and colors follow. Every
  // effect fades with distance and none can fold the terrain over itself.
  float raise=0.;
  if(uStampCount>0) {
    vec2 toPointer=pixels-uStamps[0].xy;
    float spread=uPointerRadius*uPointerRadius, distance2=dot(toPointer,toPointer);
    if(distance2<9.*spread) {
      float weight=uStamps[0].z*exp(-distance2/spread);
      if(uHoverEffect==1) {
        // Swirl: rotate about the pointer. Distances are kept, so no folds.
        float angle=uPointerLift*2.*weight, c=cos(angle), s=sin(angle);
        pixels=uStamps[0].xy+mat2(c,s,-s,c)*toPointer;
      } else if(uHoverEffect==2) {
        // Ripple: waves travel outward; small amplitude per wavelength.
        float distance=sqrt(distance2);
        float wave=sin(6.2831853*distance/(uPointerRadius*.6)-uHoverTime*4.);
        pixels-=uPointerLift*.09*uPointerRadius*wave*weight*toPointer/max(distance,.001);
      } else if(uHoverEffect==3) {
        // Rings: a hill under the pointer adds concentric contours.
        raise=uPointerLift*weight;
      } else if(uHoverEffect==4) {
        // Drag: contours follow the pointer's motion, then settle back.
        pixels-=weight*uPointerDrag;
      } else {
        // Spread: contours move away from the pointer.
        pixels-=uPointerLift*weight*toPointer;
      }
    }
  }
  vec2 uv=(pixels+uMargin)/uExtent;
  vec3 h=surface(uv);
  float altitude=h.x+h.y*uCosine+h.z*uSine+raise;
  float elevation=(altitude-.037)*uDensity;
  float level=floor(elevation+.5);
  vec2 slope=vec2(dFdx(elevation),dFdy(elevation));
  float gradient=max(length(slope),.00001);
  float distance=abs(elevation-level)/gradient;
  bool major=mod(abs(level),4.)<.5;
  float width=uWidth*uRatio;
  float ink=1.-smoothstep(max(0.,width*.5-.6),width*.5+.6,distance);
  bool broken=uStyle==2 || (uStyle==1 && major);
  if (broken) {
    int index=clamp(int(level)+uLevelOffset,0,40);
    int layer=uLayers[index];
    float period=uDashLength+uDashGap;
    float arc;
    vec2 arcGradient;
    float phaseQuality=1.;
    if (layer>=0) {
      vec2 phase=cutPhase(uv,float(layer));
      arc=atan(phase.y,phase.x)*period/6.28318530718;
      // Differentiate the complex phase, avoiding atan's wrap discontinuity.
      vec2 dx=dFdx(phase), dy=dFdy(phase);
      arcGradient=vec2(phase.x*dx.y-phase.y*dx.x,phase.x*dy.y-phase.y*dy.x)
        *period/(6.28318530718*max(dot(phase,phase),.001));
      phaseQuality=smoothstep(.15,.5,length(phase));
    } else {
      // New summit levels inherit a fixed material cut pattern as they emerge.
      arc=pixels.x*.70710678+pixels.y*.70710678;
      arcGradient=vec2(.70710678,-.70710678)/uRatio;
    }
    vec2 tangent=vec2(-slope.y,slope.x)/gradient;
    float materialSpeed=abs(dot(arcGradient,tangent))*uRatio;
    // A collapsed rest-coordinate projection must never stretch a small gap
    // into an empty summit arc. Fade unreliable cuts into a continuous stroke.
    // Both gates are spatial and continuous: no clock or moving dash offset.
    float cutStrength=phaseQuality*smoothstep(.45,.75,materialSpeed)
      *(1.-smoothstep(1.6,2.4,materialSpeed));
    float dashDistance=abs(mod(arc+period*.5,period)-period*.5);
    float aa=.55*max(materialSpeed,.7)/uRatio;
    float dash=1.-smoothstep(uDashLength*.5-aa,uDashLength*.5+aa,dashDistance);
    ink*=mix(1.,dash,cutStrength);
  }
  float alpha=ink*uOpacity;
  vec3 pigment=major?uAccentColor:uLineColor;
  float fleck=uGrainAmount>0.?texture(uGrain,gl_FragCoord.xy/uCanvasSize).r:0.;
  float grain=uGrainAmount*fleck;
  float white=uGrainAmount*.7*fleck*fleck*(1.-alpha);
  // The same stationary mote exposure textures the color and the contour ink.
  // Coverage still comes from the smooth elevation field, without a CSS mask.
  if (uGradientEnabled==1) {
    // The same altitude creates the color and the contour. Fixed elevation
    // bounds preserve the palette when density changes, without auto exposure.
    float height=clamp((altitude+.65)/1.3,0.,1.);
    vec3 terrain=elevationColor(height);
    terrain=mix(terrain,vec3(1.),uGrainAmount*.7*fleck*fleck);
    color=vec4(mix(terrain,pigment*(1.-grain*.4),alpha),1.);
  } else {
    color=vec4(pigment*(1.-grain*.4)*alpha+vec3(white),alpha+white);
  }
}`,se=(t,i,E,G)=>Math.min(E,Math.max(i,Number.isFinite(t)?t:G));function Gt(t,i,E,G,S){var m;let R=Math.max(32,Math.min(384,Math.ceil(i/3))),e=Math.max(32,Math.min(384,Math.ceil(E/3))),o=new Map;if(S!=="solid")for(let a of t){if(S==="mixed"&&a.level%4!==0)continue;let l=(m=o.get(a.level))!=null?m:[];l.push(a),o.set(a.level,l)}let g=[...o.keys()],r=Math.max(1,g.length),p=R*e,y=R+2,v=new Uint8Array(p*r*2);for(let a=0;a<g.length;a++){let l=new Int32Array(y*(e+2)),M=[1/0],A=[0],x=[255],w=[128],T=(b,u,n)=>(M[b]-u)**2+(A[b]-n)**2;for(let b of o.get(g[a])){let u=0,n=b.points.length-(b.closed?0:1);for(let f=0;f<n;f++){let C=b.points[f],I=b.points[(f+1)%b.points.length],s=Math.hypot(I.x-C.x,I.y-C.y),d=Math.max(1,Math.ceil(s/2));for(let h=0;h<d;h++){let F=h/d,L=(C.x+(I.x-C.x)*F)/i*(R-1),B=(C.y+(I.y-C.y)*F)/E*(e-1),z=(u+s*F)/G*Math.PI*2,q=M.length;M.push(L),A.push(B),x.push(Math.round((Math.cos(z)*.5+.5)*255)),w.push(Math.round((Math.sin(z)*.5+.5)*255));let j=Math.max(0,Math.min(R-1,Math.round(L))),be=Math.max(0,Math.min(e-1,Math.round(B))),re=(be+1)*y+j+1;T(l[re],j,be)>T(q,j,be)&&(l[re]=q)}u+=s}}for(let b=0;b<2;b++)for(let u of[-1,1])for(let n=0;n<e;n++){let f=u<0?n:e-1-n;for(let C=0;C<R;C++){let I=u<0?C:R-1-C,s=(f+1)*y+I+1,d=s+u*y,h=l[s+u],F=l[d],L=l[d+u],B=l[d-u],z=l[s],q=T(z,I,f),j=T(h,I,f);j<q&&(z=h,q=j),j=T(F,I,f),j<q&&(z=F,q=j),j=T(L,I,f),j<q&&(z=L,q=j),T(B,I,f)<q&&(z=B),l[s]=z}}for(let b=0;b<e;b++)for(let u=0;u<R;u++){let n=l[(b+1)*y+u+1],f=(a*p+b*R+u)*2;v[f]=x[n],v[f+1]=w[n]}}return{columns:R,rows:e,layers:r,layerLevels:g,data:v}}function wt(t,i,E,G,S){var gt,yt;let R=!!G,e=t.getContext("webgl2",{alpha:!0,antialias:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!R,depth:!1,stencil:!1});if(!e)return null;let o=E,g=0,r=0,p=1,y=0,v=0,m=0,a=0,l=!0,M=!1,A=!1,x=null,w=null,T=1,b=1,u=0,n=null,f=null,C=null,I=null,s=null,d=null,h=null,F=1,L=1,B=0,z=null,q=0,j=0,be=(c,k)=>{if(!z||F<2||L<2)return 0;let D=Math.min(F-1,Math.max(0,(c+g/2+u)/T*(F-1))),P=Math.min(L-1,Math.max(0,(r/2-k+u)/b*(L-1))),W=Math.min(F-2,Math.floor(D)),X=Math.min(L-2,Math.floor(P)),K=D-W,ie=P-X,ee=(Ye,Ze)=>{let ye=(Ze*F+Ye)*4;return z[ye]+z[ye+1]*q+z[ye+2]*j},Ie=ee(W,X)+(ee(W+1,X)-ee(W,X))*K,Qe=ee(W,X+1)+(ee(W+1,X+1)-ee(W,X+1))*K;return Ie+(Qe-Ie)*ie},re=[],H={},ve=!0,pe=matchMedia("(prefers-reduced-motion: reduce)"),we=0,Se=0,Ce=0,Fe=0,te=0,Te=0,Re=0,me=0,Ae=!1,_=0,Y=0,O=new Float32Array(4),oe=()=>{var c;return se((c=o.hoverFade)!=null?c:.8,.05,5,.8)},Q=()=>U()===0||te<=.003?0:(O[0]=we,O[1]=Se,O[2]=te,O[3]=0,1),U=()=>{var c;return se((c=o.hover)!=null?c:0,-1.5,.9,0)},ae=()=>{var c;return se((c=o.hoverRadius)!=null?c:200,20,1200,200)},ue=["spread","swirl","ripple","rings","drag"],J=()=>ue.includes(o.hoverEffect)?o.hoverEffect:"rings",$=()=>U()!==0&&!M&&!A&&l&&!document.hidden&&g>0&&r>0&&!pe.matches&&(Math.abs(te-(Ae?1:0))+Math.abs(me)>.002||Math.abs(Ce-we)+Math.abs(Fe-Se)>.2||Math.abs(Te)+Math.abs(Re)>2||!R&&J()==="ripple"&&te>.003),Z=(c,k,D,P,W)=>{let X=2/P,K=c-D,ie=Math.exp(-X*W),ee=(k+X*K)*W;return[D+(K+ee)*ie,(k-X*ee)*ie]},fe=c=>{var W;let k=_?Math.min(.1,Math.max(0,(c-_)/1e3)):0;if(_=c,!k)return;Y+=k;let D=se((W=o.hoverFollow)!=null?W:.16,.01,2,.16),P=oe()/2.5;[we,Te]=Z(we,Te,Ce,D,k),[Se,Re]=Z(Se,Re,Fe,D,k),[te,me]=Z(te,me,Ae?1:0,Ae?D:P,k),te=Math.min(1,Math.max(0,te))},N=c=>typeof c=="string"&&/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(c),le=c=>{var k,D,P;return[c.lineColor,c.accentColor,(k=c.surfaceColor)!=null?k:"#f4f3f0",c.backgroundColor,(D=c.shadowColor)!=null?D:"#000000"].concat((P=c.gradientColors)!=null?P:[]).every(N)},V=(c,k)=>{let D=document.createElement("span");D.style.color=c,D.hidden=!0,i.append(D);let P=D.style.color?getComputedStyle(D).color:k;D.remove();let W=/^rgb\((\d+), (\d+), (\d+)\)$/.exec(P);if(W)return[Number(W[1])/255,Number(W[2])/255,Number(W[3])/255];let X=document.createElement("canvas");X.width=X.height=1;let K=X.getContext("2d");return K?(K.fillStyle=P,K.fillRect(0,0,1,1),Array.from(K.getImageData(0,0,1,1).data.slice(0,3),ie=>ie/255)):[0,0,0]},ne=V(o.lineColor,"#000000"),Me=V(o.accentColor,"#000000"),Ee=o.shadowColor===void 0?null:V(o.shadowColor,"#000000"),Le=V((gt=o.surfaceColor)!=null?gt:"#f4f3f0","#f4f3f0"),Pe=V((yt=o.backgroundColor)!=null?yt:getComputedStyle(i).backgroundColor,"#ffffff"),ge=()=>{var D,P;let c=(P=(D=o.gradientColors)==null?void 0:D.slice(0,8))!=null?P:[],k=new Float32Array(24);return c.forEach((W,X)=>k.set(V(W,"#000000"),X*3)),{count:c.length>=2?c.length:0,data:k}},Ge=ge(),_e=(c,k)=>{var X,K;let D=(X=c.gradientColors)!=null?X:[],P=(K=k.gradientColors)!=null?K:[],W=Math.min(8,D.length);if(W!==Math.min(8,P.length))return!1;for(let ie=0;ie<W;ie++)if(!N(D[ie])||D[ie]!==P[ie])return!1;return!0},at=()=>{d==null||d.destroy(),d=null,s==null||s.destroy(),s=null;for(let c of re)e.deleteShader(c);re=[],e.deleteProgram(n),e.deleteBuffer(f),e.deleteTexture(C),e.deleteTexture(I)},it=()=>{var c,k;if(ve=!0,f=e.createBuffer(),C=e.createTexture(),!f||!C)throw new Error("Topographic surface resources unavailable");if(e.bindBuffer(e.ARRAY_BUFFER,f),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),!R){if(n=e.createProgram(),I=e.createTexture(),!n||!I)throw new Error("Topographic surface resources unavailable");for(let[P,W]of[[e.VERTEX_SHADER,Et],[e.FRAGMENT_SHADER,Pt]]){let X=e.createShader(P);if(!X)throw new Error("Topographic shader unavailable");if(re.push(X),e.shaderSource(X,W),e.compileShader(X),!e.getShaderParameter(X,e.COMPILE_STATUS))throw new Error((c=e.getShaderInfoLog(X))!=null?c:"Topographic shader compilation failed");e.attachShader(n,X)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))throw new Error((k=e.getProgramInfoLog(n))!=null?k:"Topographic program linking failed");e.useProgram(n);let D=e.getAttribLocation(n,"aPosition");e.enableVertexAttribArray(D),e.vertexAttribPointer(D,2,e.FLOAT,!1,0,0),H={};for(let P of["uHeight","uGrain","uCanvasSize","uGrainAmount","uCuts","uGrid","uExtent","uMargin","uRatio","uCosine","uSine","uDensity","uWidth","uOpacity","uDashLength","uDashGap","uStyle","uLevelOffset","uLayers[0]","uLineColor","uAccentColor","uGradientEnabled","uGradientStops","uGradientDiffusion","uGradientColors[0]","uStamps[0]","uStampCount","uPointerRadius","uPointerLift","uHoverTime","uHoverEffect","uPointerDrag"])H[P]=e.getUniformLocation(n,P);e.uniform1i(H.uHeight,0),e.uniform1i(H.uGrain,2),e.uniform1i(H.uCuts,1)}e.pixelStorei(e.UNPACK_ALIGNMENT,1),s=bt(e,Et,f)},st=()=>{if(!x)return;let c=se(o.density,2,20,5);o.lineStyle!=="solid"&&(w!=null||(w=Ve(x,F,L,T,b,c)));let k=Gt(w!=null?w:[],T,b,se(o.dashLength,1,50,7)+se(o.dashGap,1,50,8),o.lineStyle);e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D_ARRAY,I),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage3D(e.TEXTURE_2D_ARRAY,0,e.RG8,k.columns,k.rows,k.layers,0,e.RG,e.UNSIGNED_BYTE,k.data);let D=new Int32Array(41).fill(-1),P=Math.ceil(c);k.layerLevels.forEach((W,X)=>{D[W+P]=X}),e.uniform1iv(H["uLayers[0]"],D),e.uniform1i(H.uLevelOffset,P)},Je=()=>{R||e.useProgram(n);let c=se(o.scale,80,1200,480),k=se(o.distortion,0,3,2.4);if(R){let ye=Math.hypot(g,r),ce=ye*4+960,he=.5,$e=Math.sqrt(3)/2,et=g/(2*.6),Oe=r/(2*.6),je=480,Ke=he*ce-Oe*$e,tt=(Oe*ce+je*($e*ce+Oe*he))/Ke,We=et*(he*ce+je)/Ke,De=Math.hypot(We,tt)-Math.min(g,r)*.5+32;u=Math.max(c*.45,ye*2.5,De)}else u=c*.45;T=g+2*u,b=r+2*u;let D=Math.max(4,Math.sqrt(T*b/(R?1e5:6e4)),Math.max(T,b)/510),P=Math.ceil(T/D)+3,W=Math.ceil(b/D)+3;F=P,L=W,h&&(h.grid=[P,W],h.extent=[T,b],h.margin=u);let X=R?null:new Float32Array(P*W),K=new Float32Array(P*W*4),ie=Xe(o.seed),ee=(Math.round(o.seed)*.61803398875%1+1)%1*Math.PI*2,Ie=.13+.02*k,Qe=Array.from({length:P},(ye,ce)=>{let he=(ce/(P-1)*T-u)/c;return{px:he,sinA:Math.sin(.85*he+ee),cosA:Math.cos(.85*he+ee),sinB:Math.sin(.65*he),cosB:Math.cos(.65*he),sinC:Math.sin(.35*he),cosC:Math.cos(.35*he)}});for(let ye=0;ye<W;ye++){let ce=(ye/(W-1)*b-u)/c,he=Math.sin(.4*ce),$e=Math.cos(.4*ce),et=Math.sin(.8*ce+ee*.8),Oe=Math.cos(.8*ce+ee*.8),je=Math.sin(.9*ce+ee+1.1),Ke=Math.cos(.9*ce+ee+1.1),tt=Math.cos(.7*ce+ee*.6);for(let We=0;We<P;We++){let De=Qe[We],Be=ye*P+We,xt=ie(De.px,ce,0,k);X&&(X[Be]=xt),K[Be*4]=xt,K[Be*4+1]=Ie*.8*(De.sinA*$e-De.cosA*he)*tt,K[Be*4+2]=Ie*1.15*(De.cosB*Oe-De.sinB*et)*(je*De.cosC-Ke*De.sinC),K[Be*4+3]=1}}x=X,w=null,e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,C);let Ye=R?e.NEAREST:e.LINEAR;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,Ye),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,Ye),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let Ze=R||e.getExtension("OES_texture_float_linear")?e.RGBA32F:e.RGBA16F;e.texImage2D(e.TEXTURE_2D,0,Ze,P,W,0,e.RGBA,e.FLOAT,K),z=R?K:null,B++,R||(e.uniform2f(H.uGrid,P,W),e.uniform2f(H.uExtent,T,b),e.uniform1f(H.uMargin,u),st())},lt=!1,ct=()=>{lt||(lt=!0,S==null||S())},ke=()=>{var W,X;if(!g||!r||M||A)return;let c=se((W=o.grain)!=null?W:0,0,1,0);s==null||s.prepare(R?Math.max(1,Math.round(g*p)):t.width,R?Math.max(1,Math.round(r*p)):t.height,p,o.seed,c>0);let k=(.18+.27*Math.log2(1+Math.max(g,r)/320))/.63,D=y*k*.1;if(G){d!=null||(d=G(e)),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,C),h!=null||(h={width:g,height:r,ratio:p,cosine:0,sine:0,elapsedSeconds:0,heightTexture:C,heightRevision:B,grid:[F,L],extent:[T,b],margin:u,config:o,line:ne,accent:Me,surface:Le,shadow:Ee,background:Pe,gradient:Ge,pointerLift:0,pointerStamps:O,pointerStampCount:0,pointerRadius:200,altitudeAt:be}),h.width=g,h.height=r,h.ratio=p,h.cosine=q=Math.cos(D)-1,h.sine=j=Math.sin(D),h.elapsedSeconds=v,h.heightTexture=C,h.heightRevision=B,h.config=o,h.line=ne,h.accent=Me,h.surface=Le,h.shadow=Ee,h.background=Pe,h.gradient=Ge,h.pointerLift=U(),h.pointerStampCount=Q(),h.pointerRadius=ae(),d.draw(h),ct();return}ve&&(ve=!1,e.useProgram(n),e.viewport(0,0,t.width,t.height),e.uniform2f(H.uCanvasSize,t.width,t.height),e.uniform1f(H.uGrainAmount,c),e.uniform1f(H.uRatio,p),e.uniform1f(H.uDensity,se(o.density,2,20,5)),e.uniform1f(H.uWidth,se(o.lineWidth,.25,5,1)),e.uniform1f(H.uOpacity,se(o.opacity,0,1,1)),e.uniform1f(H.uDashLength,se(o.dashLength,1,50,7)),e.uniform1f(H.uDashGap,se(o.dashGap,1,50,8)),e.uniform1i(H.uStyle,o.lineStyle==="dashed"?2:o.lineStyle==="mixed"?1:0),e.uniform3fv(H.uLineColor,ne),e.uniform3fv(H.uAccentColor,Me),e.uniform1i(H.uGradientEnabled,Ge.count>=2?1:0),e.uniform1i(H.uGradientStops,Ge.count),e.uniform1f(H.uGradientDiffusion,se((X=o.gradientDiffusion)!=null?X:0,0,1,0)),Ge.count>=2&&e.uniform3fv(H["uGradientColors[0]"],Ge.data)),e.uniform1f(H.uCosine,Math.cos(D)-1),e.uniform1f(H.uSine,Math.sin(D));let P=Q();if(e.uniform1i(H.uStampCount,P),P){e.uniform4fv(H["uStamps[0]"],O,0,P*4),e.uniform1f(H.uPointerRadius,ae()),e.uniform1f(H.uPointerLift,U()),e.uniform1i(H.uHoverEffect,ue.indexOf(J())),e.uniform1f(H.uHoverTime,Y);let K=ae(),ie=Te*U()*.12,ee=Re*U()*.12,Ie=Math.min(1,K*.8/Math.max(1e-6,Math.hypot(ie,ee)));e.uniform2f(H.uPointerDrag,ie*Ie,ee*Ie)}e.drawArrays(e.TRIANGLES,0,3),ct()},ut=()=>!M&&!A&&l&&!document.hidden&&!pe.matches&&!o.paused&&o.speed>0&&g>0&&r>0,ft=c=>{a=0;let k=ut(),D=$();if(!k&&!D){m=0,_=0;return}if(k){if(m){let P=Math.min(.05,Math.max(0,(c-m)/1e3));y+=P*se(o.speed,0,4,1.5),v+=P}m=c}else m=0;D?fe(c):_=0,ke(),a=requestAnimationFrame(ft)},de=()=>{ut()||$()?a||(m=0,a=requestAnimationFrame(ft)):(cancelAnimationFrame(a),a=0,m=0,_=0)},ze=c=>{let k=i.getBoundingClientRect();Ce=c.clientX-k.left,Fe=c.clientY-k.top,!Ae&&te<.05&&(we=Ce,Se=Fe,Te=Re=0),Ae=!0,pe.matches&&(we=Ce,Se=Fe,Te=Re=0,te=1,me=0,A||ke()),de()},qe=()=>{Ae=!1,pe.matches&&(te=0,me=0,A||ke()),de()},He=()=>{var W;let c=g!==i.clientWidth||r!==i.clientHeight,k=p;g=i.clientWidth,r=i.clientHeight,p=Math.min(devicePixelRatio||1,2);let D=Math.max(1,Math.round(g*p)),P=Math.max(1,Math.round(r*p));if(G&&g&&r){if(A){de();return}d!=null||(d=G(e));let X=(W=d.presentationSize)==null?void 0:W.call(d,g,r,p);X&&([D,P]=X)}if(!c&&p===k&&t.width===D&&t.height===P&&F>1){de();return}t.width!==D&&(t.width=D),t.height!==P&&(t.height=P),ve=!0,g&&r&&!A&&((c||F<=1)&&Je(),ke()),de()},dt=()=>{ke(),de()},ht=c=>{c.preventDefault(),A=!0,d==null||d.destroy(),d=null,de()},pt=()=>{A=!1,it(),R?(F=1,He()):(Je(),ke(),de())};try{it()}catch(c){throw at(),c}let mt=new ResizeObserver(He);mt.observe(i);let Ue=typeof IntersectionObserver=="undefined"?null:new IntersectionObserver(([c])=>{l=c.isIntersecting,de()});return Ue==null||Ue.observe(i),pe.addEventListener("change",dt),document.addEventListener("visibilitychange",de),window.addEventListener("resize",He),t.addEventListener("webglcontextlost",ht),t.addEventListener("webglcontextrestored",pt),i.addEventListener("pointermove",ze),i.addEventListener("pointerdown",ze),i.addEventListener("pointerleave",qe),i.addEventListener("pointercancel",qe),He(),{update(c){var W,X,K;if(R&&c===o&&le(c))return;let k=o,D=c.seed!==o.seed||c.scale!==o.scale||c.distortion!==o.distortion;c.density!==o.density&&(w=null);let P=c.density!==o.density||c.lineStyle!==o.lineStyle||c.dashLength!==o.dashLength||c.dashGap!==o.dashGap;o=c,ve=!0,(o.lineColor!==k.lineColor||!N(o.lineColor))&&(ne=V(o.lineColor,"#000000")),(o.accentColor!==k.accentColor||!N(o.accentColor))&&(Me=V(o.accentColor,"#000000")),(o.surfaceColor!==k.surfaceColor||!N((W=o.surfaceColor)!=null?W:"#f4f3f0"))&&(Le=V((X=o.surfaceColor)!=null?X:"#f4f3f0","#f4f3f0")),(o.shadowColor!==k.shadowColor||o.shadowColor!==void 0&&!N(o.shadowColor))&&(Ee=o.shadowColor===void 0?null:V(o.shadowColor,"#000000")),(o.backgroundColor!==k.backgroundColor||!N(o.backgroundColor))&&(Pe=V((K=o.backgroundColor)!=null?K:getComputedStyle(i).backgroundColor,"#ffffff")),_e(o,k)||(Ge=ge()),A||(R||e.useProgram(n),D?Je():P&&st(),ke()),de()},reset(){y=0,v=0,m=0,ke(),de()},destroy(){M=!0,cancelAnimationFrame(a),mt.disconnect(),Ue==null||Ue.disconnect(),pe.removeEventListener("change",dt),document.removeEventListener("visibilitychange",de),window.removeEventListener("resize",He),t.removeEventListener("webglcontextlost",ht),t.removeEventListener("webglcontextrestored",pt),i.removeEventListener("pointermove",ze),i.removeEventListener("pointerdown",ze),i.removeEventListener("pointerleave",qe),i.removeEventListener("pointercancel",qe),at(),x=w=null,t.width=t.height=1}}}var xe=(t,i,E,G)=>Math.min(E,Math.max(i,Number.isFinite(t)?t:G)),Ne=4096;function St(t,i,E,G,S){let R=wt(t,i,E,G,S);if(R)return R;let e=t.getContext("2d");if(!e)return{update:_=>{},reset:()=>{},destroy:()=>{}};let o=E,g=Xe(o.seed),r=(_,Y)=>{let O=document.createElement("span");O.style.color=_,O.style.display="none",i.append(O);let oe=O.style.color?getComputedStyle(O).color:Y;return O.remove(),oe},p=r(o.lineColor,"#000000"),y=r(o.accentColor,"#000000"),v=_=>{if(!_||_.length<2)return null;let Y=document.createElement("canvas");Y.width=Y.height=1;let O=Y.getContext("2d");return O?(O.globalCompositeOperation="copy",_.slice(0,8).map(oe=>(O.fillStyle=r(oe,"#000000"),O.fillRect(0,0,1,1),Array.from(O.getImageData(0,0,1,1).data.slice(0,3))))):null},m=v(o.gradientColors),a=0,l=0,M=1,A=0,x=0,w=0,T=null,b="",u=null,n=null,f=null,C=null,I=null,s="",d=new Float32Array(0),h=new Float32Array(0),F=new Float32Array(0),L=null,B="",z=!0,q=!1,j=[],be=()=>{let _=xe(o.dashLength,1,50,7),Y=xe(o.dashGap,1,50,8);for(let O of j)O.broken=null;if(o.lineStyle!=="solid")for(let O of j)(o.lineStyle==="dashed"||O.level%4===0)&&(O.broken=rt(O.basis,_,Y))},re=window.matchMedia("(prefers-reduced-motion: reduce)"),H=()=>!q&&z&&!document.hidden&&!re.matches&&!o.paused&&o.speed>0&&a>0&&l>0,ve=()=>{var Q;let _=xe((Q=o.gradientDiffusion)!=null?Q:0,0,1,0);if(!m||_===0){L=null,B="";return}let Y=`${_}:${m.map(U=>U.join(",")).join(";")}`;if(Y===B)return;let O=m.length-1,oe=(1+3*_)/O;L=new Float32Array((Ne+1)*3);for(let U=0;U<=Ne;U++){let ae=U/Ne,ue=U*3;for(let J=0;J<3;J++)L[ue+J]=m[0][J];for(let J=0;J<O;J++){let $=(J+.5)/O,Z=Math.min(1,Math.max(0,(ae-$+oe*.5)/oe)),fe=Z*Z*(3-2*Z);for(let N=0;N<3;N++)L[ue+N]+=(m[J+1][N]-m[J][N])*fe}}B=Y};ve();let pe=()=>{if(!m||!a||!l)return;let _=xe(o.scale,80,1200,300),Y=xe(o.distortion,0,3,2.4),O=`${a}:${l}:${_}:${Y}:${o.seed}`;if(s===O)return;let oe=Math.max(3,Math.sqrt(a*l/45e3)),Q=Math.max(2,Math.ceil(a/oe)),U=Math.max(2,Math.ceil(l/oe)),ae=Q*U,ue=(Math.round(o.seed)*.61803398875%1+1)%1*Math.PI*2;if(f=document.createElement("canvas"),f.width=Q,f.height=U,C=f.getContext("2d"),!!C){I=C.createImageData(Q,U),d=new Float32Array(ae),h=new Float32Array(ae),F=new Float32Array(ae);for(let J=0;J<U;J++)for(let $=0;$<Q;$++){let Z=($+.5)/Q*a/_,fe=(J+.5)/U*l/_,N=J*Q+$;d[N]=g(Z,fe,0,Y),h[N]=.035*Math.sin(.3*Z+.55*fe+ue+.7),F[N]=(.11+.02*Y)*(.7+.3*Math.cos(.6*Z-.4*fe+ue)),I.data[N*4+3]=255}s=O}},we=()=>{if(!a||!l)return;let _=xe(o.scale,80,1200,300),Y=_*.45,O=a+Y*2,oe=l+Y*2,Q=Math.max(3,Math.sqrt(O*oe/6e4)),U=Math.max(2,Math.ceil(O/Q)+1),ae=Math.max(2,Math.ceil(oe/Q)+1),ue=new Float32Array(U*ae),J=xe(o.distortion,0,3,2.4);for(let $=0;$<ae;$++)for(let Z=0;Z<U;Z++)ue[$*U+Z]=g((Z*O/(U-1)-Y)/_,($*oe/(ae-1)-Y)/_,0,J);j=Ve(ue,U,ae,O,oe,xe(o.density,2,20,9)).map($=>{let Z={...$,points:Mt($.points.map(N=>({x:N.x-Y,y:N.y-Y})),$.closed,8,Math.min(16,Math.max(8,_*.035)))},fe=Tt(Z,_,J,o.seed,g);return{basis:fe,solid:rt(fe),broken:null,closed:$.closed,level:$.level}}),be(),pe()},Se=!1,Ce=()=>{var Z,fe;if(!a||!l||q)return;e.setTransform(M,0,0,M,0,0),e.clearRect(0,0,a,l);let _=(.18+.27*Math.log2(1+Math.max(a,l)/320))/.63,Y=A*_*.12,O=Math.cos(Y)-1,oe=Math.sin(Y),Q=xe((Z=o.grain)!=null?Z:0,0,1,0);if(Q>0){let N=`${a}:${l}:${M}:${o.seed}`;N!==b&&(T=vt(a,l,M,o.seed),b=N)}if(m&&I&&C&&f){let N=I.data;for(let le=0;le<d.length;le++){let V=d[le]+h[le]*O+F[le]*oe,ne=Math.min(1,Math.max(0,(V+.65)/1.3));if(L){let Me=ne*Ne,Ee=Math.min(Ne-1,Math.floor(Me)),Le=Me-Ee,Pe=Ee*3;for(let ge=0;ge<3;ge++)N[le*4+ge]=Math.round(L[Pe+ge]+(L[Pe+3+ge]-L[Pe+ge])*Le)}else{let Me=ne*(m.length-1),Ee=Math.min(m.length-2,Math.floor(Me)),Le=Me-Ee,Pe=Le*Le*(3-2*Le),ge=m[Ee],Ge=m[Ee+1];for(let _e=0;_e<3;_e++)N[le*4+_e]=Math.round(ge[_e]+(Ge[_e]-ge[_e])*Pe)}}C.putImageData(I,0,0),e.imageSmoothingEnabled=!0,e.drawImage(f,0,0,a,l)}let U=e;m&&T&&Q>0&&(u||(u=document.createElement("canvas"),n=u.getContext("2d")),n&&((u.width!==t.width||u.height!==t.height)&&(u.width=t.width,u.height=t.height),e.globalAlpha=Q*.36,e.drawImage(T,0,0,a,l),e.globalAlpha=1,n.setTransform(M,0,0,M,0,0),n.clearRect(0,0,a,l),U=n)),U.lineCap="round",U.lineJoin="round",U.setLineDash([]);let ae=!!G,ue=xe(o.lineWidth,.25,5,1),J=Math.max(ae?.35:0,xe(o.opacity,0,1,1)),$=(N,le)=>N[le]+N[le+2]*O+N[le+4]*oe;for(let N of j){let le=N.level%4===0;U.strokeStyle=le?y:p,U.lineWidth=ue,U.globalAlpha=J;let V=ae?N.solid:(fe=N.broken)!=null?fe:N.solid;U.beginPath();for(let ne=0;ne<V.length;ne+=25)V[ne+24]&&U.moveTo($(V,ne),$(V,ne+1)),U.bezierCurveTo($(V,ne+6),$(V,ne+7),$(V,ne+12),$(V,ne+13),$(V,ne+18),$(V,ne+19));N.closed&&(ae||!N.broken)&&U.closePath(),U.stroke()}U.globalAlpha=1,T&&Q>0&&((!m||U!==e)&&(U.globalCompositeOperation="destination-out",U.globalAlpha=Q*.4,U.drawImage(T,0,0,a,l),U.globalCompositeOperation="source-over",U.globalAlpha=1),U!==e&&u?e.drawImage(u,0,0,a,l):(e.globalAlpha=Q*.36,e.drawImage(T,0,0,a,l),e.globalAlpha=1)),Se||(Se=!0,S==null||S())},Fe=_=>{if(w=0,!H()){x=0;return}x&&(A+=Math.min(.05,Math.max((_-x)/1e3,0))*xe(o.speed,0,4,1.5)),x=_,Ce(),w=requestAnimationFrame(Fe)},te=()=>{H()?w||(x=0,w=requestAnimationFrame(Fe)):(cancelAnimationFrame(w),w=0,x=0)},Te=()=>{let _=a!==i.clientWidth||l!==i.clientHeight;a=i.clientWidth,l=i.clientHeight,M=Math.min(window.devicePixelRatio||1,2),t.width=Math.max(1,Math.round(a*M)),t.height=Math.max(1,Math.round(l*M)),(_||!j.length)&&we(),Ce(),te()},Re=new ResizeObserver(Te);Re.observe(i);let me=typeof IntersectionObserver=="undefined"?null:new IntersectionObserver(([_])=>{z=_.isIntersecting,te()});me==null||me.observe(i);let Ae=()=>{Ce(),te()};return re.addEventListener("change",Ae),document.addEventListener("visibilitychange",te),window.addEventListener("resize",Te),Te(),{update(_){let Y=_.seed!==o.seed||_.scale!==o.scale||_.density!==o.density||_.distortion!==o.distortion;_.seed!==o.seed&&(g=Xe(_.seed));let O=_.lineStyle!==o.lineStyle||_.dashLength!==o.dashLength||_.dashGap!==o.dashGap;o=_,p=r(o.lineColor,"#000000"),y=r(o.accentColor,"#000000"),m=v(o.gradientColors),ve(),Y?we():O&&be(),pe(),Ce(),te()},reset(){A=0,x=0,Ce(),te()},destroy(){q=!0,cancelAnimationFrame(w),Re.disconnect(),me==null||me.disconnect(),re.removeEventListener("change",Ae),document.removeEventListener("visibilitychange",te),window.removeEventListener("resize",Te),j=[],T=null,u=null,n=null,f=null,C=null,I=null,L=null,d=h=F=new Float32Array(0),t.width=t.height=1}}}var Rt={animateEntrance:!0,scale:480,density:5,speed:1.5,distortion:2.4,lineWidth:1,opacity:1,dashLength:7,dashGap:8,seed:42,gradientDiffusion:0,paused:!1,hover:.6,hoverRadius:200,hoverFollow:.16,hoverFade:.8,hoverEffect:"rings"};window.TopographicFlow={createTopographicRenderer:St,topographicDefaults:Rt};})();
