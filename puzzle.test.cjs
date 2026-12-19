'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const coreEnd = html.indexOf("const names=['Hard'");
const scriptStart = html.indexOf('<script>');
assert(coreEnd > scriptStart);
const { BANK, move, solve, replay, hit, dayIndex } = runInNewContext(
  html.slice(scriptStart + '<script>'.length, coreEnd) + '\n({BANK,move,solve,replay,hit,dayIndex})', {}, { timeout: 750 },
);
const sum = xs => xs.reduce((a,b)=>a+b,0);
const weighted = (xs, rates) => xs.reduce((a,x,i)=>a+x*rates[i],0);
// Independent shortest distance on legal allocations: every misplaced case can
// move directly to a low category, so sum of absolute differences / 2 is exact.
function oracle(board) {
  const [totals, initial, redRates, blueRates, low, high] = board;
  let best = Infinity;
  for (let x=1;x<totals[0];x++) for (let y=1;y<totals[1];y++) {
    const z=sum(initial)-x-y;
    if(z<1||z>=totals[2]) continue;
    const red=[x,y,z], blue=totals.map((t,i)=>t-red[i]);
    const g=weighted(blue,blueRates)-weighted(red,redRates);
    if(g>=low&&(high===null||g<=high)) best=Math.min(best,sum(red.map((v,i)=>Math.abs(v-initial[i])))/2);
  }
  return best;
}
test('the whole board bank has a valid reversal at the advertised minimum',()=>{
  assert.equal(BANK.length,120);
  for(const [i,board] of BANK.entries()) {
    const [totals,start,red,blue,,,best]=board;
    assert(red.every((r,j)=>r>blue[j]),`board ${i} subgroup lead`);
    assert.equal(sum(start)*2,sum(totals),`board ${i} balanced case totals`);
    assert(!hit(board,start),`board ${i} must not be pre-solved`);
    assert.equal(oracle(board),best,`board ${i} independent shortest route`);
    const route=solve(board,start);
    assert.equal(route?.length,best);assert(hit(board,replay(board,route)));
  }
});
test('a saved move cannot move the last case, invent a category or mutate the starting board',()=>{
  const board=BANK[0], start=board[1];
  assert.equal(move(board,start,2,0),null);assert.equal(move(board,start,-1,2),null);
  assert.equal(replay(board,[[7,0]]),null);assert.equal(replay(board,[{}]),null);
  const initial=JSON.stringify(start); const route=solve(board,start);
  assert.equal(JSON.stringify(start),initial);assert.equal(sum(replay(board,route)),sum(start));
});
test('daily boundary is midnight UTC',()=>{
  assert.equal(dayIndex(Date.parse('2026-12-15T23:59:59.999Z')),-1);
  assert.equal(dayIndex(Date.parse('2026-12-16T00:00:00Z')),0);
  assert.equal(dayIndex(Date.parse('2026-12-17T00:00:00Z')),1);
});
