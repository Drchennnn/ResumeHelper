import {SECTIONS} from './schema.js';
export {SECTIONS};

const sectionAliases={job_intention:'intent',work_experience:'experience',certificate:'certificates',language_skills:'languages',social_practices:'social_practice',training:'training_experiences'};
const fieldAliases={
 personal:{address:['city'],personal_workspace_url:['website'],self_introduction:['summary']},
 job_intention:{target_position:['role'],preferred_city:['city'],availability_date:['availability'],expected_salary:['salary']},
 education:{start_date:['start'],end_date:['end'],description:['details']},
 work_experience:{position:['role'],start_date:['start'],end_date:['end'],description:['details']},
 projects:{start_date:['start'],end_date:['end'],description:['details'],project_link:['url']},
 skills:{soft:['other']},certificate:{certificate_name:['name'],certificate_date:['date'],number:['certificate_id'],issuer:['certicate_department'],score:['certicate_score'],valid_until:['certicate_validdate'],description:['certicate_description']},
 language_skills:{language_type:['name'],proficiency_level:['level']},
 training:{name:['trainingName'],organization:['trainingInstitution'],start_date:['startDate'],end_date:['endDate'],date_range:['trainingDate'],outcome:['trainingOutcome'],description:['trainingContent']}
};
const clean=value=>typeof value==='string'?value.slice(0,20000):typeof value==='number'&&Number.isFinite(value)?String(value):typeof value==='boolean'?value:'';
const hasValue=value=>value===true||value===false||(typeof value==='number'&&Number.isFinite(value))||(typeof value==='string'&&value.trim()!=='');
const recordIdentityKeys={
 education:['school'],internships:['company'],projects:['name'],cadre_experiences:['organization'],
 work_experience:['company'],social_practices:['organization'],certificate:['certificate_name'],
 language_skills:['language_type','certificate_name'],family_relations:['name'],awards:['name'],
 patents:['title'],publications:['title'],training:['name','organization']
};

function inputSection(input,section){return input[section.key]!==undefined?input[section.key]:input[sectionAliases[section.key]];}
function explicitDateRange(value){
 const match=/^(\d{4}-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)\s*(?:至|到|—|–|~|～|\s-\s)\s*(至今|现在|present|\d{4}-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)$/i.exec(String(value||'').trim());
 return match?{start_date:match[1],end_date:/^(至今|现在|present)$/i.test(match[2])?'至今':match[2]}:null;
}
function normalizeRow(section,value){
 const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{},aliases=fieldAliases[section.key]||{};
 const row=Object.fromEntries(section.fields.map(field=>{
  let raw=source[field.key];
  if(raw===undefined)for(const alias of aliases[field.key]||[]){if(source[alias]!==undefined){raw=source[alias];break;}}
  if(field.options?.some(option=>option.value==='true')&&field.options?.some(option=>option.value==='false')){
   if(raw==='true'||raw==='是'||raw==='yes')raw=true;
   if(raw==='false'||raw==='否'||raw==='no')raw=false;
  }
  return [field.key,clean(raw)];
 }));
 const range=explicitDateRange(row.date_range);
 if(range){if(!hasValue(row.start_date))row.start_date=range.start_date;if(!hasValue(row.end_date))row.end_date=range.end_date;}
 return row;
}

export function createResume(name='我的简历'){return normalizeResume({name});}
export function normalizeResume(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('简历必须是 JSON 对象');
 const out={id:typeof input.id==='string'&&input.id.length<100?input.id:crypto.randomUUID(),name:clean(input.name)||clean(input.resumeName)||'我的简历'};
 for(const section of SECTIONS){
  const value=inputSection(input,section);
  out[section.key]=section.repeatable?(Array.isArray(value)?value.slice(0,30).map(row=>normalizeRow(section,row)):[]):normalizeRow(section,value);
 }
 let extras=clean(input.extras);
 // Preserve the historical free-text copy as well as the current issuer field
 // so importing an older export does not discard its notes.
 if(input.certificate===undefined&&Array.isArray(input.certificates)){
  const issuers=input.certificates.map(item=>clean(item?.issuer)).filter(hasValue);
  if(issuers.length)extras=[extras,...issuers.map(value=>`证书颁发机构：${value}`)].filter(Boolean).join('\n');
 }
 out.extras=extras;
 return out;
}

