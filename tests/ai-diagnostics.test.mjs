import test from 'node:test';
import assert from 'node:assert/strict';
import {matchFields,matchFieldsWithDiagnostics} from '../extension/lib/ai.js';
import {normalizeResume} from '../extension/lib/model.js';

function apiResponse(body){
 return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(body)}}]}),{
  status:200,
  headers:{'Content-Type':'application/json'}
 });
}

test('AI mapping diagnostics expose only bounded counts and rejection reason codes',async()=>{
 const previousFetch=globalThis.fetch;
 const raw={mappings:[
  {fieldId:'semantic-phone-private-id',sourcePath:'personal.phone'},
  {fieldId:'missing-private-id',sourcePath:'personal.phone'},
  {fieldId:'semantic-phone-private-id',sourcePath:'personal.name'},
  {fieldId:'name-private-id',sourcePath:'personal.phone'},
  {fieldId:'semantic-other-private-id',sourcePath:'private.unknown.path'},
  {fieldId:'degree-private-id',sourcePath:'education.0.degree',optionValue:'forged-option'},
  null
 ]};
 globalThis.fetch=async()=>apiResponse(raw);
 try{
  const fields=[
   {id:'name-private-id',label:'姓名',type:'text'},
   {id:'semantic-phone-private-id',label:'候选人直联方式',type:'text'},
   {id:'semantic-other-private-id',label:'另一个私密标签',type:'text'},
   {id:'degree-private-id',label:'学历',type:'select-one',options:[{value:'master-private',label:'硕士'}]}
  ];
  const resume=normalizeResume({personal:{name:'绝不能进入诊断的姓名',phone:'13999999999'},education:[{degree:'硕士'}]});
  const settings={baseUrl:'https://api.example.test/v1',model:'test-model'};
  const {items,diagnostics}=await matchFieldsWithDiagnostics(fields,resume,settings);

  assert.equal(items.find(item=>item.fieldId==='semantic-phone-private-id')?.sourcePath,'personal.phone');
  assert.deepEqual(diagnostics,{
   responseStatus:'ok',
   scannedFieldCount:4,
   localMatchedCount:2,
   rawMappingCount:7,
   acceptedSupplementalCount:1,
   rejectedMappingCount:6,
   finalMatchedCount:3,
   rejectionReasons:{
    unknown_field:1,
    duplicate_field:1,
    local_field_conflict:1,
    unknown_source_path:1,
    validation_rejected:1,
    invalid_mapping:1
   }
  });
  const serialized=JSON.stringify(diagnostics);
  for(const privateText of ['绝不能进入诊断的姓名','13999999999','semantic-phone-private-id','private.unknown.path']){
   assert.equal(serialized.includes(privateText),false);
  }

  const compatible=await matchFields(fields,resume,settings);
  assert.ok(Array.isArray(compatible));
  assert.equal(Object.hasOwn(compatible,'diagnostics'),false);
 }finally{
  globalThis.fetch=previousFetch;
 }
});

test('AI mapping diagnostics distinguish a missing mappings array without copying model output',async()=>{
 const previousFetch=globalThis.fetch;
 globalThis.fetch=async()=>apiResponse({unexpected:'sensitive model output'});
 try{
  const result=await matchFieldsWithDiagnostics(
   [{id:'semantic',label:'无法本地匹配的字段'}],
   normalizeResume({personal:{name:'私密值'}}),
   {baseUrl:'https://api.example.test/v1',model:'test-model'}
  );
  assert.equal(result.diagnostics.responseStatus,'missing_mappings');
  assert.equal(result.diagnostics.rawMappingCount,0);
  assert.equal(result.diagnostics.rejectedMappingCount,0);
  assert.equal(JSON.stringify(result.diagnostics).includes('sensitive model output'),false);
 }finally{
  globalThis.fetch=previousFetch;
 }
});
