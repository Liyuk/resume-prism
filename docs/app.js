import {
  FULL_RESUME_STARTER,
  QUICK_BULLET_STARTER,
  ROLE_PROFILES,
  STAGE_PROFILES,
  SYNTHETIC_PRESETS,
  analyzeResume,
  applyInlineBulletRevision,
  buildAllBulletProbeTrees,
  buildExternalCalibrationPrompt,
  buildInterviewDefenseCheatsheet,
  buildSanitizedDiagnosticPacket,
  compareRevisions,
  exportRevisedResumeMarkdown,
  extractTextFromPdfBytes,
  getPresetById,
  inspectSingleBullet,
  pickText,
} from './lib/index.js';

const UI = {
  'zh-CN': {
    subtitle:
      '投递前或晋升述职前花 15 分钟在本地做一次红笔稿件体检：把简历拆给 HR 与四类面试官的五束审阅光谱，逐条模拟 L1–L3 拷打并当场改实，导出修订版与防露馅速查表。',
    privacyBadge: '100% 浏览器本地运行 — 零上传',
    noScoreBadge: '不打 0–100 总分 · 不代写',
    modeSelf: '审我自己的 PDF / Markdown 简历',
    modeDemos: '看 4 组案例对照',
    step1Pill: '01 拖入 PDF 或粘贴简历',
    step2Pill: '02 红笔标险 & L1–L3 改实',
    step3Pill: '03 导出与校准闭环',
    tabSpectra: '1. 五束光谱 · 逐条拷打改实 · 导出',
    tabProbes: '2. 分诊 (Keep/Narrow/Cut) + 三层追问 + Compass',
    tabDiff: '3. Before / After 对照实验',
    copyPrompt: '复制外部演练提示词',
    copyBrief: '复制 Defense Brief (MD)',
    copied: '已复制到剪贴板',
    inputHeadingSelf: '第 1 步 · 本地稿件审阅台',
    inputHeadingDemo: '第 1 步 · 案例对照样本台',
    inputPrivacyPill: '零服务器存储',
    dropzoneTitle: '拖入你的 PDF / Markdown 简历（100% 本地浏览器解析），15 秒标出面试官最可能问穿的 3 句话',
    dropzoneSub: '支持 .pdf / .md / .txt / .json (JSON Resume) · 仅在当前浏览器本地解析，原文绝不离开设备',
    pdfParsing: (name, page, total) => `正在本地解析 ${name}（第 ${page}/${total} 页）…`,
    pdfLoaded: (name, pages, bullets) => `✓ 已本地解析 ${name}（${pages} 页 · 提取 ${bullets} 条要点 · 零上传）`,
    textFileLoaded: (name) => `✓ 已本地载入 ${name}（零上传）`,
    pdfNoTextLayer: '未能从该 PDF 提取到可选中文字（可能是纯图片扫描件）。请粘贴纯文本或导出带文字层的 PDF。',
    pdfParseFailed: 'PDF 本地解析失败：请确认文件未加密且未损坏，或直接粘贴简历文本。',
    btnQuickStarter: '单条经历速检 (1–3 条)',
    btnFullStarter: '完整简历模板',
    btnClearInput: '清空粘贴我的简历',
    labelPreset: '对照案例样本（Before / After）',
    labelVariant: '草稿版本对比',
    btnBefore: 'Before（过度包装版）',
    btnAfter: 'After（证据落地版）',
    labelStage: '目标阶段校准（Stage）',
    labelRole: '目标方向（Role）',
    labelNonlinear: '非连续 / 被动转岗经历模式（客观背景 + 1–2 亮点）',
    labelHobby: '圈内爱好跨界模式（商业模式 / 协作 / KPI / 边界四问）',
    labelResume: '简历稿件全文（拖入 PDF 自动按坐标还原排版，或直接编辑 Markdown / resume.json）',
    localHint: '100% 浏览器本地实时解析 · 零上传',
    labelJd: '目标 JD（可选：检验岗位关键字与金融/数据合规门槛）',
    lensesHeading: '五束审阅光谱（HR + 四类面试官）',
    findingsHeading: '第 2 步 · 红笔标险逐条拷打 & 当场改实工作台',
    step2Subtitle:
      '对每条被红笔标出的经历点击“开始模拟拷打 & 当场改实”，按 L1 → L2 → L3 口头过一遍并就地修改；红灯会实时转成森林绿（within-ceiling）。',
    noFindings:
      '当前所有要点均已通过确定性规则检验（0 项风险警报），处于可辩护上限内！你可以直接下载修订版与面试防露馅速查表。',
    drillOpenBtn: '开始模拟拷打 & 当场改实',
    drillCloseBtn: '收起演练',
    drillReviewBtn: '查看已改实条目',
    drillInlineLabel: '当场改实此条经历（输入即实时重跑确定性扫描）',
    drillResolvedBadge: '0 项警报 · 处于可辩护上限内 (KEEP)',
    drillCutBtn: '裁剪删掉此条',
    drillResetBtn: '还原原句',
    drillDoneBtn: '完成收起',
    drillPrevBtn: '← 上一层',
    drillNextBtn: '下一层 →',
    drillExposesLabel: '这一问会拆穿什么：',
    checkNarrow: '我已将职责范围收窄到本人独立承担的那一刀',
    checkCut: '已删掉无法当场自圆其说的空洞/越界声明',
    checkDenominator: '我能说清该指标的原基线、分母与统计窗口',
    exportBarTitle: '导出两条可用产物（100% 本地生成）',
    exportBarDesc: '把当场改实后的 Markdown 与上场前 90 秒三层防露馅速查表直接存到本地。',
    downloadRevised: '下载 revised-resume.md',
    downloadCheatsheet: '下载 interview-defense-cheatsheet.md',
    togglePreviewShow: '预览导出内容',
    togglePreviewHide: '收起预览',
    copyPreview: '复制当前预览',
    triageHeading: '逐条分诊：Keep / Narrow / Cut',
    probesHeading: '三层递进追问树（视频播放器测试）',
    probesRulePill: '取舍留在面试口述 · 不塞满纸面',
    bridgeHeading: 'Interview Compass 能力域对位（A–H 域 & 1–4 证据锚点）',
    bridgeProfileLink: '带岗位与阶段上下文打开 Interview Compass ↗',
    diffHeading: '过度包装（Before） vs 证据落地（After）实测对照',
    step3Heading: '第 3 步 · 下一步行动与校准（Next Steps & Calibration）',
    step3CardPill: '投递 / 晋升前 15 分钟校准闭环',
    step3Why:
      '为什么要先过一遍 Resume Prism 再投简历或进晋升评审？AI 润色和 0–100 评分网站容易把问题推迟到面试现场崩盘；先在这里用 15 分钟核实归属切片、分母基线和 L1–L3 漏洞，再带着真实证据进场。',
    step3Box1Title: '1. 对位 Interview Compass 专题练透证据',
    step3Box1Desc: '按当前目标阶段与风险规则，直达 Domain C（指标与因果）、Domain H（贡献归属与诚信）等练习入口：',
    step3Box1Btn: '打开匹配岗位+阶段的 Compass ↗',
    step3Box2Title: '2. 复制脱敏诊断摘要（用于人类导师 / 1v1 校准）',
    step3Box2Desc: '自动脱敏姓名、邮箱、电话、链接与公司名，保留阶段、上限风险、五光谱姿态与待核验缺口，方便做 1v1 简历/晋升校准：',
    copyPacketBtn: '复制脱敏诊断摘要',
    previewPacketSummary: '查看已脱敏摘要预览',
    step3Box3Title: '3. 订阅 FIELD NOTES 与方法论笔记',
    step3Box3Desc: '阅读方法论原文《简历怎么改》及工程管理/职业校准长期笔记（liyuk.com），建立不靠包装的长期职业竞争力：',
    fieldNotesBtn: '前往 liyuk.com (FIELD NOTES) ↗',
    essayBtn: '阅读原文：《简历怎么改》 ↗',
    footerBoundary:
      '开源边界：本工具不打 0–100 综合分、不下录用结论、不提供一键改写。修改简历只能释放约 20%–30% 真实议价空间。',
    footerEssay: '方法论原文：《简历怎么改》',
    kpi1Label: '综合评分 / 录用结论',
    kpi1Val: '刻意置零（禁用）',
    kpi1Sub: '拒绝黑盒分数，保留五位人类审阅者独立观察',
    kpi2Label: '20%–30% 改写上限状态',
    kpi3Label: '红笔标险与归因扫描',
    kpi4Label: '分诊分布（Keep / Narrow / Cut）',
    postureLabels: {
      grounded: '证据较扎实',
      'needs-calibration': '需边界校准',
      'probe-heavy': '高危易被问穿',
    },
    ceilingLabels: {
      'within-ceiling': '处于可辩护上限内',
      'borderline-overreach': '临界越界风险',
      'exceeds-defensible-depth': '已超出真实防御上限',
    },
    filterAll: '全部',
    jumpDrill: '去第 1 步拷打改实 →',
  },
  en: {
    subtitle:
      'Spend 15 minutes on a local red-pen manuscript audit before applying or entering promo review: refract your draft across 5 reader lenses, drill L1–L3 probes & revise bullets inline, export your revised resume & defense cheat sheet, and bridge to Interview Compass.',
    privacyBadge: '100% local in your browser — zero upload',
    noScoreBadge: 'Zero 0–100 Score · Zero Ghostwriting',
    modeSelf: 'Audit My Own PDF / Markdown Resume',
    modeDemos: '4 Before / After Case Studies',
    step1Pill: '01 Drop PDF or Paste Draft',
    step2Pill: '02 Red-Pen Drill & Revise',
    step3Pill: '03 Export & Calibrate',
    tabSpectra: '1. Five Spectra · Drill & Revise · Export',
    tabProbes: '2. Keep/Narrow/Cut + 3-Tier Probes + Compass',
    tabDiff: '3. Before vs After Diff',
    copyPrompt: 'Copy Oral-Drill Prompt',
    copyBrief: 'Copy Defense Brief (MD)',
    copied: 'Copied!',
    inputHeadingSelf: 'Step 1 · Manuscript Desk Input',
    inputHeadingDemo: 'Step 1 · Case Study Console',
    inputPrivacyPill: 'Zero Server Storage',
    dropzoneTitle: 'Drop your PDF / Markdown resume (100% local browser parsing) — spot the 3 lines interviewers will probe first in 15s',
    dropzoneSub: 'Supports .pdf, .md, .txt, .json (JSON Resume) · Parsed locally in your browser — nothing leaves your device',
    pdfParsing: (name, page, total) => `Parsing ${name} locally (page ${page}/${total})…`,
    pdfLoaded: (name, pages, bullets) => `✓ Parsed ${name} locally (${pages}p · ${bullets} bullets extracted · zero upload)`,
    textFileLoaded: (name) => `✓ Loaded ${name} locally (zero upload)`,
    pdfNoTextLayer: 'No selectable text layer found in this PDF (it may be a scanned/image-only PDF). Paste plain text or export a text-layer PDF.',
    pdfParseFailed: 'Local PDF parsing failed: check that the PDF is valid and unencrypted, or paste your resume text directly.',
    btnQuickStarter: 'Quick 1–3 Bullet Check',
    btnFullStarter: 'Full Resume Template',
    btnClearInput: 'Clear & Paste Mine',
    labelPreset: 'Calibration Case Study (Before / After)',
    labelVariant: 'Draft Variant',
    btnBefore: 'Before (Over-Packaged)',
    btnAfter: 'After (Evidence-Grounded)',
    labelStage: 'Target Career Stage',
    labelRole: 'Target Engineering Role',
    labelNonlinear: 'Non-Linear / Gap History (plain context + 1–2 highlights)',
    labelHobby: 'Hobby-to-Pro Crossover (4 commercial/KPI/boundary checks)',
    labelResume: 'Manuscript Text (drop a PDF for coordinate reconstruction, or edit Markdown / resume.json)',
    localHint: '100% client-side in your browser · Zero upload',
    labelJd: 'Target JD (Optional: keyword baseline & compliance check)',
    lensesHeading: 'Five Reader Spectra (HR + 4 Interviewer Lenses)',
    findingsHeading: 'Step 2 · Red-Pen Bullet Interrogation & Live Rewrite Workbench',
    step2Subtitle:
      'Click "Drill & Revise Bullet" on any red-pen flagged bullet to step through L1 → L2 → L3 probes, check off proof points, and revise inline until red flags turn forest green (within-ceiling).',
    noFindings:
      'All bullets pass deterministic checks (0 risk flags) and sit within the defensible editing ceiling! Export your revised resume and pre-interview defense cheat sheet below.',
    drillOpenBtn: 'Drill & Revise Bullet',
    drillCloseBtn: 'Close Drill',
    drillReviewBtn: 'Review Revised Bullet',
    drillInlineLabel: 'Revise This Bullet Inline (re-scans deterministically on every edit)',
    drillResolvedBadge: '0 Flags · Within Ceiling (KEEP)',
    drillCutBtn: 'Cut This Bullet',
    drillResetBtn: 'Reset Bullet',
    drillDoneBtn: 'Done',
    drillPrevBtn: '← Prev Tier',
    drillNextBtn: 'Next Tier →',
    drillExposesLabel: 'What this probe exposes:',
    checkNarrow: 'I narrowed scope to my exact slice',
    checkCut: 'Cut ungrounded claim',
    checkDenominator: 'I can state the denominator & baseline',
    exportBarTitle: '1-Click Export Artifacts (Generated Locally)',
    exportBarDesc: 'Download your inline-edited Markdown resume and pre-call L1–L3 defense cheat sheet.',
    downloadRevised: 'Download revised-resume.md',
    downloadCheatsheet: 'Download interview-defense-cheatsheet.md',
    togglePreviewShow: 'Preview Exports',
    togglePreviewHide: 'Hide Preview',
    copyPreview: 'Copy Preview',
    triageHeading: 'Bullet Triage: Keep / Narrow / Cut',
    probesHeading: '3-Tier Cascading Probe Trees ("Video Player Test")',
    probesRulePill: 'Keep trade-offs for interviews · Not stuffed on page',
    bridgeHeading: 'Interview Compass Bridge (Domains A–H & 1–4 Evidence Anchors)',
    bridgeProfileLink: 'Open Interview Compass with Role + Stage Context ↗',
    diffHeading: 'Over-Packaged ("Before") vs Evidence-Grounded ("After") Diff',
    step3Heading: 'Step 3 · Next Steps & Calibration',
    step3CardPill: 'Pre-Application / Promo Pre-Flight Loop',
    step3Why:
      'Why run resume-prism before sending applications or entering promo review? Automated 0–100 scorers and AI rewrites defer failure into live Round 1–2 interviews. Spend 15 minutes here locking down personal attribution, metric denominators, and L1–L3 defense before sitting in the room.',
    step3Box1Title: '1. Deep-Link Drills in Interview Compass',
    step3Box1Desc: 'Matched to your stage & flagged rules — train Domain C (Metrics Causality), Domain H (Attribution & Integrity), and role targets:',
    step3Box1Btn: 'Open Matched Role + Stage Compass ↗',
    step3Box2Title: '2. Sanitized Diagnostic Packet (1v1 Review)',
    step3Box2Desc: 'Strips names, emails, phones, URLs, and company names while keeping stage, ceiling status, 5-lens postures, and L1–L3 gaps for human mentors or promo calibration:',
    copyPacketBtn: 'Copy Sanitized Diagnostic Packet',
    previewPacketSummary: 'Inspect sanitized packet preview',
    step3Box3Title: '3. FIELD NOTES & Consulting Notes (liyuk.com)',
    step3Box3Desc: 'Subscribe to FIELD NOTES and read "How to Revise Your Resume" for long-term career craft beyond resume wordsmithing:',
    fieldNotesBtn: 'Visit liyuk.com (FIELD NOTES) ↗',
    essayBtn: 'Read: How to Revise Your Resume ↗',
    footerBoundary:
      'Hard Boundary: Zero 0–100 composite score, zero hire/reject verdict, zero 1-click rewrite. Editing yields ~20%–30% upside within real competence.',
    footerEssay: 'Source Essay: How to Revise Your Resume',
    kpi1Label: 'Composite Score / Verdict',
    kpi1Val: 'Intentionally Omitted',
    kpi1Sub: '5 separate reader perspectives instead of one scalar badge',
    kpi2Label: '20%–30% Editing Ceiling',
    kpi3Label: 'Red-Pen Flags Detected',
    kpi4Label: 'Bullet Triage (Keep / Narrow / Cut)',
    postureLabels: {
      grounded: 'Grounded',
      'needs-calibration': 'Needs Calibration',
      'probe-heavy': 'Probe-Heavy Risk',
    },
    ceilingLabels: {
      'within-ceiling': 'Within Defensible Ceiling',
      'borderline-overreach': 'Borderline Overreach',
      'exceeds-defensible-depth': 'Exceeds Defensible Depth',
    },
    filterAll: 'All',
    jumpDrill: 'Drill & Revise in Step 2 →',
  },
};

