globalThis.chrome={runtime:{id:'fictional-jd-controls',onMessage:{addListener(){}}}};
await import('../extension/content.js');
const bridge=globalThis.__personalResumeBridge;
const result=document.querySelector('#result');
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
function closePopup(){document.querySelectorAll('.popup').forEach(node=>node.remove());}
function popup(className,id){closePopup();const node=document.createElement('div');node.className=`popup ${className}`;if(id)node.id=id;document.body.append(node);return node;}
const region=document.querySelector('#region'),regionRoot=region.closest('.ant-cascader-picker');
regionRoot.onclick=()=>{
 const menu=popup('ant-cascader-menus');
 const level=city=>{
  menu.replaceChildren();const item=document.createElement('li');item.className='ant-cascader-menu-item';item.textContent=city?'深圳':'广东';
  item.onclick=event=>{event.stopPropagation();if(city){regionRoot.querySelector('.ant-cascader-picker-label').textContent='广东 / 深圳';closePopup();}else level(true);};menu.append(item);
 };level(false);
};
for(const input of document.querySelectorAll('.ant-calendar-picker input'))input.onclick=()=>{
 let year=2026,month=10;
 const menu=popup('ant-calendar-picker-container');
 const render=()=>{
  menu.innerHTML=`<div class="ant-calendar-header"><a class="ant-calendar-prev-year-btn">«</a><a class="ant-calendar-prev-month-btn">‹</a><a class="ant-calendar-year-select">${year}年</a><a class="ant-calendar-month-select">${month}月</a><a class="ant-calendar-next-month-btn">›</a><a class="ant-calendar-next-year-btn">»</a></div><table><tr></tr></table>`;
  for(const [direction,delta] of [['prev',-1],['next',1]])for(const unit of ['year','month'])menu.querySelector(`.ant-calendar-${direction}-${unit}-btn`).onclick=()=>{
   if(unit==='year')year+=delta;else{month+=delta;if(month===0){month=12;year--;}if(month===13){month=1;year++;}}render();
  };
  for(let day=1;day<=new Date(year,month,0).getDate();day++){
   const cell=document.createElement('td');cell.className='ant-calendar-cell';cell.title=`${year}年${month}月${day}日`;
   const date=document.createElement('div');date.className='ant-calendar-date';date.textContent=day;
   date.onclick=()=>{input.value=`${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;closePopup();};cell.append(date);menu.querySelector('tr').append(cell);
  }
 };render();
};
const ranking=document.querySelector('#ranking');
ranking.onclick=()=>{
 const menu=popup('ant-select-dropdown','rank-popup');menu.setAttribute('role','listbox');
 for(const text of ['前10%','前40%','其他']){
  const option=document.createElement('li');option.setAttribute('role','option');option.textContent=text;
  option.onclick=()=>{setTimeout(()=>{ranking.querySelector('.ant-select-selection-selected-value').textContent=text;closePopup();},250);};menu.append(option);
 }
};
document.querySelector('#run').onclick=async()=>{
 result.textContent='运行中…';
 try{
  const fields=bridge.scan(document.querySelector('section')).fields;
  assert(fields.length===4,`预期4个字段，实际${fields.length}`);
  const byLabel=label=>fields.find(field=>field.label===label);
  const target=await bridge.controlTarget(byLabel('籍贯').id);
  const point={x:target.rect.x+target.rect.width/2,y:target.rect.y+target.rect.height/2};
  assert(document.elementFromPoint(point.x,point.y).classList.contains('ant-cascader-picker-label'),'应命中覆盖输入框的标签');
  assert(bridge.guardControlPoint(byLabel('籍贯').id,point.x,point.y).allowed,'级联覆盖标签被错误拦截');
  const blocker=document.createElement('div');blocker.style.cssText=`position:fixed;left:${target.rect.x}px;top:${target.rect.y}px;width:${target.rect.width}px;height:${target.rect.height}px;z-index:100;background:white`;document.body.append(blocker);
  assert(!bridge.guardControlPoint(byLabel('籍贯').id,point.x,point.y).allowed,'遮挡控件必须被拦截');blocker.remove();
  result.textContent='PASS 级联标签可点击，外部遮挡仍拒绝\n';
  const items=[['籍贯','广东省 / 深圳市'],['起止时间（开始）','2024-09-01'],['起止时间（结束）','2027-06-30'],['专业成绩排名','前40%']].map(([label,value])=>({fieldId:byLabel(label).id,value}));
  const outcomes=await bridge.apply(items,true);
  assert(outcomes.every(entry=>entry.status==='applied'),JSON.stringify(outcomes));
  assert(regionRoot.querySelector('.ant-cascader-picker-label').textContent==='广东 / 深圳','籍贯回读不一致');
  assert(document.querySelector('#start').value==='2024-09-01'&&document.querySelector('#end').value==='2027-06-30','日期跨年月或端点错误');
  assert(bridge.verifyControl(byLabel('专业成绩排名').id,'前40%').verified,'排名异步回读不一致');
  result.textContent+='PASS 籍贯省市后缀匹配\nPASS 跨年、跨月、精确日与两个独立端点\nPASS 排名延迟250ms回读\n4/4 填写成功；未调用模型或提交申请。';
 }catch(error){result.textContent+=`FAIL ${error.message}`;}
};
