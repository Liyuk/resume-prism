import { ROLE_PROFILES, STAGE_PROFILES } from "./catalog.js";
/**
 * Generates a zero-collection, copyable external LLM review prompt aligned with
 * Liyuk/interview-compass's buildQuestionAnalysisPrompt rules:
 * - Cite exact words only
 * - Never rewrite bullets or generate a script
 * - Never assign a 0-100 score or hire/reject decision
 */
export function buildExternalCalibrationPrompt(report) {
    const { locale, stage, role, nonLinearHistory, hobbyCrossover } = report.meta.context;
    const stageProfile = STAGE_PROFILES[stage];
    const roleProfile = ROLE_PROFILES[role];
    const en = locale === 'en';
    const topFlags = report.findings.slice(0, 6);
    if (en) {
        return [
            '# Resume Prism Oral Defense & Calibration Prompt (Zero Ghostwriting)',
            'Act as an experienced hiring panel (Cross-Check + Fundamentals + Direct HM). Use ONLY the resume excerpts and my oral responses.',
            '',
            '## Context',
            `- Target Role: ${roleProfile.label.en}`,
            `- Target Stage: ${stageProfile.label.en} (${stageProfile.whatItMustProve.en})`,
            `- Non-Linear / Gap History Mode: ${nonLinearHistory ? 'Enabled' : 'Disabled'}`,
            `- Hobby-to-Pro Crossover Mode: ${hobbyCrossover ? 'Enabled (check commercial model, people work, KPIs, passion-vs-role boundary)' : 'Disabled'}`,
            '',
            '## Diagnostic Flags Already Detected',
            ...(topFlags.length
                ? topFlags.map((f) => `- [L${f.line} | ${f.ruleId}] "${f.bulletText}"`)
                : ['- No high-severity phrasing bloat flagged; proceed directly to L1 -> L2 -> L3 oral probing.']),
            '',
            '## Strict Constraints',
            '1. DO NOT rewrite my resume bullets, generate a summary, or write a sample interview script.',
            '2. DO NOT assign a 0-100 score or predict hire/reject.',
            '3. Ask me ONE bullet at a time across 3 cascading layers: L1 Context & Ownership -> L2 Mechanism & Alternative Rejected -> L3 Failure Mode & Metric Causality.',
            '4. Whenever I cannot answer a baseline, denominator, or personal slice, mark it explicitly as "Evidence Gap: narrow or cut from resume" and cite the exact words.',
            '',
            '## Resume Excerpt',
            report.parsed.rawText,
        ].join('\n');
    }
    return [
        '# Resume Prism 面试官追问演练提示词（严禁代写改稿）',
        '请你扮演由“交叉验证面试官 + 基础面面试官 + 直属招聘主管”组成的真实面试组，仅依据下方简历原文和我的口头回答进行追问与核验。',
        '',
        '## 目标校准上下文',
        `- 目标方向：${roleProfile.label.zh}`,
        `- 目标阶段：${stageProfile.label.zh}（${stageProfile.whatItMustProve.zh}）`,
        `- 非连续/转岗经历模式：${nonLinearHistory ? '已开启' : '未开启'}`,
        `- 圈内爱好跨界模式：${hobbyCrossover ? '已开启（重点核对商业模式、人际协作、KPI考核、热爱与职责边界）' : '未开启'}`,
        '',
        '## 规则扫描已标记的风险句子',
        ...(topFlags.length
            ? topFlags.map((f) => `- [L${f.line} | ${f.ruleId}] “${f.bulletText}”`)
            : ['- 未命中高危包装套话；直接按 L1 -> L2 -> L3 逐层检验真实深度即可。']),
        '',
        '## 严格禁止与输出要求',
        '1. 严禁替我改写简历句子、严禁输出“优化后版本”或背诵示范稿。',
        '2. 严禁给出 0–100 综合评分或录用/淘汰判断。',
        '3. 每次只挑 1 条核心经历，按“L1 背景归属与基线 -> L2 底层机制与放弃的方案 -> L3 线上故障与因果界限”逐层向我追问。',
        '4. 凡是我答不上基线口径、同行分工或失败细节的地方，明确标出“证据缺口：建议从简历中收窄或删掉该半句”，并引用简历原句。',
        '',
        '## 简历原文',
        report.parsed.rawText,
    ].join('\n');
}
