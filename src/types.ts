export type Locale = 'zh-CN' | 'en';

export type TargetRole =
  | 'engineering'
  | 'frontend'
  | 'backend'
  | 'mobile'
  | 'ai-engineer'
  | 'data';

export type StageId = 'intern' | 'campus' | 'mid-senior' | 'em';

export type CompassStageId =
  | 'junior-engineer'
  | 'mid-level-engineer'
  | 'senior-engineer'
  | 'staff-engineer'
  | 'engineering-manager'
  | 'manager-of-managers';

export interface BilingualText {
  zh: string;
  en: string;
}

export interface StageProfile {
  id: StageId;
  compassStageId: CompassStageId;
  tier: 'entry' | 'independent' | 'senior' | 'manager';
  label: BilingualText;
  summary: BilingualText;
  whatItMustProve: BilingualText;
  keywordStrategy: BilingualText;
  maxRecommendedHighlightsPerExperience: number;
}

export interface TargetRoleProfile {
  id: TargetRole;
  label: BilingualText;
  evidenceFocus: BilingualText;
  coreKeywords: string[];
}

export interface ContextOptions {
  stage: StageId;
  role: TargetRole;
  nonLinearHistory: boolean;
  hobbyCrossover: boolean;
  locale: Locale;
  jdText?: string;
}

export type ParsedSectionKind =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | 'other';

export type MetricKind =
  | 'percentage'
  | 'multiplier'
  | 'latency'
  | 'scale'
  | 'currency';

export interface MetricToken {
  raw: string;
  kind: MetricKind;
  hasBaseline: boolean;
  hasWindow: boolean;
  hasDenominator: boolean;
  hasCounterMetric: boolean;
}

export interface ParsedBullet {
  id: string;
  line: number;
  section: ParsedSectionKind;
  experienceTitle: string;
  raw: string;
  cleanText: string;
  metrics: MetricToken[];
  techTerms: string[];
  authorityVerbs: string[];
  executionOpeners: string[];
  aiCliches: string[];
  hasValueChainSignal: boolean;
  hasResourceMobilizationSignal: boolean;
  hasComplianceSignal: boolean;
  hasFailureOrTradeoffSignal: boolean;
  hasTeamScopeSignal: boolean;
  hasPersonalSliceSignal: boolean;
}

export interface ParsedSection {
  kind: ParsedSectionKind;
  heading: string;
  startLine: number;
  bulletIds: string[];
}

export interface ParsedResume {
  sourceFormat: 'markdown' | 'json-resume';
  rawText: string;
  lines: string[];
  sections: ParsedSection[];
  bullets: ParsedBullet[];
  experienceCount: number;
  dateRanges: string[];
  hasGapOrTransitionSignals: boolean;
  hasPlainContextStatement: boolean;
  hasHobbySignals: boolean;
  hasCommercialContextSignal: boolean;
  hasPeopleWorkSignal: boolean;
  hasKpiBoundarySignal: boolean;
  allTechTerms: string[];
}

export type ScannerRuleId =
  | 'attribution-inflation'
  | 'denominator-free-metric'
  | 'execution-log'
  | 'stage-mismatch'
  | 'ai-veneer-ceiling'
  | 'section-bloat'
  | 'non-linear-narrative'
  | 'hobby-boundary-gap';

export type FlagSeverity = 'critical' | 'warning' | 'caution';

export type TriageAction = 'keep' | 'narrow' | 'cut';

export interface CalibrationChecklist {
  goal: BilingualText;
  boundary: BilingualText;
  choice: BilingualText;
  verification: BilingualText;
}

export interface ScannerFinding {
  id: string;
  bulletId: string;
  line: number;
  bulletText: string;
  ruleId: ScannerRuleId;
  severity: FlagSeverity;
  matchedSpans: string[];
  whyItBreaks: BilingualText;
  calibrationPrompt: BilingualText;
  checklist: CalibrationChecklist;
  qualitativeFallback?: BilingualText;
}

export interface BulletTriage {
  bulletId: string;
  line: number;
  section: ParsedSectionKind;
  experienceTitle: string;
  text: string;
  action: TriageAction;
  rationale: BilingualText;
  findingIds: string[];
  loadBearingRank: number;
  checklist: CalibrationChecklist;
}

