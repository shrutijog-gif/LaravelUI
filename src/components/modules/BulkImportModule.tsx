import React, { useState } from 'react';
import { Home, Download, Upload, CheckCircle2, AlertCircle, FileSpreadsheet } from 'lucide-react';
import ExcelJS from 'exceljs';

type ImportEntityId =
  | 'streams'
  | 'departments'
  | 'programs'
  | 'subjects'
  | 'courses'
  | 'program_course_mapping';

interface EntityConfig {
  id: ImportEntityId;
  label: string;
  description: string;
  headers: string[];
  requiredHeaders: string[];
  sampleRows: string[][];
  storageKey: string;
}

const ENTITIES: EntityConfig[] = [
  {
    id: 'streams',
    label: 'Streams',
    description: 'Import academic streams (e.g., Arts, Commerce, Science).',
    headers: ['Stream Name'],
    requiredHeaders: ['Stream Name'],
    sampleRows: [['Arts'], ['Commerce'], ['Science']],
    storageKey: 'mudhoji_academics_streams',
  },
  {
    id: 'departments',
    label: 'Departments',
    description: 'Import departments mapped to their respective streams.',
    headers: ['Name', 'Stream'],
    requiredHeaders: ['Name', 'Stream'],
    sampleRows: [
      ['Geography', 'Arts'],
      ['Physics', 'Science'],
    ],
    storageKey: 'mudhoji_academics_departments',
  },
  {
    id: 'programs',
    label: 'Programs',
    description: 'Import degree programs with stream, duration, type, pattern, and intake.',
    headers: [
      'Program Name',
      'Program Code',
      'Stream',
      'Duration in month',
      'Program Type',
      'Entry Qualification',
      'Aided/Unaided',
      'Pattern',
      'Program Establishment Year',
      'Intake',
    ],
    requiredHeaders: ['Program Name', 'Stream', 'Program Type'],
    sampleRows: [
      ['Bachelor of Arts', 'BA', 'Arts', '36', 'Under Graduate', '12th', 'Aided', 'Semester', '2015-06-01', '120'],
      ['Bachelor of Science', 'BSC', 'Science', '36', 'Under Graduate', '12th', 'Aided', 'Semester', '2018-06-01', '120'],
    ],
    storageKey: 'mudhoji_academics_programs',
  },
  {
    id: 'subjects',
    label: 'Subjects',
    description: 'Import subjects mapped to departments.',
    headers: ['Subject Name', 'Subject Code', 'Department'],
    requiredHeaders: ['Subject Name', 'Department'],
    sampleRows: [
      ['Geography', 'GEO', 'Geography'],
      ['History', 'HIS', 'History'],
    ],
    storageKey: 'mudhoji_academics_subjects',
  },
  {
    id: 'courses',
    label: 'Courses (Coursework)',
    description: 'Import courses/papers under each subject.',
    headers: ['Course Name', 'Course Code', 'Subject', 'Theory / Practical', 'Teaching Hrs/Week', 'Medium'],
    requiredHeaders: ['Course Name', 'Subject'],
    sampleRows: [
      ['Physical Geography', 'GEO-101', 'Geography', 'Theory', '4', 'English'],
      ['Cartography Lab', 'GEO-102', 'Geography', 'Practical', '2', 'English'],
    ],
    storageKey: 'mudhoji_courses_papers',
  },
  {
    id: 'program_course_mapping',
    label: 'Program–Course Mapping',
    description: 'Import semester-wise Program–Subject–Course mappings. Course Type is optional (fill only if NEP is enabled for that year).',
    headers: ['Academic Year', 'Program', 'Subject', 'Program Year', 'Semester', 'Course Name', 'Course Type'],
    requiredHeaders: ['Academic Year', 'Program', 'Subject', 'Program Year', 'Semester', 'Course Name'],
    sampleRows: [
      ['2025-26', 'Bachelor of Arts', 'Geography', 'First Year (FY)', 'Semester 1', 'Physical Geography', 'Major'],
      ['2025-26', 'Bachelor of Arts', 'Geography', 'First Year (FY)', 'Semester 2', 'Cartography Lab', 'Major'],
    ],
    storageKey: 'mudhoji_program_course_mappings_v2',
  },
];

function loadNames(key: string, field: string, fallback: string[]): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const list = parsed.map((x: any) => x?.[field]).filter(Boolean) as string[];
        if (list.length > 0) return Array.from(new Set(list));
      }
    }
  } catch {
    // ignore
  }
  return fallback;
}