const params = new URLSearchParams(window.location.search);
const initialLang = params.get('lang') === 'zh' || params.get('lang') === 'zh-CN' ? 'zh-CN' : 'en';
const initialTab = ['spectra', 'probes', 'diff'].includes(params.get('tab') ?? '') ? params.get('tab') : 'spectra';
const hasExplicitDemoParam = Boolean(params.get('preset')) || params.get('tab') === 'diff' || params.get('mode') === 'demos';
const initialMode = params.get('mode') === 'self' ? 'self-audit' : hasExplicitDemoParam ? 'demos' : 'self-audit';
const initialPreset = getPresetById(params.get('preset') ?? 'campus-new-grad');
const initialVariant = params.get('variant') === 'after' ? 'after' : 'before';

const state = {
  locale: initialLang,
  mode: initialMode,
  starterKind: 'quick',
  tab: initialTab,
  presetId: initialPreset.id,
  variant: initialVariant,
  stage: initialMode === 'demos' ? initialPreset.stage : 'mid-senior',
  role: initialMode === 'demos' ? initialPreset.role : 'engineering',
  nonLinearHistory: initialMode === 'demos' ? initialPreset.defaultNonLinearHistory : false,
  hobbyCrossover: initialMode === 'demos' ? initialPreset.defaultHobbyCrossover : false,
  triageFilter: 'all',
  customEdited: false,
  uploadedSourceKind: null,
  fileStatus: null,
  originalResumeText: '',
  openDrillBulletIds: new Set(),
  sessionTouchedBulletIds: new Set(),
  drillStepByBullet: {},
  drillChecklists: {},
  originalBulletTextById: {},
  droppedBullets: [],
  showExportPreview: false,
  previewTab: 'revised',
};

