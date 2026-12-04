(function installPersonalResumeFloatingPanel() {
  "use strict";

  const INSTALL_KEY = "__personalResumeFloatingPanelInstalled__";
  const API_KEY = "__personalResumeFloatingPanel";
  if (globalThis[INSTALL_KEY]) {
    globalThis[API_KEY]?.reopen?.();
    return;
  }
  globalThis[INSTALL_KEY] = true;

  const HOST_ID = "personal-resume-floating-host";
  const existing = document.getElementById(HOST_ID);
  if (existing) existing.remove();

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.dataset.personalResumeUi = "true";
  host.setAttribute("aria-label", "简历闪填助手");
  const shadow = host.attachShadow({ mode: "closed" });
  (document.documentElement || document.body).append(host);

  shadow.innerHTML = `
    <style>
      :host{all:initial;color-scheme:light;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
      *{box-sizing:border-box;letter-spacing:0}
      button,select,input{font:inherit}
      button{cursor:pointer}
      .launcher{position:fixed;right:24px;bottom:24px;width:62px;height:62px;border:2px solid #76adff;border-radius:50%;background:linear-gradient(145deg,#2688ff,#545ee8);color:#fff;box-shadow:0 14px 34px rgba(24,73,150,.34);z-index:2147483647;display:grid;place-items:center;transition:transform .18s ease,box-shadow .18s ease}
      .launcher:hover{transform:translateY(-2px);box-shadow:0 17px 38px rgba(24,73,150,.4)}
      .launcher svg{width:31px;height:31px}
      .panel{position:fixed;right:24px;bottom:98px;width:min(380px,calc(100vw - 24px));max-height:min(680px,calc(100vh - 122px));border:1px solid #d4e2f6;border-radius:14px;background:#fff;color:#13233b;box-shadow:0 22px 58px rgba(30,49,83,.24);overflow:hidden;z-index:2147483646;display:flex;flex-direction:column}
      .panel[hidden],.launcher[hidden],[hidden]{display:none!important}
      .head{min-height:68px;padding:14px 16px;background:linear-gradient(135deg,#4f9bea,#3977da);color:#fff;display:flex;align-items:center;gap:11px}
      .brand{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center;flex:none}
      .brand svg{width:24px;height:24px}.title{min-width:0;flex:1}.title strong{display:block;font-size:17px;line-height:1.25}.title span{display:block;margin-top:3px;font-size:12px;opacity:.86}
      .icon{width:34px;height:34px;border:0;border-radius:7px;background:transparent;color:inherit;display:grid;place-items:center}.icon:hover{background:rgba(255,255,255,.15)}.icon svg{width:20px;height:20px}
      .body{overflow:auto;padding:16px}.resume-row{display:grid;grid-template-columns:1fr auto;gap:8px;margin-bottom:12px}.resume-row select{min-width:0;height:38px;border:1px solid #cbd9ec;border-radius:7px;padding:0 10px;background:#fff;color:#18314f}.secondary{border:1px solid #bfd0e8;border-radius:7px;background:#fff;color:#315275;padding:0 12px;height:38px}.secondary:hover{background:#f4f8fd}
      .actions{display:grid;gap:8px}.action{min-height:50px;border:0;border-radius:8px;background:#1767e8;color:#fff;font-weight:700;font-size:16px;display:flex;align-items:center;justify-content:center;gap:9px}.action:hover{background:#0d5cda}.action.secondary-action{background:#edf5ff;color:#285c92;border:1px solid #bdd8fa}.action.secondary-action:hover{background:#e3f0ff}.action:disabled,.secondary:disabled,.confirm:disabled{cursor:not-allowed;opacity:.55}
      .action svg{width:21px;height:21px}.status{margin:12px 0 0;padding:9px 11px;border-radius:7px;background:#f4f7fb;color:#52647a;font-size:12px;line-height:1.55}.status[data-tone="error"]{background:#fff1f0;color:#a93632}.status[data-tone="success"]{background:#edf9f2;color:#24724a}
      .preview{margin-top:14px;border-top:1px solid #e3eaf3;padding-top:14px}.preview-head{display:flex;align-items:start;gap:8px}.preview-head>div{flex:1}.preview-head strong{display:block;font-size:15px}.preview-head small{display:block;color:#6b7d91;margin-top:3px}.ai{border:0;border-radius:7px;background:#eaf2ff;color:#135dcf;font-weight:700;padding:8px 10px}.ai:hover{background:#dae9ff}
      .privacy{font-size:11px;line-height:1.45;color:#7a6a48;background:#fff9e9;border:1px solid #f4dd9c;border-radius:6px;padding:7px 8px;margin:9px 0}.items{display:grid;gap:6px;max-height:210px;overflow:auto}.item{display:grid;grid-template-columns:auto 1fr;gap:8px;padding:8px;border:1px solid #dce5f0;border-radius:7px;background:#fff}.item:hover{border-color:#afc9e9}.item input{margin-top:3px}.item strong{display:block;font-size:13px;color:#253d59}.item span{display:block;margin-top:2px;color:#627388;font-size:12px;overflow-wrap:anywhere}.empty{padding:16px 8px;text-align:center;color:#77879a;font-size:13px}
      .options{margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px}.toggle{display:flex;align-items:center;gap:6px;font-size:12px;color:#52647a}.confirm{height:38px;border:0;border-radius:7px;background:#1767e8;color:#fff;font-weight:700;padding:0 15px}.confirm:hover{background:#0d5cda}
      .facts{margin-top:14px;border-top:1px solid #e3eaf3;padding-top:14px}.facts-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.facts-head strong{font-size:15px}.facts-list{display:grid;gap:6px;max-height:250px;overflow:auto}.fact{padding:8px;border:1px solid #dce5f0;border-radius:7px}.fact-label{font-size:12px;color:#52647a}.fact-value{margin:3px 0 7px;font-size:13px;color:#1a304a;overflow-wrap:anywhere}.fact-actions{display:flex;gap:6px}.fact-actions button{height:28px;border:1px solid #c9d7e8;border-radius:6px;background:#fff;color:#315275;font-size:12px;padding:0 9px}.fact-actions button:last-child{color:#135dcf;border-color:#b9d3f6;background:#f2f7ff}
      .control-help{margin:9px 2px 0;color:#6b7d91;font-size:11px;line-height:1.45}
      .issues{margin:9px 0 0;padding:9px 11px;border-radius:7px;background:#fff7ed;color:#8a4518;font-size:12px;line-height:1.5}.issues ul{margin:5px 0 0;padding-left:18px}.issues li+li{margin-top:4px}
      .picker{position:fixed;inset:auto 18px 18px;z-index:2147483647;margin:auto;max-width:520px;padding:11px 14px;border-radius:8px;background:#172a44;color:#fff;box-shadow:0 10px 28px rgba(0,0,0,.28);font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif;text-align:center;pointer-events:none}
      @media(max-width:520px){.panel{right:12px;bottom:86px;width:calc(100vw - 24px);max-height:calc(100vh - 106px)}.launcher{right:16px;bottom:16px;width:56px;height:56px}}
      @media(prefers-reduced-motion:reduce){.launcher{transition:none}}
    </style>
    <button class="launcher" type="button" aria-label="打开简历闪填助手" title="打开简历闪填助手">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/></svg>
    </button>
    <section class="panel" role="dialog" aria-label="简历闪填助手" hidden>
      <header class="head">
        <div class="brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/></svg></div>
        <div class="title"><strong>简历闪填助手</strong><span>本地资料 · 预览后填写</span></div>
        <button class="icon minimize" type="button" aria-label="收起" title="收起"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg></button>
        <button class="icon close" type="button" aria-label="关闭" title="关闭"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </header>
      <div class="body">
        <div class="resume-row"><select class="resume" aria-label="当前简历"></select><button class="secondary edit" type="button">编辑简历</button></div>
        <div class="actions">
          <button class="action scan" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"/></svg>AI 理解并预览</button>
          <button class="action selected" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/></svg>AI 选区匹配</button>
          <button class="secondary local" type="button">仅本地识别（不调用 API）</button>
          <button class="action secondary-action assist" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>辅助填写</button>
          <button class="action secondary-action prepare" type="button">补齐经历条目并重新识别</button>
          <button class="action secondary-action continuous" type="button">连续填写动态字段</button>
          <button class="secondary next-step" type="button">下一步（不提交）</button>
          <label class="toggle"><input class="continuous-all" type="checkbox">新出现的字段允许使用本简历其他资料</label>
          <p class="control-help">默认只使用本次勾选资料；勾选上方选项后可匹配整份简历。连续处理最多 5 轮 / 60 秒，保护已有值。下一步需单独点击。</p>
          <button class="secondary attachments" type="button">管理本地附件</button>
          <button class="secondary stop" type="button" hidden>停止当前操作</button>
        </div>
        <p class="control-help api-detail">AI 匹配会发送字段说明、经历上下文及所选简历资料至配置的 API；请先检查预览。</p>
        <label class="toggle"><input class="browser-control" type="checkbox">DOM 失败后使用浏览器输入控制</label>
        <p class="control-help control-state">可在扩展图标的“浏览器控制与视觉兜底”中启用；扩展安装时声明调试权限。</p>
        <label class="toggle"><input class="vision-fallback" type="checkbox" disabled>视觉兜底：失败时发送当前页面截图至 API</label>
        <p class="control-help">视觉模型只在当前字段及其菜单内有限步尝试；仍失败时会说明原因。</p>
        <p class="control-help frame-note" hidden></p>
        <p class="status" role="status" aria-live="polite">正在载入本地简历…</p>
        <section class="issues" aria-label="未完成字段" hidden></section>
        <section class="preview" hidden>
          <div class="preview-head"><div><strong>填写预览</strong><small class="summary"></small></div><button class="ai" type="button">AI 重新匹配</button></div>
          <p class="privacy">点击 AI 后，会把当前表单的字段标签和所选简历资料发送到你配置的自定义 API。</p>
          <div class="items"></div>
          <div class="options"><label class="toggle"><input class="overwrite" type="checkbox">覆盖已有内容</label><button class="confirm" type="button">确认填写</button></div>
        </section>
        <section class="facts" hidden><div class="facts-head"><strong>简历资料</strong><button class="secondary facts-close" type="button">返回</button></div><div class="facts-list"></div></section>
      </div>
    </section>
    <div class="picker" hidden>移动鼠标选择表单区域，单击确认；按 Esc 取消</div>
  `;

  const $ = (selector) => shadow.querySelector(selector);
  const ui = {
    launcher: $(".launcher"), panel: $(".panel"), resume: $(".resume"), edit: $(".edit"),
    scan: $(".scan"), local: $(".local"), control: $(".browser-control"), vision: $(".vision-fallback"), controlState: $(".control-state"), apiDetail: $(".api-detail"), selected: $(".selected"), assist: $(".assist"), prepare: $(".prepare"), continuous: $(".continuous"), fullResume: $(".continuous-all"), nextStep: $(".next-step"), stop: $(".stop"), frameNote: $(".frame-note"), status: $(".status"), issues: $(".issues"),
    preview: $(".preview"), summary: $(".summary"), items: $(".items"), ai: $(".ai"),
    overwrite: $(".overwrite"), confirm: $(".confirm"), facts: $(".facts"),
    factsList: $(".facts-list"), picker: $(".picker"),
  };
  const state = { fields: [], items: [], busy: false, pickCleanup: null, cancelRequested: false, aiConfigured: false, scopedRoot: null, semanticCandidates: false };

  function setStatus(message, tone = "") {
    ui.status.textContent = message;
    ui.status.dataset.tone = tone;
  }

  function setBusy(value) {
    state.busy = value;
    for (const control of [ui.resume, ui.edit, ui.scan, ui.local, ui.selected, ui.assist, ui.prepare, ui.continuous, ui.fullResume, ui.nextStep, ui.ai, ui.confirm]) {
      control.disabled = value;
    }
  }

  async function message(payload) {
    if (!globalThis.chrome?.runtime?.sendMessage) throw new Error("扩展通信不可用，请重新加载页面");
    const result = await chrome.runtime.sendMessage(payload);
    if (!result || result.ok === false) throw new Error(result?.error || "扩展后台没有响应");
    return result;
  }

  function bridge() {
    const api = globalThis.__personalResumeBridge;
    if (!api || typeof api.scan !== "function" || typeof api.apply !== "function") {
      throw new Error("页面填写组件尚未就绪，请刷新页面后重试");
    }
    return api;
  }

  function workflow() {
    const api = globalThis.__personalResumeWorkflow;
    if (!api || typeof api.prepare !== "function") throw new Error("经历条目组件尚未就绪，请刷新页面后重试");
    return api;
  }

  function resumeCollectionCounts(facts) {
    const records = { education: new Set(), internships: new Set(), cadre_experiences: new Set(), work_experience: new Set(), projects: new Set(), certificate: new Set(), language_skills: new Set() };
    const targets = {
      education: "education", internships: "internships", cadre_experiences: "cadre_experiences", work_experience: "work_experience",
      projects: "projects", certificate: "certificate", language_skills: "language_skills",
    };
    for (const fact of Array.isArray(facts) ? facts : []) {
      const value = fact?.value;
      if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) continue;
      const match = String(fact?.path || "").match(/^([a-z_]+)\.(\d+)\./);
      const target = match && targets[match[1]];
      if (target) records[target].add(`${match[1]}.${match[2]}`);
    }
    return Object.fromEntries(Object.entries(records).map(([key, values]) => [key, values.size]));
  }

  async function task(work) {
    if (state.busy) return;
    setBusy(true);
    try { await work(); } catch (error) { setStatus(error?.message || "操作失败", "error"); }
    finally { setBusy(false); }
  }

  function normalizedItems(items) {
    if (!Array.isArray(items)) return [];
    return items.filter((item) => item && typeof item.fieldId === "string" && item.fieldId && item.value !== undefined);
  }

  function fieldIsEmpty(field) {
    const value = field?.value;
    return value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
  }

  function renderIssues(results) {
    ui.issues.replaceChildren();
    const reasonLabels = {
      option_not_found: "未找到匹配选项",
      custom_menu_needs_manual_open: "自定义下拉需要手动打开",
      unsupported_custom_date_panel: "日期面板暂不支持自动操作",
      date_precision_required: "网页要求具体日期，简历只提供了年月，请确认具体日后重试",
      date_present_unavailable: "网页未提供“至今”选项，请确认应填写的结束日期",
      iframe_control_requires_manual: "内嵌页需要浏览器点击，请手动展开控件后重新识别",
      unverified_resume_mapping: "资料映射已失效，请重新识别",
      semantic_choice_mismatch: "AI 选择后的页面回读不一致，请人工确认",
      site_confirmation_required: "网页出现需要确认的提示，已停止后续填写，请先处理提示再重新识别",
      option_disabled: "匹配选项不可用",
      value_mismatch: "页面没有接受填写结果",
      unknown_field: "页面字段已经变化",
      detached_field: "页面已替换此输入框，请重新识别",
      unavailable_field: "字段已隐藏、禁用或不再可编辑",
      ambiguous_field: "存在多个相同字段，无法安全重新定位",
      too_long: "资料超过网页允许的字数，需要精简",
      browser_control_disabled: "尚未启用浏览器输入控制",
      debugger_permission_required: "尚未授权浏览器输入控制",
      debugger_unavailable: "浏览器调试连接不可用，可能被其他工具占用",
      debugger_busy: "浏览器已由其他调试工具控制",
      unsafe_target: "无法确认操作目标属于当前字段",
      unsafe_action: "该操作超出当前字段的安全范围",
      outside_control_bounds: "控件位置发生变化或被其他内容遮挡，已停止此次点击",
      invalid_candidate: "下拉选项已失效或不可点击",
      target_unstable: "页面控件仍在移动，请待页面稳定后重试",
      date_navigation_timeout: "日期面板切换年月后没有及时更新",
      vision_unavailable: "配置的模型未能完成图片识别",
      control_step_limit: "已达到自动尝试次数上限",
      control_cancelled: "操作已停止",
      control_verification_failed: "浏览器操作后，页面读回与资料不一致",
      browser_control_failed: "浏览器输入执行失败",
      unsupported_control: "该控件暂不支持浏览器输入",
      target_out_of_view: "目标未能滚动到可操作位置",
      control_busy: "当前页面已有正在进行的填写",
    };
    const manualReasons = new Set(["option_not_found", "custom_menu_needs_manual_open", "unsupported_custom_date_panel"]);
    const fields = new Map(state.fields.map((field) => [field.id, field]));
    const unresolved = (Array.isArray(results) ? results : []).filter((entry) =>
      entry && entry.status !== "applied" && entry.reason !== "non_empty" && entry.reason !== "cancelled"
    );
    if (!unresolved.length) { ui.issues.hidden = true; return 0; }
    const heading = document.createElement("strong");
    heading.textContent = `有 ${unresolved.length} 个字段需要手动处理`;
    const list = document.createElement("ul");
    const pending = unresolved.slice(0, 10);
    for (const entry of pending) {
      const item = document.createElement("li");
      const label = fields.get(entry.fieldId)?.label || "未命名字段";
      const categoryReason = /^cascader_(?:option|level)_/.test(entry.reason || "") ? "网页目录缺少可唯一匹配的专业或地区层级" : "";
      const reason = reasonLabels[entry.reason] || categoryReason || (/[\u4e00-\u9fff]/.test(entry.reason || "") ? String(entry.reason).slice(0, 180) : "页面未完成自动填写");
      const next = ["date_precision_required", "date_present_unavailable"].includes(entry.reason)
        ? "请在资料中补充具体日期，或直接在网页确认选择"
        : manualReasons.has(entry.reason)
        ? "手动打开下拉或日期后重试；仍失败可辅助填写复制资料自行选择"
        : "请重新识别后重试；仍失败可用辅助填写复制资料手动完成";
      item.textContent = `${label}：${reason}。${next}`;
      list.append(item);
    }
    ui.issues.append(heading, list);
    if (unresolved.length > pending.length) {
      const more = document.createElement("div");
      more.textContent = `另有 ${unresolved.length - pending.length} 项未显示`;
      ui.issues.append(more);
    }
    ui.issues.hidden = false;
    return unresolved.length;
  }

  function renderItems() {
    ui.items.replaceChildren();
    ui.summary.textContent = `${state.items.length} / ${state.fields.length} 项可填写`;
    state.items.forEach((item, index) => {
      const row = document.createElement("label");
      row.className = "item";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = true;
      input.dataset.index = String(index);
      const copy = document.createElement("span");
      const title = document.createElement("strong");
      const field = state.fields.find((field) => field.id === item.fieldId);
      const context = field?.recordLabel || field?.section;
      title.textContent = `${context ? `${context} · ` : ""}${item.label || field?.label || "未命名字段"}`;
      const value = document.createElement("span");
      value.textContent = item.displayValue ?? String(item.value ?? "");
      copy.append(title, value);
      row.append(input, copy);
      ui.items.append(row);
    });
    if (!state.items.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "暂无确定匹配。可补充简历资料，或明确点击 AI 重新匹配。";
      ui.items.append(empty);
    }
    ui.preview.hidden = false;
    ui.facts.hidden = true;
  }

  function matchingDiagnosis(result) {
    const diagnosis = result.diagnostics;
    if (!diagnosis) return '';
    const reasons = {
      invalid_mapping:'映射格式无效',unknown_field:'字段不存在',duplicate_field:'字段重复',
      invalid_source_paths:'来源格式无效',unknown_source_path:'来源不存在',
      validation_rejected:'记录、分区或选项校验未通过',local_field_conflict:'字段已由本地匹配',
    };
    const detail = Object.entries(reasons).filter(([code]) => Number.isInteger(diagnosis.rejectionReasons?.[code]) && diagnosis.rejectionReasons[code] > 0)
      .map(([code,label]) => `${label} ${diagnosis.rejectionReasons[code]} 项`).join('；');
    return `本地 ${diagnosis.localMatchedCount} 项；模型返回 ${diagnosis.rawMappingCount} 项，补充保留 ${diagnosis.acceptedSupplementalCount} 项，过滤 ${diagnosis.rejectedMappingCount} 项${diagnosis.responseStatus === 'missing_mappings' ? '（响应缺少 mappings 数组）' : ''}。${detail ? `过滤原因：${detail}。` : ''}`;
  }

  async function scan(root, options = {}) {
    await refreshProfiles(true);
    const previousItems = state.items;
    state.scopedRoot = root || null;
    state.semanticCandidates = options.useAI === true && state.aiConfigured;
    const result = root ? await bridge().scan(root) : await message({type:"PAGE_SCAN"});
    ui.frameNote.hidden = !result.warnings?.length;
    ui.frameNote.textContent = result.warnings?.length ? "部分内嵌页面或富文本组件未能访问，可能未包含在预览内；可在对应页面单独打开助手。" : "";
    const scannedFields = Array.isArray(result?.fields) ? result.fields : [];
    if (scannedFields.length > 250) throw new Error("识别到的字段超过 250 个，请使用选区填写缩小范围");
    if (!scannedFields.length) throw new Error("所选区域没有发现可填写字段");
    const fields = options.remainingOnly ? scannedFields.filter(fieldIsEmpty) : scannedFields;
    state.fields = fields;
    const matched = await message({ type: "LOCAL_MATCH", fields, resumeId: ui.resume.value });
    const localItems = normalizedItems(matched.items);
    const remainingIds = new Set(fields.map((field) => field.id));
    const retained = options.preservePlan ? previousItems.filter((item) => remainingIds.has(item.fieldId)) : [];
    state.items = [...retained, ...localItems.filter((item) => !retained.some((prior) => prior.fieldId === item.fieldId))];
    if (!options.preserveIssues) renderIssues([]);
    renderItems();
    setStatus(`识别到 ${fields.length} 个字段，本地匹配 ${state.items.length} 项。请检查后确认填写。`);
    if (options.useAI) {
      if (!state.aiConfigured) {
        setStatus(`识别到 ${fields.length} 个字段，本地匹配 ${state.items.length} 项。尚未配置模型，请在工作台设置 API 后重试 AI。`);
      } else {
        setStatus(`正在用 AI 理解 ${fields.length} 个字段及其经历上下文…`);
        try {
          const result = await message({ type: "MATCH", fields, resumeId: ui.resume.value });
          state.items = normalizedItems(result.items);
          renderItems();
          setStatus(`AI 匹配 ${state.items.length} / ${fields.length} 项。${matchingDiagnosis(result)}请核对每项内容及所属经历后确认填写。`);
        } catch (error) {
          setStatus(`AI 匹配未完成：${error.message}。已保留 ${state.items.length} 项本地匹配，可检查后填写或重试 AI。`, "error");
        }
      }
    }
    return { fields: state.fields, items: state.items };
  }

  async function copyText(value) {
    const text = String(value ?? "");
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    shadow.append(area);
    area.select();
    const copied = document.execCommand?.("copy");
    area.remove();
    if (!copied) throw new Error("复制失败，请手动选择资料");
  }

  async function apply(items) {
    if (!items.length) throw new Error("请至少选择一项再填写");
    state.cancelRequested = false;
    ui.stop.hidden = false;
    let result;
    try {
      const options = {resumeId: ui.resume.value, browserControl: ui.control.checked, visionFallback: ui.control.checked && ui.vision.checked, semanticCandidates: state.semanticCandidates};
      result = state.scopedRoot
        ? await bridge().apply(items, ui.overwrite.checked, options)
        : await message({type:"PAGE_APPLY",resumeId:ui.resume.value,items,overwrite:ui.overwrite.checked,options});
    } finally {
      ui.stop.hidden = true;
    }
    const results = Array.isArray(result) ? result : result?.results;
    const cancelled = state.cancelRequested || (results || []).some((entry) => entry?.reason === "cancelled");
    renderIssues(results || []);
    const counts = {};
    for (const entry of results || []) {
      const key = entry.reason === "non_empty" ? "protected" : entry.status;
      counts[key] = (counts[key] || 0) + 1;
    }
    const labels = { applied: "成功", skipped: "跳过", failed: "失败", protected: "保护已有值" };
    const detail = Object.entries(counts).map(([key, count]) => `${labels[key] || key} ${count} 项`).join("，");
    if (cancelled) {
      setStatus("已停止当前操作。已经完成的填写会保留，其余项目未继续写入。", "error");
    } else {
      setStatus(`填写结果：${detail || "没有返回结果"}。请在页面复核，助手不会自动提交。`, (counts.failed || counts.skipped) ? "error" : "success");
    }
    return { results: results || [], cancelled };
  }

  function stopPicking() {
    if (state.pickCleanup) state.pickCleanup();
    state.pickCleanup = null;
    ui.picker.hidden = true;
  }

  function pickRegion() {
    stopPicking();
    ui.panel.hidden = true;
    ui.launcher.hidden = true;
    ui.picker.hidden = false;
    let highlighted = null;
    let previousOutline = "";
    let previousOffset = "";
    const clear = () => {
      if (!highlighted) return;
      highlighted.style.outline = previousOutline;
      highlighted.style.outlineOffset = previousOffset;
      highlighted = null;
    };
    const move = (event) => {
      const target = event.target;
      if (!(target instanceof Element) || target === host || host.contains(target)) return;
      if (target === highlighted) return;
      clear();
      highlighted = target;
      previousOutline = target.style.outline;
      previousOffset = target.style.outlineOffset;
      target.style.outline = "3px solid #2688ff";
      target.style.outlineOffset = "2px";
    };
    const finish = () => {
      clear();
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("click", choose, true);
      document.removeEventListener("keydown", key, true);
      ui.picker.hidden = true;
      ui.panel.hidden = false;
      ui.launcher.hidden = true;
    };
    const choose = (event) => {
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const root = event.target;
      finish();
      state.pickCleanup = null;
      task(() => scan(root, { useAI: true }));
    };
    const key = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      finish();
      state.pickCleanup = null;
      setStatus("已取消选区填写");
    };
    state.pickCleanup = finish;
    document.addEventListener("mousemove", move, true);
    document.addEventListener("click", choose, true);
    document.addEventListener("keydown", key, true);
  }

  async function showFacts() {
    const result = await message({ type: "RESUME_FACTS", resumeId: ui.resume.value });
    const facts = Array.isArray(result.facts) ? result.facts : [];
    ui.factsList.replaceChildren();
    for (const fact of facts) {
      const card = document.createElement("div");
      card.className = "fact";
      const label = document.createElement("div");
      label.className = "fact-label";
      label.textContent = fact.label || fact.path || "简历资料";
      const value = document.createElement("div");
      value.className = "fact-value";
      value.textContent = String(fact.value ?? "");
      const actions = document.createElement("div");
      actions.className = "fact-actions";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.textContent = "复制";
      copy.onclick = (event) => {
        if (!event.isTrusted) return;
        task(async () => { await copyText(fact.value); setStatus(`已复制：${label.textContent}`, "success"); });
      };
      const fill = document.createElement("button");
      fill.type = "button";
      fill.textContent = "填入当前字段";
      fill.onclick = (event) => { if (event.isTrusted) pickSingleField(fact); };
      actions.append(copy, fill);
      card.append(label, value, actions);
      ui.factsList.append(card);
    }
    if (!facts.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "当前简历还没有可用资料，请先前往工作台补充。";
      ui.factsList.append(empty);
    }
    ui.preview.hidden = true;
    ui.facts.hidden = false;
    setStatus(`已载入 ${facts.length} 项本地资料。复制不会调用 API。`);
  }

  function pickSingleField(fact) {
    stopPicking();
    ui.panel.hidden = true;
    ui.launcher.hidden = true;
    ui.picker.hidden = false;
    ui.picker.textContent = `请选择要填入“${fact.label || "这项资料"}”的字段；按 Esc 取消`;
    let highlighted = null;
    let previousOutline = "";
    const clear = () => {
      if (!highlighted) return;
      highlighted.style.outline = previousOutline;
      highlighted = null;
    };
    const move = (event) => {
      if (!(event.target instanceof Element) || event.target === host || host.contains(event.target)) return;
      clear(); highlighted = event.target; previousOutline = highlighted.style.outline; highlighted.style.outline = "3px solid #2688ff";
    };
    const finish = () => {
      clear(); document.removeEventListener("mousemove", move, true); document.removeEventListener("click", choose, true); document.removeEventListener("keydown", key, true);
      ui.picker.hidden = true; ui.picker.textContent = "移动鼠标选择表单区域，单击确认；按 Esc 取消"; ui.panel.hidden = false; ui.launcher.hidden = true;
    };
    const choose = (event) => {
      if (!event.isTrusted) return;
      event.preventDefault(); event.stopImmediatePropagation(); const target = event.target; finish(); state.pickCleanup = null;
      task(async () => {
        const result = await bridge().scan(target);
        const fields = Array.isArray(result?.fields) ? result.fields : [];
        if (fields.length !== 1) throw new Error(fields.length ? "请直接点击一个输入框" : "该位置不是可填写字段");
        await apply([{ fieldId: fields[0].id, value: fact.value, sourcePath: fact.path }]);
      });
    };
    const key = (event) => { if (event.key === "Escape") { event.preventDefault(); finish(); state.pickCleanup = null; setStatus("已取消单项填写"); } };
    state.pickCleanup = finish;
    document.addEventListener("mousemove", move, true); document.addEventListener("click", choose, true); document.addEventListener("keydown", key, true);
  }

  ui.launcher.onclick = () => { ui.panel.hidden = false; ui.launcher.hidden = true; return task(() => refreshProfiles(true)); };
  ui.control.onchange = () => { ui.vision.disabled = !ui.control.checked; if (!ui.control.checked) ui.vision.checked = false; };
  $(".minimize").onclick = () => { ui.panel.hidden = true; ui.launcher.hidden = false; };
  $(".close").onclick = () => { stopPicking(); ui.panel.hidden = true; ui.launcher.hidden = false; };
  ui.edit.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => { await message({ type: "OPEN_WORKBENCH" }); setStatus("已打开简历工作台"); });
  };
  $(".attachments").onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => { await message({type:"OPEN_ATTACHMENTS",resumeId:ui.resume.value}); setStatus("已打开本地附件库；给网页选择文件请使用扩展图标的附件功能"); });
  };
  ui.scan.onclick = (event) => { if (event.isTrusted) return task(() => scan(undefined, { useAI: true })); };
  ui.local.onclick = (event) => { if (event.isTrusted) return task(() => scan()); };
  ui.selected.onclick = (event) => { if (event.isTrusted && !state.busy) pickRegion(); };
  ui.assist.onclick = (event) => { if (event.isTrusted) return task(showFacts); };
  ui.prepare.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => {
      state.cancelRequested = false;
      const factsResult = await message({ type: "RESUME_FACTS", resumeId: ui.resume.value });
      const counts = resumeCollectionCounts(factsResult.facts);
      ui.stop.hidden = false;
      setStatus("正在按本地简历条数补齐已确认的经历分区…");
      try {
        const result = await workflow().prepare(counts);
        if(result.status === "requires_dialog" || result.sections?.some(section=>section.status === "requires_dialog")){
          setStatus("新增操作打开了弹窗，已暂停。请先在网页确认，再重新识别。","error");
          return;
        }
        const rescanned = await scan(undefined, { useAI: true });
        const detail = result.remaining ? `，仍缺 ${result.remaining} 条；请手动新增或展开对应分区后重新识别` : "";
        setStatus(`已新增 ${result.added} 条经历并重新识别 ${rescanned.fields.length} 个字段${detail}。请检查预览。`, result.remaining ? "error" : "success");
      } finally {
        ui.stop.hidden = true;
      }
    });
  };
  ui.continuous.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => {
      if (state.scopedRoot) throw new Error("连续填写作用于整页，请先识别整页并核对资料");
      const selected = Array.from(ui.items.querySelectorAll("input:checked")).map(input => state.items[Number(input.dataset.index)]).filter(Boolean);
      if (!state.fields.length || (!selected.length && !ui.fullResume.checked)) throw new Error("请先识别整页并勾选要使用的资料");
      const session = globalThis.__personalResumeSession;
      if (!session?.run) throw new Error("连续填写组件未就绪，请重新打开悬浮助手");
      const approvedSourcePaths = ui.fullResume.checked
        ? (await message({type:"RESUME_FACTS",resumeId:ui.resume.value})).facts.map(fact=>fact.path)
        : [...new Set(selected.flatMap(item => item.sourcePaths || [item.sourcePath]).filter(Boolean))];
      if (!approvedSourcePaths.length) throw new Error("缺少可信资料路径，请重新识别");
      const useAI = state.semanticCandidates;
      const allResults = [];
      const observer = workflow().observe();
      state.cancelRequested = false;
      ui.stop.hidden = false;
      try {
        const result = await session.run({
          scan: async () => {
            const scan = await message({type:"PAGE_SCAN"});
            state.fields = (scan.fields || []).filter(fieldIsEmpty);
            if (state.fields.length > 250) throw new Error("字段超过 250 个，请改用选区填写");
            return state.fields;
          },
          match: async fields => {
            const result = await message({type:useAI ? "MATCH" : "LOCAL_MATCH",fields,resumeId:ui.resume.value});
            return normalizedItems(result.items);
          },
          apply: async items => {
            const result = await message({type:"PAGE_APPLY",resumeId:ui.resume.value,items,overwrite:false,options:{semanticCandidates:useAI,browserControl:ui.control.checked,visionFallback:ui.control.checked && ui.vision.checked}});
            const results = result.results || [];
            allResults.push(...results);
            if (results.some(entry => entry.reason === "site_confirmation_required")) return {status:"site_confirmation_required"};
            return results;
          },
          settle: async () => {
            try { await observer.waitForChanges({timeoutMs:1000,settleMs:180}); }
            catch(error) { if (!/新增或替换字段超时/.test(error.message)) throw error; }
          },
          onProgress: progress => { if(progress.status === "round") setStatus(`连续填写第 ${progress.round} 轮：成功 ${progress.applied} 项，正在检查动态字段…`); },
        }, {approvedSourcePaths,maxRounds:5,timeoutMs:60000});
        renderIssues(allResults);
        await scan(undefined,{remainingOnly:true,preserveIssues:true});
        const applied = allResults.filter(entry => entry.status === "applied").length;
        setStatus(`连续填写已结束：${result.rounds.length} 轮，成功 ${applied} 项。${result.status === "requires_user" ? "网页出现确认提示，请先人工处理。" : "其余字段请检查预览；仅在已选择的资料范围内继续处理。"}`, "success");
      } finally {
        observer.disconnect();
        ui.stop.hidden = true;
        await message({type:"PAGE_CANCEL"}).catch(() => {});
      }
    });
  };
  ui.nextStep.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => {
      const result = await workflow().advanceStep({explicit:true});
      if (result.status !== "clicked") {
        const reasons={validation_errors:"网页提示必填项或格式错误",site_confirmation_required:"网页有待处理的确认弹窗",multiple_forms:"页面有多个表单",no_form:"没有发现明确的表单",ambiguous:"页面有多个下一步按钮",not_found:"没有可用的下一步按钮"};
        setStatus(`未进入下一步：${reasons[result.reason] || "没有唯一、安全的下一步按钮"}。请在网页确认。`,"error");
        return;
      }
      const observer = workflow().observe();
      try { await observer.waitForQuiet({timeoutMs:2000,quietMs:250}); } finally { observer.disconnect(); }
      await scan(undefined,{useAI:false});
      setStatus("已点击下一步并重新识别，请检查新页面预览；不会自动提交。");
    });
  };
  ui.stop.onclick = (event) => {
    if (!event.isTrusted) return;
    let cancelled = false;
    const workflowApi = globalThis.__personalResumeWorkflow;
    const bridgeApi = globalThis.__personalResumeBridge;
    if (typeof workflowApi?.cancel === "function") cancelled = workflowApi.cancel() || cancelled;
    if (typeof bridgeApi?.cancel === "function") cancelled = bridgeApi.cancel() || cancelled;
    if (globalThis.__personalResumeSession?.cancel()) cancelled = true;
    message({ type: "PAGE_CANCEL" }).catch(() => {});
    if (cancelled) {
      state.cancelRequested = true;
      setStatus("正在停止当前操作；已经完成的填写会保留，其余项目将跳过…");
    }
  };
  $(".facts-close").onclick = () => { ui.facts.hidden = true; setStatus("可选择一键填写或选区填写"); };
  ui.ai.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => {
    if (!state.fields.length) throw new Error("请先识别页面字段");
    state.semanticCandidates = true;
    const result = await message({ type: "MATCH", fields: state.fields, resumeId: ui.resume.value });
    state.items = normalizedItems(result.items);
    renderItems();
    setStatus(`AI 匹配 ${state.items.length} 项。${matchingDiagnosis(result)}请逐项检查后确认填写。`);
    });
  };
  ui.confirm.onclick = (event) => {
    if (!event.isTrusted) return;
    return task(async () => {
    const selected = Array.from(ui.items.querySelectorAll("input:checked"))
      .map((input) => state.items[Number(input.dataset.index)])
      .filter(Boolean);
    const result = await apply(selected);
    const rescanned = await scan(state.scopedRoot || undefined, { remainingOnly: true, preserveIssues: true, preservePlan: true });
    if (result.cancelled) {
      setStatus(`已停止当前操作。已经完成的填写会保留；已重新识别，仍有 ${rescanned.fields.length} 个空字段，其中 ${rescanned.items.length} 项已匹配。`, "error");
      return;
    }
    const labels = { applied: "成功", skipped: "跳过", failed: "失败", protected: "保护已有值" };
    const counts = {};
    for (const entry of result?.results || result || []) {
      const key = entry.reason === "non_empty" ? "protected" : entry.status;
      counts[key] = (counts[key] || 0) + 1;
    }
    const detail = Object.entries(counts).map(([key, count]) => `${labels[key] || key} ${count} 项`).join("，");
    const help = counts.skipped || counts.failed ? " 请查看未完成字段的具体原因；可重新匹配或使用辅助填写。" : "";
    setStatus(`填写结果：${detail || "没有返回结果"}。已重新识别，仍有 ${rescanned.fields.length} 个空字段，其中 ${rescanned.items.length} 项已匹配；请在页面复核。${help}`, (counts.failed || counts.skipped) ? "error" : "success");
    });
  };
  ui.resume.onchange = (event) => {
    if (!event.isTrusted) return;
    state.fields = []; state.items = []; ui.preview.hidden = true; ui.facts.hidden = true;
    setStatus("简历已切换，请重新识别当前页面");
  };

  async function refreshProfiles(preserveSelection = true) {
    const result = await message({ type: "PANEL_STATE" });
    const resumes = Array.isArray(result.resumes) ? result.resumes : [];
    const previous = preserveSelection ? ui.resume.value : "";
    ui.resume.replaceChildren();
    for (const resume of resumes) {
      const option = document.createElement("option");
      option.value = resume.id;
      option.textContent = resume.name || "未命名简历";
      ui.resume.append(option);
    }
    ui.resume.value = resumes.some((resume) => resume.id === previous) ? previous : result.activeId || resumes[0]?.id || "";
    if (previous && previous !== ui.resume.value) { state.fields = []; state.items = []; ui.preview.hidden = true; }
    state.aiConfigured = result.aiConfigured === true;
    ui.apiDetail.textContent = `AI 匹配会发送字段说明、经历上下文及所选简历资料至 ${result.apiHost || "配置的 API"}；请先检查预览。`;
    const enabled = result.control?.enabled === true;
    if (ui.control.disabled || !preserveSelection) ui.control.checked = enabled;
    ui.control.disabled = !enabled;
    ui.vision.disabled = !enabled || !ui.control.checked;
    if (!enabled) { ui.control.checked = false; ui.vision.checked = false; }
    ui.controlState.textContent = enabled ? "已启用浏览器输入；仅当前确认填写的字段在 DOM 失败后使用。" : "可在扩展图标的“浏览器控制与视觉兜底”中启用；扩展安装时声明调试权限。";
    if (!resumes.length) throw new Error("尚无简历，请先打开工作台创建简历");
  }

  let suspended = null;
  globalThis[API_KEY] = {
    reopen() {
      stopPicking();
      ui.panel.hidden = false;
      ui.launcher.hidden = true;
      return task(() => refreshProfiles(true));
    },
    suspend() { if (suspended === null) suspended = !ui.panel.hidden; ui.panel.hidden = true; ui.launcher.hidden = true; },
    resume() { if (suspended === null) return; ui.panel.hidden = !suspended; ui.launcher.hidden = suspended; suspended = null; },
  };
  chrome.runtime.onMessage?.addListener?.((payload, sender) => {
    if (sender?.id !== chrome.runtime.id || payload?.type !== "CONTROL_END") return;
    globalThis[API_KEY].resume();
  });
  task(async () => {
    await refreshProfiles(false);
    setStatus("已就绪。AI 理解后先预览，确认后才写入页面。", "success");
  });
})();