const displayValue=value=>typeof value==='boolean'?(value?'是':'否'):String(value);
const degreeRank=value=>{const text=String(value||'');if(/博士/.test(text))return 4;if(/硕士|研究生/.test(text))return 3;if(/本科|学士/.test(text))return 2;if(/专科|大专|高职/.test(text))return 1;return 0;};
const earliestExplicitDate=rows=>rows.map(row=>String(row?.start_date||'').trim()).filter(value=>/^\d{4}-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?$/.test(value)).sort()[0];
function derivedBusinessFacts(resume,existingPaths){
 const out=[],push=(path,label,value)=>{if(hasValue(value)&&!existingPaths.has(path)){out.push({path,label,value:displayValue(value),derived:true});existingPaths.add(path);}};
 const education=Array.isArray(resume?.education)?resume.education:[];
 const ranks=education.map(row=>degreeRank(row?.degree)),highest=ranks.length?Math.max(...ranks):0;
 const highestIndexes=highest?ranks.map((rank,index)=>rank===highest?index:-1).filter(index=>index>=0):[];
 if(highestIndexes.length===1&&ranks.every(Boolean)){
  const row=education[highestIndexes[0]]||{};
  push('personal.highest_degree','个人信息 / 最高学历',row.degree);
  push('personal.academic_degree','个人信息 / 学位',row.academic_degree);
  push('personal.graduate_school','个人信息 / 毕业院校',row.school);
  push('personal.graduation_major','个人信息 / 毕业专业',row.major);
  push('personal.graduation_time','个人信息 / 毕业时间',row.end_date);
 }
 const lowest=highest&&ranks.every(Boolean)?Math.min(...ranks):0;
 const lowestIndexes=lowest?ranks.map((rank,index)=>rank===lowest?index:-1).filter(index=>index>=0):[];
 if(lowestIndexes.length===1){
  const row=education[lowestIndexes[0]]||{};
  push('business.first_degree','业务信息 / 第一学历',row.degree);
  push('business.first_degree_school','业务信息 / 第一学历院校',row.school);
  push('business.first_degree_major','业务信息 / 第一学历专业',row.major);
  push('business.first_degree_graduation_time','业务信息 / 第一学历毕业时间',row.end_date);
 }
 const internships=(Array.isArray(resume?.internships)?resume.internships:[]).filter(row=>Object.values(row||{}).some(hasValue));
 const work=(Array.isArray(resume?.work_experience)?resume.work_experience:[]).filter(row=>Object.values(row||{}).some(hasValue));
 const projects=(Array.isArray(resume?.projects)?resume.projects:[]).filter(row=>Object.values(row||{}).some(hasValue));
 if(internships.length)push('business.has_internships','业务信息 / 是否有实习经历',true);
 if(work.length)push('business.has_work_experience','业务信息 / 是否有工作经历',true);
 if(projects.length)push('business.has_projects','业务信息 / 是否有项目经历',true);
 for(const [section,key,label] of [['awards','has_awards','是否有获奖经历'],['cadre_experiences','has_campus_experience','是否有校园经历'],['patents','has_patents','是否有专利'],['publications','has_publications','是否有论文发表']]){
  if((resume?.[section]||[]).some(row=>Object.values(row||{}).some(hasValue)))push(`business.${key}`,`业务信息 / ${label}`,true);
 }
 if(work.length+internships.length)push('business.has_work_or_internship_experience','业务信息 / 是否有工作或实习经历',true);
 push('business.earliest_work_or_internship_date','业务信息 / 最早工作或实习开始时间',earliestExplicitDate([...work,...internships]));
 return out;
}
export function businessFacts(resume){return derivedBusinessFacts(resume,new Set(flattenStoredFacts(resume).map(fact=>fact.path)));}
function flattenStoredFacts(resume){
 const out=[];
 for(const section of SECTIONS){
  const rows=section.repeatable?(Array.isArray(resume?.[section.key])?resume[section.key]:[]):[resume?.[section.key]||{}];
  rows.forEach((row,index)=>section.fields.forEach(field=>{if(hasValue(row?.[field.key]))out.push({path:`${section.key}.${section.repeatable?`${index}.`:''}${field.key}`});}));
 }
 return out;
}
export function flattenResume(resume){
 const out=[];
 for(const section of SECTIONS){
  const rows=section.repeatable?(Array.isArray(resume?.[section.key])?resume[section.key]:[]):[resume?.[section.key]||{}];
  const educationRanks=section.key==='education'?rows.map(row=>degreeRank(row?.degree)):[];
  const highestRank=educationRanks.length?Math.max(...educationRanks):0;
  const lowestRank=educationRanks.length?Math.min(...educationRanks):0;
  const firstEducationIndex=lowestRank>0&&educationRanks.every(Boolean)&&educationRanks.filter(rank=>rank===lowestRank).length===1?educationRanks.indexOf(lowestRank):null;
  const academicRanks=section.key==='education'?rows.map(row=>({学士:1,硕士:2,博士:3}[String(row?.academic_degree||'').trim()]||0)):[];
  const highestAcademicRank=academicRanks.length?Math.max(...academicRanks):0;
  const highestAcademicIndex=highestAcademicRank>0&&academicRanks.every(Boolean)&&academicRanks.filter(rank=>rank===highestAcademicRank).length===1?academicRanks.indexOf(highestAcademicRank):null;
  const highestEducationIndex=highestRank>0&&educationRanks.every(Boolean)&&educationRanks.filter(rank=>rank===highestRank).length===1?educationRanks.indexOf(highestRank):null;
  rows.forEach((row,index)=>{
   const identityKey=section.repeatable?(recordIdentityKeys[section.key]||[]).find(key=>hasValue(row?.[key])):undefined;
   const push=(key,label,value)=>out.push({path:`${section.key}.${section.repeatable?`${index}.`:''}${key}`,label:`${section.title}${section.repeatable?` ${index+1}`:''} / ${label}`,value:displayValue(value),
    ...(identityKey?{recordLabel:displayValue(row[identityKey]),recordKey:identityKey}:{})});
   section.fields.forEach(field=>{
    if(!hasValue(row?.[field.key]))return;
    push(field.key,field.label,row[field.key]);
   });
   if(section.repeatable&&!hasValue(row?.date_range)&&hasValue(row?.start_date)&&hasValue(row?.end_date))push('date_range','起止时间',`${displayValue(row.start_date)} - ${displayValue(row.end_date)}`);
   if(section.key==='education'&&highestEducationIndex!==null)push('is_highest_degree','是否最高学历',index===highestEducationIndex);
   if(section.key==='education'&&firstEducationIndex!==null)push('is_first_education','是否第一学历',index===firstEducationIndex);
   if(section.key==='education'&&highestAcademicIndex!==null)push('is_highest_academic_degree','是否最高学位',index===highestAcademicIndex);
  });
 }
 if(hasValue(resume?.extras))out.push({path:'extras',label:'补充资料',value:String(resume.extras)});
 out.push(...derivedBusinessFacts(resume,new Set(out.map(fact=>fact.path))));
 return out;
}