const els = {
  langZhBtn: document.getElementById('lang-zh-btn'),
  langEnBtn: document.getElementById('lang-en-btn'),
  modeSelfBtn: document.getElementById('mode-self-btn'),
  modeDemosBtn: document.getElementById('mode-demos-btn'),
  selfAuditControls: document.getElementById('self-audit-controls'),
  demoControls: document.getElementById('demo-controls'),
  fileDropzone: document.getElementById('file-dropzone'),
  fileUpload: document.getElementById('file-upload'),
  fileStatusBanner: document.getElementById('file-status-banner'),
  btnQuickStarter: document.getElementById('btn-quick-starter'),
  btnFullStarter: document.getElementById('btn-full-starter'),
  btnClearInput: document.getElementById('btn-clear-input'),
  subtitle: document.getElementById('ui-subtitle'),
  privacyBadge: document.getElementById('ui-privacy-badge'),
  noScoreBadge: document.getElementById('ui-no-score-badge'),
  compassTopLink: document.getElementById('compass-top-link'),
  tabSpectra: document.getElementById('tab-spectra'),
  tabProbes: document.getElementById('tab-probes'),
  tabDiff: document.getElementById('tab-diff'),
  copyPromptBtn: document.getElementById('copy-prompt-btn'),
  copyBriefBtn: document.getElementById('copy-brief-btn'),
  presetSelect: document.getElementById('preset-select'),
  variantBeforeBtn: document.getElementById('variant-before-btn'),
  variantAfterBtn: document.getElementById('variant-after-btn'),
  stageSelect: document.getElementById('stage-select'),
  roleSelect: document.getElementById('role-select'),
  toggleNonlinear: document.getElementById('toggle-nonlinear'),
  toggleHobby: document.getElementById('toggle-hobby'),
  resumeInput: document.getElementById('resume-input'),
  jdInput: document.getElementById('jd-input'),
  formatDetectedPill: document.getElementById('format-detected-pill'),
  viewSpectra: document.getElementById('view-spectra'),
  viewProbes: document.getElementById('view-probes'),
  viewDiff: document.getElementById('view-diff'),
  lensesGrid: document.getElementById('lenses-grid'),
  ceilingBanner: document.getElementById('ceiling-banner'),
  findingsList: document.getElementById('findings-list'),
  downloadRevisedBtn: document.getElementById('download-revised-btn'),
  downloadCheatsheetBtn: document.getElementById('download-cheatsheet-btn'),
  toggleExportPreviewBtn: document.getElementById('toggle-export-preview-btn'),
  exportPreviewWrap: document.getElementById('export-preview-wrap'),
  previewTabRevised: document.getElementById('preview-tab-revised'),
  previewTabCheatsheet: document.getElementById('preview-tab-cheatsheet'),
  copyPreviewBtn: document.getElementById('copy-preview-btn'),
  exportPreviewPre: document.getElementById('export-preview-pre'),
  triageFilters: document.getElementById('triage-filters'),
  triageGrid: document.getElementById('triage-grid'),
  probeGrid: document.getElementById('probe-grid'),
  bridgeGrid: document.getElementById('bridge-grid'),
  bridgeProfileLink: document.getElementById('bridge-profile-link'),
  diffColumns: document.getElementById('diff-columns'),
  diffSummaryPill: document.getElementById('diff-summary-pill'),
  diffPersonaNote: document.getElementById('diff-persona-note'),
  nextStepsGrid: document.getElementById('next-steps-grid'),
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resetSessionDrillState() {
  state.openDrillBulletIds.clear();
  state.sessionTouchedBulletIds.clear();
  state.drillStepByBullet = {};
  state.drillChecklists = {};
  state.originalBulletTextById = {};
  state.droppedBullets = [];
}

function setFileStatus(kind, text) {
  state.fileStatus = kind ? { kind, text } : null;
  if (!state.fileStatus) {
    els.fileStatusBanner.className = 'file-status hidden';
    els.fileStatusBanner.textContent = '';
    return;
  }
  els.fileStatusBanner.className = `file-status status-${state.fileStatus.kind}`;
  els.fileStatusBanner.textContent = state.fileStatus.text;
}

function syncUrlLang() {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', state.locale === 'zh-CN' ? 'zh' : 'en');
    url.searchParams.set('mode', state.mode === 'demos' ? 'demos' : 'self');
    window.history.replaceState({}, '', url.toString());
  } catch {
    // ignore in restricted contexts
  }
}

function populateSelects() {
  const langKey = state.locale === 'en' ? 'en' : 'zh';
  els.presetSelect.innerHTML = SYNTHETIC_PRESETS.map(
    (p) => `<option value="${esc(p.id)}"${p.id === state.presetId ? ' selected' : ''}>${esc(p.title[langKey])}</option>`,
  ).join('');

  els.stageSelect.innerHTML = Object.values(STAGE_PROFILES)
    .map((s) => `<option value="${esc(s.id)}"${s.id === state.stage ? ' selected' : ''}>${esc(pickText(s.label, state.locale))}</option>`)
    .join('');

  els.roleSelect.innerHTML = Object.values(ROLE_PROFILES)
    .map((r) => `<option value="${esc(r.id)}"${r.id === state.role ? ' selected' : ''}>${esc(pickText(r.label, state.locale))}</option>`)
    .join('');
}

function loadSelfAuditStarter(kind) {
  const langKey = state.locale === 'en' ? 'en' : 'zh';
  state.starterKind = kind;
  const text = kind === 'full' ? FULL_RESUME_STARTER[langKey] : QUICK_BULLET_STARTER[langKey];
  els.resumeInput.value = text;
  els.jdInput.value = '';
  state.originalResumeText = text;
  state.customEdited = false;
  state.uploadedSourceKind = null;
  setFileStatus(null, '');
  resetSessionDrillState();
  populateSelects();
}

function loadPresetText() {
  const preset = getPresetById(state.presetId);
  const langKey = state.locale === 'en' ? 'en' : 'zh';
  els.resumeInput.value = preset[state.variant][langKey];
  els.jdInput.value = preset.jdSample[langKey];
  state.originalResumeText = els.resumeInput.value;
  state.stage = preset.stage;
  state.role = preset.role;
  state.nonLinearHistory = preset.defaultNonLinearHistory;
  state.hobbyCrossover = preset.defaultHobbyCrossover;
  els.toggleNonlinear.checked = state.nonLinearHistory;
  els.toggleHobby.checked = state.hobbyCrossover;
  state.customEdited = false;
  state.uploadedSourceKind = null;
  setFileStatus(null, '');
  resetSessionDrillState();
  populateSelects();
}

function syncModeAndTabs() {
  const isSelf = state.mode === 'self-audit';
  els.modeSelfBtn.classList.toggle('active', isSelf);
  els.modeDemosBtn.classList.toggle('active', !isSelf);
  els.selfAuditControls.classList.toggle('hidden', !isSelf);
  els.demoControls.classList.toggle('hidden', isSelf);

  els.tabSpectra.classList.toggle('active', state.tab === 'spectra');
  els.tabProbes.classList.toggle('active', state.tab === 'probes');
  els.tabDiff.classList.toggle('active', state.tab === 'diff');
  els.viewSpectra.classList.toggle('hidden', state.tab !== 'spectra');
  els.viewProbes.classList.toggle('hidden', state.tab !== 'probes');
  els.viewDiff.classList.toggle('hidden', state.tab !== 'diff');
  els.variantBeforeBtn.classList.toggle('active', state.variant === 'before');
  els.variantAfterBtn.classList.toggle('active', state.variant === 'after');

  const hasOpenDrill = state.openDrillBulletIds.size > 0 || state.sessionTouchedBulletIds.size > 0;
  document.getElementById('step-pill-1').classList.toggle('active', !hasOpenDrill);
  document.getElementById('step-pill-2').classList.toggle('active', hasOpenDrill);
}

