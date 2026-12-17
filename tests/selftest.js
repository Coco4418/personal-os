// Tests de la validation d'import (fonction pure, sans IndexedDB). Utilisés par selftest.html.
import{validateBackup}from '../js/core/validate.js';
import{STORES,VER}from '../js/core/db.js';
const NOW='2026-12-16T10:00:00.000Z';
const rec=o=>({createdAt:NOW,updatedAt:NOW,...o});
const task=()=>rec({id:'t1',title:'A',date:'2026-12-16',done:false,priority:2});
const base=()=>({app:'personal-os',schemaVersion:1,exportedAt:NOW,data:{meta:[rec({key:'k',value:1})],tasks:[task()],quoteState:[rec({id:'q',favorite:false,shownOn:['2026-12-16']})]}});
const m=f=>{const b=base();f(b);return b};
export const cases=[
['sauvegarde valide acceptée',base(),true],
['ancienne tâche sans priorité acceptée',m(b=>delete b.data.tasks[0].priority),true],
['null refusé',null,false],['tableau refusé',[],false],['texte refusé','x',false],
['mauvaise app',m(b=>b.app='autre'),false],
['version plus récente',m(b=>b.schemaVersion=99),false],
['store manquant',m(b=>delete b.data.tasks),false],
['store inconnu',m(b=>b.data.pirate=[]),false],
['store nommé constructor',m(b=>b.data.constructor=[]),false],
['store qui n\'est pas une liste',m(b=>b.data.tasks={}),false],
['titre manquant',m(b=>delete b.data.tasks[0].title),false],
['done non booléen',m(b=>b.data.tasks[0].done='oui'),false],
['date invalide',m(b=>b.data.tasks[0].date='2026-13-45'),false],
['date 2026-02-31 refusée',m(b=>b.data.tasks[0].date='2026-02-31'),false],
['date 2026-04-31 refusée',m(b=>b.data.tasks[0].date='2026-04-31'),false],
['date 2026-02-29 refusée (année non bissextile)',m(b=>b.data.tasks[0].date='2026-02-29'),false],
['date 2024-02-29 acceptée (année bissextile)',m(b=>b.data.tasks[0].date='2024-02-29'),true],
['date 2026-12-17 acceptée',m(b=>b.data.tasks[0].date='2026-12-17'),true],
['shownOn avec 2026-02-31 refusé',m(b=>b.data.quoteState[0].shownOn=['2026-02-31']),false],
['priorité invalide',m(b=>b.data.tasks[0].priority=5),false],
['id dupliqué',m(b=>b.data.tasks.push(task())),false],
['updatedAt invalide',m(b=>b.data.tasks[0].updatedAt='hier'),false],
['élément non objet',m(b=>b.data.tasks.push(7)),false],
['deletedAt invalide',m(b=>b.data.tasks[0].deletedAt='x'),false]];
export const run=()=>cases.map(([nom,b,attendu])=>{let ok=true;try{validateBackup(b,STORES,VER)}catch{ok=false}return{nom,ok:ok===attendu}});
