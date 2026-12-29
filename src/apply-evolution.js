/* Explicit, user-triggered native deck edits. Uses only documented draft
 * ctx.cards/deck/add/remove, never save internals or simulated DOM clicks. */
let applyInFlight=false;
const applyRows=rows=>Array.isArray(rows)?rows.filter(c=>Number.isSafeInteger(c?.index)&&Number.isSafeInteger(c?.id)):null;
const applyKey=rows=>JSON.stringify([...rows].sort((a,b)=>a.index-b.index).map(c=>[c.index,c.id]));
function evolutionSnapshot(ctx){
 try{
  const cards=applyRows(ctx.cards()),deck=applyRows(ctx.deck());
  if(!cards||!deck||new Set(cards.map(c=>c.index)).size!==cards.length||
   deck.some(d=>!cards.some(c=>c.index===d.index&&c.id===d.id)))return null;
  return {cards,deck,key:applyKey(cards),selected:applyKey(deck),run:JSON.stringify(ctx.run||null)};
 }catch{return null;}
}
function canApplyEvolution(ctx){
 return !!ctx&&!ctx.readOnly&&['cards','deck','add','remove'].every(k=>typeof ctx[k]==='function');
}
async function applyEvolution(ctx,proposal,snapshot){
 if(applyInFlight)return {status:'busy'};
 if(!canApplyEvolution(ctx)||!snapshot)return {status:'unavailable'};
 const current=evolutionSnapshot(ctx);
 if(!current||current.key!==snapshot.key||current.selected!==snapshot.selected||current.run!==snapshot.run)return {status:'stale'};
 const remove=Array.isArray(proposal.remove)?proposal.remove:[proposal.remove],add=Array.isArray(proposal.add)?proposal.add:proposal.add?[proposal.add]:[];
 if((!remove.length&&add.length!==1)||remove.length>3||add.length>3)return {status:'invalid'};
 const chosen=new Set(current.deck.map(c=>c.index)),selected=new Set(chosen),out=[],incoming=[];
 for(const ref of remove){
  const c=current.deck.find(x=>x.id===ref?.cardId&&chosen.has(x.index));
  if(!c)return {status:'stale'};chosen.delete(c.index);out.push(c);
 }
 for(const ref of add){
  const c=current.cards.find(x=>x.id===ref?.cardId&&!selected.has(x.index)&&!incoming.some(y=>y.index===x.index));
  if(!c)return {status:'stale'};incoming.push(c);
 }
 const planned=[...out.map(card=>({card,op:'remove'})),...incoming.map(card=>({card,op:'add'}))];
 applyInFlight=true;const completed=[],expected=new Set(selected);
 const expectedKey=()=>applyKey(current.cards.filter(c=>expected.has(c.index)));
 const check=()=>{const s=evolutionSnapshot(ctx);return s&&s.key===current.key&&s.run===current.run&&s.selected===expectedKey();};
 async function step({card,op}){
  if(ctx.readOnly||!check())throw Error('state-changed');
  const before=expected.has(card.index);
  if(op==='remove')expected.delete(card.index);else expected.add(card.index);
  let result;
  try{result=await ctx[op](card.index);}catch{result=false;}
  if(check()){return true;}
  if(before)expected.add(card.index);else expected.delete(card.index);
  if(!check())throw Error('external-change');
  if(result===false)return false;
  return false;
 }
 try{
  for(const action of planned){
   if(!await step(action))throw Error('native-rejected');
   completed.push(action);
  }
  return {status:'applied',removed:out.length,added:incoming.length};
 }catch{
  // Do not overwrite an external/manual edit. Only reverse our own completed
  // native operations if the physical collection and selection still match.
  if(!check())return {status:'partial',completed:completed.length};
  for(const a of completed.reverse()){
   try{if(!await step({card:a.card,op:a.op==='add'?'remove':'add'}))return {status:'partial'};}
   catch{return {status:'partial'};}
  }
  return {status:'rolled-back'};
 }finally{applyInFlight=false;}
}
export {evolutionSnapshot,canApplyEvolution,applyEvolution};
