import { runPhysicsSuite } from '../src/qa/physicsSuite.js';

const summary = runPhysicsSuite();
for (const r of summary.results) {
  const mark = r.pass ? 'PASS' : 'FAIL';
  console.log(`[${mark}] ${r.car.padEnd(14)} ${r.name.padEnd(20)} ${r.metrics}`);
}
console.log(`\nPhysics QA Summary: ${summary.passed}/${summary.total} PASSED`);
if (!summary.allPass) {
  process.exit(1);
}
