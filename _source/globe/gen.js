const topo=require("topojson-client"),d3=require("d3-geo"),fs=require("fs");
const W=require("world-atlas/countries-50m.json"),L1=require("world-atlas/land-110m.json"),L5=require("world-atlas/land-50m.json");
const C50=topo.feature(W,W.objects.countries);
const pick=(id,fn)=>{const f=C50.features.find(x=>x.id===id);const polys=f.geometry.type==="MultiPolygon"?f.geometry.coordinates:[f.geometry.coordinates];return {type:"Feature",geometry:{type:"MultiPolygon",coordinates:polys.filter(fn)}}};
const cen=p=>{const r=p[0];let x=0,y=0;r.forEach(c=>{x+=c[0];y+=c[1]});return [x/r.length,y/r.length]};
const FR=pick("250",p=>{const[c,l]=cen(p);return c>-6&&c<10&&l>41&&l<52});           // France métropolitaine (+ Corse)
const EC=pick("218",p=>cen(p)[0]>-82);                                               // Équateur continental (sans Galápagos)
const G=[-1.7928,47.9672], LJ=[-79.2045,-3.9931];
const round=(g,k)=>JSON.parse(JSON.stringify(g,(key,v)=>typeof v==="number"?Math.round(v*k)/k:v));
// 1. globe : terres 110m arrondies
const land=round(topo.feature(L1,L1.objects.land),10);
// 2. deux cartes : chaque pays dans sa boîte
function boxPath(f,w,h,pt){const pr=d3.geoMercator().fitExtent([[8,8],[w-8,h-8]],f);const p=d3.geoPath(pr).digits(1);return {d:p(f),pt:pr(pt).map(v=>+v.toFixed(1)),w,h}}
const fr2=boxPath(FR,300,300,G), ec2=boxPath(EC,300,300,LJ);
// 3. carte de l'Atlantique (France -> Équateur)
const pr3=d3.geoMercator().rotate([40,0]).fitExtent([[0,0],[1000,560]],{type:"MultiPoint",coordinates:[[-90,-15],[14,55]]});
pr3.clipExtent([[-5,-5],[1005,565]]);const p3=d3.geoPath(pr3).digits(0);
const land5=topo.feature(L5,L5.objects.land);
const clip=d3.geoClipRectangle?null:null;
const atl={land:p3(land5),fr:p3(FR),ec:p3(EC),g:pr3(G).map(v=>+v.toFixed(1)),lj:pr3(LJ).map(v=>+v.toFixed(1)),w:1000,h:560};
fs.writeFileSync("geo.json",JSON.stringify({land,fr:round(FR,100),ec:round(EC,100),fr2,ec2,atl,G,LJ}));
console.log("taille",(fs.statSync("geo.json").size/1024).toFixed(0),"Ko; atl land",(atl.land.length/1024).toFixed(0),"Ko",atl.g,atl.lj);