function renderStaticCopy() {
  const t = UI[state.locale];
  const isSelf = state.mode === 'self-audit';
  document.documentElement.lang = state.locale;
  els.langZhBtn.classList.toggle('active', state.locale === 'zh-CN');
  els.langEnBtn.classList.toggle('active', state.locale === 'en');
  els.subtitle.textContent = t.subtitle;
  els.privacyBadge.textContent = t.privacyBadge;
  els.noScoreBadge.textContent = t.noScoreBadge;

  els.modeSelfBtn.textContent = t.modeSelf;
  els.modeDemosBtn.textContent = t.modeDemos;
  document.getElementById('step-pill-1').textContent = t.step1Pill;
  document.getElementById('step-pill-2').textContent = t.step2Pill;
  document.getElementById('step-pill-3').textContent = t.step3Pill;

  els.tabSpectra.textContent = t.tabSpectra;
  els.tabProbes.textContent = t.tabProbes;
  els.tabDiff.textContent = t.tabDiff;
  els.copyPromptBtn.textContent = t.copyPrompt;
  els.copyBriefBtn.textContent = t.copyBrief;

  document.getElementById('input-panel-heading').textContent = isSelf ? t.inputHeadingSelf : t.inputHeadingDemo;
  document.getElementById('input-privacy-pill').textContent = t.inputPrivacyPill;
  document.getElementById('dropzone-title').textContent = t.dropzoneTitle;
  document.getElementById('dropzone-sub').textContent = t.dropzoneSub;
  els.btnQuickStarter.textContent = t.btnQuickStarter;
  els.btnFullStarter.textContent = t.btnFullStarter;
  els.btnClearInput.textContent = t.btnClearInput;

  document.getElementById('label-preset').textContent = t.labelPreset;
  document.getElementById('label-variant').textContent = t.labelVariant;
  els.variantBeforeBtn.textContent = t.btnBefore;
  els.variantAfterBtn.textContent = t.btnAfter;
  document.getElementById('label-stage').textContent = t.labelStage;
  document.getElementById('label-role').textContent = t.labelRole;
  document.getElementById('label-nonlinear').textContent = t.labelNonlinear;
  document.getElementById('label-hobby').textContent = t.labelHobby;
  document.getElementById('label-resume-text').textContent = t.labelResume;
  document.getElementById('local-only-hint').textContent = t.localHint;
  document.getElementById('label-jd-text').textContent = t.labelJd;
  document.getElementById('lenses-heading').textContent = t.lensesHeading;
  document.getElementById('findings-heading').textContent = t.findingsHeading;
  document.getElementById('step2-subtitle').textContent = t.step2Subtitle;

  document.getElementById('export-bar-title').textContent = t.exportBarTitle;
  document.getElementById('export-bar-desc').textContent = t.exportBarDesc;
  els.downloadRevisedBtn.textContent = t.downloadRevised;
  els.downloadCheatsheetBtn.textContent = t.downloadCheatsheet;
  els.toggleExportPreviewBtn.textContent = state.showExportPreview ? t.togglePreviewHide : t.togglePreviewShow;
  els.copyPreviewBtn.textContent = t.copyPreview;

  document.getElementById('triage-heading').textContent = t.triageHeading;
  document.getElementById('probes-heading').textContent = t.probesHeading;
  document.getElementById('probes-rule-pill').textContent = t.probesRulePill;
  document.getElementById('bridge-heading').textContent = t.bridgeHeading;
  els.bridgeProfileLink.textContent = t.bridgeProfileLink;
  document.getElementById('diff-heading').textContent = t.diffHeading;

  document.getElementById('step3-heading').textContent = t.step3Heading;
  document.getElementById('step3-pill').textContent = t.step3CardPill;
  document.getElementById('step3-why').textContent = t.step3Why;

  document.getElementById('footer-boundary').textContent = t.footerBoundary;
  document.getElementById('footer-essay-link').textContent = t.footerEssay;
  els.compassTopLink.href =
    state.locale === 'zh-CN'
      ? 'https://liyuk.github.io/interview-compass/zh/'
      : 'https://liyuk.github.io/interview-compass/';
}

let lastReport = null;

function currentContext() {
  return {
    stage: state.stage,
    role: state.role,
    nonLinearHistory: state.nonLinearHistory,
    hobbyCrossover: state.hobbyCrossover,
    locale: state.locale,
    jdText: els.jdInput.value,
  };
}

function getOrInitChecklist(bulletId) {
  if (!state.drillChecklists[bulletId]) {
    state.drillChecklists[bulletId] = {
      narrowedScope: false,
      cutUngrounded: false,
      statedDenominator: false,
    };
  }
  return state.drillChecklists[bulletId];
}

function renderSummaryKpisAndLenses(report) {
  const t = UI[state.locale];

  els.formatDetectedPill.textContent =
    state.uploadedSourceKind === 'pdf'
      ? state.locale === 'en'
        ? 'PDF (Local)'
        : 'PDF（本地解析）'
      : report.parsed.sourceFormat === 'json-resume'
        ? 'JSON Resume'
        : 'Markdown / Text';
  els.formatDetectedPill.className =
    state.uploadedSourceKind === 'pdf' ? 'mono-tag tag-forest' : 'mono-tag';

  document.getElementById('kpi-label-1').textContent = t.kpi1Label;
  document.getElementById('kpi-value-1').textContent = t.kpi1Val;
  document.getElementById('kpi-sub-1').textContent = t.kpi1Sub;

  document.getElementById('kpi-label-2').textContent = t.kpi2Label;
  document.getElementById('kpi-value-2').textContent = t.ceilingLabels[report.ceiling.riskLevel];
  document.getElementById('kpi-sub-2').textContent =
    state.locale === 'en'
      ? `Flagged ratio: ${Math.round(report.ceiling.flaggedBulletRatio * 100)}% (${report.ceiling.unanchoredClaimCount} overreach claims)`
      : `风险句占比 ${Math.round(report.ceiling.flaggedBulletRatio * 100)}%（${report.ceiling.unanchoredClaimCount} 项越界声明）`;

  const critCount = report.findings.filter((f) => f.severity === 'critical').length;
  document.getElementById('kpi-label-3').textContent = t.kpi3Label;
  document.getElementById('kpi-value-3').textContent =
    state.locale === 'en'
      ? `${report.findings.length} Flags (${critCount} Critical)`
      : `${report.findings.length} 项警报（${critCount} 项高危）`;
  document.getElementById('kpi-sub-3').textContent =
    state.locale === 'en'
      ? `${report.parsed.bullets.length} bullets · ${report.parsed.allTechTerms.length} stack anchors`
      : `共 ${report.parsed.bullets.length} 条要点 · ${report.parsed.allTechTerms.length} 个技术锚点`;

  const keepN = report.triage.filter((i) => i.action === 'keep').length;
  const narrowN = report.triage.filter((i) => i.action === 'narrow').length;
  const cutN = report.triage.filter((i) => i.action === 'cut').length;
  document.getElementById('kpi-label-4').textContent = t.kpi4Label;
  document.getElementById('kpi-value-4').textContent = `${keepN} Keep · ${narrowN} Narrow · ${cutN} Cut`;
  document.getElementById('kpi-sub-4').textContent = pickText(report.meta.stage.whatItMustProve, state.locale);

  document.getElementById('stage-proof-pill').textContent = pickText(report.meta.stage.label, state.locale);

  els.lensesGrid.innerHTML = report.lenses
    .map((lens) => {
      const badgeClass =
        lens.posture === 'probe-heavy'
          ? 'badge-red'
          : lens.posture === 'needs-calibration'
            ? 'badge-amber'
            : 'badge-teal';
      return `
        <article class="lens-card posture-${esc(lens.posture)}">
          <div class="lens-header">
            <span class="badge ${badgeClass}">${esc(t.postureLabels[lens.posture])}</span>
            <div class="lens-title">${esc(pickText(lens.readerTitle, state.locale))}</div>
            <div class="lens-q">${esc(pickText(lens.coreQuestion, state.locale))}</div>
          </div>
          <ul class="lens-list">
            ${lens.observations.slice(0, 2).map((o) => `<li>${esc(pickText(o, state.locale))}</li>`).join('')}
            ${lens.calibrationPrompts.slice(0, 1).map((p) => `<li><strong>${state.locale === 'en' ? 'Calibrate:' : '校准：'}</strong> ${esc(pickText(p, state.locale))}</li>`).join('')}
          </ul>
          <div class="lens-cite">${lens.evidenceCitations.slice(0, 2).map((c) => esc(c)).join('<br />')}</div>
        </article>
      `;
    })
    .join('');

  els.ceilingBanner.className = `ceiling-banner risk-${report.ceiling.riskLevel}`;
  els.ceilingBanner.innerHTML = `
    <div>
      <strong>${esc(t.ceilingLabels[report.ceiling.riskLevel])}</strong> — ${esc(pickText(report.ceiling.ceilingRuleReminder, state.locale))}
      <div style="font-size:12px;margin-top:3px;color:var(--ink-secondary);">${esc(pickText(report.ceiling.overreachWarnings[0], state.locale))}</div>
    </div>
    <span class="badge">${esc(report.meta.policyNote[state.locale === 'en' ? 'en' : 'zh'])}</span>
  `;

  document.getElementById('findings-count-pill').textContent = `${report.findings.length} ${state.locale === 'en' ? 'signals' : '项'}`;
}

