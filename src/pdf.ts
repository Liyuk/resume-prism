export interface PdfRawTextItem {
  str: string;
  transform?: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
}

export interface PdfPositionedItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfPageInput {
  pageNumber: number;
  items: PdfRawTextItem[];
}

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  lineCount: number;
  bulletCount: number;
  hasTextLayer: boolean;
}

export interface PdfJsDocumentProxy {
  numPages: number;
  getPage(pageNumber: number): Promise<{
    getTextContent(): Promise<{ items: Array<PdfRawTextItem | Record<string, unknown>> }>;
  }>;
  destroy?: () => Promise<void> | void;
}

export interface PdfJsModuleLike {
  GlobalWorkerOptions?: {
    workerSrc: string;
  };
  getDocument(params: {
    data: Uint8Array;
    useWorkerFetch?: boolean;
    isEvalSupported?: boolean;
    disableFontFace?: boolean;
    verbosity?: number;
  }): { promise: Promise<PdfJsDocumentProxy> };
}

export interface PdfExtractOptions {
  pdfjsLib?: PdfJsModuleLike;
  workerSrc?: string;
  onProgress?: (info: { page: number; totalPages: number }) => void;
}

const BULLET_PREFIX_RE = /^(?:[-*•●◦▪▫‣⁃\u2022\u25cf\u25e6\u25aa\uf0b7]|o\s+(?=[A-Z\u4e00-\u9fff]))\s*/;
const STANDALONE_BULLET_RE = /^[-*•●◦▪▫‣⁃\u2022\u25cf\u25e6\u25aa\uf0b7]$/;
const SECTION_HEADING_RE =
  /^(?:summary|profile|about|objective|experience|work experience|professional experience|employment|projects|selected projects|education|skills|technical skills|core competencies|个人总结|个人简介|核心优势|工作经历|实习经历|工作履历|项目经历|教育背景|专业技能)[:：]?$/i;
const DATE_RANGE_RE =
  /(?:20\d{2}|19\d{2})(?:[./-]\d{1,2})?\s*[-–—~至to]+\s*(?:(?:20\d{2}|19\d{2})(?:[./-]\d{1,2})?|至今|现在|present|now|current)/i;

interface PositionedRow {
  baselineY: number;
  avgHeight: number;
  minX: number;
  text: string;
}

function isCjkChar(ch: string): boolean {
  return /[\u4e00-\u9fff]/.test(ch);
}

function normalizeSectionOrBulletLine(line: string): string {
  const trimmed = line.replace(/\s+/g, ' ').trim();
  if (!trimmed) return '';
  if (STANDALONE_BULLET_RE.test(trimmed)) return '-';

  const numbered = /^(\d+\.)\s+(.+)$/.exec(trimmed);
  if (numbered) {
    return `${numbered[1]} ${numbered[2]!.trim()}`;
  }

  if (/^[-*•●◦▪▫‣⁃\u2022\u25cf\u25e6\u25aa\uf0b7]\s+/.test(trimmed)) {
    return `- ${trimmed.replace(BULLET_PREFIX_RE, '').trim()}`;
  }

  // Handle tight bullet glyphs without a space like "•Built", "•主导", "-Built", "*Built"
  if (/^[-*•●◦▪▫‣⁃\u2022\u25cf\u25e6\u25aa\uf0b7](?=[A-Za-z0-9\u4e00-\u9fff])/.test(trimmed)) {
    return `- ${trimmed.slice(1).trim()}`;
  }

  const headingCandidate = trimmed.replace(/[:：]$/, '').trim();
  if (!trimmed.startsWith('#') && SECTION_HEADING_RE.test(headingCandidate)) {
    return `## ${headingCandidate}`;
  }

  return trimmed;
}

function isRoleOrHeaderLine(line: string): boolean {
  if (!line) return false;
  if (line.startsWith('#')) return true;
  if (DATE_RANGE_RE.test(line)) return true;
  if (/\s@\s|\|/.test(line) && line.length <= 120) return true;
  if (/^[A-Z][A-Za-z0-9\s.&/-]{2,50}\s+[—–-]\s+[A-Z]/.test(line)) return true;
  return false;
}

function shouldMergeWrappedContinuation(
  prevLine: string,
  currLine: string,
  prevRow: PositionedRow,
  currRow: PositionedRow,
): boolean {
  if (!prevLine.startsWith('- ')) return false;
  if (!currLine || currLine.startsWith('- ') || /^\d+\.\s+/.test(currLine)) return false;
  if (currLine.startsWith('#') || isRoleOrHeaderLine(currLine)) return false;

  const verticalGap = prevRow.baselineY - currRow.baselineY;
  const maxWrapGap = Math.max(prevRow.avgHeight, currRow.avgHeight) * 2.1;
  if (verticalGap < 0 || verticalGap > maxWrapGap) return false;

  const prevEndsTerminal = /[.。!！?？;；]$/.test(prevLine);
  const currStartsLowerOrContinuation = /^[a-z0-9),%\]\u4e00-\u9fff]/.test(currLine);
  const indentedBody = currRow.minX >= prevRow.minX + 4;

  return !prevEndsTerminal || currStartsLowerOrContinuation || indentedBody;
}

