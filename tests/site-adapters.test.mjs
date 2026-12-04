import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../extension/site-adapters.js',import.meta.url),'utf8');
function fixture({host='jobs.example.test',layout='atsx',ambiguous=false}={}){
 const title={textContent:'教育背景'},other={textContent:'项目经历'},label={textContent:'学校名称',contains:()=>false};
 const recordA={},recordB={};
 const titleSelector=layout==='atsx'?'.createFormSection-title':'.dl_menutit', groupSelector=layout==='atsx'?'.resumeEditForm-item':'form';
 const section={querySelectorAll:selector=>selector===titleSelector?(ambiguous?[title,other]:[title]):selector===groupSelector?[recordA,recordB]:[],contains:()=>true};
 const parent={parentElement:section,querySelectorAll:()=>[]};recordA.parentElement=parent;recordB.parentElement=parent;
 const container={parentElement:parent,matches:()=>false,querySelector:()=>label,querySelectorAll:()=>[]};
 const element={parentElement:container,getAttribute:()=>null,closest:selector=>{
  if(layout==='atsx'&&selector==='.atsx-form-item')return container;
  if(layout==='atsx'&&selector==='.resumeEditForm-item')return recordB;
  if(layout==='beisen_old'&&selector==='.form_part_container li')return container;
  if(layout==='beisen_old'&&selector==='form')return recordB;
  return null;
 }};
 const context=vm.createContext({location:{hostname:host}});vm.runInContext(source,context);
 return {api:context.__personalResumeSiteAdapters,element,recordB};
}
test('platform labels and repeated record scopes require one section title',()=>{
 const {api,element,recordB}=fixture(),info=api.describe(element);
 assert.equal(info.platform,'atsx');assert.equal(info.section,'教育背景');assert.equal(info.label,'学校名称');assert.equal(info.record,recordB);assert.equal(info.records.indexOf(recordB),1);
 const ambiguous=fixture({ambiguous:true});assert.equal(ambiguous.api.describe(ambiguous.element),null);
});
test('host restricted adapters require a hostname boundary',()=>{
 for(const host of ['evilzhiye.com','zhiye.com.evil.test']){const f=fixture({host,layout:'beisen_old'});assert.equal(f.api.describe(f.element),null);}
 const f=fixture({host:'company.zhiye.com',layout:'beisen_old'});assert.equal(f.api.describe(f.element).platform,'beisen_old');
});

function realLayoutFixture({host,containerSelector,labelSelector,titleSelector,groupSelector,sectionName='教育背景'}){
 const label={textContent:'学校名称',contains:()=>false};
 const title={textContent:sectionName};
 const recordA={};const recordB={};
 const recordParent={querySelectorAll:selector=>selector===groupSelector?[recordA,recordB]:[]};
 recordA.parentElement=recordParent;recordB.parentElement=recordParent;
 const section={
  parentElement:null,
  contains:node=>node===recordA||node===recordB,
  querySelectorAll:selector=>selector===titleSelector?[title]:selector===groupSelector?[recordA,recordB]:[],
 };
 recordParent.parentElement=section;
 const container={
  parentElement:recordB,
  matches:()=>false,
  querySelector:selector=>selector===labelSelector?label:null,
  querySelectorAll:selector=>selector===labelSelector?[label]:[],
 };
 const element={
  parentElement:container,
  getAttribute:()=>null,
  closest:selector=>selector===containerSelector?container:selector===groupSelector?recordB:selector==='section'?section:null,
 };
 const context=vm.createContext({location:{hostname:host}});vm.runInContext(source,context);
 return {api:context.__personalResumeSiteAdapters,element,container,recordB};
}

