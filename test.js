const {M,simulate,warnings}=require('./src/model.js');
const base={scope:100,langs:1,team:1,hpw:40,codeSkill:'mid',artSkill:'hobby',rate:25,countLabor:true,plan:'claude_max',model:'sonnet',marketing:1000,assets:200};
const none={design:0,code:0,art:0,audio:0,writing:0,qa:0};
const some={design:30,code:70,art:40,audio:60,writing:40,qa:20};
for(const [k,R] of Object.entries(M.refs)){
 const p={...base,ref:k,genre:R.genre,art:R.art,platform:R.platform,mp:'none',price:R.price,team:R.team,ai:none};
 const b=simulate(p), a=simulate({...p,ai:some});
 console.log(k.padEnd(9),'noAI',Math.round(b.hours),'h',b.weeks.toFixed(0),'wk | AI',Math.round(a.hours),'h',a.weeks.toFixed(0),'wk Q',a.q.toFixed(0),'/',b.q.toFixed(0),'loc',Math.round(a.loc),'ctx',a.context.toFixed(2),'units',Math.round(a.units),'cost',Math.round(a.totalCost),'debt',Math.round(a.debt));
}
const p={...base,ref:'stardew',genre:'sim',art:'pixel',platform:'pc',mp:'none',price:15,codeSkill:'none',artSkill:'none',model:'haiku',plan:'claude_pro',ai:{design:90,code:95,art:90,audio:90,writing:90,qa:70}};
const r=simulate(p);console.log('stardew all-AI haiku nonecoder',Math.round(r.hours),r.weeks.toFixed(0),'Q',r.q.toFixed(0),'debt',Math.round(r.debt),'ai$',Math.round(r.cost.ai));
console.log(warnings(p,r).map(x=>' - '+x[1]).join('\n'));
