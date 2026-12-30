// Pirâmide da página inicial (WebGL2 puro, sem biblioteca), guiada pela rolagem.
// Começa inteira, se desmancha pedra por pedra ao longo da página e, no fim, as pedras montam o X da marca.
// Ruído procedural, mapa de normais e de rugosidade, oclusão de ambiente, céu HDR gerado aqui, sombras suaves,
// reflexo planar na água, dispersão de luz nas pedras e poeira que acompanha o movimento.
// Sem placa de vídeo (ou placa lenta) toca o mesmo percurso em quadros prontos: server/piramide/grava.mjs.
(function () {
  var canvas = document.getElementById('pwCanvas');
  if (!canvas) return;
  var GRAVA = !!window.GRAVAR, celular = !GRAVA && window.matchMedia('(max-width: 860px)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, celular ? 1.25 : 1.5), escala = 1, W = 0, A = 0;
  var caixa = canvas.parentNode;

  // ---------------------------------------------------------------- roteiro
  // no topo da página a pirâmide fica maior, por trás da foto do sistema (na gravação o quadro vai inteiro)
  // t giro · e altura · r distância · y para onde olha · o desloca a cena para o lado · s sol em relação à câmera · a altura do sol
  // l força da luz · b brilho do topo · d claridade geral · x sombra no lado do texto · m sombra no miolo · v montagem (0 pirâmide, .5 solta, 1 X)
  var cenas = [
    { p: 0,   t: 38,  e: 30,  r: 640, y: 112, o: .40, s: -122, a: 15, l: 1,   b: .55, d: 1,   x: .55, m: 0,   v: 0 },
    { p: .06, t: 42,  e: 44,  r: 660, y: 122, o: .34, s: -118, a: 16, l: 1,   b: .60, d: .92, x: .50, m: 0,   v: .06 },
    { p: .16, t: 52,  e: 70,  r: 690, y: 140, o: .10, s: -122, a: 18, l: 1,   b: .70, d: .60, x: .20, m: .35, v: .19 },
    { p: .32, t: 66,  e: 92,  r: 690, y: 160, o: 0,   s: -127, a: 20, l: 1,   b: .80, d: .56, x: .10, m: .40, v: .36 },
    { p: .50, t: 80,  e: 84,  r: 730, y: 185, o: 0,   s: -124, a: 20, l: 1,   b: .90, d: .54, x: .10, m: .40, v: .55 },
    { p: .62, t: 88,  e: 70,  r: 740, y: 205, o: 0,   s: -94,  a: 20, l: 1, b: .90, d: .86, x: 0,   m: .1,  v: .70 },
    { p: .72, t: 91,  e: 62,  r: 730, y: 190, o: 0,   s: -82, a: 21, l: .95, b: .90, d: 1,   x: 0,   m: 0,   v: .815 },
    { p: .86, t: 96,  e: 64,  r: 730, y: 158, o: 0,   s: -84,  a: 23, l: .85, b: .80, d: 1,   x: 0,   m: 0,   v: 1 },
    { p: .94, t: 94,  e: 62,  r: 715, y: 156, o: 0,   s: -82,  a: 23, l: .85, b: .85, d: 1,   x: 0,   m: 0,   v: 1 },
    { p: 1,   t: 88,  e: 70,  r: 740, y: 170, o: 0,   s: -86,  a: 20, l: .8,   b: .70, d: .42, x: 0,   m: .70, v: 1 }
  ];
  var campos = ['t', 'e', 'r', 'y', 'o', 's', 'a', 'l', 'b', 'd', 'x', 'm', 'v'], cena = {};
  cenas[0].r = 530; cenas[0].y = 74; cenas[1].r = 600; cenas[1].y = 104;
  function lerCena(p) {
    var i = 0; while (i < cenas.length - 2 && p > cenas[i + 1].p) i++;
    var a = cenas[i], b = cenas[i + 1], k = Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))), s = k * k * (3 - 2 * k);
    campos.forEach(function (c) { cena[c] = a[c] + (b[c] - a[c]) * (c === 'v' ? k : s); });
  }
  // a seção da história ocupa de .62 a .94 do roteiro, seja qual for o tamanho da página
  var hist = document.getElementById('historia'), falas = document.querySelectorAll('.hist-fala'), hA = 0, hB = 0, fala = 0;
  function medir() {
    var a = document.getElementById('pxTop'), b = document.getElementById('pxBottom'); if (!hist || !a || !b) return;
    var y = a.getBoundingClientRect().top, vh = window.innerHeight, tot = b.getBoundingClientRect().top - y - vh, q = hist.getBoundingClientRect();
    if (tot > 0) { hA = (q.top - y) / tot; hB = (q.bottom - vh - y) / tot; }
  }
  if (hist) { medir(); window.addEventListener('resize', medir); window.addEventListener('load', medir); if (window.ResizeObserver) new ResizeObserver(medir).observe(document.getElementById('top')); }
  function roteiro(p) {
    if (hB <= hA) return p;
    return p < hA ? p / hA * .62 : p < hB ? .62 + (p - hA) / (hB - hA) * .32 : .94 + (p - hB) / Math.max(.0001, 1 - hB) * .06;
  }
  function falar(p) {
    var n = p < .69 ? 0 : p < .775 ? 1 : p < .865 ? 2 : 3;
    if (n !== fala && falas[n]) { falas[fala].classList.remove('on'); falas[n].classList.add('on'); fala = n; }
  }

  // sombras fixas que protegem os textos e somem na história, quando a cena fica sozinha
  var vLado = document.getElementById('pwLado'), vTodo = document.getElementById('pwTodo'), vTxt = '';
  function sombrear(p) {
    var a = 1 - sm(.03, .11, p), pq = window.innerWidth <= 860, b = sm(.02, .10, p) * (1 - sm(.50, .60, p)) * (pq ? .62 : .46) + sm(.945, .99, p) * .35, k = a.toFixed(2) + b.toFixed(2);
    if (k === vTxt || !vLado) return; vTxt = k; vLado.style.opacity = a.toFixed(2); vTodo.style.opacity = b.toFixed(2);
  }

  // ---------------------------------------------------------------- pedras: de onde saem e onde encaixam
  var sem = 7; function rnd() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  var S = 190, N = 26, CAPA = 4, PASSO = 10, FIADAS = N - CAPA, K = 3.5, ALT = 47 * K, VAO = 12, fundoV = 48;
  function montar() {
    sem = 7; var p = [], i, j, k;
    for (i = 0; i < FIADAS; i++) {
      var meia = S * (1 - i / N), y0 = i * PASSO, fu = S / N + 9, h = i / (FIADAS - 1);
      for (var lado = 0; lado < 4; lado++) {
        var ang = lado * Math.PI / 2, nx = Math.round(Math.sin(ang)), nz = Math.round(Math.cos(ang)), tx = nz, tz = -nx;
        var ate = (lado + i) % 2 ? Math.max(4, meia - fu) : meia; // as quinas se alternam, como numa parede de verdade
        var qtd = Math.max(1, Math.round(ate * 2 / (15 + (i % 3) * 2.2))), larg = ate * 2 / qtd, des = (i % 2) * .5;
        for (k = -1; k < qtd; k++) {
          var t0 = Math.max(-ate, -ate + (k + des) * larg), t1 = Math.min(ate, -ate + (k + 1 + des) * larg); if (t1 - t0 < 2) continue;
          var f = meia - rnd() * rnd() * 2.6, al = PASSO - .1 - rnd() * .5, r = rnd(), c = (t0 + t1) / 2, prof = f - fu / 2;
          p.push({ c: [tx * c + nx * prof, y0 + al / 2, tz * c + nz * prof], yaw: ang, d: [t1 - t0 - .25, al, fu], r: r, ta: (1 - h) * .335 + r * .055, h: h });
        }
      }
    }
    // encaixes do V: fiadas de baixo para cima, em camadas para trás
    var FV = 16, rh = ALT / FV, vagas = [], porCamada = 0;
    function trechos(j) { var ly = 47 * (1 - (j + .5) / FV), fo = (58 - 41 / 47 * ly) * K, de = ly < 30 ? 25 * (1 - ly / 30) * K : 0; return de > 3 ? [[-fo, -de], [de, fo]] : [[-fo, fo]]; }
    for (j = 0; j < FV; j++) trechos(j).forEach(function (q) { porCamada += Math.max(1, Math.round((q[1] - q[0]) / 17)); });
    var cam = Math.max(2, Math.floor(p.length / porCamada)), pr = 15.5; fundoV = cam * pr / 2;
    for (j = 0; j < FV; j++) for (var z = 0; z < cam; z++) trechos(j).forEach(function (q) {
      var n = Math.max(1, Math.round((q[1] - q[0]) / 17)), l = (q[1] - q[0]) / n, ds = (j + z) % 2 ? .5 : 0;
      for (var a = 0; a < n; a++) {
        var x0 = q[0] + a * l, x1 = x0 + l; if (ds && n > 1) { x0 = a ? x0 - l * .22 : x0; x1 = a < n - 1 ? x1 - l * .22 : x1; }
        vagas.push({ c: [(x0 + x1) / 2, ALT + VAO + (j + .5) * rh, (z + .5) * pr - fundoV + (rnd() - .5) * 1.1], d: [x1 - x0 - .3, rh - .25, pr - .3], j: j });
      }
    });
    // as primeiras a sair são as primeiras a chegar
    p.sort(function (a, b) { return a.ta - b.ta; });
    var o = [];
    p.forEach(function (q, i) {
      var v = vagas[i], tb = v ? .43 + v.j / FV * .235 + q.r * .035 : .45 + q.r * .1;
      if (!v) v = { c: [(rnd() - .5) * 60, ALT + VAO + 60, 0], d: [0, 0, 0] };
      o.push(q.c[0], q.c[1], q.c[2], q.yaw, q.d[0], q.d[1], q.d[2], q.r, v.c[0], v.c[1], v.c[2], q.ta, v.d[0], v.d[1], v.d[2], tb);
    });
    // miolo: um piso por fiada, some junto com ela
    for (i = 0; i < FIADAS; i++) { var m = S * (1 - i / N) - 10, ta = (1 - i / (FIADAS - 1)) * .335; o.push(0, i * PASSO + 4.6, 0, 0, m * 2, 9.2, m * 2, -1, 0, 0, 0, ta, 0, 0, 0, 2); }
    return new Float32Array(o);
  }
  // bloco com quina chanfrada: canto (sinal), para onde o chanfro empurra e a normal
  function bloco() {
    var d = [], e, a, b, s, u, w, x = function (c, ei, n) { d.push(c[0], c[1], c[2], ei === 0 ? c[0] : 0, ei === 1 ? c[1] : 0, ei === 2 ? c[2] : 0, n[0], n[1], n[2]); };
    for (e = 0; e < 3; e++) for (s = -1; s < 2; s += 2) {
      a = (e + 1) % 3; b = (e + 2) % 3; var n = [0, 0, 0]; n[e] = s;
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { var c = [0, 0, 0]; c[e] = s; c[a] = q[0]; c[b] = q[1]; x(c, e, n); });
    }
    for (e = 0; e < 3; e++) for (u = -1; u < 2; u += 2) for (w = -1; w < 2; w += 2) {
      a = (e + 1) % 3; b = (e + 2) % 3; var m = [0, 0, 0]; m[a] = u * .7071; m[b] = w * .7071;
      [[-1, a], [1, a], [1, b], [-1, a], [1, b], [-1, b]].forEach(function (q) { var c = [0, 0, 0]; c[e] = q[0]; c[a] = u; c[b] = w; x(c, q[1], m); });
    }
    for (e = 0; e < 8; e++) { var c = [e & 1 ? 1 : -1, e & 2 ? 1 : -1, e & 4 ? 1 : -1], q = [c[0] * .577, c[1] * .577, c[2] * .577]; x(c, 0, q); x(c, 1, q); x(c, 2, q); }
    return new Float32Array(d);
  }
  // topo de ouro: pirâmide que se transforma no pé do X
  function ouro() {
    var m = S * (CAPA / N) + 1.4, yb = FIADAS * PASSO, hc = 45, D = fundoV, d = [];
    var V = { A: [-m, yb, m, -58 * K, 0, D], B: [-m * .35, yb, m, -25 * K, 0, D], C: [0, yb, m, 0, 30 * K, D], D: [m * .35, yb, m, 25 * K, 0, D], E: [m, yb, m, 58 * K, 0, D], F: [0, yb + hc, 0, 17 * K, ALT, D], G: [0, yb + hc, 0, -17 * K, ALT, D] };
    function pt(n, s) { var v = V[n]; d.push(v[0], v[1], v[2] * s, v[3], v[4], v[5] * s); }
    [1, -1].forEach(function (s) { 'ABC ACG GCF CEF CDE'.split(' ').forEach(function (t) { t.split('').forEach(function (n) { pt(n, s); }); }); });
    'AG GF FE ED DC CB BA'.split(' ').forEach(function (l) { var a = l[0], b = l[1]; pt(a, 1); pt(b, 1); pt(b, -1); pt(a, 1); pt(b, -1); pt(a, -1); });
    return new Float32Array(d);
  }

  // ---------------------------------------------------------------- shaders
  var TOPO = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  var RUIDO = 'uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}' +
    'float h1(ivec2 p,int s){return float(pcg(uint(p.x)+pcg(uint(p.y)+pcg(uint(s)))))/4294967295.;}' +
    'vec2 h2(ivec2 p,int s){return vec2(h1(p,s),h1(p,s+57));}' +
    // ruído de gradiente, emendável
    'float gn(vec2 p,int per,int s){vec2 f=fract(p);ivec2 i=ivec2(floor(p));vec2 u=f*f*f*(f*(f*6.-15.)+10.);float r[4];for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);ivec2 c=((i+o)%per+per)%per;float a=h1(c,s)*6.2831853;r[k]=dot(vec2(cos(a),sin(a)),f-vec2(o));}return mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y)*1.4;}' +
    'float fbm(vec2 p,int per,int s,int n){float a=.5,t=0.;for(int i=0;i<n;i++){t+=a*gn(p,per,s+i);p*=2.;per*=2;a*=.52;}return t;}' +
    'vec2 cel(vec2 p,int per,int s){vec2 f=fract(p);ivec2 i=ivec2(floor(p));float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 o=ivec2(x,y);ivec2 c=((i+o)%per+per)%per;float d=length(vec2(o)+h2(c,s)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b-a);}';
  var CEU = 'vec3 ceu(vec3 d,bool fino){float e=max(d.y,0.),mu=dot(normalize(d.xz+1e-5),vec2(1.,0.))*.5+.5;mu=clamp(mu,0.,1.);' +
    'vec3 c=mix(vec3(.050,.058,.092),vec3(.008,.013,.034),pow(e,.42));' +
    'float g=pow(mu,3.5);c+=vec3(.98,.56,.29)*exp(-e*8.)*g*.80+vec3(.34,.20,.20)*exp(-e*3.8)*pow(mu,2.)*.42;' +
    'float an=acos(clamp(dot(d,normalize(vec3(1.,.055,0.))),-1.,1.));c+=vec3(5.6,3.7,2.1)*exp(-an*an*62.)+vec3(1.35,.80,.43)*exp(-an*5.5)*.55;' +
    // nuvens finas, acesas do lado do sol
    'vec2 q=d.xz/(e+.13);float n=fbm(q*vec2(.55,1.5)+vec2(3.1,0.),4096,11,fino?6:4)+.35*fbm(q*2.3,4096,31,fino?4:2);float nv=smoothstep(.02,.55,n)*smoothstep(.015,.13,e)*(1.-smoothstep(.35,.95,e));' +
    'c=mix(c,vec3(.030,.034,.056)+vec3(1.,.58,.36)*(pow(mu,4.)*.66*exp(-e*2.6))+vec3(.16,.09,.13)*mu*.35,nv*.80);' +
    'if(d.y<0.)c=mix(c,vec3(.030,.024,.020),smoothstep(0.,-.10,d.y));return c;}';
  var ESTRELAS = 'vec3 estrelas(vec3 d){float e=max(d.y,0.),mu=clamp(dot(normalize(d.xz+1e-5),vec2(1.,0.))*.5+.5,0.,1.);vec2 s=vec2(atan(d.z,d.x)*95.,asin(clamp(d.y,-1.,1.))*95.);ivec2 i=ivec2(floor(s));float r=h1(i,3);if(r<.962)return vec3(0.);vec2 o=.25+.5*h2(i,9);float k=length((fract(s)-o)*vec2(max(.25,cos(d.y*1.4)),1.));return mix(vec3(.75,.85,1.),vec3(1.,.86,.7),h1(i,5))*exp(-k*k*420.)*pow((r-.962)*26.,2.)*1.2*smoothstep(.03,.30,e)*(1.-pow(mu,3.5)*.8);}';
  var TELA = TOPO + 'in vec2 aP;out vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
  // altura da pedra: grão, camadas, poros e trincas
  var F_ALTO = TOPO + RUIDO + 'in vec2 vU;out vec4 o;void main(){vec2 u=vU;vec2 w=vec2(fbm(u*4.,4,71,4),fbm(u*4.,4,83,4));float a=fbm(u*5.,5,1,7),b=fbm(u*22.,22,13,5);' +
    'float cam=fbm(vec2(u.x*3.,u.y*20.)+vec2(0.,w.x*.5),60,23,5);vec2 p=cel(u*26.+w*1.3,26*1,41);float poro=(1.-smoothstep(.06,.34,p.x))*smoothstep(-.12,.25,gn(u*7.,7,47));' +
    'vec2 t=cel(u*4.+w*.85,4,59);float tr=(1.-smoothstep(0.,.045+.03*b,t.y))*smoothstep(-.05,.22,gn(u*3.,3,61));' +
    'float h=.55+a*.42+b*.20+cam*.20-poro*.34-tr*.42;o=vec4(h,clamp(.80+b*.30-a*.22+poro*.15,.35,1.),0.,1.);}';
  var F_NOR = TOPO + 'uniform sampler2D tA;in vec2 vU;out vec4 o;void main(){vec2 e=1./vec2(textureSize(tA,0));float l=texture(tA,vU-vec2(e.x,0.)).r,r=texture(tA,vU+vec2(e.x,0.)).r,b=texture(tA,vU-vec2(0.,e.y)).r,c=texture(tA,vU+vec2(0.,e.y)).r;vec4 m=texture(tA,vU);vec3 n=normalize(vec3((l-r)*7.,(b-c)*7.,1.));o=vec4(n.xy*.5+.5,clamp(m.r,0.,1.),m.g);}';
  var F_AMB = TOPO + RUIDO + CEU + 'in vec2 vU;out vec4 o;void main(){float a=(vU.x-.5)*6.2831853,e=(vU.y-.5)*3.14159265;o=vec4(min(ceu(vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e)),false),vec3(24.)),1.);}';

  // posição de cada pedra no tempo da montagem
  var PEDRA = 'uniform float uV,uT;in vec4 iA,iB,iC,iD;' +
    'float hs(float r,float k){return fract(sin(r*91.7+k*37.3)*4375.85);}float sua(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}' +
    'vec3 centro(float v,out float k1,out float k2){k1=sua((v-iC.w)/.115);k2=sua((v-iD.w)/.115);if(iB.w<0.){return iA.xyz;}float r=iB.w;' +
    'float an=atan(iA.z,iA.x)+(hs(r,1.)-.5)*1.5+(v-iC.w)*4.2+uT*.016,ra=120.+pow(hs(r,2.),.7)*270.;vec3 n=vec3(cos(an)*ra,34.+hs(r,3.)*300.+sin(uT*.35+r*40.)*5.,sin(an)*ra*.82);' +
    'vec3 sai=iA.xyz+normalize(vec3(iA.x,40.,iA.z))*42.*sin(k1*3.14159);vec3 p=mix(sai,n,k1);vec3 al=iC.xyz+vec3(0.,60.*(1.-k2),0.)*k2;return mix(p,al,k2);}' +
    'mat3 roda(vec3 a,float g){float c=cos(g),s=sin(g),t=1.-c;return mat3(t*a.x*a.x+c,t*a.x*a.y+s*a.z,t*a.x*a.z-s*a.y,t*a.x*a.y-s*a.z,t*a.y*a.y+c,t*a.y*a.z+s*a.x,t*a.x*a.z+s*a.y,t*a.y*a.z-s*a.x,t*a.z*a.z+c);}' +
    'mat3 giro(float k1,float k2){float r=iB.w;if(r<0.)return mat3(1.);float g=6.2831853*floor(1.+hs(r,5.)*2.2)*sua((uV-iC.w)/(iD.w+.105-iC.w));float y=mix(iA.w+(hs(r,8.)-.5)*.022,0.,k2)+sin(uT*.21+r*60.)*.12*k1*(1.-k2);vec3 e=normalize(vec3(hs(r,5.)-.5,hs(r,6.)-.3,hs(r,7.)-.5));' +
    'return roda(e,g)*mat3(cos(y),0.,-sin(y),0.,1.,0.,sin(y),0.,cos(y));}';
  var CORPO = 'in vec3 aS,aE,aN;vec3 corpo(out mat3 g,out vec3 loc,out float ch){float k1,k2;vec3 c=centro(uV,k1,k2);g=giro(k1,k2);vec3 d=mix(iB.xyz,iD.xyz,k2);if(iB.w<0.)d*=1.-smoothstep(0.,.5,k1);ch=min(.55,min(d.x,min(d.y,d.z))*.14);vec3 dg=vec3(hs(iB.w+dot(aS,vec3(.13,.37,.71)),11.),hs(iB.w+dot(aS,vec3(.29,.17,.53)),12.),hs(iB.w+dot(aS,vec3(.41,.59,.19)),13.));if(iB.w<0.)dg=vec3(0.);loc=aS*max(d*.5-ch-dg*dg*vec3(1.3,.9,1.3),0.)+aE*ch;return c+g*loc;}';
  var V_SP = TOPO + PEDRA + CORPO + 'uniform mat4 uM;void main(){mat3 g;vec3 l;float c;gl_Position=uM*vec4(corpo(g,l,c),1.);}';
  var V_P = TOPO + PEDRA + CORPO + 'uniform mat4 uM;uniform float uEsp;out vec3 vP,vL,vNl,vH;out float vS;out mat3 vG;flat out float vR;void main(){mat3 g;vec3 l;float c;vec3 p=corpo(g,l,c);vP=p;vL=l;vNl=aN;{float a1,a2;centro(uV,a1,a2);vH=mix(iB.xyz,iD.xyz,a2)*.5;vS=a1*(1.-a2);}vG=g;vR=iB.w;gl_Position=uM*vec4(p.x,p.y*uEsp,p.z,1.);}';
  var OURO = 'uniform float uV;in vec3 aA,aB;vec3 po(){float k=smoothstep(.815,.985,uV);vec3 a=aA+vec3(0.,150.*smoothstep(.02,.42,uV),0.);return mix(a,aB,k)+vec3(0.,0.,230.*sin(k*3.14159));}';
  var V_SO = TOPO + OURO + 'uniform mat4 uM;void main(){gl_Position=uM*vec4(po(),1.);}';
  var V_O = TOPO + OURO + 'uniform mat4 uM;uniform float uEsp;out vec3 vP;void main(){vP=po();gl_Position=uM*vec4(vP.x,vP.y*uEsp,vP.z,1.);}';
  var F_VAZ = TOPO + 'void main(){}';

  // na gravação a suavidade vem da soma das passadas; ao vivo, de mais amostras por ponto
  var LUZ = '\n#define NB ' + (GRAVA ? 2 : 7) + '\n#define NS ' + (GRAVA ? 3 : 12) + '\n#define NA ' + (GRAVA ? 2 : 8) + '\n' + 'uniform vec3 uCam,uSol,uTopo;uniform float uLuz,uBrilho,uSorte,uRaioC;uniform mat4 uMS,uMC;uniform sampler2D tMat,tAmb,tSol,tCeu;' +
    'vec3 amb(vec3 d,float l){vec2 s=normalize(uSol.xz);vec3 q=vec3(d.x*s.x+d.z*s.y,d.y,-d.x*s.y+d.z*s.x);return textureLod(tAmb,vec2(atan(q.z,q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5),l+1.).rgb;}' +
    'float ig(){return fract(52.9829189*fract(dot(gl_FragCoord.xy+uSorte*5.588,vec2(.06711056,.00583715))));}' +
    'vec2 vog(int i,float n,float g){float r=sqrt((float(i)+.5)/n),a=float(i)*2.39996+g;return vec2(cos(a),sin(a))*r;}' +
    // sombra suave: quanto mais longe quem faz a sombra, mais larga a borda. esp = quanto de pedra a luz atravessou
    'float sombra(vec3 p,vec3 n,out float esp){vec3 q=(uMS*vec4(p+n*1.5,1.)).xyz*.5+.5;esp=0.;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float g=ig()*6.2831853,z=0.,k=0.;' +
    'for(int i=0;i<NB;i++){float d=textureLod(tSol,q.xy+vog(i,float(NB),g)*.012,0.).r;if(d<q.z-.0006){z+=d;k+=1.;}}float d0=textureLod(tSol,q.xy,0.).r;esp=max(0.,((uMS*vec4(p-n*.6,1.)).z*.5+.5-d0)*2400.);if(k<.5)return 1.;' +
    'float pn=clamp((q.z-z/k)*2400.*.034,.7,24.)/1240.,s=0.;for(int i=0;i<NS;i++)s+=step(q.z-.0006,textureLod(tSol,q.xy+vog(i,float(NS),g+1.)*pn,0.).r);return s/float(NS);}' +
    // oclusão de ambiente: quanto do céu este ponto enxerga
    'float aberto(vec3 p,vec3 n){vec3 q=(uMC*vec4(p+n*2.5,1.)).xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 1.;float g=ig()*6.2831853,s=0.;for(int i=0;i<NA;i++){float d=textureLod(tCeu,q.xy+vog(i,float(NA),g)*uRaioC/1240.,0.).r;s+=smoothstep(-.06,0.,d-q.z+.0012);}return s/float(NA);}' +
    'vec3 brdf(vec3 n,vec3 v,vec3 l,vec3 al,vec3 f0,float ro){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.03),nh=max(dot(n,h),0.),a=ro*ro,a2=a*a,d=nh*nh*(a2-1.)+1.,k=(ro+1.)*(ro+1.)*.125;' +
    'vec3 f=f0+(1.-f0)*pow(clamp(1.-dot(h,v),0.,1.),5.);return (al*(1.-f)+f*min(a2/(3.14159*d*d),40.)/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k)))*nl;}' +
    'vec3 nevoa(vec3 c,vec3 p){vec3 r=p-uCam;float d=length(r);r/=d;float f=1.-exp(-d*d*.00000016);f=max(f,(1.-smoothstep(0.,70.,p.y))*.16);return mix(c,amb(normalize(vec3(r.x,max(r.y,.02)+.02,r.z)),3.5),f);}' +
    'vec4 sai(vec3 c,float d){return vec4(clamp(c,0.,60.),d*.001);}const vec3 SOL=vec3(1.,.70,.43);const vec3 DOURADO=vec3(1.,.70,.28);';

  var F_P = TOPO + LUZ + 'in vec3 vP,vL,vNl,vH;in float vS;in mat3 vG;flat in float vR;out vec4 o;void main(){vec3 V=normalize(uCam-vP),a=abs(vNl);vec3 e1,e2;vec2 q,bd;' +
    'if(a.x>=a.y&&a.x>=a.z){q=vL.zy;bd=vH.zy;e1=vG[2];e2=vG[1];}else if(a.y>=a.z){q=vL.xz;bd=vH.xz;e1=vG[0];e2=vG[2];}else{q=vL.xy;bd=vH.xy;e1=vG[0];e2=vG[1];}' +
    'vec2 fd=bd-abs(q);float bo=min(fd.x,fd.y),r=vR<0.?.3:vR,r2=fract(r*57.31),r3=fract(r*191.7);vec2 w=q;q+=vec2(r*311.,r*173.);vec4 m1=texture(tMat,q*.024),m2=texture(tMat,q*.095+.37),m0=texture(tMat,q*.0061+r),mv=texture(tMat,vec2(dot(vP.xz,vec2(.7,.7)),vP.y)*.0021);' +
    // quinas gastas: o relevo da pedra come a borda
    'float ga=smoothstep(1.9,.0,bo+(m2.z-.5)*2.4+(m1.z-.5)*1.6);vec2 di=vec2(fd.x<fd.y?sign(w.x):0.,fd.x<fd.y?0.:sign(w.y));vec2 x=(m1.xy*2.-1.)*1.05+(m2.xy*2.-1.)*.85+di*ga*.55;vec3 N=normalize(vG*vNl),n=normalize(N+(e1*x.x+e2*x.y)*.72);if(dot(N,V)<0.){n=-n;N=-N;}' +
    'float al=m1.z*.58+m2.z*.42,ro=clamp(m1.w*.6+m2.w*.35+.12,.55,1.),cav=smoothstep(.10,.50,al);' +
    // calcário: claro e acinzentado, cada bloco com o seu tom, manchas do tempo escorrendo
    'vec3 cor=mix(vec3(.215,.172,.128),vec3(.560,.480,.370),clamp(al*.80+(r-.5)*.46+(m0.z-.5)*.45,0.,1.));cor=mix(cor,cor*vec3(1.10,.93,.74),r2*.75);cor=mix(cor,cor*vec3(.86,.93,1.),step(.78,r3)*.8);cor*=mix(.62,1.06,smoothstep(.22,.62,mv.z*.65+m0.w*.35));cor=mix(cor,vec3(.60,.52,.41),ga*.28);if(vR<0.)cor*=.35;' +
    'float junta=mix(mix(.16,1.,smoothstep(-.15,1.15,bo+(m2.z-.5)*.7)),1.,clamp(vS*3.,0.,1.));' +
    'float esp,s=sombra(vP,N,esp),ab=aberto(vP,N),ao=cav*mix(.32,1.,ab)*junta;vec3 c=brdf(n,V,uSol,cor,vec3(.03),ro)*SOL*s*uLuz*6.6*mix(junta,1.,.35);' +
    // dispersão de luz: a pedra fina na contraluz acende por dentro
    'float tr=exp(-esp*.19)*pow(clamp(dot(-V,normalize(uSol+N*.35)),0.,1.),2.4),en=max((dot(N,uSol)+.45)/1.45,0.);c+=cor*vec3(1.,.55,.30)*(tr*1.9+en*en*.16*exp(-esp*.12))*uLuz*junta;' +
    'c+=cor*(amb(n,6.)*2.1+vec3(.030,.040,.062)*(n.y*.5+.6))*ao+amb(reflect(-V,n),ro*6.5)*(.02+.30*pow(clamp(1.-dot(n,V),0.,1.),5.)*(1.-ro*.7))*ao;c+=cor*SOL*max(-n.y*.6+.25,0.)*.20*ab*uLuz;' +
    'vec3 lt=uTopo-vP;float dt=length(lt);lt/=dt;c+=brdf(n,V,lt,cor,vec3(.03),ro)*vec3(1.,.72,.40)*uBrilho*3.2*cav/(1.+dt*dt*.00085);' +
    'o=sai(nevoa(c,vP),length(vP-uCam));}';
  // ouro em chapas marteladas: cada chapa inclina um pouco e pega um pedaço diferente do céu
  var F_O = TOPO + LUZ + 'uniform float uV;in vec3 vP;out vec4 o;void main(){vec3 V=normalize(uCam-vP),N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,V)<0.)N=-N;vec3 a=abs(N),e1=a.y>.9?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N)),e2=cross(N,e1);vec3 pl=vP-vec3(0.,uTopo.y,uTopo.z);vec2 q=vec2(dot(pl,e1),dot(pl,e2));' +
    'float tz=mix(9.,21.,uV);vec2 g=q/vec2(tz*1.55,tz);g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=abs(fract(g)-.5);float k=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5),k2=fract(k*71.3),fio=min((.5-f.x)*tz*1.55,(.5-f.y)*tz),ju=smoothstep(.0,.42,fio);' +
    'vec4 m=texture(tMat,q*.0085+k),h=texture(tMat,q*.034+k2);vec2 x=(m.xy*2.-1.)*.17+(h.xy*2.-1.)*.07+(vec2(k,k2)-.5)*.045;vec3 n=normalize(N+e1*x.x+e2*x.y);float ro=clamp(.17+m.w*.13+(1.-h.z)*.10+k*.05,.15,.55),esp,s=sombra(vP,N,esp),ab=aberto(vP,N);' +
    'vec3 F=DOURADO+(1.-DOURADO)*pow(clamp(1.-dot(n,V),0.,1.),5.),R=reflect(-V,n);vec3 rf=amb(R,ro*5.)*3.4;if(R.y<0.)rf=mix(rf,vec3(.30,.205,.120)*(.45+uLuz*1.1),smoothstep(0.,-.16,R.y));' +
    'vec3 c=brdf(n,V,uSol,vec3(0.),DOURADO,ro+.10)*SOL*s*uLuz*4.4+rf*F*mix(.40,1.,ab)+DOURADO*DOURADO*vec3(.30,.27,.24)*(.42+1.1*max(dot(n,uSol),0.)*s*uLuz+.4*max(n.y,0.));' +
    'c=c*mix(.62,1.,ju)*(.92+.14*m.z)+DOURADO*uBrilho*.10*exp(-length(vP-uTopo)*.05);o=sai(nevoa(c,vP),length(vP-uCam));}';

  // céu e chão numa só passada: areia com ondas de vento e lâmina de água que reflete a cena
  var V_C = TOPO + 'in vec2 aP;uniform mat3 uR;uniform vec4 uF;out vec3 vD;void main(){vD=uR*vec3(aP*uF.xy+uF.zw,1.);gl_Position=vec4(aP,.99999,1.);}';
  var F_C = TOPO + RUIDO + ESTRELAS + LUZ + 'uniform float uV,uT,uEsp;uniform vec2 uTela;uniform sampler2D tRef;in vec3 vD;out vec4 o;void main(){vec3 r=normalize(vD);vec2 z=normalize(uSol.xz);' +
    'if(uEsp<0.)r.y=-r.y;if(uEsp<0.||r.y>-.0008){vec3 q=normalize(vec3(r.x*z.x+r.z*z.y,max(r.y,0.),-r.x*z.y+r.z*z.x)),k=textureLod(tAmb,vec2(atan(q.z,q.x)/6.2831853+.5,asin(q.y)/3.14159265+.5),0.).rgb;float lu=dot(k,vec3(.33));o=sai(k+estrelas(q)*(1.-smoothstep(.05,.22,lu)),4000.);return;}' +
    'float t=-uCam.y/r.y;vec3 p=uCam+r*t;vec2 q=p.xz;float pt=exp(-t*.0012);vec4 g=texture(tMat,q*.00047),b=texture(tMat,q*.0029+.4),f=texture(tMat,q*.031),gr=texture(tMat,q*.13+.2);' +
    'float ond=dot(q,vec2(.33,.62))+b.z*9.+g.z*18.,on=sin(ond)*.5+.5;vec2 dn=vec2(.33,.62)*cos(ond)*.25*pt*pt*smoothstep(.25,.65,b.w*.4+g.z*.6);' +
    'float perto=length(q)/mix(330.,230.,uV),alt=(g.z-.5)*1.4+(b.z-.5)*.18+(on-.5)*.035+max(0.,1.-perto)*1.2+.26;vec2 lg=(q-vec2(20.,360.))/vec2(350.,165.);alt-=(1.-smoothstep(.30,1.,length(lg)+(b.z-.5)*.35+(g.z-.5)*.5))*.75;float ag=1.-smoothstep(-.05,.02,alt),um=1.-smoothstep(-.02,.20,alt);' +
    'vec3 n=normalize(vec3(-dn.x-(b.x*2.-1.)*.15*pt-(f.x*2.-1.)*.17*pt-(gr.x*2.-1.)*.16*pt*pt,1.,-dn.y-(b.y*2.-1.)*.15*pt-(f.y*2.-1.)*.17*pt-(gr.y*2.-1.)*.16*pt*pt));' +
    'float esp,s=sombra(p,vec3(0.,1.,0.),esp),ab=aberto(p,vec3(0.,1.,0.));vec3 V=-r,al=mix(vec3(.300,.238,.172),vec3(.440,.358,.262),f.z*.40+gr.z*.30+b.z*.25+on*.12);al*=mix(1.,.40,um);' +
    'vec3 c=brdf(n,V,uSol,al,vec3(.03),mix(.9,.45,um))*SOL*s*uLuz*5.4+al*(amb(n,6.)*1.9+vec3(.020,.028,.045))*mix(.26,1.,ab);vec3 lt=uTopo-p;float dt=length(lt);c+=al*vec3(1.,.72,.40)*uBrilho*2.6*max(dot(n,lt/dt),0.)/(1.+dt*dt*.00085);' +
    // reflexo planar
    'vec2 rp=vec2(sin(q.x*.11+uT*.7+b.x*9.)+sin(q.y*.17-uT*.5+f.y*4.),cos(q.y*.13+uT*.6+b.y*9.))*.0016*pt+(b.xy-.5)*.010*pt;vec2 u=gl_FragCoord.xy/uTela+mix(rp,(n.xz)*.06*pt,1.-ag);' +
    'float fr=.03+.97*pow(clamp(1.-V.y,0.,1.),4.2);vec3 rf=textureLod(tRef,clamp(u,.002,.998),mix(3.2,.35,ag)).rgb;c=mix(c,c*.22+rf*mix(vec3(1.),vec3(.86,.93,1.),.5),fr*(ag*.94+(1.-ag)*um*.34));' +
    'float fg=1.-exp(-t*t*.00000022);c=mix(c,amb(normalize(vec3(r.x,.035,r.z)),2.5),fg);o=sai(c,t);}';

  // poeira: metade segue o rastro das pedras, metade flutua no ar
  var V_G = TOPO + PEDRA + 'uniform mat4 uM;uniform float uPx,uSorte;in vec4 aG;out float vA;out vec3 vC;void main(){float k1,k2,x,y;vec3 p;float a;' +
    'if(aG.w<.72){vec3 c=centro(uV-aG.z*.030,k1,k2);float mv=4.*(k1*(1.-k1)+k2*(1.-k2));vec3 j=vec3(sin(aG.x*217.),sin(aG.y*341.),sin(aG.z*157.));p=c+j*(5.+22.*aG.z*aG.z+10.*mv)-vec3(0.,aG.z*26.*mv,0.);a=(.10*k1*(1.-k2)+mv*.95)*(1.-aG.z*.65);if(iB.w<0.)a=0.;}' +
    'else{p=vec3((aG.x-.5)*980.+sin(uT*.05+aG.y*40.)*26.,mod(aG.y*380.+uT*(1.+aG.z*2.5),380.),(aG.z-.5)*980.);a=.30*smoothstep(0.,40.,p.y);}' +
    'p.y=max(p.y,1.);gl_Position=uM*vec4(p,1.);float gr=step(.965,fract(aG.x*13.7));gl_PointSize=clamp(uPx*(1.+aG.y+gr*3.4)/gl_Position.w,1.,uPx*.020);vA=a*(gr>0.?.30:1.)*smoothstep(60.,190.,gl_Position.w);vC=mix(vec3(1.,.76,.52),vec3(1.,.88,.72),aG.x);}';
  var F_G = TOPO + 'uniform float uF;in float vA;in vec3 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vC*(1.-smoothstep(.05,1.,d))*vA*uF,0.);}';

  // luz volumétrica: anda pelo raio de visão e soma só o ar que o sol alcança; as pedras recortam os feixes
  var F_V = TOPO + LUZ + 'uniform sampler2D tH;uniform mat3 uR;uniform vec4 uF;uniform float uT,uV,uN;in vec2 vU;out vec4 o;void main(){vec3 r=uR*vec3((vU*2.-1.)*uF.xy+uF.zw,1.);r=normalize(r);float fim=min(textureLod(tH,vU,0.).a*1000.,1700.),ini=180.;if(fim<=ini){o=vec4(0.);return;}' +
    'float ps=(fim-ini)/uN,g=ig(),mu=dot(r,uSol),f=.18+1.9*pow(max(mu*.5+.5,0.),7.);vec3 s=vec3(0.);for(float i=0.;i<uN;i++){vec3 p=uCam+r*(ini+(i+g)*ps);if(p.y<0.)break;vec3 q=(uMS*vec4(p,1.)).xyz*.5+.5;float l=1.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)l=step(q.z-.0006,textureLod(tSol,q.xy,0.).r);' +
    'float de=exp(-p.y*.0042)*(.55+.9*texture(tMat,p.xz*.0011+p.y*.0017+uT*.0009).z);vec3 e=p-uTopo;s+=SOL*l*f*de*uLuz+vec3(1.,.72,.40)*uBrilho*de*14./(500.+dot(e,e));}o=vec4(clamp(s*ps*.00027,0.,6.),0.);}';
  var F_S = TOPO + 'uniform sampler2D tH;in vec2 vU;out vec4 o;void main(){vec2 e=1./vec2(textureSize(tH,0));vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=textureLod(tH,vU+e*vec2(x,y),0.).rgb;o=vec4(c/9.,0.);}';

  // revelação: brilho espalhado, tom de cinema, grão e proteção dos textos
  var F_F = TOPO + 'uniform sampler2D tH;uniform vec4 uSomb;uniform float uGrao,uDiv,uTom;in vec2 vU;out vec4 o;vec3 bl(float l){vec2 e=exp2(l)/vec2(textureSize(tH,0))*.75;return (textureLod(tH,vU+e*vec2(1.,.4),l).rgb+textureLod(tH,vU+e*vec2(-.4,1.),l).rgb+textureLod(tH,vU+e*vec2(-1.,-.4),l).rgb+textureLod(tH,vU+e*vec2(.4,-1.),l).rgb)*.25;}' +
    'void main(){vec3 c=textureLod(tH,vU,0.).rgb;vec3 b=bl(2.)*.28+bl(3.)*.26+bl(4.)*.22+bl(5.)*.16+bl(6.)*.08;c=mix(c,b,.05)+max(b-.55,0.)*.26;c*=uDiv*.74;' +
    'float e=1.-uSomb.y*(1.-smoothstep(.20,.72,vU.x));vec2 m=(vU-vec2(.5,.45))/vec2(.50,.42);e*=1.-uSomb.z*(1.-smoothstep(.35,1.25,length(m)));e*=mix(1.,smoothstep(0.,.20,vU.y),.35)*uSomb.x;vec2 q=vU-.5;e*=1.-dot(q,q)*.45;' +
    'c*=e*1.12;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.4545));float lu=dot(c,vec3(.3,.59,.11));vec3 so=mix(vec3(.93,.99,1.10),vec3(.87,.99,1.15),uTom),al=mix(vec3(1.03,1.,.95),vec3(1.02,1.,.96),uTom);c*=mix(so,al,smoothstep(.06,.62,lu));c=mix(vec3(lu),c,mix(.98,.92,uTom));c=mix(c,c*c*(3.-2.*c),.28);' +
    'float h=fract(sin(dot(gl_FragCoord.xy+uGrao,vec2(12.9898,78.233)))*43758.5453);o=vec4(max(c,vec3(.036,.039,.047))+(h-.5)/110.,1.);}';

  // ---------------------------------------------------------------- placa de vídeo
  var gl = null, leve = false, pronto = false, pr = {}, tex = {}, fbo = {}, malha = {}, nPedras = 0, nPoeira = 0, SM = GRAVA ? 1536 : celular ? 1024 : 2048, AC = GRAVA ? 768 : 512;
  function semPlaca() {
    var i = gl.getExtension('WEBGL_debug_renderer_info'), n = '';
    try { n = String(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) {}
    return /basic render|swiftshader|llvmpipe|softpipe|software/i.test(n);
  }
  function programa(vs, fs) {
    var p = gl.createProgram(), falha = '';
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (x) {
      var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) falha += gl.getShaderInfoLog(s);
      gl.attachShader(p, s);
    });
    ['aP', 'aS', 'aE', 'aN', 'iA', 'iB', 'iC', 'iD', 'aA', 'aB', 'aG'].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('Pirâmide:', falha || gl.getProgramInfoLog(p)); return null; }
    var o = { p: p, u: {} }; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var u = gl.getActiveUniform(p, i).name; o.u[u] = gl.getUniformLocation(p, u); }
    return o;
  }
  function textura(w, h, fi, f, t, o) {
    var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, o.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, fi, w, h);
    var lin = o.perto ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, lin); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : lin);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.rep === 2 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return x;
  }
  function alvo(cor, prof) {
    var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (cor) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cor, 0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); }
    if (prof) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, prof, 0);
    return f;
  }
  var tam = '', rastro = 0;
  function telas() {
    var w = canvas.width, h = canvas.height, k = w + 'x' + h; if (k === tam) return; tam = k;
    ['cena', 'ref', 'soma', 'ms', 'vol', 'rastro'].forEach(function (n) { if (fbo[n]) { gl.deleteFramebuffer(fbo[n]); fbo[n] = null; } }); ['cena', 'ref', 'soma', 'vol', 'rastro'].forEach(function (n) { if (tex[n]) gl.deleteTexture(tex[n]); }); ['msC', 'msP', 'refP', 'cenaP'].forEach(function (n) { if (tex[n]) gl.deleteRenderbuffer(tex[n]); });
    function prof(n, a, b, am) { tex[n] = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, tex[n]); if (am) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, gl.DEPTH_COMPONENT24, a, b); else gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, a, b); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, tex[n]); }
    tex.cena = textura(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { mip: 1 }); fbo.cena = alvo(tex.cena); if (GRAVA) prof('cenaP', w, h);
    var rw = Math.max(2, w >> 1), rh = Math.max(2, h >> 1); fbo.rw = rw; fbo.rh = rh; tex.vol = textura(rw, rh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, {}); fbo.vol = alvo(tex.vol); tex.ref = textura(rw, rh, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { mip: 1 }); fbo.ref = alvo(tex.ref); prof('refP', rw, rh);
    if (GRAVA) { tex.soma = textura(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { mip: 1 }); fbo.soma = alvo(tex.soma); }
    else {
      tex.rastro = textura(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, {}); fbo.rastro = alvo(tex.rastro); rastro = 0;
      var am = Math.min(celular ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)); fbo.ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.ms); tex.msC = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, tex.msC);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, gl.RGBA16F, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, tex.msC); prof('msP', w, h, am);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  function guarda(dados) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW); return b; }
  function ponto(l, n, passo, ini, inst) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, passo * 4, ini * 4); if (inst) gl.vertexAttribDivisor(l, 1); }
  function vao(f) { var v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; }
  function cheia(f, w, h) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.bindVertexArray(malha.tela); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function usaTex(o, n, u, t) { if (!o.u[n]) return; gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(o.u[n], u); }

  function iniciar() {
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return false;
    tam = ''; fbo = {}; tex = {};
    pr = { sp: programa(V_SP, F_VAZ), so: programa(V_SO, F_VAZ), p: programa(V_P, F_P), o: programa(V_O, F_O), c: programa(V_C, F_C), g: programa(V_G, F_G), f: programa(TELA, F_F), v: programa(TELA, F_V), s: programa(TELA, F_S), al: programa(TELA, F_ALTO), no: programa(TELA, F_NOR), am: programa(TELA, F_AMB) };
    for (var k in pr) if (!pr[k]) return false;
    var ins = montar(), blo = bloco(), ou = ouro(), bi, i; nPedras = ins.length / 16;
    malha.nBloco = blo.length / 9; malha.nOuro = ou.length / 6;
    malha.tela = vao(function () { guarda(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); ponto(0, 2, 2, 0); });
    malha.pedras = vao(function () { guarda(blo); ponto(1, 3, 9, 0); ponto(2, 3, 9, 3); ponto(3, 3, 9, 6); bi = guarda(ins); for (var j = 0; j < 4; j++) ponto(4 + j, 4, 16, j * 4, 1); });
    malha.ouro = vao(function () { guarda(ou); ponto(8, 3, 6, 0); ponto(9, 3, 6, 3); });
    nPoeira = celular && !GRAVA ? 900 : 3600; var po = new Float32Array(nPoeira * 20);
    for (i = 0; i < nPoeira; i++) { var q = Math.floor(rnd() * (nPedras - FIADAS)); for (var j = 0; j < 16; j++) po[i * 20 + j] = ins[q * 16 + j]; for (j = 0; j < 4; j++) po[i * 20 + 16 + j] = rnd(); }
    malha.poeira = vao(function () { guarda(po); for (var j = 0; j < 4; j++) ponto(4 + j, 4, 20, j * 4); ponto(10, 4, 20, 16); });
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    // materiais: altura -> normal + altura + rugosidade
    var T = celular ? 512 : 1024, alt = textura(T, T, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { rep: 2 }); gl.useProgram(pr.al.p); cheia(alvo(alt), T, T);
    tex.mat = textura(T, T, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { rep: 2, mip: 1 }); gl.useProgram(pr.no.p); var fm = alvo(tex.mat); usaTex(pr.no, 'tA', 0, alt); cheia(fm, T, T);
    gl.bindTexture(gl.TEXTURE_2D, tex.mat); gl.generateMipmap(gl.TEXTURE_2D); var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, GRAVA ? 2 : 4);
    tex.amb = textura(2048, 1024, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { rep: 1, mip: 1 }); gl.useProgram(pr.am.p); cheia(alvo(tex.amb), 2048, 1024); gl.bindTexture(gl.TEXTURE_2D, tex.amb); gl.generateMipmap(gl.TEXTURE_2D);
    tex.sol = textura(SM, SM, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, { perto: 1 }); fbo.sol = alvo(null, tex.sol);
    tex.ceu = textura(AC, AC, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, { perto: 1 }); fbo.ceu = alvo(null, tex.ceu);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    pronto = true; return true;
  }
  function resize() {
    W = caixa.clientWidth; A = caixa.clientHeight; if (!W || !A) return;
    canvas.width = Math.max(2, Math.round(W * dpr * escala)); canvas.height = Math.max(2, Math.round(A * dpr * escala));
  }

  // ---------------------------------------------------------------- um quadro
  var cam = [0, 0, 0], sol = [0, 1, 0], topo = [0, 0, 0], M = new Float32Array(16), R = new Float32Array(9), MS = new Float32Array(16), MC = new Float32Array(16), F4 = [0, 0, 0, 0], mx = 0, my = 0;
  function norma(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function vet(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // câmera reta da luz, cobrindo 620 para cada lado e 1200 para frente e para trás
  function luz(m, l) {
    var x = norma(vet(Math.abs(l[1]) > .98 ? [1, 0, 0] : [0, 1, 0], l)), y = vet(l, x), c = [0, 185, 0], r = 1 / 620, z = -1 / 1200, d = function (a) { return a[0] * c[0] + a[1] * c[1] + a[2] * c[2]; };
    m.set([x[0] * r, y[0] * r, l[0] * z, 0, x[1] * r, y[1] * r, l[1] * z, 0, x[2] * r, y[2] * r, l[2] * z, 0, -d(x) * r, -d(y) * r, -d(l) * z, 1]);
  }
  function sm(a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function geometria(a, b, t) {
    gl.useProgram(a.p); gl.uniform1f(a.u.uV, cena.v); if (a.u.uT) gl.uniform1f(a.u.uT, t); gl.bindVertexArray(malha.pedras); gl.drawArraysInstanced(gl.TRIANGLES, 0, malha.nBloco, nPedras);
    gl.useProgram(b.p); gl.uniform1f(b.u.uV, cena.v); gl.bindVertexArray(malha.ouro); gl.drawArrays(gl.TRIANGLES, 0, malha.nOuro);
  }
  function comuns(o, t, q, esp) {
    gl.useProgram(o.p); var u = o.u;
    gl.uniform3f(u.uCam, cam[0], cam[1] * (o === pr.c ? 1 : esp), cam[2]); gl.uniform3f(u.uSol, sol[0], sol[1], sol[2]); gl.uniform3f(u.uTopo, topo[0], topo[1], topo[2]);
    gl.uniform1f(u.uLuz, cena.l); gl.uniform1f(u.uBrilho, cena.bb); gl.uniform1f(u.uSorte, q); gl.uniform1f(u.uRaioC, GRAVA ? 14 : 46); gl.uniform1f(u.uV, cena.v); if (u.uT) gl.uniform1f(u.uT, t); gl.uniform1f(u.uEsp, esp);
    gl.uniformMatrix4fv(u.uMS, false, MS); gl.uniformMatrix4fv(u.uMC, false, MC);
    usaTex(o, 'tMat', 0, tex.mat); usaTex(o, 'tAmb', 1, tex.amb); usaTex(o, 'tSol', 2, tex.sol); usaTex(o, 'tCeu', 3, tex.ceu);
    if (u.uM) gl.uniformMatrix4fv(u.uM, false, M); if (u.uR) gl.uniformMatrix3fv(u.uR, false, R); if (u.uF && o === pr.c) gl.uniform4f(u.uF, F4[0], F4[1], F4[2], F4[3]);
  }
  function cenario(t, q, esp, w, h) {
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.viewport(0, 0, w, h);
    comuns(pr.p, t, q, esp); comuns(pr.o, t, q, esp); geometria(pr.p, pr.o, t);
    comuns(pr.c, t, q, esp); gl.uniform2f(pr.c.u.uTela, w, h); usaTex(pr.c, 'tRef', 4, esp < 0 ? tex.amb : tex.ref); gl.bindVertexArray(malha.tela); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // jx,jy: desvio de meio ponto · q: sorteio · jl: desvio do sol · dc: direção do céu amostrada
  function camadaHDR(p, t, jx, jy, q, jl, dc, dv) {
    lerCena(p); cena.v = Math.min(1, Math.max(0, cena.v + (dv || 0)));
    var asp = canvas.width / canvas.height, longe = asp < 1 ? 1 + (1 - asp) * .75 : 1, th = (cena.t + Math.sin(t * .11) * 1.6) * Math.PI / 180 + mx * .06, rr = cena.r * longe;
    cam = [Math.cos(th) * rr, Math.max(12, cena.e + Math.sin(t * .17) * 2.5 - my * 9), Math.sin(th) * rr];
    var sa = th + cena.s * Math.PI / 180 + (jl ? jl[0] : 0), se = cena.a * Math.PI / 180 + (jl ? jl[1] : 0); sol = [Math.cos(sa) * Math.cos(se), Math.sin(se), Math.sin(sa) * Math.cos(se)];
    cena.bb = cena.b * (.94 + Math.sin(t * 1.4) * .06); var kt = sm(.815, .985, cena.v); topo = [0, (242 + 150 * sm(.02, .42, cena.v)) * (1 - kt) + (ALT + 6) * kt, 230 * Math.sin(kt * Math.PI)];
    var f = norma([-cam[0], cena.y - cam[1], -cam[2]]), d = norma([-f[2], 0, f[0]]), c = vet(d, f), foco = 2.1, fx = foco / asp, perto = 8, fim = 5000, za = (fim + perto) / (perto - fim), zb = 2 * fim * perto / (perto - fim);
    var ox = (celular ? 0 : asp < 1.2 ? 0 : cena.o) + jx * 2 / canvas.width, oy = jy * 2 / canvas.height, dt = function (a) { return -(a[0] * cam[0] + a[1] * cam[1] + a[2] * cam[2]); };
    var ex = dt(d), ey = dt(c), ez = -dt(f);
    for (var i = 0; i < 3; i++) { M[i * 4] = d[i] * fx + f[i] * ox; M[i * 4 + 1] = c[i] * foco + f[i] * oy; M[i * 4 + 2] = -f[i] * za; M[i * 4 + 3] = f[i]; }
    M[12] = ex * fx - ez * ox; M[13] = ey * foco - ez * oy; M[14] = ez * za + zb; M[15] = -ez;
    R.set([d[0], d[1], d[2], c[0], c[1], c[2], f[0], f[1], f[2]]); F4 = [1 / fx, 1 / foco, -ox / fx, -oy / foco];
    luz(MS, sol); luz(MC, dc || norma([.18, 1, .1]));
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    [[fbo.sol, SM, MS], [fbo.ceu, AC, MC]].forEach(function (l) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, l[0]); gl.viewport(0, 0, l[1], l[1]); gl.clear(gl.DEPTH_BUFFER_BIT);
      [pr.sp, pr.so].forEach(function (o) { gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.uM, false, l[2]); }); geometria(pr.sp, pr.so, t);
    });
    if (!GRAVA || q % 3 === 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.ref); cenario(t, q, -1, fbo.rw, fbo.rh); } gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tex.ref); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, GRAVA ? fbo.cena : fbo.ms); cenario(t, q, 1, canvas.width, canvas.height);
    // poeira somada por cima
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); var o = pr.g; gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.uM, false, M); gl.uniform1f(o.u.uV, cena.v); gl.uniform1f(o.u.uT, t); gl.uniform1f(o.u.uPx, canvas.height); gl.uniform1f(o.u.uF, .62);
    gl.bindVertexArray(malha.poeira); gl.drawArrays(gl.POINTS, 0, nPoeira); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
  }
  function volume(t, q) {
    comuns(pr.v, t, q, 1); gl.uniformMatrix3fv(pr.v.u.uR, false, R); gl.uniform4f(pr.v.u.uF, F4[0], F4[1], F4[2], F4[3]); gl.uniform1f(pr.v.u.uN, GRAVA ? 7 : celular ? 12 : 20); usaTex(pr.v, 'tH', 5, tex.cena); cheia(fbo.vol, fbo.rw, fbo.rh);
    gl.useProgram(pr.s.p); usaTex(pr.s, 'tH', 5, tex.vol); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); cheia(fbo.cena, canvas.width, canvas.height); gl.disable(gl.BLEND);
  }
  function copiar(de, para, k) {
    var o = pr.copia || (pr.copia = programa(TELA, TOPO + 'uniform sampler2D tH;in vec2 vU;out vec4 o;void main(){o=vec4(textureLod(tH,vU,0.).rgb,1.);}'));
    gl.useProgram(o.p); usaTex(o, 'tH', 5, de); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, k); gl.blendFunc(gl.CONSTANT_ALPHA, GRAVA ? gl.ONE : gl.ONE_MINUS_CONSTANT_ALPHA); cheia(para, canvas.width, canvas.height); gl.disable(gl.BLEND);
  }
  function revelar(t, tx, div) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.generateMipmap(gl.TEXTURE_2D); gl.useProgram(pr.f.p); usaTex(pr.f, 'tH', 0, tx);
    gl.uniform4f(pr.f.u.uSomb, cena.d, celular ? 0 : cena.x, celular ? Math.max(cena.m, .35) : cena.m, 0); gl.uniform1f(pr.f.u.uGrao, GRAVA ? 0 : t * 61 % 97); gl.uniform1f(pr.f.u.uDiv, div); gl.uniform1f(pr.f.u.uTom, sm(.10, .36, cena.v) * (1 - sm(.62, .86, cena.v))); cheia(null, canvas.width, canvas.height);
  }
  var vAnt = 0, tAnt = 0;
  function quadro(p, t) {
    telas(); camadaHDR(p, t, 0, 0, 0, null, null, 0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.cena); gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    volume(t, 0);
    // desfoque de movimento: o quadro anterior fica na imagem conforme a velocidade da montagem
    var vel = Math.abs(cena.v - vAnt) + Math.abs(cena.t - tAnt) * .004, k = rastro && vel < .05 ? Math.min(.58, vel * 95) : 0; vAnt = cena.v; tAnt = cena.t;
    if (k > .02) copiar(tex.rastro, fbo.cena, k); else rastro = 1;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fbo.cena); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fbo.rastro); gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    revelar(t, tex.cena, 1);
  }

  // ---------------------------------------------------------------- filme, para quem não tem placa
  var FILME = 240, FW = 1280, FH = 720, tela = null, tx = null, rolo = {}, falhas = 0, xAnt = 0, pedindo = 0, vistaA = -1, vistaK = -1, passo = 0, estilo = '', alvoX = 0, alvoY = 0, pS = -1, t0 = performance.now(), ant = 0, media = 16, quadros = 0;
  window.addEventListener('pointermove', function (ev) { alvoX = ev.clientX / window.innerWidth * 2 - 1; alvoY = ev.clientY / window.innerHeight * 2 - 1; }, { passive: true });
  function ligarLeve() {
    leve = true;
    function baixar(n, depois) { var sc = document.createElement('script'); sc.src = './assets/piramide-' + n + '.js?v=96'; sc.onload = depois; document.head.appendChild(sc); }
    baixar(1, function () {
      tela = document.createElement('canvas'); tela.width = FW; tela.height = FH; tela.style.cssText = 'position:absolute;inset:0;object-fit:cover;will-change:transform;transform:scale(1.03)';
      tx = tela.getContext('2d', { alpha: false }); baixar(2, function () {});
    });
  }
  // quadros abertos ficam só na vizinhança da rolagem, para não encher a memória
  function abrir(n) {
    var f = window.vpxPiramide; if (rolo[n] || !f || !f[n] || pedindo > 3) return; rolo[n] = 1; pedindo++;
    var b = atob(f[n]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    createImageBitmap(new Blob([u], { type: 'image/avif' })).then(function (im) { pedindo--; rolo[n] = im; vistaA = -1; }, function () { pedindo--; if (++falhas < 6) delete rolo[n]; });
  }
  function proximo(x) { var m = -1; for (var n in rolo) if (rolo[n] !== 1 && (m < 0 || Math.abs(n - x) < Math.abs(m - x))) m = +n; return m; }
  // em pé (celular), a cena recua na história para o V e o X caberem; céu e chão continuam espelhados
  function pintar(im, a) {
    tx.globalAlpha = a; var z = 1 - (window.innerWidth < window.innerHeight ? .27 * sm(.46, .58, pS) : 0); if (z > .999) { tx.drawImage(im, 0, 0); return; }
    var w = FW * z, h = FH * z, x = (FW - w) / 2, y = Math.round((FH - h) * .40);
    tx.setTransform(1, 0, 0, -1, 0, 0); tx.drawImage(im, x, -y - .5, w, h); tx.drawImage(im, x, -(y + 2 * h) + .5, w, h); tx.setTransform(1, 0, 0, 1, 0, 0); tx.drawImage(im, x, y, w, h);
  }
  function filme(p) {
    if (!tela) return;
    var agora = performance.now(), fim = Math.max(0, Math.min(1, p)) * (FILME - 1), x = pS * (FILME - 1), dif = fim - x, i;
    // anda macio atrás da rolagem e para sempre num quadro inteiro
    if (Math.abs(dif) < .6) { fim = Math.round(fim); dif = fim - x; }
    x = Math.abs(dif) < .02 ? fim : x + dif * (1 - Math.exp(-Math.min(80, agora - ant) * .0095)); ant = agora; pS = x / (FILME - 1);
    // rolando, mostra um quadro inteiro por vez (nítido e leve); bem devagar, mistura dois vizinhos
    var veloz = Math.abs(x - xAnt) > .22, a = veloz ? Math.round(x) : Math.floor(x), k = veloz ? 0 : x - a; xAnt = x;
    var sentido = dif < 0 ? -1 : 1;
    for (i = 0; i < 9; i++) { abrir(Math.max(0, Math.min(FILME - 1, a + i * sentido))); if (i < 4) abrir(Math.max(0, Math.min(FILME - 1, a - i * sentido))); }
    for (i = Math.round(x / 8) - 2; i <= Math.round(x / 8) + 2; i++) if (i >= 0 && i * 8 < FILME) abrir(i * 8);
    for (var n in rolo) if (rolo[n] !== 1 && Math.abs(n - x) > 26) { rolo[n].close(); delete rolo[n]; }
    var A0 = rolo[a], B0 = rolo[a + 1], ia = a;
    if (!A0 || A0 === 1) { ia = proximo(x); if (ia < 0) return; A0 = rolo[ia]; k = 0; }
    if (!B0 || B0 === 1) k = 0;
    var parado = ia === vistaA && Math.abs(k - vistaK) < .01; passo++; if (parado && passo % 3) return;
    if (tela.parentNode !== caixa) { caixa.appendChild(tela); canvas.style.display = 'none'; }
    vistaA = ia; vistaK = k; var t = (performance.now() - t0) / 1000;
    pintar(A0, 1); if (k > .02) pintar(B0, k);
    tx.fillStyle = '#FFC27A'; // poeira no ar
    for (i = 0; i < 34; i++) { var z = .4 + (i * 37 % 100) / 100, px = ((i * 197.3 + t * (4 + z * 5) - x * 5 * z) % (FW + 40) + FW + 40) % (FW + 40) - 20, py = FH - ((i * 89.7 + t * (3 + z * 6)) % FH); tx.globalAlpha = (.10 + .22 * z) * (.6 + .4 * Math.sin(t * .8 + i)); tx.fillRect(px, py, 1 + z, 1 + z); }
    mx += (alvoX - mx) * .12; my += (alvoY - my) * .12;
    var e = 'translate3d(' + (-mx * 11).toFixed(1) + 'px,' + (-my * 6).toFixed(1) + 'px,0) scale(' + 1.03 + ')'; if (e !== estilo) { estilo = e; tela.style.transform = e; }
    // em pé (celular), a janela acompanha a pirâmide, que no começo fica à direita do texto
    if (window.innerWidth < window.innerHeight) { lerCena(pS); var j = window.innerHeight * FW / FH, sobra = j - window.innerWidth, op = Math.max(0, Math.min(100, ((.5 + cena.o / 2) * j - window.innerWidth / 2) / sobra * 100)).toFixed(1) + '% 50%'; if (tela.style.objectPosition !== op) tela.style.objectPosition = op; } else if (tela.style.objectPosition) tela.style.objectPosition = '';
  }

  function render(p) {
    p = roteiro(p); falar(p); sombrear(p);
    if (leve) { if (pS < 0) pS = p; filme(p); return; }
    if (!pronto) return;
    if (caixa.clientWidth !== W || caixa.clientHeight !== A) resize(); if (!W || !A) return;
    var agora = performance.now(), dt = Math.min(60, agora - ant || 16); ant = agora; media += (dt - media) * .05;
    // placa lenta: baixa a resolução aos poucos e, se ainda assim travar, passa para o filme
    if (++quadros > 45 && media > 22) { if (escala < .62) { pronto = false; ligarLeve(); return; } escala *= .82; quadros = 0; media = 16; resize(); }
    if (pS < 0) pS = p; var k = 1 - Math.exp(-dt * .007); pS += (p - pS) * k; mx += (alvoX - mx) * k * .6; my += (alvoY - my) * k * .6;
    quadro(pS, (agora - t0) / 1000);
    if (!canvas.vpx) { canvas.vpx = 1; canvas.style.opacity = 1; }
  }

  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: GRAVA });
  if (GRAVA) {
    if (!iniciar()) document.title = 'falhou';
    // cada quadro soma várias passadas: sol, céu, foco e movimento variam em cada uma
    window.cap = function (p, w, h, n, dp) {
      canvas.width = w; canvas.height = h; telas(); var hal = function (i, b) { var f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.soma); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      for (var i = 0; i < n; i++) {
        var a = hal(i + 1, 2), b = hal(i + 1, 3), c = hal(i + 1, 5), e = hal(i + 1, 7), ph = c * 6.2832, ct = Math.sqrt(1 - e * .82), st = Math.sqrt(1 - ct * ct), rs = .017 * Math.sqrt(a), as = b * 6.2832;
        lerCena(Math.min(1, Math.max(0, p + ((i + .5) / n - .5) * dp * .5))); var vi = cena.v; lerCena(p); camadaHDR(p, 0, a - .5, b - .5, i, [Math.cos(as) * rs, Math.sin(as) * rs], [Math.cos(ph) * st, ct, Math.sin(ph) * st], vi - cena.v);
        volume(0, i); copiar(tex.cena, fbo.soma, 1 / n);
      }
      lerCena(p); revelar(0, tex.soma, 1); var er = gl.getError(); if (er) console.log('erro GL', er); return canvas;
    };
    return;
  }
  if (!window.createImageBitmap && !gl) { canvas.style.display = 'none'; return; }
  if (!gl || semPlaca()) { canvas.style.display = 'none'; ligarLeve(); }
  else {
    canvas.style.opacity = 0; canvas.style.transition = 'opacity .6s';
    canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); pronto = false; });
    canvas.addEventListener('webglcontextrestored', function () { if (!iniciar()) ligarLeve(); });
    resize(); window.addEventListener('resize', function () { if (!leve) resize(); });
    if (!iniciar()) { canvas.style.display = 'none'; ligarLeve(); }
  }
  if (window.apexxOnScrollFrame) window.apexxOnScrollFrame(render);
})();