export function completionStats(resume){
 const sections=SECTIONS.map(section=>{
  const rows=section.repeatable?(Array.isArray(resume?.[section.key])?resume[section.key]:[]):[resume?.[section.key]||{}];
  const total=rows.length*section.fields.length;let filled=0;
  for(const row of rows)for(const field of section.fields)if(hasValue(row?.[field.key]))filled+=1;
  return {key:section.key,title:section.title,filled,total,missing:total-filled,percent:total?Math.round(filled/total*100):0};
 });
 const filled=sections.reduce((sum,item)=>sum+item.filled,0),total=sections.reduce((sum,item)=>sum+item.total,0);
 return {filled,total,missing:total-filled,percent:total?Math.round(filled/total*100):0,sections,bySection:Object.fromEntries(sections.map(item=>[item.key,item]))};
}

export function resolvePlan(raw,fields,resume){
 const factList=flattenResume(resume),facts=new Map(factList.map(fact=>[fact.path,fact])),ids=new Map(fields.map(field=>[field.id,field])),assignments=recordAssignments(fields,factList),seen=new Set(),items=[];
 for(const mapping of Array.isArray(raw?.mappings)?raw.mappings:[]){
  if(!mapping||seen.has(mapping.fieldId)||!ids.has(mapping.fieldId))continue;
  const sourcePaths=Array.isArray(mapping.sourcePaths)?mapping.sourcePaths:mapping.sourcePath?[mapping.sourcePath]:[];
  if(!sourcePaths.length||sourcePaths.length>4||new Set(sourcePaths).size!==sourcePaths.length||sourcePaths.some(path=>!facts.has(path)))continue;
  const sourceFacts=sourcePaths.map(path=>facts.get(path)),fact=sourceFacts[0],field=ids.get(mapping.fieldId);
  const composite=sourceFacts.length>1,separator=composite?mapping.separator:undefined;
  if(composite&&(![' ','\n','，',' / ','；'].includes(separator)||field.options?.length||['select-one','select-multiple','radio','checkbox'].includes(field.type)))continue;
  if(composite){
   const rowPrefixes=new Set(sourcePaths.map(path=>path.split('.').slice(0,-1).join('.')));
   if(rowPrefixes.size!==1)continue;
  }
  const metadata=metadataCandidates(field,factList,assignments);
  if(metadata!==null&&sourceFacts.some(item=>!metadata.some(candidate=>candidate.path===item.path)))continue;
  let value=composite?sourceFacts.map(item=>item.value).join(separator):fact.value;
  if(field.datePart){
   if(composite||!['year','month'].includes(field.datePart)||!/(?:^|\.)(start_date|end_date|birth_date|date)$/.test(fact.path))continue;
   value=dateComponentValue(value,field.datePart);
   if(value===null)continue;
  }
  if(fact.path==='extras'&&normalizedLabel(field.label)!=='补充说明')continue;
  const options=Array.isArray(field.options)?field.options:[],nativeSelect=['select-one','select-multiple'].includes(field.type);
  if(nativeSelect&&!options.length)continue;
  if(options.length){
   const option=options.find(item=>String(item.value)===String(mapping.optionValue));
   if(!option||!optionMatchesFact(option,field.datePart?{...fact,value}:fact))continue;
   value=option.value;
  }
  seen.add(mapping.fieldId);
  items.push({fieldId:mapping.fieldId,sourcePath:fact.path,...(composite?{sourcePaths,separator}:{}),label:field.label,sourceLabel:composite?sourceFacts.map(item=>item.label).join(separator):fact.label,value,displayValue:field.options?.find(option=>option.value===value)?.label||displayValue(value)});
 }
 return items;
}