function joinTokensOnRow(items: PdfPositionedItem[]): string {
  if (items.length === 0) return '';
  let out = '';
  let prev: PdfPositionedItem | undefined;

  for (const item of items) {
    const chunk = item.str;
    if (!chunk) continue;
    if (!prev) {
      out += chunk.trimStart();
      prev = item;
      continue;
    }

    const prevTrimmedEnd = out.replace(/\s+$/, '');
    const nextTrimmedStart = chunk.replace(/^\s+/, '');
    if (!nextTrimmedStart) {
      continue;
    }

    const hadExplicitSpace = /\s$/.test(out) || /^\s/.test(chunk);
    const gap = item.x - (prev.x + prev.width);
    const refHeight = Math.max(8, Math.min(prev.height, item.height));
    const tail = prevTrimmedEnd.slice(-1);
    const head = nextTrimmedStart.slice(0, 1);
    const cjkPair = isCjkChar(tail) && isCjkChar(head);
    const threshold = cjkPair ? refHeight * 0.55 : Math.max(1.2, refHeight * 0.14);

    if (cjkPair) {
      out = gap > threshold ? `${prevTrimmedEnd} ${nextTrimmedStart}` : `${prevTrimmedEnd}${nextTrimmedStart}`;
    } else if (hadExplicitSpace || gap > threshold) {
      out = `${prevTrimmedEnd} ${nextTrimmedStart}`;
    } else {
      out = `${prevTrimmedEnd}${nextTrimmedStart}`;
    }
    prev = item;
  }

  return out.replace(/\s+/g, ' ').trim();
}

export function reconstructPdfPageRows(rawItems: PdfRawTextItem[]): PositionedRow[] {
  const positioned: PdfPositionedItem[] = [];
  for (const item of rawItems) {
    if (typeof item.str !== 'string' || !item.str.trim()) continue;
    const t = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 12, 0, 0];
    const x = typeof t[4] === 'number' ? t[4] : 0;
    const y = typeof t[5] === 'number' ? t[5] : 0;
    const height =
      typeof item.height === 'number' && item.height > 0
        ? item.height
        : Math.max(8, Math.abs(typeof t[3] === 'number' ? t[3] : 12));
    const width =
      typeof item.width === 'number' && item.width >= 0
        ? item.width
        : item.str.length * height * 0.45;

    positioned.push({ str: item.str, x, y, width, height });
  }

  if (positioned.length === 0) return [];

  // Reading order: top-to-bottom (higher y first), then left-to-right (lower x first).
  positioned.sort((a, b) => {
    const dy = b.y - a.y;
    if (Math.abs(dy) > Math.max(2.5, Math.min(a.height, b.height) * 0.45)) {
      return dy;
    }
    return a.x - b.x;
  });

  const groups: Array<{ baselineY: number; avgHeight: number; items: PdfPositionedItem[] }> = [];
  for (const item of positioned) {
    const current = groups[groups.length - 1];
    if (!current) {
      groups.push({ baselineY: item.y, avgHeight: item.height, items: [item] });
      continue;
    }
    const tol = Math.max(2.5, Math.min(current.avgHeight, item.height) * 0.45);
    if (Math.abs(item.y - current.baselineY) <= tol) {
      current.items.push(item);
      current.avgHeight = (current.avgHeight * (current.items.length - 1) + item.height) / current.items.length;
    } else {
      groups.push({ baselineY: item.y, avgHeight: item.height, items: [item] });
    }
  }

  const rows: PositionedRow[] = [];
  for (const group of groups) {
    group.items.sort((a, b) => a.x - b.x);
    const text = joinTokensOnRow(group.items);
    if (!text) continue;
    const firstNonSpace = group.items.find((i) => i.str.trim().length > 0) ?? group.items[0]!;
    rows.push({
      baselineY: group.baselineY,
      avgHeight: group.avgHeight,
      minX: firstNonSpace.x,
      text,
    });
  }

  return rows;
}

