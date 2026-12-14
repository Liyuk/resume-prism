import {
  ROLE_PROFILES,
  STAGE_PROFILES,
  SYNTHETIC_PRESETS,
  analyzeResume,
  buildExternalCalibrationPrompt,
  compareRevisions,
  getPresetById,
  pickText,
} from './lib/index.js';

const UI = {
  'zh-CN': {
    subtitle: '把同一份简历折射成 HR 与四类面试官的五束审阅光谱：暴露 AI 包装、无分母数字与阶段错位，生成三层追问演练并直连 Interview Compass。',
    privacyBadge: '100% 本地运行 · 零上传',
    noScoreBadge: '不打 0–100 总分 · 不代写',
    tabSpectra: '1. 五束光谱与风险扫描',
    tabProbes: '2. 分诊 (Keep/Narrow/Cut) + 三层追问 + Compass',
    tabDiff: '3. Before / After 对照实验',
    copyPrompt: '复制外部演练提示词',
    copyBrief: '复制 Defense Brief (MD)',
    copied: '已复制到剪贴板',
    inputHeading: '本地简历校准台',
    labelPreset: '合成基准样本（Seed = 20261214）',
    labelVariant: '草稿版本对比',
    btnBefore: 'Before（过度包装版）',
    btnAfter: 'After（证据落地版）',
    labelStage: '目标阶段校准（Stage）',
    labelRole: '目标方向（Role）',
    labelNonlinear: '非连续 / 被动转岗经历模式（客观背景 + 1–2 亮点）',
    labelHobby: '圈内爱好跨界模式（商业模式 / 协作 / KPI / 边界四问）',
    labelResume: '简历全文（支持 Markdown / 纯文本 / resume.json）',
    localHint: '仅浏览器 FileReader 读取',
    labelJd: '目标 JD（可选：检验岗位关键字与金融/数据合规门槛）',
    lensesHeading: '五束审阅光谱（HR + 四类面试官）',
    findingsHeading: '确定性风险扫描与改写上限校验',
    triageHeading: '逐条分诊：Keep / Narrow / Cut',
    probesHeading: '三层递进追问树（视频播放器测试）',
    probesRulePill: '取舍留在面试口述 · 不塞满纸面',
    bridgeHeading: 'Interview Compass 能力域对位（A–H 域 & 1–4 证据锚点）',
    bridgeProfileLink: '带岗位与阶段上下文打开 Interview Compass ↗',
    diffHeading: '过度包装（Before） vs 证据落地（After）实测对照',
    footerBoundary: '开源边界：本工具不打 0–100 综合分、不下录用结论、不提供一键改写。修改简历只能释放约 20%–30% 真实议价空间。',
    footerEssay: '方法论原文：《简历怎么改》',
    kpi1Label: '综合评分 / 录用结论',
    kpi1Val: '刻意置零（禁用）',
    kpi1Sub: '拒绝黑盒分数，保留五位人类审阅者独立观察',
    kpi2Label: '20%–30% 改写上限状态',
    kpi3Label: '风险拦截与归因扫描',
    kpi4Label: '分诊分布（Keep / Narrow / Cut）',
    noFindings: '未命中高危套话、无分母数字或归因越界警报；请聚焦“三层追问演练”核实细节深度。',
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
  },
  en: {
    subtitle: 'Refract one resume across HR + 4 interviewer lenses: surface AI polish fragility, denominator-free metrics & stage mismatch, generate 3-tier probes, and bridge to Interview Compass.',
    privacyBadge: '100% In-Browser · Zero Upload',
    noScoreBadge: 'Zero 0–100 Score · Zero Ghostwriting',
    tabSpectra: '1. Five Spectra & Risk Scan',
    tabProbes: '2. Keep/Narrow/Cut + 3-Tier Probes + Compass',
    tabDiff: '3. Before vs After Diff',
    copyPrompt: 'Copy Oral-Drill Prompt',
    copyBrief: 'Copy Defense Brief (MD)',
    copied: 'Copied!',
    inputHeading: 'Local Calibration Console',
    labelPreset: 'Synthetic Preset (Seed = 20261214)',
    labelVariant: 'Draft Variant',
    btnBefore: 'Before (Over-Packaged)',
    btnAfter: 'After (Evidence-Grounded)',
    labelStage: 'Target Career Stage',
    labelRole: 'Target Engineering Role',
    labelNonlinear: 'Non-Linear / Gap History (plain context + 1–2 highlights)',
    labelHobby: 'Hobby-to-Pro Crossover (4 commercial/KPI/boundary checks)',
    labelResume: 'Resume Text (Markdown, Plaintext, or resume.json)',
    localHint: 'Browser FileReader only',
    labelJd: 'Target JD (Optional: keyword baseline & compliance check)',
    lensesHeading: 'Five Reader Spectra (HR + 4 Interviewer Lenses)',
    findingsHeading: 'Deterministic Anti-AI-Bloat & Metric-Provenance Scan',
    triageHeading: 'Bullet Triage: Keep / Narrow / Cut',
    probesHeading: '3-Tier Cascading Probe Trees ("Video Player Test")',
    probesRulePill: 'Keep trade-offs for interviews · Not stuffed on page',
    bridgeHeading: 'Interview Compass Bridge (Domains A–H & 1–4 Evidence Anchors)',
    bridgeProfileLink: 'Open Interview Compass with Role + Stage Context ↗',
    diffHeading: 'Over-Packaged ("Before") vs Evidence-Grounded ("After") Diff',
    footerBoundary: 'Hard Boundary: Zero 0–100 composite score, zero hire/reject verdict, zero 1-click rewrite. Editing yields ~20%–30% upside within real competence.',
    footerEssay: 'Source Essay: How to Revise Your Resume',
    kpi1Label: 'Composite Score / Verdict',
    kpi1Val: 'Intentionally Omitted',
    kpi1Sub: '5 separate reader perspectives instead of one scalar badge',
    kpi2Label: '20%–30% Editing Ceiling',
    kpi3Label: 'Scanner Signals Flagged',
    kpi4Label: 'Bullet Triage (Keep / Narrow / Cut)',
    noFindings: 'No attribution inflation, denominator-free metrics, or AI veneer flags triggered; proceed to 3-tier oral probe rehearsal.',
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
  },
};