function dateComponentValue(value,part){
 const match=String(value).trim().match(/^((?:19|20)\d{2})(?:(?:[-/.]|年)(0?[1-9]|1[0-2])(?:(?:[-/.]|月)(0?[1-9]|[12]\d|3[01])日?)?月?)?年?$/);
 if(!match)return null;
 return part==='year'?match[1]:match[2]?String(Number(match[2])):null;
}

const manualAliases={
 'personal.name':['姓名','name','fullname'],'personal.email':['邮箱','电子邮件','email'],
 'personal.phone':['手机','联系电话','电话','phone','mobile'],
 'education.school':['学校','学校名称','院校','院校名称','毕业学校','school','university'],
 'education.major':['专业','专业名称','major'],'education.degree':['学历','学历层次','教育程度','degree'],
 'education.major_category':['专业类别','专业大类','学科门类','所属专业类','major category'],
 'education.is_highest_degree':['是否最高学历','最高学历标识','是否最高教育经历','highest education'],
 'education.department':['学院','学院名称','院系','院系名称','department'],'education.advisor_name':['导师','导师姓名','advisor'],
 'education.research_focus':['研究方向','领域方向','研究领域','research focus'],
 'education.start_date':['入学时间','入学日期','开始时间','开始日期','起始时间'],
 'education.end_date':['毕业时间','毕业日期','结束时间','结束日期'],
 'education.date_range':['起止时间','起止日期','学习时间','就读时间'],
 'skills.technical':['技术技能','技能','skills'],
 'personal.self_introduction':['个人介绍','自我介绍','自我评价','自我描述','summary'],
 'job_intention.target_position':['目标岗位','意向岗位','role'],
 'job_intention.preferred_city':['期望城市','意向城市','期望工作地点','意向工作地点'],
 'personal.personal_workspace_url':['个人网站','个人主页','作品链接','website']
};
Object.assign(manualAliases,{
 'cadre_experiences.organization':['活动名称','组织名称','社团名称'],
 'cadre_experiences.position':['担任职务','校园职务'],
 'cadre_experiences.work_content':['经历描述','校园经历描述'],
 'business.first_degree':['第一学历','初始学历'],
 'business.first_degree_school':['第一学历院校','第一学历学校'],
 'business.first_degree_major':['第一学历专业'],
 'business.first_degree_graduation_time':['第一学历毕业时间'],
 'business.has_internships':['是否有实习经历','有无实习经历'],
 'business.has_work_experience':['是否有工作经历','有无工作经历'],
 'business.has_projects':['是否有项目经历','有无项目经历'],
 'business.has_awards':['是否有获奖经历','是否有获奖记录'],
 'business.has_campus_experience':['是否有校园经历','是否有校园实践经历'],
 'business.has_patents':['是否有专利'],
 'business.has_publications':['是否有论文发表'],
 'education.is_first_education':['是否第一学历','第一学历标记'],
 'education.is_highest_academic_degree':['是否最高学位','是否最高学位教育'],
 'business.has_work_or_internship_experience':['是否有工作或实习经历','是否有职业经历','有无工作/实习经历'],
 'business.earliest_work_or_internship_date':['首次参加工作时间','最早工作时间','最早职业经历开始时间']
});
for(const sectionKey of ['internships','projects','cadre_experiences','work_experience','social_practices','training']){
 manualAliases[`${sectionKey}.start_date`]=['开始时间','开始日期','起始时间','起始日期'];
 manualAliases[`${sectionKey}.end_date`]=['结束时间','结束日期','截止时间','截止日期'];
 manualAliases[`${sectionKey}.date_range`]=['起止时间','起止日期','时间范围'];
}
const schemaAliases={};
for(const section of SECTIONS)for(const field of section.fields)schemaAliases[`${section.key}.${field.key}`]=[field.label.toLowerCase()];
const aliases={...schemaAliases,...Object.fromEntries(Object.entries(manualAliases).map(([key,values])=>[key,[...(schemaAliases[key]||[]),...values.map(value=>value.toLowerCase())]]))};
const normalizedLabel=value=>String(value||'').toLowerCase().replace(/[\s*：:（）()]/g,'').replace(/^(请填写|请输入|请选择|请录入|请补充|请注明|填写|输入|选择)/,'');
const sectionNames={
 personal:['个人信息','基本信息','基础信息','自我描述','自我评价','其他关键信息'],job_intention:['求职意向','求职偏好'],education:['教育背景','教育经历'],
 internships:['实习经历','实习经验'],projects:['项目经历','项目经验'],cadre_experiences:['校园经历','学生工作'],
 work_experience:['工作经历','工作经验'],social_practices:['社会实践'],skills:['技能专长','技能'],
 certificate:['证书','证书信息'],language_skills:['外语能力','语言能力'],family_relations:['家庭情况','家庭成员'],
 awards:['获奖经历','荣誉奖励'],patents:['专利信息','专利'],publications:['论文发表','论文'],training:['培训经历','培训','training_experiences']
};
sectionNames.work_and_internship_experience=['工作及实习经历','工作/实习经历','职业经历'];
const sectionByName=new Map(SECTIONS.flatMap(section=>[
 [normalizedLabel(section.key),section.key],[normalizedLabel(section.title),section.key],
 ...(sectionNames[section.key]||[]).map(name=>[normalizedLabel(name),section.key])
]));
for(const name of ['work_and_internship_experience',...sectionNames.work_and_internship_experience])sectionByName.set(normalizedLabel(name),'work_and_internship_experience');

