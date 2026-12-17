// Tests purs du Cycling Tracker (calculs, validation, blocs, import). Pas d'IndexedDB ni d'interface.
import{sessionErrors,parseNum,move,dup,del}from '../js/domain/cycling.js';
import{sessionStats as st}from '../js/stats/cycling-stats.js';
import{validateBackup}from '../js/core/validate.js';
import{STORES,VER}from '../js/core/db.js';
const N='2026-12-17',NOW='2026-12-16T10:00:00.000Z',A=Array.from;
const g=(min,watts,hr)=>({min,watts,hr}),Z=g(0,null,null);
const S=o=>({date:'2026-12-16',warmup:g(10,100,110),intervals:[g(20,200,160)],cooldown:g(10,100,105),rpe:7,comment:'',...o});
const I=(...a)=>S({intervals:a});
const errs=s=>Object.keys(sessionErrors(s,N)),has=(s,k)=>errs(s).includes(k),okS=s=>errs(s).length===0;
const bk=(ses,v=2)=>({app:'personal-os',schemaVersion:v,exportedAt:NOW,data:{meta:[],tasks:[],quoteState:[],...(ses?{cyclingSessions:ses}:{})}});
const imp=b=>{try{validateBackup(b,STORES,VER);return true}catch{return false}};
const rec=s=>({id:'s1',createdAt:NOW,updatedAt:NOW,...s});
export const run=()=>[
['moyenne pondérée : 10 min à 100 W, 20 à 200, 10 à 100 = 150 W',st(S()).avgWatts===150],
['pondérée ≠ arithmétique : 10 min à 300 W + 30 min à 100 W = 150 W',st(S({warmup:Z,cooldown:Z,intervals:[g(10,300,150),g(30,100,120)]})).avgWatts===150],
['durée totale = 40 min',st(S()).totalMin===40],
['durées décimales sans erreur flottante (0,1 + 0,2 = 0,3)',st(S({warmup:Z,cooldown:Z,intervals:[g(0.1,100,100),g(0.2,100,100)]})).totalMin===0.3],
['puissance max par segment = 200',st(S()).maxSegWatts===200],
['le max ignore un segment de durée 0',st(S({warmup:g(0,999,100)})).maxSegWatts===200],
['nombre d\'intervalles = 3',st(S({intervals:[g(5,200,150),g(5,210,150),g(5,220,150)]})).intervals===3],
['sans échauffement ni récupération : 30 min, 200 W',(t=>t.totalMin===30&&t.avgWatts===200)(st(S({warmup:Z,cooldown:Z,intervals:[g(30,200,150)]})))],
['saisie partielle (watts vides) : pas de plantage',(t=>t.totalMin===20)(st(S({warmup:Z,cooldown:Z,intervals:[g(20,null,null),g(NaN,100,100)]})))],
['séance valide',okS(S())],
['échauffement 0 min sans watts ni BPM accepté',okS(S({warmup:Z}))],
['échauffement 10 min sans watts refusé',has(S({warmup:g(10,null,110)}),'warmup.watts')],
['récupération 0 min acceptée',okS(S({cooldown:Z}))],
['intervalle 0 min refusé',has(I(g(0,200,150)),'intervals.0.min')],
['intervalle 0,1 min accepté',okS(I(g(0.1,200,150)))],
['intervalle 0,25 min refusé (1 décimale max)',has(I(g(0.25,200,150)),'intervals.0.min')],
['300 min accepté',okS(I(g(300,200,150)))],
['300,1 min refusé',has(I(g(300.1,200,150)),'intervals.0.min')],
['échauffement 301 min refusé',has(S({warmup:g(301,100,110)}),'warmup.min')],
['durée négative refusée',has(I(g(-1,200,150)),'intervals.0.min')],
['durée vide refusée',has(I(g(null,200,150)),'intervals.0.min')],
['watts 2000 accepté',okS(I(g(20,2000,150)))],
['watts 2001 refusé',has(I(g(20,2001,150)),'intervals.0.watts')],
['watts négatifs refusés',has(I(g(20,-1,150)),'intervals.0.watts')],
['watts décimaux refusés',has(I(g(20,150.5,150)),'intervals.0.watts')],
['watts NaN refusés',has(I(g(20,NaN,150)),'intervals.0.watts')],
['BPM 29 refusé',has(I(g(20,200,29)),'intervals.0.hr')],
['BPM 30 accepté',okS(I(g(20,200,30)))],
['BPM 250 accepté',okS(I(g(20,200,250)))],
['BPM 251 refusé',has(I(g(20,200,251)),'intervals.0.hr')],
['ressenti 0 refusé',has(S({rpe:0}),'rpe')],['ressenti 1 accepté',okS(S({rpe:1}))],
['ressenti 10 accepté',okS(S({rpe:10}))],['ressenti 11 refusé',has(S({rpe:11}),'rpe')],
['ressenti 5,5 refusé',has(S({rpe:5.5}),'rpe')],['ressenti vide refusé',has(S({rpe:null}),'rpe')],
['aucun intervalle refusé',has(S({intervals:[]}),'intervals')],
['50 intervalles acceptés',okS(S({intervals:A({length:50},()=>g(5,200,150))}))],
['51 intervalles refusés',has(S({intervals:A({length:51},()=>g(5,200,150))}),'intervals')],
['date future refusée',has(S({date:'2026-12-18'}),'date')],
['date du jour acceptée',okS(S({date:N}))],
['date 2026-02-31 refusée',has(S({date:'2026-02-31'}),'date')],
['commentaire de 1000 caractères accepté',okS(S({comment:'a'.repeat(1000)}))],
['commentaire de 1001 caractères refusé',has(S({comment:'a'.repeat(1001)}),'comment')],
['parseNum : virgule « 12,5 » = 12.5',parseNum('12,5')===12.5],
['parseNum : espaces « 7 » = 7',parseNum(' 7 ')===7],
['parseNum : 1e3, -3, vide, 1,2,3, abc = NaN',['1e3','-3','','1,2,3','abc'].every(x=>Number.isNaN(parseNum(x)))],
['▲ sur le premier bloc : inchangé',move([1,2,3],0,-1).join()==='1,2,3'],
['▼ échange avec le suivant',move([1,2,3],0,1).join()==='2,1,3'],
['▲ échange avec le précédent',move([1,2,3],2,-1).join()==='1,3,2'],
['▼ sur le dernier bloc : inchangé',move([1,2,3],2,1).join()==='1,2,3'],
['dupliquer insère la copie juste après',(b=>b.length===3&&b[1].a===1&&b[2].a===2)(dup([{a:1},{a:2}],0))],
['dupliquer crée une copie indépendante',(a=>{const b=dup(a,0);b[1].a=9;return a[0].a===1})([{a:1}])],
['dupliquer bloqué à 50 blocs',dup(A({length:50},()=>({})),0).length===50],
['supprimer garde toujours au moins 1 bloc',del([{}],0).length===1],
['supprimer retire le bon bloc',del([1,2,3],1).join()==='1,3'],
['import : séance valide acceptée',imp(bk([rec(S())]))],
['import : ancienne sauvegarde v1 (sans séances) acceptée',imp(bk(null,1))],
['import : v2 sans le store cyclingSessions refusée',!imp(bk(null,2))],
['import : ressenti 11 refusé',!imp(bk([rec(S({rpe:11}))]))],
['import : watts en texte refusés',!imp(bk([rec(S(I(g(20,'200',150))))]))],
['import : séance sans intervalle refusée',!imp(bk([rec(S({intervals:[]}))]))],
['import : date impossible refusée',!imp(bk([rec(S({date:'2026-04-31'}))]))]
].map(([nom,ok])=>({nom:'vélo : '+nom,ok:ok===true}));