function getDropdownOptions(entityId: ImportEntityId): Record<string, string[]> {
  const streams = loadNames('mudhoji_academics_streams', 'name', ['Arts', 'Commerce', 'Science']);
  const departments = loadNames('mudhoji_academics_departments', 'name', [
    'Geography', 'Physics', 'English', 'Marathi', 'History', 'Chemistry', 'Mathematics',
  ]);
  const programs = loadNames('mudhoji_academics_programs', 'name', [
    'Bachelor of Arts', 'Bachelor of Commerce', 'Bachelor of Science',
  ]);
  const subjects = loadNames('mudhoji_academics_subjects', 'name', [
    'Geography', 'Physics', 'English', 'Marathi', 'History', 'Chemistry', 'Mathematics',
  ]);
  const courses = loadNames('mudhoji_courses_papers', 'courseName', [
    'Introduction to German Literature',
    'Data Structures & Algorithms',
    'Financial Accounting & Auditing',
    'Applied Machine Learning',
  ]);

  switch (entityId) {
    case 'departments':
      return { Stream: streams };
    case 'programs':
      return {
        Stream: streams,
        'Program Type': ['Under Graduate', 'Post Graduate', 'Doctorate', 'Add-on/Vocational Course'],
        'Entry Qualification': ['12th', 'Graduation', 'Post Graduation'],
        'Aided/Unaided': ['Aided', 'Unaided'],
        Pattern: ['Semester', 'Annual'],
      };
    case 'subjects':
      return { Department: departments };
    case 'courses':
      return {
        Subject: subjects,
        'Theory / Practical': ['Theory', 'Practical'],
        Medium: ['English', 'Marathi', 'Hindi'],
      };
    case 'program_course_mapping':
      return {
        'Academic Year': ['2024-25', '2025-26', '2026-27'],
        Program: programs,
        Subject: subjects,
        'Program Year': ['First Year (FY)', 'Second Year (SY)', 'Third Year (TY)', 'Fourth Year (Final)'],
        Semester: ['Semester 1', 'Semester 2', 'Semester 3', 'Semester 4', 'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8'],
        'Course Name': courses,
        'Course Type': [
          'Major',
          'Minor',
          'GEOE (Generic Elective or Open Electives)',
          'SEC (Skill Enhancement Course)',
          'IKS (Indian Knowledge System)',
          'AEC (Ability Enhancement Course)',
          'VEC (Value Education Course)',
          'CC (Co-curricular Course)',
        ],
      };
    default:
      return {};
  }
}