function buildDrillDrawerHtml(bulletMeta, bulletFindings, tree, checklist, singleAudit) {
  const t = UI[state.locale];
  const bulletId = bulletMeta.id;
  const activeStep = state.drillStepByBullet[bulletId] ?? 0;
  const activeProbe = tree.probes[activeStep] ?? tree.probes[0];

  const liveBadgeClass = singleAudit.isClean
    ? 'badge-teal'
    : singleAudit.findings.some((f) => f.severity === 'critical')
      ? 'badge-red'
      : 'badge-amber';

  const liveBadgeText = singleAudit.isClean
    ? t.drillResolvedBadge
    : state.locale === 'en'
      ? `${singleAudit.findings.length} Flags · ${t.ceilingLabels[singleAudit.ceilingStatus]}`
      : `${singleAudit.findings.length} 项风险 · ${t.ceilingLabels[singleAudit.ceilingStatus]}`;

  return `
    <div class="drill-drawer" data-drawer-for="${esc(bulletId)}">
      <div class="stepper-tabs" role="tablist">
        ${tree.probes
          .map((p, idx) => {
            const isChecked =
              (idx === 0 && checklist.narrowedScope) ||
              (idx === 1 && checklist.cutUngrounded) ||
              (idx === 2 && checklist.statedDenominator);
            return `<button type="button" class="stepper-tab${activeStep === idx ? ' active' : ''}${isChecked ? ' checked' : ''}" data-action="set-step" data-bullet-id="${esc(bulletId)}" data-step="${idx}">${isChecked ? '✓ ' : ''}${esc(pickText(p.tierLabel, state.locale))}</button>`;
          })
          .join('')}
      </div>

      <div class="stepper-panel">
        <div class="finding-top" style="margin-bottom:4px;">
          <span class="badge badge-indigo">${esc(pickText(activeProbe.lensOwner, state.locale))}</span>
          <span class="badge">${esc(pickText(tree.domainPackLabel, state.locale))}</span>
        </div>
        <div class="tier-q" style="font-weight:600;margin-bottom:5px;">${esc(pickText(activeProbe.question, state.locale))}</div>
        <div class="finding-why" style="margin-bottom:4px;">
          <strong>${esc(t.drillExposesLabel)}</strong> ${esc(pickText(activeProbe.whatItExposes, state.locale))}
        </div>
        <div style="font-size:11.5px;color:var(--prism-teal);font-weight:600;">${esc(pickText(tree.defenseReminder, state.locale))}</div>
        <div class="stepper-nav">
          <button type="button" class="btn btn-sm" data-action="prev-step" data-bullet-id="${esc(bulletId)}"${activeStep === 0 ? ' disabled' : ''}>${esc(t.drillPrevBtn)}</button>
          <span style="font-size:11px;color:var(--ink-muted);">L${activeStep + 1} / L3</span>
          <button type="button" class="btn btn-sm" data-action="next-step" data-bullet-id="${esc(bulletId)}"${activeStep === 2 ? ' disabled' : ''}>${esc(t.drillNextBtn)}</button>
        </div>
      </div>

      <div class="drill-checkboxes">
        <label class="drill-check-item">
          <input type="checkbox" data-action="toggle-check" data-bullet-id="${esc(bulletId)}" data-check-key="narrowedScope"${checklist.narrowedScope ? ' checked' : ''} />
          <span>${esc(t.checkNarrow)}</span>
        </label>
        <label class="drill-check-item">
          <input type="checkbox" data-action="toggle-check" data-bullet-id="${esc(bulletId)}" data-check-key="cutUngrounded"${checklist.cutUngrounded ? ' checked' : ''} />
          <span>${esc(t.checkCut)}</span>
        </label>
        <label class="drill-check-item">
          <input type="checkbox" data-action="toggle-check" data-bullet-id="${esc(bulletId)}" data-check-key="statedDenominator"${checklist.statedDenominator ? ' checked' : ''} />
          <span>${esc(t.checkDenominator)}</span>
        </label>
      </div>

      <div class="inline-editor-box">
        <div class="inline-editor-header">
          <label class="control-label" style="margin:0;" for="inline-editor-${esc(bulletId)}">${esc(t.drillInlineLabel)}</label>
          <span class="badge ${liveBadgeClass}" data-live-badge="${esc(bulletId)}">${esc(liveBadgeText)}</span>
        </div>
        <textarea
          id="inline-editor-${esc(bulletId)}"
          class="inline-bullet-editor"
          data-inline-editor="${esc(bulletId)}"
          data-line="${bulletMeta.line}"
          data-section="${esc(bulletMeta.section)}"
          data-exp-title="${esc(bulletMeta.experienceTitle)}"
          data-current-text="${esc(bulletMeta.cleanText)}"
          rows="3"
          spellcheck="false"
        >${esc(bulletMeta.cleanText)}</textarea>
        <div class="inline-live-tags" data-live-tags="${esc(bulletId)}">
          ${
            singleAudit.isClean
              ? `<span class="badge badge-teal">${state.locale === 'en' ? 'Ready for 90s L1–L3 oral defense' : '已通过规则检验 · 可进入 90 秒 L1–L3 演练'}</span>`
              : singleAudit.findings
                  .map((f) => `<span class="badge ${f.severity === 'critical' ? 'badge-red' : 'badge-amber'}">${esc(f.ruleId)}</span>`)
                  .join('')
          }
        </div>
        <div class="inline-editor-actions">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-danger-outline" data-action="cut-bullet" data-bullet-id="${esc(bulletId)}">${esc(t.drillCutBtn)}</button>
            <button type="button" class="btn btn-sm" data-action="reset-bullet" data-bullet-id="${esc(bulletId)}">${esc(t.drillResetBtn)}</button>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="done-drill" data-bullet-id="${esc(bulletId)}">${esc(t.drillDoneBtn)}</button>
        </div>
      </div>
    </div>
  `;
}

function renderBulletWorkbench(report) {
  const t = UI[state.locale];
  const allTrees = buildAllBulletProbeTrees(report);
  const treeByBulletId = new Map(allTrees.map((tr) => [tr.bulletId, tr]));
  const bulletById = new Map(report.parsed.bullets.map((b) => [b.id, b]));
  const triageByBulletId = new Map(report.triage.map((tr) => [tr.bulletId, tr]));

  const findingsByBullet = new Map();
  for (const f of report.findings) {
    const list = findingsByBullet.get(f.bulletId) ?? [];
    list.push(f);
    findingsByBullet.set(f.bulletId, list);
  }

  // Collect all flagged bullets + any session-touched bullets (so fixed bullets stay visible & green!)
  const cardBulletIds = [];
  const seenIds = new Set();
  for (const b of report.parsed.bullets) {
    const bfs = findingsByBullet.get(b.id) ?? [];
    if (bfs.length > 0 || state.openDrillBulletIds.has(b.id) || state.sessionTouchedBulletIds.has(b.id)) {
      if (!seenIds.has(b.id)) {
        seenIds.add(b.id);
        cardBulletIds.push(b.id);
      }
    }
  }

  if (cardBulletIds.length === 0) {
    els.findingsList.innerHTML = `<div class="finding-card sev-resolved">${esc(t.noFindings)}</div>`;
    return;
  }

  const ctx = currentContext();

  els.findingsList.innerHTML = cardBulletIds
    .map((bulletId) => {
      const bullet = bulletById.get(bulletId);
      if (!bullet) return '';
      if (!state.originalBulletTextById[bulletId]) {
        state.originalBulletTextById[bulletId] = bullet.cleanText;
      }

      const bfs = findingsByBullet.get(bulletId) ?? [];
      const triageItem = triageByBulletId.get(bulletId);
      const isClean = bfs.length === 0;
      const highestSev = bfs.some((f) => f.severity === 'critical')
        ? 'critical'
        : bfs.some((f) => f.severity === 'warning')
          ? 'warning'
          : bfs.length > 0
            ? 'caution'
            : 'resolved';

      const isOpen = state.openDrillBulletIds.has(bulletId);
      const tree =
        treeByBulletId.get(bulletId) ??
        inspectSingleBullet(bullet.cleanText, ctx, {
          section: bullet.section,
          experienceTitle: bullet.experienceTitle,
          line: bullet.line,
        }).probeTree;
      const checklist = getOrInitChecklist(bulletId);
      const singleAudit = inspectSingleBullet(bullet.cleanText, ctx, {
        section: bullet.section,
        experienceTitle: bullet.experienceTitle,
        line: bullet.line,
      });

      const sevBadgeClass =
        highestSev === 'critical'
          ? 'badge-red'
          : highestSev === 'warning'
            ? 'badge-amber'
            : highestSev === 'caution'
              ? 'badge-blue'
              : 'badge-teal';

      const sevBadgeText = isClean
        ? t.drillResolvedBadge
        : highestSev.toUpperCase();

      const uniqueRules = [...new Set(bfs.map((f) => f.ruleId))];
      const uniqueSpans = [...new Set(bfs.flatMap((f) => f.matchedSpans))].slice(0, 4);

      const drillBtnLabel = isOpen
        ? t.drillCloseBtn
        : isClean
          ? t.drillReviewBtn
          : t.drillOpenBtn;

      return `
        <article class="finding-card sev-${esc(highestSev)}" data-bullet-card="${esc(bulletId)}">
          <div class="finding-header-row">
            <div class="finding-top" data-card-badges="${esc(bulletId)}">
              <span class="badge ${sevBadgeClass}" data-card-status="${esc(bulletId)}">${esc(sevBadgeText)}</span>
              ${triageItem ? `<span class="badge">${esc(triageItem.action.toUpperCase())}</span>` : ''}
              <span class="badge">L${bullet.line}</span>
              ${uniqueRules.map((r) => `<span class="badge">${esc(r)}</span>`).join('')}
              ${uniqueSpans.map((s) => `<span class="badge badge-indigo">${esc(s)}</span>`).join('')}
            </div>
            <button
              type="button"
              class="btn btn-sm ${isOpen ? '' : isClean ? '' : 'btn-indigo'}"
              data-action="toggle-drill"
              data-bullet-id="${esc(bulletId)}"
            >${esc(drillBtnLabel)}</button>
          </div>
          <div class="finding-quote" data-card-quote="${esc(bulletId)}">${esc(bullet.cleanText)}</div>
          <div data-card-findings="${esc(bulletId)}">
          ${
            bfs.length > 0
              ? bfs
                  .map(
                    (f) => `
                  <div class="finding-why"><strong>[${esc(f.ruleId)}]</strong> ${esc(pickText(f.whyItBreaks, state.locale))}</div>
                  <div class="finding-prompt" style="margin-bottom:4px;">${esc(pickText(f.calibrationPrompt, state.locale))}</div>
                  ${f.qualitativeFallback ? `<div class="finding-why" style="margin-bottom:4px;"><em>${esc(pickText(f.qualitativeFallback, state.locale))}</em></div>` : ''}
                `,
                  )
                  .join('')
              : `<div class="finding-prompt">${esc(t.noFindings)}</div>`
          }
          </div>
          ${isOpen ? buildDrillDrawerHtml(bullet, bfs, tree, checklist, singleAudit) : ''}
        </article>
      `;
    })
    .join('');
}

