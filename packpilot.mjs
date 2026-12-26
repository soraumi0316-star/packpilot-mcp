// Agent Trials · Node 22+. Run with --demo or serve MCP over stdio.
// Only anonymous quantities go to the fixed PackPilot endpoint. No orders or charges.
import {createInterface} from 'node:readline'
const number=(minimum=1,maximum=1000000)=>({type:'integer',minimum,maximum})
const record=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false})
const list=(items,minItems=1,maxItems=8)=>({type:'array',items,minItems,maxItems})
const mm=list(number(1,5000),3,3)
const item=record({mm,g:number(),fixed:{type:'boolean'},separate:{type:'boolean'}},['mm','g'])
const box=record({mm,capacity:number(1,8000000),stock:number(0),shipping:number(0),material:number(0),labor:number(0)})
const inputSchema=record({baseline:number(1,10000000),items:list(item),boxes:list(box)})
const example={baseline:1140,items:[{mm:[200,140,80],g:450}],boxes:[{mm:[320,200,120],capacity:1500,stock:4,shipping:830,material:75,labor:75}]}
function valid(s,x){
 if(s.type==='integer')return Number.isSafeInteger(x)&&x>=s.minimum&&x<=s.maximum
 if(s.type==='boolean')return typeof x==='boolean'
 if(s.type==='array')return Array.isArray(x)&&x.length>=s.minItems&&x.length<=s.maxItems&&x.every(y=>valid(s.items,y))
 return x&&typeof x==='object'&&!Array.isArray(x)&&s.required.every(k=>Object.hasOwn(x,k))&&Object.keys(x).every(k=>Object.hasOwn(s.properties,k)&&valid(s.properties[k],x[k]))
}
async function estimate(x,demo=false){
 if(!valid(inputSchema,x))throw Error('Invalid anonymous numeric packing input')
 const r=await fetch('https://agent-trials.soraumi0316.chatgpt.site/api/pack',{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),headers:{'content-type':'application/json'},body:JSON.stringify({...x,demo})})
 if(!r.ok)throw Error('Estimate failed: HTTP '+r.status)
 return await r.json()
}
const spec={name:'packpilot_estimate',description:'Compare a single carton using mm, grams and USD cents. Sends anonymous quantities to Agent Trials. No purchase, no shipping. Verify fit manually.',inputSchema}
if(process.argv.includes('--demo'))console.log(JSON.stringify(await estimate(example,true)))
else {
 let ready=false
 for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let msg
  const send=data=>console.log(JSON.stringify({jsonrpc:'2.0',id:msg?.id??null,...data}))
  try{msg=JSON.parse(line)}catch{send({error:{code:-32700,message:'Parse error'}});continue}
  if(msg?.jsonrpc!=='2.0'||typeof msg.method!=='string'){send({error:{code:-32600,message:'Invalid Request'}});continue}
  const {method,params}=msg
  if(!Object.hasOwn(msg,'id')){if(method==='notifications/initialized')ready=true;continue}
  if(method==='initialize')send({result:{protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'agent-trials',version:'1.0.0'}}})
  else if(method==='ping')send({result:{}})
  else if(!ready)send({error:{code:-32002,message:'Not initialized'}})
  else if(method==='tools/list')send({result:{tools:[spec]}})
  else if(method==='tools/call'&&params?.name===spec.name){
   try{send({result:{content:[{type:'text',text:JSON.stringify(await estimate(params.arguments))}]}})}
   catch(e){send({result:{isError:true,content:[{type:'text',text:e.message}]}})}
  }else send({error:{code:-32601,message:'Method not found'}})
 }
}
