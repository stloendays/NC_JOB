'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {parseBank,normalizeAnswer,loadQuestions}=require('../tools/quiz');
test('all current objective questions are complete and have unique IDs',()=>{
  const q=loadQuestions();
  assert.equal(q.length,147);
  assert.equal(new Set(q.map(x=>x.id)).size,q.length);
  assert.equal(q.find(x=>x.id===18).answer,'B');
  assert.equal(q.filter(x=>x.topic==='process').length,30);
  assert.ok(q.some(x=>x.answer.length>1));
});
test('multiple-choice answer order, case and separators do not matter',()=>{
  assert.equal(normalizeAnswer('b, a、B'),'AB');
});
test('reject missing answer and mismatched option',()=>{
  const bank={topic:'process',file:'test.md',start:16,end:16};
  const base='### 016｜测试\nA. a\nB. b\n';
  assert.throws(()=>parseBank(base,bank),/answer/);
  assert.throws(()=>parseBank(base+'**答案：C。**\n**解析：** test',bank),/answer/);
});