const params = new URLSearchParams(window.location.search);
const initialLang = params.get('lang') === 'zh' || params.get('lang') === 'zh-CN' ? 'zh-CN' : 'en';
const initialTab = ['spectra', 'probes', 'diff'].includes(params.get('tab') ?? '') ? params.get('tab') : 'spectra';
const initialPreset = getPresetById(params.get('preset') ?? 'campus-new-grad');
const initialVariant = params.get('variant') === 'after' ? 'after' : 'before';

const state = {
  locale: initialLang,
  tab: initialTab,
  presetId: initialPreset.id,
  variant: initialVariant,
  stage: initialPreset.stage,
  role: initialPreset.role,
  nonLinearHistory: initialPreset.defaultNonLinearHistory,
  hobbyCrossover: initialPreset.defaultHobbyCrossover,
  triageFilter: 'all',
  customEdited: false,
};

const els = {
  langZhBtn: document.getElementById('lang-zh-btn'),
  langEnBtn: document.getElementById('lang-en-btn'),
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
  fileUpload: document.getElementById('file-upload'),
  viewSpectra: document.getElementById('view-spectra'),
  viewProbes: document.getElementById('view-probes'),
  viewDiff: document.getElementById('view-diff'),
  lensesGrid: document.getElementById('lenses-grid'),
  ceilingBanner: document.getElementById('ceiling-banner'),
  findingsList: document.getElementById('findings-list'),
  triageFilters: document.getElementById('triage-filters'),
  triageGrid: document.getElementById('triage-grid'),
  probeGrid: document.getElementById('probe-grid'),
  bridgeGrid: document.getElementById('bridge-grid'),
  bridgeProfileLink: document.getElementById('bridge-profile-link'),
  diffColumns: document.getElementById('diff-columns'),
  diffSummaryPill: document.getElementById('diff-summary-pill'),
  diffPersonaNote: document.getElementById('diff-persona-note'),
};

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