function sectionKeyOf(value){
 const normalized=normalizedLabel(value);
 if(!normalized)return undefined;
 if(sectionByName.has(normalized))return sectionByName.get(normalized);
 const matches=[...sectionByName].filter(([name])=>name.length>=3&&normalized.includes(name)).map(([,key])=>key);
 return matches.length&&matches.every(key=>key===matches[0])?matches[0]:undefined;
}
const unifiedExperienceSections=new Set(['work_experience','internships']);
function sourceSectionAllowed(sectionKey,path){return sectionKey==='work_and_internship_experience'?unifiedExperienceSections.has(path.split('.')[0]):!sectionKey||path.split('.')[0]===sectionKey||(sectionKey==='personal'&&path.startsWith('business.'));}
function optionComparable(value,sourcePath){
 const labelled=normalizedLabel(value);
 if(sourcePath.endsWith('.major_category')){
  const parts=labelled.split(/[、,，/\\>＞-]+/).map(part=>part.replace(/相关类$/,'类')).filter(part=>part&&!/^(?:(?:专业学位|学术学位)?(?:博士|硕士)|(?:研究生|本科|专科|大专|高职)(?:普通教育|成人教育|网络教育|自考)?)$/.test(part));
  return parts.length===2?parts.join('|'):'';
 }
 const normalized=labelled.replace(/[、,，/\\-]/g,'');
 if(/(^|\.)(is_|has_|accepts_)/.test(sourcePath)||sourcePath.endsWith('.is_highest_degree')){
  if(['true','是','yes','1'].includes(normalized))return 'true';
  if(['false','否','no','0'].includes(normalized))return 'false';
 }
 if(!/(^|\.)(degree|highest_degree)$/.test(sourcePath))return normalized;
 if(/博士/.test(normalized))return 'doctor';
 if(/硕士/.test(normalized))return 'master';
 if(/本科|学士/.test(normalized))return 'bachelor';
 if(/专科|大专|高职/.test(normalized))return 'college';
 return normalized;
}
function optionMatchesFact(option,fact){
 const target=optionComparable(fact.value,fact.path);
 if(fact.path.endsWith('.major_category')&&!target)return false;
 return [option.value,option.label].some(value=>optionComparable(value,fact.path)===target);
}
const metadataFieldAliases={certificate:{certificate_id:'number',certicate_department:'issuer',certicate_score:'score',certicate_validdate:'valid_until',certicate_description:'description'},training:{trainingName:'name',trainingInstitution:'organization',startDate:'start_date',endDate:'end_date',trainingDate:'date_range',trainingOutcome:'outcome',trainingContent:'description'},personal:{has_project_experience:'has_projects',has_internship_experience:'has_internships',has_internship_or_work_experience:'has_work_or_internship_experience',has_award_record:'has_awards',has_campus_practice_experience:'has_campus_experience',has_patent:'has_patents',has_publication:'has_publications'},education:{highest_degree:'is_highest_degree',is_highest:'is_highest_degree',is_highest_education:'is_highest_degree'},projects:{project_name:'name'}};
const virtualFieldKeys={education:new Set(['is_highest_degree','is_first_education','is_highest_academic_degree']),personal:new Set(['has_projects','has_internships','has_work_experience','has_work_or_internship_experience','has_awards','has_campus_experience','has_patents','has_publications','first_degree','first_degree_school','first_degree_major','first_degree_graduation_time'])};
const personalIntentCityLabels=new Set(['期望城市','意向城市','期望工作地点','意向工作地点'].map(normalizedLabel));
function matchedIdentityIndex(recordLabel,facts,sectionKey){
 const recordText=normalizedLabel(recordLabel);
 if(!recordText)return null;
 const rows=new Map();
 for(const fact of facts){
  const parts=fact.path.split('.');
  if(parts[0]!==sectionKey||!/^\d+$/.test(parts[1])||!fact.recordLabel)continue;
  rows.set(Number(parts[1]),normalizedLabel(fact.recordLabel));
 }
 const exact=[...rows].filter(([,anchor])=>recordText===anchor).map(([index])=>index);
 if(exact.length===1)return exact[0];
 const contained=[...rows].filter(([,anchor])=>anchor.length>=2&&(recordText.includes(anchor)||anchor.includes(recordText))).map(([index])=>index);
 return contained.length===1?contained[0]:-1;
}
function genericRecordLabel(value,section){
 let label=normalizedLabel(value);
 if(!label)return true;
 label=label.replace(/\d+|第|条|记录|新增|未填写|待填写|空白/g,'');
 const names=[section.key,section.title,...(sectionNames[section.key]||[])].map(normalizedLabel);
 return !label||names.some(name=>label===name);
}
function recordAssignments(fields,facts){
 const assignments=new Map();
 for(const section of SECTIONS.filter(item=>item.repeatable)){
  const groups=new Map();
  for(const field of fields){
   const rawKey=String(field.fieldKey||''),parts=rawKey.split('.').filter(Boolean);
   const fieldSection=(parts.length>1?sectionKeyOf(parts[0]):undefined)||sectionKeyOf(field.section);
   const groupIndex=Number(field.groupIndex);
   if(fieldSection!==section.key||!Number.isInteger(groupIndex)||groupIndex<0)continue;
   const key=`${field.documentId || `frame-${field.frameId||0}`}:${groupIndex}`;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(field);
  }
  const sourceRows=[...new Set(facts.map(fact=>fact.path.split('.')).filter(parts=>parts[0]===section.key&&/^\d+$/.test(parts[1])).map(parts=>Number(parts[1])))].sort((a,b)=>a-b);
  const decided=new Map(),used=new Set();
  for(const [groupIndex,groupFields] of groups){
   const labels=[...new Set(groupFields.map(field=>field.recordLabel).filter(label=>!genericRecordLabel(label,section)))];
   const matches=[...new Set(labels.map(label=>matchedIdentityIndex(label,facts,section.key)).filter(index=>index!==null))];
   const valid=matches.length===1&&matches[0]>=0?matches[0]:-1;
   decided.set(groupIndex,labels.length?valid:null);
  }
  const collisions=new Set();
  for(const [groupIndex,index] of decided){
   if(index===null||index<0)continue;
   if(used.has(index))collisions.add(index);else used.add(index);
  }
  if(collisions.size)for(const [groupIndex,index] of decided)if(collisions.has(index))decided.set(groupIndex,-1);
  const remaining=sourceRows.filter(index=>!used.has(index)&&!collisions.has(index));
  const hasExistingRecords=[...decided.values()].some(index=>index!==null);
  const frameScopes=new Set([...groups.values()].map(group=>group[0].documentId || `frame-${group[0].frameId||0}`));
  const orderedGroups=[...groups.keys()].sort((a,b)=>Number(groups.get(a)[0].frameId||0)-Number(groups.get(b)[0].frameId||0)||Number(groups.get(a)[0].groupIndex)-Number(groups.get(b)[0].groupIndex));
  for(const groupKey of orderedGroups){
   if(decided.get(groupKey)!==null)continue;
   const localIndex=Number(groups.get(groupKey)[0].groupIndex);
   // Blank records split across documents have no trustworthy shared ordering.
   decided.set(groupKey,frameScopes.size>1?-1:hasExistingRecords?(remaining.length?remaining.shift():-1):(sourceRows.includes(localIndex)?localIndex:-1));
  }
  for(const [groupIndex,groupFields] of groups)for(const field of groupFields)assignments.set(field.id,decided.get(groupIndex));
 }
 return assignments;
}
function metadataCandidates(field,facts,assignments){
 const rawKey=String(field.fieldKey||'');
 const keyParts=rawKey.split('.').filter(Boolean);
 const keySection=keyParts.length>1?sectionKeyOf(keyParts[0]):undefined;
 const declaredSection=sectionKeyOf(field.section);
 if(keySection&&declaredSection&&keySection!==declaredSection)return [];
 const sectionKey=keySection||declaredSection;
 const rawFieldKey=keyParts.at(-1)||undefined;
 const fieldKey=sectionKey&&rawFieldKey?(metadataFieldAliases[sectionKey]?.[rawFieldKey]||rawFieldKey):rawFieldKey;
 if(declaredSection==='personal'&&!keySection&&!rawFieldKey&&personalIntentCityLabels.has(normalizedLabel(field.label))){
  return facts.filter(fact=>fact.path==='job_intention.preferred_city');
 }
 if(!sectionKey&&!fieldKey)return null;
 const schemaSection=sectionKey&&SECTIONS.find(section=>section.key===sectionKey);
 const unifiedField=sectionKey==='work_and_internship_experience'&&['company','company_size','is_overseas_experience','department','position','start_date','end_date','date_range','description','industry','employment_nature','salary_year','reference_name','reference_contact','reference_title','departure_reason'].includes(fieldKey);
 if(sectionKey&&fieldKey&&!schemaSection?.fields.some(item=>item.key===fieldKey)&&!virtualFieldKeys[sectionKey]?.has(fieldKey)&&!unifiedField)return [];
 let candidates=facts.filter(fact=>{
  const parts=fact.path.split('.');
  return sourceSectionAllowed(sectionKey,fact.path)&&(!fieldKey||parts.at(-1)===fieldKey);
 });
 const assignedIndex=assignments?.has(field.id)?assignments.get(field.id):null;
 if(assignedIndex!==null){
  if(assignedIndex<0)return [];
  candidates=candidates.filter(fact=>Number(fact.path.split('.')[1])===assignedIndex);
  return candidates;
 }
 if(sectionKey==='work_and_internship_experience'&&field.recordLabel){
  const recordText=normalizedLabel(field.recordLabel);
  const identityMatches=candidates.filter(fact=>fact.recordLabel&&normalizedLabel(fact.recordLabel)===recordText);
  const prefixes=new Set(identityMatches.map(fact=>fact.path.split('.').slice(0,2).join('.')));
  if(prefixes.size!==1)return [];
  const prefix=[...prefixes][0];
  return candidates.filter(fact=>fact.path.startsWith(`${prefix}.`));
 }
 if(sectionKey==='work_and_internship_experience')return [];
 const identifiedIndex=schemaSection?.repeatable?matchedIdentityIndex(field.recordLabel,facts,sectionKey):null;
 if(identifiedIndex!==null){
  if(identifiedIndex<0)return [];
  candidates=candidates.filter(fact=>Number(fact.path.split('.')[1])===identifiedIndex);
  return candidates;
 }
 const groupIndex=Number(field.groupIndex);
 if(field.groupIndex!==undefined&&field.groupIndex!==null&&schemaSection?.repeatable&&Number.isInteger(groupIndex)&&groupIndex>=0){
  candidates=candidates.filter(fact=>Number(fact.path.split('.')[1])===groupIndex);
 }
 return candidates;
}
export function localPlan(fields,resume){
 const facts=flattenResume(resume),assignments=recordAssignments(fields,facts),mappings=[];
 for(const field of fields){
  const labels=[field.label,field.placeholder,field.helpText].map(normalizedLabel).filter(Boolean),metadata=metadataCandidates(field,facts,assignments);
  const labelCandidates=facts.filter(fact=>{const parts=fact.path.split('.'),sourceKey=`${parts[0]}.${parts.at(-1)}`;return (aliases[sourceKey]||[]).some(alias=>labels.includes(normalizedLabel(alias)));});
  let candidates=metadata===null?labelCandidates:metadata.filter(fact=>{
   if(field.fieldKey)return true;
   return labelCandidates.some(candidate=>candidate.path===fact.path);
  });
  if(candidates.length!==1)continue;
  const fact=candidates[0];let optionValue;
  const options=Array.isArray(field.options)?field.options:[],nativeSelect=['select-one','select-multiple'].includes(field.type);
  if(nativeSelect&&!options.length)continue;
  if(options.length){
   const projected=field.datePart?dateComponentValue(fact.value,field.datePart):fact.value;
   if(projected===null)continue;
   const option=options.find(item=>optionMatchesFact(item,field.datePart?{...fact,value:projected}:fact));if(!option)continue;optionValue=option.value;
  }
  mappings.push({fieldId:field.id,sourcePath:fact.path,optionValue});
 }
 return resolvePlan({mappings},fields,resume);
}