function renderSecondaryTabsAndExports(report) {
  const t = UI[state.locale];
  const keepN = report.triage.filter((i) => i.action === 'keep').length;
  const narrowN = report.triage.filter((i) => i.action === 'narrow').length;
  const cutN = report.triage.filter((i) => i.action === 'cut').length;

  // Export preview if visible
  els.exportPreviewWrap.classList.toggle('hidden', !state.showExportPreview);
  els.previewTabRevised.classList.toggle('active', state.previewTab === 'revised');
  els.previewTabCheatsheet.classList.toggle('active', state.previewTab === 'cheatsheet');
  if (state.showExportPreview) {
    els.exportPreviewPre.textContent =
      state.previewTab === 'revised'
        ? exportRevisedResumeMarkdown(els.resumeInput.value)
        : buildInterviewDefenseCheatsheet(report, {
            drillStates: state.drillChecklists,
            droppedBullets: state.droppedBullets,
          });
  }

  // Tab 2: Triage + All Bullet 3-Tier Probes + Interview Compass Bridge
  document.getElementById('triage-summary-pill').textContent = `${keepN} Keep / ${narrowN} Narrow / ${cutN} Cut`;
  const filterOptions = ['all', 'keep', 'narrow', 'cut'];
  els.triageFilters.innerHTML = filterOptions
    .map((fKey) => {
      const label = fKey === 'all' ? t.filterAll : fKey.toUpperCase();
      return `<button type="button" class="tab-btn${state.triageFilter === fKey ? ' active' : ''}" data-triage-filter="${fKey}">${label}</button>`;
    })
    .join('');

  const filteredTriage = report.triage.filter(
    (item) => state.triageFilter === 'all' || item.action === state.triageFilter,
  );
  els.triageGrid.innerHTML = filteredTriage
    .map((item) => {
      const badgeClass =
        item.action === 'keep' ? 'badge-teal' : item.action === 'narrow' ? 'badge-amber' : 'badge-red';
      return `
        <article class="triage-card">
          <div class="finding-top">
            <span class="badge ${badgeClass}">${esc(item.action.toUpperCase())}</span>
            <span class="badge">L${item.line}</span>
          </div>
          <div class="finding-quote" style="font-size:11.5px;margin-bottom:2px;">${esc(item.text)}</div>
          <div class="finding-why" style="font-size:11.5px;margin-bottom:4px;">${esc(pickText(item.rationale, state.locale))}</div>
          ${
            item.action !== 'keep'
              ? `<button type="button" class="btn btn-sm" style="margin-top:auto;" data-action="jump-drill" data-bullet-id="${esc(item.bulletId)}">${esc(t.jumpDrill)}</button>`
              : ''
          }
        </article>
      `;
    })
    .join('');

  const allProbeTrees = buildAllBulletProbeTrees(report);
  els.probeGrid.innerHTML = allProbeTrees
    .map((tree) => {
      const actionBadge =
        tree.triageAction === 'keep' ? 'badge-teal' : tree.triageAction === 'narrow' ? 'badge-amber' : 'badge-red';
      return `
        <article class="probe-card">
          <div class="finding-top">
            <span class="badge ${actionBadge}">${esc(tree.triageAction.toUpperCase())}</span>
            <span class="badge badge-indigo">${esc(pickText(tree.domainPackLabel, state.locale))}</span>
            <span class="badge">L${tree.line}</span>
          </div>
          <div class="finding-quote">${esc(tree.bulletText)}</div>
          ${tree.probes
            .map(
              (p) => `
            <div class="tier-row tier-${esc(p.tier)}">
              <div class="tier-label">${esc(pickText(p.tierLabel, state.locale))} · ${esc(pickText(p.lensOwner, state.locale))}</div>
              <div class="tier-q">${esc(pickText(p.question, state.locale))}</div>
            </div>
          `,
            )
            .join('')}
          <div style="font-size:11.5px;color:var(--prism-teal);font-weight:600;">${esc(pickText(tree.defenseReminder, state.locale))}</div>
        </article>
      `;
    })
    .join('');

  els.bridgeProfileLink.href = report.compassBridge.profileUrl;
  els.bridgeGrid.innerHTML = report.compassBridge.items
    .map(
      (item) => `
      <article class="bridge-card">
        <div class="finding-top">
          <span class="badge badge-indigo">Domain ${esc(item.domainLetter)}</span>
          <span class="badge badge-blue">${esc(pickText(item.domainName, state.locale))}</span>
          <span class="badge">${esc(pickText(item.leafName, state.locale))}</span>
        </div>
        <div class="finding-why">${esc(pickText(item.reason, state.locale))}</div>
        <div class="anchor-list">
          <strong>${state.locale === 'en' ? '1–4 Evidence Anchor Mirror:' : '1–4 证据锚点对照：'}</strong><br />
          ${esc(pickText(item.evidenceAnchorsMirror.claimedPosture, state.locale))}<br />
          <span>• ${esc(pickText(item.evidenceAnchorsMirror.level1, state.locale))}</span><br />
          <span>• ${esc(pickText(item.evidenceAnchorsMirror.level3, state.locale))}</span><br />
          <span>• ${esc(pickText(item.evidenceAnchorsMirror.level4, state.locale))}</span>
        </div>
        <div class="file-row" style="margin-top:8px;">
          <a class="top-link" href="${esc(item.leafUrl)}" target="_blank" rel="noreferrer">${esc(pickText(item.leafName, state.locale))} ↗</a>
          <a class="top-link" href="${esc(item.suggestedQuestionUrl)}" target="_blank" rel="noreferrer">${state.locale === 'en' ? 'Practice Question ↗' : '去练对位真题 ↗'}</a>
        </div>
      </article>
    `,
    )
    .join('');

  // Tab 3: Before vs After Diff for active preset
  const preset = getPresetById(state.presetId);
  const langKey = state.locale === 'en' ? 'en' : 'zh';
  const diff = compareRevisions({
    beforeText: preset.before[langKey],
    afterText: preset.after[langKey],
    stage: preset.stage,
    role: preset.role,
    nonLinearHistory: preset.defaultNonLinearHistory,
    hobbyCrossover: preset.defaultHobbyCrossover,
    locale: state.locale,
    jdText: preset.jdSample[langKey],
  });
  els.diffPersonaNote.textContent = preset.personaSummary[langKey];
  els.diffSummaryPill.textContent =
    state.locale === 'en'
      ? `Flags ${diff.before.findings.length} → ${diff.after.findings.length} · ${t.ceilingLabels[diff.delta.ceilingBefore]} → ${t.ceilingLabels[diff.delta.ceilingAfter]}`
      : `风险警报 ${diff.before.findings.length} → ${diff.after.findings.length} · ${t.ceilingLabels[diff.delta.ceilingBefore]} → ${t.ceilingLabels[diff.delta.ceilingAfter]}`;

  els.diffColumns.innerHTML = `
    <div class="diff-pane">
      <div class="finding-top">
        <span class="badge badge-red">BEFORE · ${diff.before.findings.length} ${state.locale === 'en' ? 'flags' : '项警报'}</span>
        <span class="badge">${esc(t.ceilingLabels[diff.before.ceiling.riskLevel])}</span>
      </div>
      <pre>${esc(preset.before[langKey])}</pre>
      <div class="finding-why">
        ${diff.before.lenses.map((l) => `<span class="badge" style="margin:2px;">${esc(pickText(l.readerTitle, state.locale))}: ${esc(t.postureLabels[l.posture])}</span>`).join('')}
      </div>
    </div>
    <div class="diff-pane">
      <div class="finding-top">
        <span class="badge badge-teal">AFTER · ${diff.after.findings.length} ${state.locale === 'en' ? 'flags' : '项警报'}</span>
        <span class="badge badge-teal">${esc(t.ceilingLabels[diff.after.ceiling.riskLevel])}</span>
      </div>
      <pre>${esc(preset.after[langKey])}</pre>
      <div class="finding-why">
        ${diff.after.lenses.map((l) => `<span class="badge badge-teal" style="margin:2px;">${esc(pickText(l.readerTitle, state.locale))}: ${esc(t.postureLabels[l.posture])}</span>`).join('')}
      </div>
    </div>
  `;

  // Step 3: Post-Audit Next Steps & Calibration Card
  const sanitizedPacket = buildSanitizedDiagnosticPacket(report, {
    originalResumeText: state.originalResumeText,
    drillStates: state.drillChecklists,
  });

  const fieldNotesUrl = 'https://liyuk.com';
  const essayUrl = 'https://liyuk.com/consulting/2026/12/how-to-revise-your-resume/';

  els.nextStepsGrid.innerHTML = `
    <div class="next-step-box">
      <div class="next-step-title">${esc(t.step3Box1Title)}</div>
      <div class="next-step-desc">${esc(t.step3Box1Desc)}</div>
      <div class="compass-chip-list">
        ${report.compassBridge.items
          .slice(0, 4)
          .map(
            (item) => `
          <a class="compass-link-row" href="${esc(item.leafUrl)}" target="_blank" rel="noreferrer">
            <span>Domain ${esc(item.domainLetter)} · ${esc(pickText(item.leafName, state.locale))}</span>
            <span>↗</span>
          </a>`,
          )
          .join('')}
      </div>
      <a class="btn btn-primary" style="margin-top:auto;" href="${esc(report.compassBridge.profileUrl)}" target="_blank" rel="noreferrer">${esc(t.step3Box1Btn)}</a>
    </div>

    <div class="next-step-box">
      <div class="next-step-title">${esc(t.step3Box2Title)}</div>
      <div class="next-step-desc">${esc(t.step3Box2Desc)}</div>
      <details class="packet-details">
        <summary>${esc(t.previewPacketSummary)}</summary>
        <pre class="packet-pre">${esc(sanitizedPacket)}</pre>
      </details>
      <button type="button" class="btn btn-indigo" id="copy-packet-btn" style="margin-top:auto;">${esc(t.copyPacketBtn)}</button>
    </div>

    <div class="next-step-box">
      <div class="next-step-title">${esc(t.step3Box3Title)}</div>
      <div class="next-step-desc">${esc(t.step3Box3Desc)}</div>
      <div style="display:flex;flex-direction:column;gap:7px;margin-top:auto;">
        <a class="btn" href="${fieldNotesUrl}" target="_blank" rel="noreferrer">${esc(t.fieldNotesBtn)}</a>
        <a class="btn" href="${essayUrl}" target="_blank" rel="noreferrer">${esc(t.essayBtn)}</a>
      </div>
    </div>
  `;
}

