const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../correction.js');
test('suggests multiple corrections without editing original',()=>{
  const text='I wnat watre!';const s=C.suggest(text,'en',['want','water']);
  assert.deepEqual(s.map(x=>x.replacement),['want','water']);assert.equal(text,'I wnat watre!');
  assert.equal(text.slice(s[1].start,s[1].end),'watre');
});
test('preserves valid words, punctuation and capitalization',()=>{
  assert.deepEqual(C.suggest('Water, please!','en',['water','please']),[]);
  assert.equal(C.suggest('Wnat!','en',['want'])[0].replacement,'Want');
});
test('supports multilingual dictionary entries and avoids short guesses',()=>{
  assert.equal(C.suggest('nesecito ayuda','es',['necesito','ayuda'])[0].replacement,'necesito');
  assert.deepEqual(C.suggest('XY','en',[]),[]);
});
