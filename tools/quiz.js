#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');
const { parseArgs } = require('node:util');
const root = path.resolve(__dirname, '..');
const banks = [
  {
    "topic": "culture",
    "file": "cnpc-related-practice-001-015.md",
    "start": 1,
    "end": 15
  },
  {
    "topic": "process",
    "file": "cnpc-process-engineering-practice-016-045.md",
    "start": 16,
    "end": 45
  },
  {
    "topic": "politics",
    "file": "cnpc-political-theory-current-affairs-046-100.md",
    "start": 46,
    "end": 100
  },
  {
    "topic": "history",
    "file": "cnpc-political-history-commemorations-discipline-101-150.md",
    "start": 101,
    "end": 150
  }
];
function parseBank(markdown,bank){
 const lines=markdown.split(/\r?\n/);
 const table=new Map();
 for(const line of lines){
  const m=line.match(/^\|\s*(\d+)\s*\|\s*\*{0,2}([A-Z]+)\*{0,2}\s*\|\s*(.*?)\s*\|\s*$/);
  if(m){const id=Number(m[1]);if(table.has(id))throw new Error(`Duplicate answer ${id} in ${bank.file}`);table.set(id,{answer:m[2],explanation:m[3]});}
 }
 const blocks=[];let current=null;
 for(const line of lines){
  const h=line.match(/^###\s+(\d{1,3})[.｜]\s*(.+)$/);
  if(h){current={id:Number(h[1]),title:h[2],lines:[]};blocks.push(current);}
  else if(/^#{1,3}\s/.test(line))current=null;
  else if(current)current.lines.push(line);
 }
 const expected=Array.from({length:bank.end-bank.start+1},(_,i)=>bank.start+i);
 if(JSON.stringify(blocks.map(b=>b.id))!==JSON.stringify(expected))throw new Error(`Unexpected or missing question numbers in ${bank.file}`);
 const questions=[];
 const seen=new Set();
 for(const b of blocks){
  const inline=b.lines.findIndex(l=>/^\*\*答案[：:]/.test(l));
  const questionLines=(inline<0?b.lines:b.lines.slice(0,inline)).filter(l=>l.trim()!=="---");
  const options=questionLines.map(l=>l.match(/^([A-Z])[.．]\s*(.+)$/)).filter(Boolean).map(m=>m[1]);
  if(!options.length){if(bank.topic==="culture"&&b.id>=13&&b.id<=15&&!table.has(b.id))continue;throw new Error(`Missing options for ${b.id}`);}
  if(options.length<2||new Set(options).size!==options.length)throw new Error(`Invalid options for ${b.id}`);
  let key=table.get(b.id);
  if(inline>=0){
   if(key)throw new Error(`Duplicate inline and table answer for ${b.id}`);
   const m=b.lines[inline].match(/^\*\*答案[：:]\s*([A-Z]+)(?=[，。,.：:\s*])/);
   if(!m)throw new Error(`Invalid inline answer ${b.id}`);
   key={answer:m[1],explanation:b.lines.slice(inline+1).filter(l=>l.trim()!=="---").join("\n").trim()};
  }
  if(!key||!key.explanation||new Set(key.answer).size!==key.answer.length||[...key.answer].some(c=>!options.includes(c)))throw new Error(`Missing or invalid answer/explanation ${b.id}`);
  if(table.has(b.id))seen.add(b.id);
  questions.push({id:b.id,title:b.title,topic:bank.topic,source:bank.file,prompt:questionLines.join("\n").trim(),options,answer:key.answer,explanation:key.explanation});
 }
 for(const id of table.keys())if(!seen.has(id))throw new Error(`Orphan answer ${id} in ${bank.file}`);
 return questions;
}
function normalizeAnswer(input){return [...new Set(input.toUpperCase().replace(/[\s,，、]+/g,""))].sort().join("");}
function shuffle(items){const copy=items.slice();for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
function loadQuestions() {
  return banks.flatMap(bank => parseBank(fs.readFileSync(path.join(root,'question-bank',bank.file),'utf8'),bank));
}
async function main() {
  const { values } = parseArgs({options:{topic:{type:'string',default:'all'},count:{type:'string'},check:{type:'boolean'},review:{type:'boolean'},help:{type:'boolean'}},strict:true});
  if(values.help){console.log('node tools/quiz.js [--topic all|culture|process|politics|history] [--count 20] [--review] [--check]');return;}
  const all = loadQuestions();
  if(values.check){for(const bank of banks)console.log(bank.topic+': '+all.filter(q=>q.topic===bank.topic).length);console.log('OK: '+all.length+' objective questions');return;}
  if(!['all',...banks.map(b=>b.topic)].includes(values.topic))throw new Error('Unknown topic: '+values.topic);
  const count = values.count===undefined ? 20 : Number(values.count);
  if(!Number.isSafeInteger(count)||count<1)throw new Error('--count must be a positive integer');
  const progress = path.join(root,'.nc-job-progress.json');
  let wrong = new Set();
  if(fs.existsSync(progress)){
    const data=JSON.parse(fs.readFileSync(progress,'utf8'));
    if(!Array.isArray(data.wrongIds)||data.wrongIds.some(id=>!Number.isInteger(id)))throw new Error('Invalid progress file: '+progress);
    wrong=new Set(data.wrongIds);
  }
  const pool=all.filter(q=>(values.topic==='all'||q.topic===values.topic)&&(!values.review||wrong.has(q.id)));
  const selected=shuffle(pool).slice(0,count);
  if(!selected.length){console.log('当前没有符合条件的练习题。');return;}
  const rl=readline.createInterface({input:process.stdin,output:process.stdout});
  let done=0, correct=0;
  try {
    for(const q of selected){
      console.log('\n['+(done+1)+'/'+selected.length+'] '+String(q.id).padStart(3,'0')+' '+q.title+'\n'+q.prompt);
      let answer;
      while(true){
        const raw=(await rl.question('答案（多选直接输入 ABC；q 退出）：')).trim();
        if(raw.toLowerCase()==='q')return;
        answer=normalizeAnswer(raw);
        if(answer&&[...answer].every(c=>q.options.includes(c)))break;
        console.log('请输入题目中的选项字母。');
      }
      done++;
      const ok=answer===normalizeAnswer(q.answer);
      if(ok){correct++;wrong.delete(q.id);}else{wrong.add(q.id);}
      console.log((ok?'正确':'错误')+'｜正确答案：'+q.answer+'\n'+q.explanation+'\n来源：question-bank/'+q.source);
      const tmp=progress+'.tmp';
      fs.writeFileSync(tmp,JSON.stringify({wrongIds:[...wrong].sort((a,b)=>a-b)},null,2)+'\n');
      fs.renameSync(tmp,progress);
    }
  } finally {rl.close();console.log('\n本次得分：'+correct+'/'+done+(done?' ('+Math.round(correct/done*100)+'%)':'')+'；待复习错题：'+wrong.size);}
}
module.exports={parseBank,normalizeAnswer,loadQuestions};
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