function renderAll() {
  renderStaticCopy();
  syncModeAndTabs();

  const report = analyzeResume({
    resumeText: els.resumeInput.value,
    ...currentContext(),
  });
  lastReport = report;

  renderSummaryKpisAndLenses(report);
  renderBulletWorkbench(report);
  renderSecondaryTabsAndExports(report);
}

// ============================================================================
// Event Wiring
// ============================================================================

els.langZhBtn.addEventListener('click', () => {
  state.locale = 'zh-CN';
  syncUrlLang();
  if (!state.customEdited) {
    if (state.mode === 'self-audit') loadSelfAuditStarter(state.starterKind);
    else loadPresetText();
  } else {
    populateSelects();
  }
  renderAll();
});

els.langEnBtn.addEventListener('click', () => {
  state.locale = 'en';
  syncUrlLang();
  if (!state.customEdited) {
    if (state.mode === 'self-audit') loadSelfAuditStarter(state.starterKind);
    else loadPresetText();
  } else {
    populateSelects();
  }
  renderAll();
});

els.modeSelfBtn.addEventListener('click', () => {
  state.mode = 'self-audit';
  state.tab = 'spectra';
  state.stage = 'mid-senior';
  state.role = 'engineering';
  state.nonLinearHistory = false;
  state.hobbyCrossover = false;
  els.toggleNonlinear.checked = false;
  els.toggleHobby.checked = false;
  syncUrlLang();
  loadSelfAuditStarter(state.starterKind);
  renderAll();
});

els.modeDemosBtn.addEventListener('click', () => {
  state.mode = 'demos';
  syncUrlLang();
  loadPresetText();
  renderAll();
});

els.btnQuickStarter.addEventListener('click', () => {
  loadSelfAuditStarter('quick');
  renderAll();
});

els.btnFullStarter.addEventListener('click', () => {
  loadSelfAuditStarter('full');
  renderAll();
});

els.btnClearInput.addEventListener('click', () => {
  els.resumeInput.value = '';
  state.originalResumeText = '';
  state.customEdited = true;
  state.uploadedSourceKind = null;
  setFileStatus(null, '');
  resetSessionDrillState();
  renderAll();
  els.resumeInput.focus();
});

async function loadLocalFile(file) {
  if (!file) return;
  const t = UI[state.locale];
  const fileName = file.name || 'resume';
  const isPdf = fileName.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';

  if (isPdf) {
    setFileStatus('loading', t.pdfParsing(fileName, 1, '?'));
    try {
      const arrayBuffer = await file.arrayBuffer();
      const extracted = await extractTextFromPdfBytes(arrayBuffer, {
        workerSrc: './vendor/pdfjs/pdf.worker.min.mjs',
        onProgress: ({ page, totalPages }) => {
          setFileStatus('loading', UI[state.locale].pdfParsing(fileName, page, totalPages));
        },
      });
      if (!extracted.hasTextLayer || !extracted.text.trim()) {
        setFileStatus('error', UI[state.locale].pdfNoTextLayer);
        return;
      }
      els.resumeInput.value = extracted.text;
      state.originalResumeText = extracted.text;
      state.customEdited = true;
      state.uploadedSourceKind = 'pdf';
      resetSessionDrillState();
      setFileStatus('ok', UI[state.locale].pdfLoaded(fileName, extracted.pageCount, extracted.bulletCount));
      renderAll();
    } catch (err) {
      console.error('Local PDF parsing error:', err);
      setFileStatus('error', UI[state.locale].pdfParseFailed);
    } finally {
      els.fileUpload.value = '';
    }
    return;
  }

  try {
    const text = await file.text();
    els.resumeInput.value = text;
    state.originalResumeText = text;
    state.customEdited = true;
    state.uploadedSourceKind = 'text';
    resetSessionDrillState();
    setFileStatus('ok', t.textFileLoaded(fileName));
    renderAll();
  } catch (err) {
    console.error('Local text file read error:', err);
  } finally {
    els.fileUpload.value = '';
  }
}

els.fileUpload.addEventListener('change', () => {
  void loadLocalFile(els.fileUpload.files?.[0]);
});

els.fileDropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    els.fileUpload.click();
  }
});

els.fileDropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  els.fileDropzone.classList.add('dragover');
});

els.fileDropzone.addEventListener('dragleave', () => {
  els.fileDropzone.classList.remove('dragover');
});

els.fileDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  els.fileDropzone.classList.remove('dragover');
  const file = e.dataTransfer?.files?.[0];
  void loadLocalFile(file);
});

for (const btn of [els.tabSpectra, els.tabProbes, els.tabDiff]) {
  btn.addEventListener('click', () => {
    state.tab = btn.dataset.tab ?? 'spectra';
    syncModeAndTabs();
  });
}

els.presetSelect.addEventListener('change', () => {
  state.presetId = els.presetSelect.value;
  loadPresetText();
  renderAll();
});

els.variantBeforeBtn.addEventListener('click', () => {
  state.variant = 'before';
  loadPresetText();
  renderAll();
});

els.variantAfterBtn.addEventListener('click', () => {
  state.variant = 'after';
  loadPresetText();
  renderAll();
});

els.stageSelect.addEventListener('change', () => {
  state.stage = els.stageSelect.value;
  renderAll();
});

els.roleSelect.addEventListener('change', () => {
  state.role = els.roleSelect.value;
  renderAll();
});

els.toggleNonlinear.addEventListener('change', () => {
  state.nonLinearHistory = els.toggleNonlinear.checked;
  renderAll();
});

els.toggleHobby.addEventListener('change', () => {
  state.hobbyCrossover = els.toggleHobby.checked;
  renderAll();
});

els.resumeInput.addEventListener('input', () => {
  state.customEdited = true;
  renderAll();
});

els.jdInput.addEventListener('input', () => {
  renderAll();
});

// Delegated interactions inside Step 2 Drill & Revise Workbench (zero focus loss during typing!)
els.findingsList.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  const btn = target.closest('[data-action]');
  if (!(btn instanceof HTMLElement)) return;
  const action = btn.dataset.action;
  const bulletId = btn.dataset.bulletId;
  if (!action || !bulletId) return;

  if (action === 'toggle-drill') {
    if (state.openDrillBulletIds.has(bulletId)) {
      state.openDrillBulletIds.delete(bulletId);
    } else {
      state.openDrillBulletIds.add(bulletId);
      state.sessionTouchedBulletIds.add(bulletId);
    }
    renderAll();
    return;
  }

  if (action === 'set-step') {
    state.drillStepByBullet[bulletId] = Number(btn.dataset.step ?? 0);
    renderAll();
    return;
  }

  if (action === 'prev-step') {
    const cur = state.drillStepByBullet[bulletId] ?? 0;
    state.drillStepByBullet[bulletId] = Math.max(0, cur - 1);
    renderAll();
    return;
  }

  if (action === 'next-step') {
    const cur = state.drillStepByBullet[bulletId] ?? 0;
    state.drillStepByBullet[bulletId] = Math.min(2, cur + 1);
    renderAll();
    return;
  }

  if (action === 'done-drill') {
    state.openDrillBulletIds.delete(bulletId);
    renderAll();
    return;
  }

  if (action === 'reset-bullet') {
    const editor = els.findingsList.querySelector(`[data-inline-editor="${bulletId}"]`);
    const orig = state.originalBulletTextById[bulletId];
    if (editor instanceof HTMLTextAreaElement && typeof orig === 'string') {
      const currentText = editor.dataset.currentText ?? editor.value;
      const line = Number(editor.dataset.line ?? 0);
      const rev = applyInlineBulletRevision(els.resumeInput.value, { line, originalText: currentText }, orig);
      if (rev.applied) {
        els.resumeInput.value = rev.updatedResumeText;
        state.customEdited = true;
        renderAll();
      }
    }
    return;
  }

  if (action === 'cut-bullet') {
    const editor = els.findingsList.querySelector(`[data-inline-editor="${bulletId}"]`);
    if (editor instanceof HTMLTextAreaElement) {
      const currentText = editor.dataset.currentText ?? editor.value;
      const line = Number(editor.dataset.line ?? 0);
      const rev = applyInlineBulletRevision(els.resumeInput.value, { line, originalText: currentText }, '');
      if (rev.applied) {
        state.droppedBullets.push(`[L${line}] ${currentText}`);
        els.resumeInput.value = rev.updatedResumeText;
        state.customEdited = true;
        state.openDrillBulletIds.delete(bulletId);
        state.sessionTouchedBulletIds.delete(bulletId);
        renderAll();
      }
    }
  }
});