function loadPresetText() {
  const preset = getPresetById(state.presetId);
  const langKey = state.locale === 'en' ? 'en' : 'zh';
  els.resumeInput.value = preset[state.variant][langKey];
  els.jdInput.value = preset.jdSample[langKey];
  state.stage = preset.stage;
  state.role = preset.role;
  state.nonLinearHistory = preset.defaultNonLinearHistory;
  state.hobbyCrossover = preset.defaultHobbyCrossover;
  els.toggleNonlinear.checked = state.nonLinearHistory;
  els.toggleHobby.checked = state.hobbyCrossover;
  state.customEdited = false;
  populateSelects();
}

function syncTabs() {
  els.tabSpectra.classList.toggle('active', state.tab === 'spectra');
  els.tabProbes.classList.toggle('active', state.tab === 'probes');
  els.tabDiff.classList.toggle('active', state.tab === 'diff');
  els.viewSpectra.classList.toggle('hidden', state.tab !== 'spectra');
  els.viewProbes.classList.toggle('hidden', state.tab !== 'probes');
  els.viewDiff.classList.toggle('hidden', state.tab !== 'diff');
  els.variantBeforeBtn.classList.toggle('active', state.variant === 'before');
  els.variantAfterBtn.classList.toggle('active', state.variant === 'after');
}

function renderStaticCopy() {
  const t = UI[state.locale];
  document.documentElement.lang = state.locale;
  els.langZhBtn.classList.toggle('active', state.locale === 'zh-CN');
  els.langEnBtn.classList.toggle('active', state.locale === 'en');
  els.subtitle.textContent = t.subtitle;
  els.privacyBadge.textContent = t.privacyBadge;
  els.noScoreBadge.textContent = t.noScoreBadge;
  els.tabSpectra.textContent = t.tabSpectra;
  els.tabProbes.textContent = t.tabProbes;
  els.tabDiff.textContent = t.tabDiff;
  els.copyPromptBtn.textContent = t.copyPrompt;
  els.copyBriefBtn.textContent = t.copyBrief;

  document.getElementById('input-panel-heading').textContent = t.inputHeading;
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
  document.getElementById('triage-heading').textContent = t.triageHeading;
  document.getElementById('probes-heading').textContent = t.probesHeading;
  document.getElementById('probes-rule-pill').textContent = t.probesRulePill;
  document.getElementById('bridge-heading').textContent = t.bridgeHeading;
  els.bridgeProfileLink.textContent = t.bridgeProfileLink;
  document.getElementById('diff-heading').textContent = t.diffHeading;
  document.getElementById('footer-boundary').textContent = t.footerBoundary;
  document.getElementById('footer-essay-link').textContent = t.footerEssay;
  els.compassTopLink.href =
    state.locale === 'zh-CN'
      ? 'https://liyuk.github.io/interview-compass/zh/'
      : 'https://liyuk.github.io/interview-compass/';
}

let lastReport = null;

