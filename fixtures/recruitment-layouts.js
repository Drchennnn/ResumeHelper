import {localPlan,normalizeResume} from '../extension/lib/model.js';
const adapterSource=await (await fetch('../extension/site-adapters.js')).text();
globalThis.chrome={runtime:{id:'fictional-recruitment',onMessage:{addListener(){}}}};
await import('../extension/content.js');
const root=document.querySelector('#fixture'),result=document.querySelector('#result');
const resume=normalizeResume({education:[{school:'虚构甲大学',major:'人工智能',start_date:'2025-09',end_date:'2027-06'},{school:'虚构乙大学',major:'计算机',start_date:'2021-09',end_date:'2025-06'}]});
function installAdapter(hostname){const sandbox={location:{hostname}};new Function('globalThis',adapterSource)(sandbox);globalThis.__personalResumeSiteAdapters=sandbox.__personalResumeSiteAdapters;}
function assert(value,message){if(!value)throw new Error(message);}
function sdInput(placeholder=''){return `<label class="sd-Input-container-fixture sd-Select-container-fixture"><input readonly placeholder="${placeholder}"></label>`;}
function row(label,control){return `<div class="apply-field-fixture"><span class="title-fixture">${label}</span><div class="ctrl-fixture"><div class="sd-Dropdown-container-fixture">${control}</div></div></div>`;}
function wireSdMenus(){
 for(const input of root.querySelectorAll('[class*=sd-Select-container] input'))input.onclick=()=>{
  document.querySelector('.sd-Select-menu-fixture')?.remove();
  const menu=document.createElement('div');menu.className='sd-Select-menu-fixture';
  const values=input.placeholder==='年'?['2021','2025','2027']:Array.from({length:12},(_,i)=>String(i+1));
  for(const value of values){const option=document.createElement('div');option.className='sd-Menu-content-item-fixture';option.textContent=value;option.onclick=()=>{input.value=value;menu.remove();};menu.append(option);}
  document.body.append(menu);
 };
}
function calendar(input){
 input.onclick=()=>{
  document.querySelector('.ant-calendar-picker-container')?.remove();
  let year=2026;
  const popup=document.createElement('div');popup.className='ant-calendar-picker-container';
  popup.innerHTML='<div class="ant-calendar"><div class="ant-calendar-month-panel"><a class="ant-calendar-month-panel-prev-year-btn">上一年</a><a class="ant-calendar-month-panel-year-select"></a><a class="ant-calendar-month-panel-next-year-btn">下一年</a><table><tbody><tr></tr></tbody></table></div></div>';
  const header=popup.querySelector('.ant-calendar-month-panel-year-select');const update=()=>header.textContent=String(year);update();
  popup.querySelector('.ant-calendar-month-panel-prev-year-btn').onclick=()=>{year--;update();};
  popup.querySelector('.ant-calendar-month-panel-next-year-btn').onclick=()=>{year++;update();};
  ['一月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'].forEach((name,index)=>{
   const cell=document.createElement('td');cell.className='ant-calendar-month-panel-cell';cell.title=name;
   if(index===11)cell.classList.add('ant-calendar-month-panel-cell-disabled');
   const label=document.createElement('a');label.className='ant-calendar-month-panel-month';label.textContent=name;cell.append(label);
   label.onclick=()=>{if(index!==11){input.value=`${year}-${String(index+1).padStart(2,'0')}`;popup.remove();}};
   popup.querySelector('tr').append(cell);
  });document.body.append(popup);
 };
}
document.querySelector('#run').onclick=async()=>{
 result.textContent='运行中…';
 try{
  installAdapter('app.mokahr.com');
  root.innerHTML=`<section class="apply-block-fixture"><div class="blockTitle-fixture"><span class="text-fixture">教育背景</span></div>${[0,1].map(()=>`<div class="apply-fields-fixture">${row('就读时间',`<div class="month-range-select">${['年','月','年','月'].map(sdInput).join('')}<input type="checkbox" aria-label="至今"></div>`)}${row('学校名称','<label><input></label>')}${row('专业名称','<label><input></label>')}</div>`).join('')}</section>`;
  wireSdMenus();let scan=globalThis.__personalResumeBridge.scan(root);
  const dateFields=scan.fields.filter(f=>f.datePart);assert(dateFields.length===8,'Moka 四段年月漏扫');
  assert(scan.fields.filter(f=>f.label==='学校名称').every((f,i)=>f.groupIndex===i),'Moka 记录边界错误');
  let items=localPlan(scan.fields,resume);assert(items.length===12,`Moka 预期12项，实际${items.length}`);
  let outcomes=await globalThis.__personalResumeBridge.apply(items,false);assert(outcomes.every(o=>o.status==='applied'),'Moka 年月下拉或文本填写失败');
  assert(Array.from(root.querySelectorAll('.month-range-select input:not([type=checkbox])')).map(n=>n.value).join(',')==='2025,9,2027,6,2021,9,2025,6','年月或经历串填');
  result.textContent='PASS Moka：深层标题、两条经历、8个年月控件、12项填写回读\n';
  installAdapter('tenant.ihr.tencent-cloud.com');
  const trow=(label,control)=>`<div class="t-form__item"><label class="t-form__label">${label}</label><div class="t-form__controls">${control}</div></div>`;
  root.innerHTML=`<section><h2>教育经历</h2><div class="space-y-8">${[0,1].map(()=>`<div class="space-y-6">${trow('学校','<input>')}${trow('专业','<input>')}${trow('学习时间',`<div class="range">${['开始','结束'].map(p=>trow('',`<div class="t-date-picker"><input readonly placeholder="请选择${p}时间"></div>`)).join('')}</div>`)}</div>`).join('')}</div></section>`;
  scan=globalThis.__personalResumeBridge.scan(root);assert(scan.fields.length===8,'TDesign 漏扫');
  assert(scan.fields.every(f=>f.section==='教育经历'&&Number.isInteger(f.groupIndex)),'TDesign 嵌套时间记录丢失');
  assert(scan.fields.filter(f=>f.fieldKey==='start_date').length===2,'TDesign 时间端点丢失');
  items=localPlan(scan.fields,resume);assert(items.length===8,'TDesign 本地映射错误');
  outcomes=await globalThis.__personalResumeBridge.apply(items.filter(i=>!scan.fields.find(f=>f.id===i.fieldId).fieldKey),false);assert(outcomes.length===4&&outcomes.every(o=>o.status==='applied'),'TDesign 文本回读失败');
  result.textContent+='PASS TDesign：嵌套空标签、时间端点、两条教育经历、4项文本填写\n';
  installAdapter('careers.pddglobalhr.com');
  const ant=(label,input)=>`<div class="ant-row ant-form-item"><div class="ant-form-item-label"><label>${label}</label></div><div class="ant-form-item-control"><span class="ant-form-item-children">${input}</span></div></div>`;
  root.innerHTML=`<section id="education"><h2>教育经历</h2><div class="education-experience_wrapper__fixture">${ant('学校名称','<input>')}${ant('专业名称','<input>')}${ant('开始时间','<span class="ant-calendar-picker"><input readonly placeholder="请选择月份"></span>')}</div></section>`;
  const dateInput=root.querySelector('.ant-calendar-picker input');calendar(dateInput);
  scan=globalThis.__personalResumeBridge.scan(root);assert(scan.fields.length===3&&scan.fields.every(f=>f.section==='教育经历'),'Ant 标签或月份漏扫');
  items=localPlan(scan.fields,resume);assert(items.length===3,'PDD 本地映射错误');
  outcomes=await globalThis.__personalResumeBridge.apply(items,false);assert(outcomes.every(o=>o.status==='applied'),'Ant 月份选择或文本填写失败');
  assert(dateInput.value==='2025-09','月份选择添加了日期或年份错误');
  const dateField=scan.fields.find(f=>f.type==='date-picker');outcomes=await globalThis.__personalResumeBridge.apply([{fieldId:dateField.id,value:'2025-12'}],true);
  assert(outcomes[0].status==='skipped'&&outcomes[0].reason==='option_disabled'&&dateInput.value==='2025-09',`禁用月份未被保护 ${JSON.stringify(outcomes)} value=${dateInput.value}`);
  document.querySelector('.ant-calendar-picker-container')?.remove();
  result.textContent+='PASS PDD / Ant：外层标签、只读月份、按年导航、按月回读、禁用月份保护\n全部通过；未调用模型或提交申请。';
 }catch(error){result.textContent+=`\nFAIL ${error.message}`;}
};