els.findingsList.addEventListener('change', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLInputElement) || target.dataset.action !== 'toggle-check') return;
  const bulletId = target.dataset.bulletId;
  const key = target.dataset.checkKey;
  if (!bulletId || !key) return;
  const checks = getOrInitChecklist(bulletId);
  checks[key] = target.checked;
  // Refresh stepper checkmarks & exports without losing inline editor if open
  if (lastReport) {
    renderSecondaryTabsAndExports(lastReport);
  }
  const drawer = els.findingsList.querySelector(`[data-drawer-for="${bulletId}"]`);
  if (drawer) {
    const tabs = drawer.querySelectorAll('.stepper-tab');
    tabs.forEach((tab, idx) => {
      const isChecked =
        (idx === 0 && checks.narrowedScope) ||
        (idx === 1 && checks.cutUngrounded) ||
        (idx === 2 && checks.statedDenominator);
      tab.classList.toggle('checked', isChecked);
    });
  }
});

// Live inline editing: re-scores this bullet + whole resume without replacing the active <textarea>
els.findingsList.addEventListener('input', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLTextAreaElement) || !target.dataset.inlineEditor) return;
  const bulletId = target.dataset.inlineEditor;
  const line = Number(target.dataset.line ?? 0);
  const section = target.dataset.section || 'experience';
  const experienceTitle = target.dataset.expTitle || '';
  const prevText = target.dataset.currentText ?? '';
  const newText = target.value;

  const rev = applyInlineBulletRevision(
    els.resumeInput.value,
    { line, originalText: prevText },
    newText.trim() ? newText : prevText,
  );
  if (rev.applied && newText.trim()) {
    els.resumeInput.value = rev.updatedResumeText;
    target.dataset.currentText = newText.replace(/\r?\n+/g, ' ').trim();
    state.customEdited = true;
  }

  const ctx = currentContext();
  const singleAudit = inspectSingleBullet(newText, ctx, {
    section,
    experienceTitle,
    line,
  });

  // Update card visuals in-place so textarea keeps focus & selection cleanly!
  const card = els.findingsList.querySelector(`[data-bullet-card="${bulletId}"]`);
  const liveBadge = els.findingsList.querySelector(`[data-live-badge="${bulletId}"]`);
  const liveTags = els.findingsList.querySelector(`[data-live-tags="${bulletId}"]`);
  const cardBadges = els.findingsList.querySelector(`[data-card-badges="${bulletId}"]`);
  const cardFindings = els.findingsList.querySelector(`[data-card-findings="${bulletId}"]`);
  const cardQuote = els.findingsList.querySelector(`[data-card-quote="${bulletId}"]`);
  const t = UI[state.locale];

  const highestSev = singleAudit.isClean
    ? 'resolved'
    : singleAudit.findings.some((f) => f.severity === 'critical')
      ? 'critical'
      : singleAudit.findings.some((f) => f.severity === 'warning')
        ? 'warning'
        : 'caution';

  if (card) {
    card.className = `finding-card sev-${highestSev}`;
  }
  if (cardQuote) {
    cardQuote.textContent = newText.replace(/\r?\n+/g, ' ').trim() || prevText;
  }

  const statusBadgeClass = singleAudit.isClean
    ? 'badge-teal'
    : highestSev === 'critical'
      ? 'badge-red'
      : 'badge-amber';
  const liveBadgeText = singleAudit.isClean
    ? t.drillResolvedBadge
    : state.locale === 'en'
      ? `${singleAudit.findings.length} Flags · ${t.ceilingLabels[singleAudit.ceilingStatus]}`
      : `${singleAudit.findings.length} 项风险 · ${t.ceilingLabels[singleAudit.ceilingStatus]}`;

  if (liveBadge) {
    liveBadge.className = `badge ${statusBadgeClass}`;
    liveBadge.textContent = liveBadgeText;
  }
  if (cardBadges) {
    const uniqueRules = [...new Set(singleAudit.findings.map((f) => f.ruleId))];
    const uniqueSpans = [...new Set(singleAudit.findings.flatMap((f) => f.matchedSpans))].slice(0, 4);
    cardBadges.innerHTML = `
      <span class="badge ${statusBadgeClass}" data-card-status="${esc(bulletId)}">${esc(singleAudit.isClean ? t.drillResolvedBadge : highestSev.toUpperCase())}</span>
      <span class="badge">${esc(singleAudit.triage.action.toUpperCase())}</span>
      <span class="badge">L${line}</span>
      ${uniqueRules.map((r) => `<span class="badge">${esc(r)}</span>`).join('')}
      ${uniqueSpans.map((s) => `<span class="badge badge-indigo">${esc(s)}</span>`).join('')}
    `;
  }
  if (cardFindings) {
    cardFindings.innerHTML = singleAudit.isClean
      ? `<div class="finding-prompt">${esc(t.noFindings)}</div>`
      : singleAudit.findings
          .map(
            (f) => `
          <div class="finding-why"><strong>[${esc(f.ruleId)}]</strong> ${esc(pickText(f.whyItBreaks, state.locale))}</div>
          <div class="finding-prompt" style="margin-bottom:4px;">${esc(pickText(f.calibrationPrompt, state.locale))}</div>
          ${f.qualitativeFallback ? `<div class="finding-why" style="margin-bottom:4px;"><em>${esc(pickText(f.qualitativeFallback, state.locale))}</em></div>` : ''}
        `,
          )
          .join('');
  }
  if (liveTags) {
    liveTags.innerHTML = singleAudit.isClean
      ? `<span class="badge badge-teal">${state.locale === 'en' ? 'Ready for 90s L1–L3 oral defense' : '已通过规则检验 · 可进入 90 秒 L1–L3 演练'}</span>`
      : singleAudit.findings
          .map((f) => `<span class="badge ${f.severity === 'critical' ? 'badge-red' : 'badge-amber'}">${esc(f.ruleId)}</span>`)
          .join('');
  }

  // Re-run full report & update KPIs, 5 lenses, ceiling banner, secondary tabs, and Step 3
  const report = analyzeResume({
    resumeText: els.resumeInput.value,
    ...ctx,
  });
  lastReport = report;
  renderSummaryKpisAndLenses(report);
  renderSecondaryTabsAndExports(report);
});

els.triageFilters.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  const filter = target.dataset.triageFilter;
  if (!filter) return;
  state.triageFilter = filter;
  if (lastReport) renderSecondaryTabsAndExports(lastReport);
});

els.triageGrid.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  const btn = target.closest('[data-action="jump-drill"]');
  if (!(btn instanceof HTMLElement)) return;
  const bulletId = btn.dataset.bulletId;
  if (!bulletId) return;
  state.tab = 'spectra';
  state.openDrillBulletIds.add(bulletId);
  state.sessionTouchedBulletIds.add(bulletId);
  renderAll();
  const card = els.findingsList.querySelector(`[data-bullet-card="${bulletId}"]`);
  card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function downloadMarkdown(filename, content) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

els.downloadRevisedBtn.addEventListener('click', () => {
  downloadMarkdown('revised-resume.md', exportRevisedResumeMarkdown(els.resumeInput.value));
});

els.downloadCheatsheetBtn.addEventListener('click', () => {
  if (!lastReport) return;
  downloadMarkdown(
    'interview-defense-cheatsheet.md',
    buildInterviewDefenseCheatsheet(lastReport, {
      drillStates: state.drillChecklists,
      droppedBullets: state.droppedBullets,
    }),
  );
});

els.toggleExportPreviewBtn.addEventListener('click', () => {
  state.showExportPreview = !state.showExportPreview;
  renderStaticCopy();
  if (lastReport) renderSecondaryTabsAndExports(lastReport);
});

els.previewTabRevised.addEventListener('click', () => {
  state.previewTab = 'revised';
  if (lastReport) renderSecondaryTabsAndExports(lastReport);
});

els.previewTabCheatsheet.addEventListener('click', () => {
  state.previewTab = 'cheatsheet';
  if (lastReport) renderSecondaryTabsAndExports(lastReport);
});

async function copyWithFlash(btn, text) {
  const orig = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // clipboard fallback in headless contexts
  }
  btn.textContent = UI[state.locale].copied;
  setTimeout(() => {
    btn.textContent = orig;
  }, 1400);
}

els.copyPreviewBtn.addEventListener('click', () => {
  copyWithFlash(els.copyPreviewBtn, els.exportPreviewPre.textContent ?? '');
});

els.copyPromptBtn.addEventListener('click', () => {
  if (!lastReport) return;
  copyWithFlash(els.copyPromptBtn, buildExternalCalibrationPrompt(lastReport));
});

els.copyBriefBtn.addEventListener('click', () => {
  if (!lastReport) return;
  copyWithFlash(els.copyBriefBtn, lastReport.compassBridge.defenseBriefMarkdown);
});

els.nextStepsGrid.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  if (target.id === 'copy-packet-btn' && lastReport) {
    const packet = buildSanitizedDiagnosticPacket(lastReport, {
      originalResumeText: state.originalResumeText,
      drillStates: state.drillChecklists,
    });
    copyWithFlash(target, packet);
  }
});

// Boot
if (state.mode === 'demos') {
  loadPresetText();
} else {
  loadSelfAuditStarter('quick');
}
renderAll();