function renderAll() {
  renderStaticCopy();
  syncTabs();

  const t = UI[state.locale];
  const report = analyzeResume({
    resumeText: els.resumeInput.value,
    stage: state.stage,
    role: state.role,
    nonLinearHistory: state.nonLinearHistory,
    hobbyCrossover: state.hobbyCrossover,
    locale: state.locale,
    jdText: els.jdInput.value,
  });
  lastReport = report;

  // KPI summary strip (strictly non-scoring)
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

  // Stage proof pill
  document.getElementById('stage-proof-pill').textContent = pickText(report.meta.stage.label, state.locale);

  // 5-Lens Diagnostic Board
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

  // Ceiling Banner
  els.ceilingBanner.className = `ceiling-banner risk-${report.ceiling.riskLevel}`;
  els.ceilingBanner.innerHTML = `
    <div>
      <strong>${esc(t.ceilingLabels[report.ceiling.riskLevel])}</strong> — ${esc(pickText(report.ceiling.ceilingRuleReminder, state.locale))}
      <div style="font-size:12px;margin-top:3px;color:var(--ink-secondary);">${esc(pickText(report.ceiling.overreachWarnings[0], state.locale))}</div>
    </div>
    <span class="badge">${esc(report.meta.policyNote[state.locale === 'en' ? 'en' : 'zh'])}</span>
  `;

  // Scanner Findings
  document.getElementById('findings-count-pill').textContent = `${report.findings.length} ${state.locale === 'en' ? 'signals' : '项'}`;
  if (report.findings.length === 0) {
    els.findingsList.innerHTML = `<div class="finding-card" style="border-left-color:var(--prism-teal);">${esc(t.noFindings)}</div>`;
  } else {
    els.findingsList.innerHTML = report.findings
      .map((f) => {
        const badgeClass =
          f.severity === 'critical' ? 'badge-red' : f.severity === 'warning' ? 'badge-amber' : 'badge-blue';
        return `
          <article class="finding-card sev-${esc(f.severity)}">
            <div class="finding-top">
              <span class="badge ${badgeClass}">${esc(f.severity.toUpperCase())}</span>
              <span class="badge">${esc(f.ruleId)}</span>
              <span class="badge">L${f.line}</span>
              ${f.matchedSpans.slice(0, 4).map((s) => `<span class="badge badge-indigo">${esc(s)}</span>`).join('')}
            </div>
            <div class="finding-quote">${esc(f.bulletText)}</div>
            <div class="finding-why">${esc(pickText(f.whyItBreaks, state.locale))}</div>
            <div class="finding-prompt">${esc(pickText(f.calibrationPrompt, state.locale))}</div>
            ${f.qualitativeFallback ? `<div class="finding-why" style="margin-top:4px;"><em>${esc(pickText(f.qualitativeFallback, state.locale))}</em></div>` : ''}
          </article>
        `;
      })
      .join('');
  }

  // Tab 2: Triage + 3-Tier Probes + Interview Compass Bridge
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
          <div class="finding-quote" style="font-size:11.5px;margin-bottom:4px;">${esc(item.text)}</div>
          <div class="finding-why" style="font-size:11.5px;margin-bottom:0;">${esc(pickText(item.rationale, state.locale))}</div>
        </article>
      `;
    })
    .join('');

  // 3-Tier Probes
  els.probeGrid.innerHTML = report.probeTrees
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

  // Interview Compass Bridge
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
}

// Event wiring
els.langZhBtn.addEventListener('click', () => {
  state.locale = 'zh-CN';
  if (!state.customEdited) loadPresetText();
  else populateSelects();
  renderAll();
});

els.langEnBtn.addEventListener('click', () => {
  state.locale = 'en';
  if (!state.customEdited) loadPresetText();
  else populateSelects();
  renderAll();
});

for (const btn of [els.tabSpectra, els.tabProbes, els.tabDiff]) {
  btn.addEventListener('click', () => {
    state.tab = btn.dataset.tab ?? 'spectra';
    syncTabs();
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

els.fileUpload.addEventListener('change', () => {
  const file = els.fileUpload.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      els.resumeInput.value = reader.result;
      state.customEdited = true;
      renderAll();
    }
  };
  reader.readAsText(file);
});

els.triageFilters.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  const filter = target.dataset.triageFilter;
  if (!filter) return;
  state.triageFilter = filter;
  renderAll();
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

els.copyPromptBtn.addEventListener('click', () => {
  if (!lastReport) return;
  copyWithFlash(els.copyPromptBtn, buildExternalCalibrationPrompt(lastReport));
});

els.copyBriefBtn.addEventListener('click', () => {
  if (!lastReport) return;
  copyWithFlash(els.copyBriefBtn, lastReport.compassBridge.defenseBriefMarkdown);
});

loadPresetText();
renderAll();
