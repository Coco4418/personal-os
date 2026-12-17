import {run} from './tests/selftest.js';
import {run as ex} from './tests/selftest-export.js';
import {run as cy} from './tests/selftest-cycling.js';
const all=[...run(),...await ex(),...cy()];
console.log(`${all.filter(x=>x.ok).length}/${all.length}`);
for(const x of all.filter(x=>!x.ok)) console.log('FAIL',x.nom);