export function reconstructPdfResumeText(pages: PdfPageInput[]): PdfExtractionResult {
  const allLines: string[] = [];
  let sawCandidateHeader = false;

  const sortedPages = [...pages].sort((a, b) => a.pageNumber - b.pageNumber);
  for (const page of sortedPages) {
    const rows = reconstructPdfPageRows(page.items);
    const mergedRows: Array<{ line: string; row: PositionedRow }> = [];

    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i]!;
      let normalized = normalizeSectionOrBulletLine(row.text);
      if (!normalized) continue;

      if (normalized === '-' && i + 1 < rows.length) {
        const nextRow = rows[i + 1]!;
        const nextNormalized = normalizeSectionOrBulletLine(nextRow.text);
        if (nextNormalized && !nextNormalized.startsWith('## ')) {
          normalized = nextNormalized.startsWith('- ') ? nextNormalized : `- ${nextNormalized}`;
          mergedRows.push({ line: normalized, row: nextRow });
          i += 1;
          continue;
        }
      }

      const prev = mergedRows[mergedRows.length - 1];
      if (prev && shouldMergeWrappedContinuation(prev.line, normalized, prev.row, row)) {
        const joiner = isCjkChar(prev.line.slice(-1)) && isCjkChar(normalized.slice(0, 1)) ? '' : ' ';
        prev.line = `${prev.line}${joiner}${normalized}`;
        prev.row = row;
      } else {
        mergedRows.push({ line: normalized, row });
      }
    }

    for (const entry of mergedRows) {
      let line = entry.line;
      if (
        !sawCandidateHeader &&
        page.pageNumber === (sortedPages[0]?.pageNumber ?? 1) &&
        allLines.length === 0 &&
        !line.startsWith('#') &&
        !line.startsWith('- ') &&
        !DATE_RANGE_RE.test(line) &&
        line.length <= 72
      ) {
        line = `# ${line}`;
        sawCandidateHeader = true;
      } else if (line.startsWith('## ')) {
        sawCandidateHeader = true;
        if (allLines.length > 0 && allLines[allLines.length - 1] !== '') {
          allLines.push('');
        }
      } else if (isRoleOrHeaderLine(line) && !line.startsWith('#') && !line.startsWith('- ')) {
        line = `### ${line}`;
      }
      allLines.push(line);
    }

    if (page !== sortedPages[sortedPages.length - 1] && allLines.length > 0 && allLines[allLines.length - 1] !== '') {
      allLines.push('');
    }
  }

  const text = allLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const nonEmptyLines = text ? text.split('\n').filter((l) => l.trim().length > 0) : [];
  const bulletCount = nonEmptyLines.filter((l) => /^(?:[-*•]|\d+\.)\s+/.test(l.trim())).length;

  return {
    text,
    pageCount: sortedPages.length,
    lineCount: nonEmptyLines.length,
    bulletCount,
    hasTextLayer: nonEmptyLines.length > 0,
  };
}

async function resolveDefaultPdfJsModule(workerSrc?: string): Promise<PdfJsModuleLike> {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
  if (isBrowser) {
    const browserModuleUrl = new URL('../vendor/pdfjs/pdf.min.mjs', import.meta.url).href;
    const mod = (await import(browserModuleUrl)) as unknown as PdfJsModuleLike;
    if (mod.GlobalWorkerOptions) {
      mod.GlobalWorkerOptions.workerSrc =
        workerSrc ?? new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    }
    return mod;
  }

  const nodeSpecifier = 'pdfjs-dist/legacy/build/pdf.mjs';
  const mod = (await import(nodeSpecifier)) as unknown as PdfJsModuleLike;
  return mod;
}

export async function extractTextFromPdfBytes(
  input: Uint8Array | ArrayBuffer,
  options?: PdfExtractOptions,
): Promise<PdfExtractionResult> {
  const view = input instanceof Uint8Array ? input : new Uint8Array(input);
  const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
  const pdfjs = options?.pdfjsLib ?? (await resolveDefaultPdfJsModule(options?.workerSrc));

  const loadingTask = pdfjs.getDocument({
    data: bytes,
    useWorkerFetch: false,
    isEvalSupported: false,
    disableFontFace: true,
    verbosity: 0,
  });

  const doc = await loadingTask.promise;
  try {
    const pages: PdfPageInput[] = [];
    for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
      options?.onProgress?.({ page: pageNum, totalPages: doc.numPages });
      const page = await doc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const rawItems: PdfRawTextItem[] = [];
      for (const entry of textContent.items) {
        if (entry && typeof entry === 'object' && 'str' in entry && typeof entry.str === 'string') {
          rawItems.push(entry as PdfRawTextItem);
        }
      }
      pages.push({ pageNumber: pageNum, items: rawItems });
    }
    return reconstructPdfResumeText(pages);
  } finally {
    if (typeof doc.destroy === 'function') {
      await doc.destroy();
    }
  }
}