function colLetter(colIndex1Based: number): string {
  let n = colIndex1Based;
  let s = '';
  while (n > 0) {
    const mod = (n - 1) % 26;
    s = String.fromCharCode(65 + mod) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

async function downloadXlsxTemplate(entity: EntityConfig) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(entity.label.slice(0, 31), {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const displayHeaders = entity.headers.map((h) =>
    entity.requiredHeaders.includes(h) ? `${h} *` : h
  );
  ws.addRow(displayHeaders);
  entity.sampleRows.forEach((r) =>
    ws.addRow(r.map((val) => (/^\d+$/.test(val) ? Number(val) : val)))
  );

  const headerRow = ws.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell, colNumber) => {
    const rawHeader = entity.headers[colNumber - 1];
    const isReq = entity.requiredHeaders.includes(rawHeader);
    cell.font = { bold: true, color: { argb: isReq ? 'FFFDE68A' : 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2748' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  entity.headers.forEach((h, idx) => {
    const maxSampleLen = Math.max(h.length, ...entity.sampleRows.map((r) => (r[idx] || '').length));
    ws.getColumn(idx + 1).width = Math.min(42, Math.max(18, maxSampleLen + 6));
  });

  const dropdowns = getDropdownOptions(entity.id);
  const dropdownKeys = Object.keys(dropdowns);
  if (dropdownKeys.length > 0) {
    const listSheet = wb.addWorksheet('_Lists', { state: 'veryHidden' });
    dropdownKeys.forEach((headerName, listIdx) => {
      const colIdx = listIdx + 1;
      const values = dropdowns[headerName];
      values.forEach((val, rowIdx) => {
        listSheet.getCell(rowIdx + 1, colIdx).value = val;
      });
      const targetColIdx = entity.headers.indexOf(headerName) + 1;
      if (targetColIdx > 0 && values.length > 0) {
        const letter = colLetter(colIdx);
        const formula = `_Lists!$${letter}$1:$${letter}$${values.length}`;
        for (let r = 2; r <= 200; r++) {
          ws.getCell(r, targetColIdx).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [formula],
            showErrorMessage: true,
            errorTitle: 'Invalid Selection',
            error: `Please select a valid ${headerName} from the dropdown.`,
          };
        }
      }
    });
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${entity.id}_template.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

async function downloadAllInOneWorkbook() {
  const wb = new ExcelJS.Workbook();
  const listSheet = wb.addWorksheet('_Lists', { state: 'veryHidden' });
  let listColCursor = 1;

  for (const entity of ENTITIES) {
    const ws = wb.addWorksheet(entity.label.slice(0, 31), {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    const displayHeaders = entity.headers.map((h) =>
      entity.requiredHeaders.includes(h) ? `${h} *` : h
    );
    ws.addRow(displayHeaders);
    entity.sampleRows.forEach((r) =>
      ws.addRow(r.map((val) => (/^\d+$/.test(val) ? Number(val) : val)))
    );

    const headerRow = ws.getRow(1);
    headerRow.height = 26;
    headerRow.eachCell((cell, colNumber) => {
      const rawHeader = entity.headers[colNumber - 1];
      const isReq = entity.requiredHeaders.includes(rawHeader);
      cell.font = { bold: true, color: { argb: isReq ? 'FFFDE68A' : 'FFFFFFFF' }, size: 11 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F2748' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
    });

    entity.headers.forEach((h, idx) => {
      const maxSampleLen = Math.max(h.length, ...entity.sampleRows.map((r) => (r[idx] || '').length));
      ws.getColumn(idx + 1).width = Math.min(42, Math.max(18, maxSampleLen + 6));
    });

    const dropdowns = getDropdownOptions(entity.id);
    Object.keys(dropdowns).forEach((headerName) => {
      const values = dropdowns[headerName];
      const targetColIdx = entity.headers.indexOf(headerName) + 1;
      if (targetColIdx > 0 && values.length > 0) {
        const colIdx = listColCursor++;
        values.forEach((val, rowIdx) => {
          listSheet.getCell(rowIdx + 1, colIdx).value = val;
        });
        const letter = colLetter(colIdx);
        const formula = `_Lists!$${letter}$1:$${letter}$${values.length}`;
        for (let r = 2; r <= 200; r++) {
          ws.getCell(r, targetColIdx).dataValidation = {
            type: 'list',
            allowBlank: true,
            formulae: [formula],
            showErrorMessage: true,
            errorTitle: 'Invalid Selection',
            error: `Please select a valid ${headerName} from the dropdown.`,
          };
        }
      }
    });
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'college_onboarding_all_in_one.xlsx';
  a.click();
  URL.revokeObjectURL(url);
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

export const BulkImportModule: React.FC = () => {
  const [activeEntityId, setActiveEntityId] = useState<ImportEntityId>('streams');
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [multiSheetPreview, setMultiSheetPreview] = useState<Array<{ entity: EntityConfig; rows: Record<string, string>[] }>>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeEntity = ENTITIES.find((e) => e.id === activeEntityId)!;

  const processMatrix = (matrix: string[][]) => {
    if (matrix.length < 2) {
      setErrorMsg('File must contain a header row and at least one data row.');
      return;
    }
    const headers = matrix[0].map((h) => h.replace(/\s*\*$/, '').trim());
    const missing = activeEntity.requiredHeaders.filter((h) => !headers.includes(h));
    if (missing.length > 0) {
      setErrorMsg(`Missing required column(s): ${missing.join(', ')}`);
      return;
    }
    const rowErrors: string[] = [];
    const objects = matrix.slice(1).map((r, idx) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, colIdx) => {
        obj[h] = (r[colIdx] || '').trim();
      });
      const missingInRow = activeEntity.requiredHeaders.filter((req) => !obj[req]);
      if (missingInRow.length > 0) {
        rowErrors.push(`Row ${idx + 2}: missing ${missingInRow.join(', ')}`);
      }
      return obj;
    });
    if (rowErrors.length > 0) {
      setErrorMsg(
        `Please fill all mandatory (*) fields before importing. ${rowErrors.slice(0, 5).join(' | ')}${
          rowErrors.length > 5 ? ` (+${rowErrors.length - 5} more)` : ''
        }`
      );
      return;
    }
    setParsedRows(objects);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    setParsedRows([]);
    setMultiSheetPreview([]);
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (file.name.toLowerCase().endsWith('.csv')) {
      const text = await file.text();
      processMatrix(parseCsv(text));
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buffer);
      const visibleSheets = wb.worksheets.filter((ws) => ws.state !== 'veryHidden' && ws.state !== 'hidden');
      if (visibleSheets.length === 0) {
        setErrorMsg('No worksheet found in Excel file.');
        return;
      }

      const readSheetMatrix = (ws: ExcelJS.Worksheet): string[][] => {
        const matrix: string[][] = [];
        ws.eachRow((row) => {
          const vals: string[] = [];
          row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
            vals[colNumber - 1] = String(cell.text || cell.value || '').trim();
          });
          if (vals.some((v) => v !== '')) matrix.push(vals);
        });
        return matrix;
      };

      // Check if this is an All-in-One multi-sheet workbook
      const matchedSheets = visibleSheets
        .map((ws) => ({
          ws,
          entity: ENTITIES.find((ent) => ent.label.slice(0, 31) === ws.name),
        }))
        .filter((x): x is { ws: ExcelJS.Worksheet; entity: EntityConfig } => Boolean(x.entity));

      if (visibleSheets.length > 1 && matchedSheets.length > 1) {
        const allErrors: string[] = [];
        const previews: Array<{ entity: EntityConfig; rows: Record<string, string>[] }> = [];

        for (const { ws, entity } of matchedSheets) {
          const matrix = readSheetMatrix(ws);
          if (matrix.length < 2) continue;
          const headers = matrix[0].map((h) => h.replace(/\s*\*$/, '').trim());
          const missing = entity.requiredHeaders.filter((h) => !headers.includes(h));
          if (missing.length > 0) {
            allErrors.push(`${entity.label}: missing column(s) ${missing.join(', ')}`);
            continue;
          }
          const rows = matrix.slice(1).map((r, idx) => {
            const obj: Record<string, string> = {};
            headers.forEach((h, colIdx) => {
              obj[h] = (r[colIdx] || '').trim();
            });
            const missingInRow = entity.requiredHeaders.filter((req) => !obj[req]);
            if (missingInRow.length > 0) {
              allErrors.push(`${entity.label} Row ${idx + 2}: missing ${missingInRow.join(', ')}`);
            }
            return obj;
          });
          if (rows.length > 0) previews.push({ entity, rows });
        }

        if (allErrors.length > 0) {
          setErrorMsg(
            `Please fix mandatory (*) fields: ${allErrors.slice(0, 5).join(' | ')}${
              allErrors.length > 5 ? ` (+${allErrors.length - 5} more)` : ''
            }`
          );
          return;
        }
        if (previews.length === 0) {
          setErrorMsg('No data rows found in any sheet of the workbook.');
          return;
        }
        setMultiSheetPreview(previews);
        return;
      }

      processMatrix(readSheetMatrix(visibleSheets[0]));
    } catch {
      setErrorMsg('Unable to read Excel file. Please use the downloaded .xlsx template or a valid .csv file.');
    }
  };

  const importEntityRows = (entityId: ImportEntityId, storageKey: string, rows: Record<string, string>[]): number => {

    const DEFAULT_FALLBACKS: Record<string, any[]> = {
      mudhoji_academics_streams: [
        { id: 'str-1', name: 'Arts' },
        { id: 'str-2', name: 'Commerce' },
        { id: 'str-3', name: 'Science' },
      ],
      mudhoji_academics_departments: [
        { id: 'dept-1', name: 'Geography', stream: 'Arts' },
        { id: 'dept-2', name: 'Physics', stream: 'Science' },
        { id: 'dept-3', name: 'English', stream: 'Arts' },
        { id: 'dept-4', name: 'Marathi', stream: 'Arts' },
        { id: 'dept-5', name: 'History', stream: 'Arts' },
        { id: 'dept-6', name: 'Chemistry', stream: 'Science' },
        { id: 'dept-7', name: 'Mathematics', stream: 'Science' },
      ],
      mudhoji_academics_programs: [
        { id: 'prog-1', code: 'BA', name: 'Bachelor of Arts', stream: 'Arts', durationMonths: '36', programType: 'Under Graduate', entryQualification: '12th', aidedType: 'Aided', pattern: 'Semester', establishmentYear: '2015-06-01', intake: '120' },
        { id: 'prog-2', code: 'BCOM', name: 'Bachelor of Commerce', stream: 'Commerce', durationMonths: '36', programType: 'Under Graduate', entryQualification: '12th', aidedType: 'Aided', pattern: 'Semester', establishmentYear: '2016-06-01', intake: '120' },
        { id: 'prog-3', code: 'BSC', name: 'Bachelor of Science', stream: 'Science', durationMonths: '36', programType: 'Under Graduate', entryQualification: '12th', aidedType: 'Aided', pattern: 'Semester', establishmentYear: '2018-06-01', intake: '120' },
      ],
      mudhoji_academics_subjects: [
        { id: 'sub-1', name: 'Geography', code: 'GEO', department: 'Geography' },
        { id: 'sub-2', name: 'Physics', code: 'PHY', department: 'Physics' },
        { id: 'sub-3', name: 'English', code: 'ENG', department: 'English' },
        { id: 'sub-4', name: 'Marathi', code: 'MAR', department: 'Marathi' },
        { id: 'sub-5', name: 'History', code: 'HIS', department: 'History' },
        { id: 'sub-6', name: 'Chemistry', code: 'CHE', department: 'Chemistry' },
        { id: 'sub-7', name: 'Mathematics', code: 'MAT', department: 'Mathematics' },
      ],
    };

    const loadArr = (key: string): any[] => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // ignore
      }
      return DEFAULT_FALLBACKS[key] || [];
    };

    const ts = Date.now();
    let importedCount = 0;

    if (entityId === 'streams') {
      const existing = loadArr(storageKey);
      const names = new Set(existing.map((x) => x.name));
      const added = rows
        .filter((r) => r['Stream Name'] && !names.has(r['Stream Name']))
        .map((r, i) => ({ id: `str-${ts}-${i}`, name: r['Stream Name'] }));
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...added]));
      importedCount = added.length;
    } else if (entityId === 'departments') {
      const existing = loadArr(storageKey);
      const names = new Set(existing.map((x) => x.name));
      const added = rows
        .filter((r) => r['Name'] && r['Stream'] && !names.has(r['Name']))
        .map((r, i) => ({ id: `dept-${ts}-${i}`, name: r['Name'], stream: r['Stream'] }));
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...added]));
      importedCount = added.length;
    } else if (entityId === 'programs') {
      const existing = loadArr(storageKey);
      const names = new Set(existing.map((x) => x.name));
      const added = rows
        .filter((r) => r['Program Name'] && r['Stream'] && r['Program Type'] && !names.has(r['Program Name']))
        .map((r, i) => ({
          id: `prog-${ts}-${i}`,
          name: r['Program Name'],
          code: r['Program Code'] || '',
          stream: r['Stream'],
          durationMonths: r['Duration in month'] || '',
          programType: r['Program Type'],
          entryQualification: r['Entry Qualification'] || '',
          aidedType: r['Aided/Unaided'] || '',
          pattern: r['Pattern'] || '',
          establishmentYear: r['Program Establishment Year'] || '',
          intake: r['Intake'] || '',
        }));
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...added]));
      importedCount = added.length;
    } else if (entityId === 'subjects') {
      const existing = loadArr(storageKey);
      const names = new Set(existing.map((x) => x.name));
      const added = rows
        .filter((r) => r['Subject Name'] && r['Department'] && !names.has(r['Subject Name']))
        .map((r, i) => ({
          id: `sub-${ts}-${i}`,
          name: r['Subject Name'],
          code: r['Subject Code'] || '',
          department: r['Department'],
        }));
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...added]));
      importedCount = added.length;
    } else if (entityId === 'courses') {
      const existing = loadArr(storageKey);
      const names = new Set(existing.map((x) => x.courseName));
      const added = rows
        .filter((r) => r['Course Name'] && r['Subject'] && !names.has(r['Course Name']))
        .map((r, i) => ({
          id: `cp-${ts}-${i}`,
          courseName: r['Course Name'],
          courseCode: r['Course Code'] || '',
          subject: r['Subject'],
          type: r['Theory / Practical'] || '',
          teachingHrsPerWeek: r['Teaching Hrs/Week'] || '',
          medium: r['Medium'] || '',
        }));
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...added]));
      importedCount = added.length;
    } else if (entityId === 'program_course_mapping') {
      const pairsKey = 'mudhoji_program_subject_pairs_v2';
      const existingPairs = loadArr(pairsKey);
      const existingMappings = loadArr(storageKey);
      const newPairs = [...existingPairs];
      const newMappings = [...existingMappings];

      rows.forEach((r, i) => {
        if (!r['Academic Year'] || !r['Program'] || !r['Subject'] || !r['Program Year'] || !r['Semester'] || !r['Course Name']) {
          return;
        }
        let pair = newPairs.find((p) => p.program === r['Program'] && p.subject === r['Subject']);
        if (!pair) {
          pair = { id: `psp2-${ts}-${i}`, program: r['Program'], subject: r['Subject'] };
          newPairs.unshift(pair);
        }
        const exists = newMappings.some(
          (m) =>
            m.pairId === pair.id &&
            m.academicYear === r['Academic Year'] &&
            m.programYear === r['Program Year'] &&
            m.semester === r['Semester'] &&
            m.courseName === r['Course Name']
        );
        if (!exists) {
          newMappings.push({
            id: `pcm2-${ts}-${i}`,
            pairId: pair.id,
            academicYear: r['Academic Year'],
            program: r['Program'],
            programYear: r['Program Year'],
            semester: r['Semester'],
            majorSubject: r['Subject'],
            courseName: r['Course Name'],
            subject: r['Subject'],
            role: r['Course Type'] || '',
          });
          importedCount++;
        }
      });
      localStorage.setItem(pairsKey, JSON.stringify(newPairs));
      localStorage.setItem(storageKey, JSON.stringify(newMappings));
    }

    return importedCount;
  };

  const handleImport = () => {
    if (parsedRows.length === 0) return;
    const count = importEntityRows(activeEntityId, activeEntity.storageKey, parsedRows);
    setSuccessMsg(`Imported ${count} new ${activeEntity.label.toLowerCase()} record(s) into localStorage.`);
    setParsedRows([]);
  };

  const handleImportAll = () => {
    if (multiSheetPreview.length === 0) return;
    const summary: string[] = [];
    multiSheetPreview.forEach(({ entity, rows }) => {
      const count = importEntityRows(entity.id, entity.storageKey, rows);
      summary.push(`${entity.label}: ${count}`);
    });
    setSuccessMsg(`All-in-One import complete (${summary.join(', ')}).`);
    setMultiSheetPreview([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
        <Home className="w-3.5 h-3.5" />
        <span>/</span>
        <span>Academics</span>
        <span>/</span>
        <span className="text-slate-600">Bulk Data Import</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Bulk Data Import</h2>
          <p className="text-xs text-slate-500">
            Download formatted Excel (.xlsx) templates with built-in dropdowns, fill in your data, and upload to import.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={downloadAllInOneWorkbook}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-700 text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download All-in-One (.xlsx)</span>
          </button>
          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload All-in-One (.xlsx)</span>
            <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ENTITIES.map((ent) => {
          const active = ent.id === activeEntityId;
          return (
            <button
              key={ent.id}
              type="button"
              onClick={() => {
                setActiveEntityId(ent.id);
                setParsedRows([]);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
              }`}
            >
              {ent.label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{activeEntity.label}</h3>
            <p className="text-xs text-slate-500">{activeEntity.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadXlsxTemplate(activeEntity)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Excel Template (.xlsx)</span>
            </button>
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Excel / CSV</span>
              <input type="file" accept=".xlsx,.xls,.csv,text/csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600">
          <span className="font-bold text-slate-700">Columns: </span>
          {activeEntity.headers.map((h, i) => (
            <span key={h}>
              {i > 0 && ' • '}
              <span className={activeEntity.requiredHeaders.includes(h) ? 'font-bold text-slate-900' : ''}>
                {h}
                {activeEntity.requiredHeaders.includes(h) ? '*' : ''}
              </span>
            </span>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {multiSheetPreview.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                All-in-One Workbook Ready ({multiSheetPreview.length} sheets)
              </span>
              <button
                type="button"
                onClick={handleImportAll}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Confirm &amp; Import All
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {multiSheetPreview.map(({ entity, rows }) => (
                <div key={entity.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60">
                  <div className="text-xs font-bold text-slate-900">{entity.label}</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {rows.length} row{rows.length === 1 ? '' : 's'} ready to import
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : parsedRows.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Preview ({parsedRows.length} row{parsedRows.length === 1 ? '' : 's'} ready to import)
              </span>
              <button
                type="button"
                onClick={handleImport}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                Confirm &amp; Import
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                    {activeEntity.headers.map((h) => (
                      <th key={h} className="py-2.5 px-3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsedRows.slice(0, 20).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70">
                      {activeEntity.headers.map((h) => (
                        <td key={h} className="py-2 px-3 text-slate-700 whitespace-nowrap">
                          {row[h] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl space-y-1.5">
            <FileSpreadsheet className="w-7 h-7 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-500">
              Download the .xlsx template, select values from the built-in dropdowns in Excel, and upload it here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