test('Moka adapter uses the apply-field row above nested dropdown controls',()=>{
 const label={textContent:'学校名称',contains:()=>false};const title={textContent:'教育背景'};
 const section={parentElement:null,contains:()=>true,querySelectorAll:selector=>selector==="[class^='blockTitle'] span[class^='text-']"?[title]:[]};
 const record={parentElement:section};section.querySelectorAll=selector=>selector==="[class^='blockTitle'] span[class^='text-']"?[title]:selector==="[class^='apply-fields']"?[record]:[];
 const row={parentElement:record,matches:()=>false,querySelector:selector=>selector==="[class^='title-']"?label:null,querySelectorAll:selector=>selector==="[class^='title-']"?[label]:[]};
 const layer3={parentElement:row,querySelectorAll:()=>[],matches:()=>false};const layer2={parentElement:layer3,querySelectorAll:()=>[],matches:()=>false};const layer1={parentElement:layer2,querySelectorAll:()=>[],matches:()=>false};
 const element={parentElement:layer1,getAttribute:()=>null,closest:selector=>selector==="[class^='apply-field-']"?row:selector==="[class^='apply-fields']"?record:null};
 const context=vm.createContext({location:{hostname:'app.mokahr.com'}});vm.runInContext(source,context);
 const info=context.__personalResumeSiteAdapters.describe(element);
 assert.equal(info.platform,'mokahr');
 assert.equal(info.container,row);
 assert.equal(info.label,'学校名称');
 assert.equal(info.record,record);
});

test('Moka basic block fields receive a stable personal section',()=>{
 const label={textContent:'最高学历',contains:()=>false};
 const section={id:'',parentElement:null,contains:()=>true,querySelectorAll:()=>[]};
 const row={parentElement:section,matches:()=>false,querySelector:selector=>selector==="[class^='title-']"?label:null,querySelectorAll:()=>[]};
 const element={parentElement:row,getAttribute:()=>null,closest:selector=>{
  if(selector==="[class^='basic-block-'] [class^='field-']")return row;
  if(selector==="[class^='basic-block-']")return section;
  return null;
 }};
 const context=vm.createContext({location:{hostname:'app.mokahr.com'}});vm.runInContext(source,context);
 const info=context.__personalResumeSiteAdapters.describe(element);
 assert.equal(info.platform,'mokahr');
 assert.equal(info.section,'个人信息');
 assert.equal(info.label,'最高学历');
 const originalClosest=element.closest;
 element.closest=selector=>selector==="[class^='basic-block-']"?null:originalClosest(selector);
 assert.equal(context.__personalResumeSiteAdapters.describe(element),null,'缺少基础信息根时不得把其他分区归为个人信息');
});

test('TDesign adapter recognizes form labels, section headings and record wrappers',()=>{
 const f=realLayoutFixture({
  host:'zhaotalent-tenyu.ihr.tencent-cloud.com',
  containerSelector:'.t-form__item',
  labelSelector:'.t-form__label',
  titleSelector:'h2',
  groupSelector:'.space-y-8 > .space-y-6',
  sectionName:'项目经历',
 });
 const info=f.api.describe(f.element);
 assert.equal(info.platform,'tdesign');
 assert.equal(info.section,'项目经历');
 assert.equal(info.record,f.recordB);
 assert.equal(info.records.indexOf(f.recordB),1);
});

test('PDD adapter selects the outer Ant form row and derives section from its anchor',()=>{
 const label={textContent:'专业名称：',contains:()=>false};
 const section={id:'education',parentElement:null,contains:()=>true,querySelectorAll:()=>[]};
 const container={parentElement:section,matches:()=>false,querySelector:selector=>selector==='.ant-form-item-label,.rocket-form-field-item-label'?label:null,querySelectorAll:()=>[]};
 const element={parentElement:container,getAttribute:()=>null,closest:selector=>{
  if(selector==='.ant-row.ant-form-item,.rocket-form-field-item')return container;
  if(selector==="[id='basic'],[id='certificate'],[id='education'],[id='language'],[id='selfAssessment'],[id='account'],[id='resume'],[id='workFile']")return section;
  return null;
 }};
 const context=vm.createContext({location:{hostname:'careers.pddglobalhr.com'}});vm.runInContext(source,context);
 const info=context.__personalResumeSiteAdapters.describe(element);
 assert.equal(info.platform,'pdd');
 assert.equal(info.container,container);
 assert.equal(info.label,'专业名称');
 assert.equal(info.section,'教育经历');
});