export interface EditingCeilingAssessment {
  riskLevel: 'within-ceiling' | 'borderline-overreach' | 'exceeds-defensible-depth';
  flaggedBulletRatio: number;
  unanchoredClaimCount: number;
  totalBulletCount: number;
  ceilingRuleReminder: BilingualText;
  overreachWarnings: BilingualText[];
}

export type ReaderLensId =
  | 'hr-screener'
  | 'fundamentals'
  | 'cross-check'
  | 'hiring-manager'
  | 'skip-level';

export type LensPosture = 'grounded' | 'needs-calibration' | 'probe-heavy';

export interface LensDiagnosis {
  lensId: ReaderLensId;
  order: 1 | 2 | 3 | 4 | 5;
  readerTitle: BilingualText;
  coreQuestion: BilingualText;
  posture: LensPosture;
  observations: BilingualText[];
  failureRisks: BilingualText[];
  calibrationPrompts: BilingualText[];
  evidenceCitations: string[];
}

export type ProbeTier = 'L1' | 'L2' | 'L3';

export interface ProbeQuestion {
  tier: ProbeTier;
  tierLabel: BilingualText;
  lensOwner: BilingualText;
  question: BilingualText;
  whatItExposes: BilingualText;
  triggeredBy: string[];
}

export interface BulletProbeTree {
  bulletId: string;
  line: number;
  bulletText: string;
  triageAction: TriageAction;
  domainPackId: string;
  domainPackLabel: BilingualText;
  probes: [ProbeQuestion, ProbeQuestion, ProbeQuestion];
  defenseReminder: BilingualText;
  selfCheckPrompt: BilingualText;
}

export type CompassDomainLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export type CompassDomainId =
  | 'professional'
  | 'domain-modeling'
  | 'value-direction'
  | 'delivery'
  | 'collaboration'
  | 'people-organization'
  | 'learning-adaptation'
  | 'work-responsibility';

export interface EvidenceAnchorMirror {
  claimedPosture: BilingualText;
  level1: BilingualText;
  level2: BilingualText;
  level3: BilingualText;
  level4: BilingualText;
}

export interface CompassBridgeItem {
  domainLetter: CompassDomainLetter;
  domainId: CompassDomainId;
  domainName: BilingualText;
  leafId: string;
  leafName: BilingualText;
  domainUrl: string;
  leafUrl: string;
  triggeredByRules: ScannerRuleId[];
  reason: BilingualText;
  evidenceAnchorsMirror: EvidenceAnchorMirror;
  suggestedQuestionId: string;
  suggestedQuestionUrl: string;
  suggestedPathId?: string;
  suggestedPathUrl?: string;
  practiceChecklist: BilingualText[];
}

export interface JdAlignmentSummary {
  provided: boolean;
  matchedKeywords: string[];
  missingKeywords: string[];
  complianceRequired: boolean;
  complianceSignalsInResume: boolean;
  observations: BilingualText[];
}

export interface DiagnosticReport {
  meta: {
    engineVersion: string;
    stage: StageProfile;
    role: TargetRoleProfile;
    context: ContextOptions;
    policyNote: BilingualText;
  };
  parsed: ParsedResume;
  jdAlignment: JdAlignmentSummary;
  lenses: [
    LensDiagnosis,
    LensDiagnosis,
    LensDiagnosis,
    LensDiagnosis,
    LensDiagnosis,
  ];
  findings: ScannerFinding[];
  triage: BulletTriage[];
  ceiling: EditingCeilingAssessment;
  probeTrees: BulletProbeTree[];
  compassBridge: {
    profileUrl: string;
    collectionUrl: string;
    items: CompassBridgeItem[];
    defenseBriefMarkdown: string;
  };
}

export interface SyntheticPreset {
  id: string;
  seed: number;
  stage: StageId;
  role: TargetRole;
  defaultNonLinearHistory: boolean;
  defaultHobbyCrossover: boolean;
  title: BilingualText;
  personaSummary: BilingualText;
  jdSample: BilingualText;
  before: BilingualText;
  after: BilingualText;
}
