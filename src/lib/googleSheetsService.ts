import { PersistentSpmbRegistration } from './spmbService';

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}

export const SPMB_SHEET_HEADERS = [
  'No. Registrasi',
  'Tanggal Daftar',
  'Nama Lengkap Anak',
  'Tempat & Tgl Lahir',
  'Jenjang',
  'Program Sekolah',
  'Asal Sekolah',
  'Nama Orang Tua / Wali',
  'Nomor WhatsApp',
  'Email',
  'Alamat Domisili',
  'Status Seleksi',
  'Jadwal Observasi',
  'Catatan Panitia',
];

const LEVEL_LABELS: Record<string, string> = {
  paud: 'KOBER (Kelompok Bermain) Cahaya Qolbu',
  tk: 'TK IT (Taman Kanak-Kanak Islam Terpadu) Cahaya Qolbu',
  sdit: 'SDIT Cahaya Qolbu',
};

export function extractSpreadsheetId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return trimmed;
}

export async function createSpmbSpreadsheet(
  accessToken: string,
  title = 'Data Pendaftar SPMB - Yayasan Pendidikan Cahaya Qolbu'
): Promise<SpreadsheetMetadata> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: 'Pendaftar SPMB' } }],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal membuat Google Spreadsheet (${createRes.status}): ${errText}`);
  }

  const created = await createRes.json();
  const spreadsheetId = created.spreadsheetId as string;
  const sheetName =
    (created.sheets?.[0]?.properties?.title as string | undefined) || 'Pendaftar SPMB';

  // Write header row into the newly created sheet
  const headerRange = encodeURIComponent(`${sheetName}!A1:N1`);
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${headerRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [SPMB_SHEET_HEADERS],
      }),
    }
  );

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetNames: [sheetName],
  };
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  rawIdOrUrl: string
): Promise<SpreadsheetMetadata> {
  const spreadsheetId = extractSpreadsheetId(rawIdOrUrl);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Tidak dapat membaca metadata Spreadsheet (${res.status}). Pastikan ID benar dan akun Anda memiliki akses edit.`
    );
  }

  const data = await res.json();
  const sheetNames: string[] = (data.sheets || [])
    .map((s: { properties?: { title?: string } }) => s.properties?.title)
    .filter(Boolean);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Google Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheetNames: sheetNames.length > 0 ? sheetNames : ['Sheet1'],
  };
}

export async function readSheetRows(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string
): Promise<string[][]> {
  const range = encodeURIComponent(`${sheetName}!A1:N200`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${range}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Gagal membaca isi spreadsheet (${res.status}).`);
  }
  const data = await res.json();
  return (data.values as string[][]) || [];
}

export async function syncRegistrationsToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  registrations: PersistentSpmbRegistration[]
): Promise<number> {
  const rows = registrations.map((reg) => [
    reg.registrationNumber,
    reg.submittedAt,
    reg.studentName,
    reg.birthInfo,
    LEVEL_LABELS[reg.level] || reg.level,
    reg.programMode,
    reg.previousSchool,
    reg.parentName,
    reg.parentPhone,
    reg.parentEmail,
    reg.address,
    reg.status,
    reg.observationSchedule,
    reg.notes,
  ]);

  const values = [SPMB_SHEET_HEADERS, ...rows];
  const clearRange = encodeURIComponent(`${sheetName}!A1:N1000`);

  // Clear stale rows first so removed or updated statuses stay exact
  const clearRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${clearRange}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!clearRes.ok) {
    throw new Error(`Gagal membersihkan rentang sheet sebelum sinkronisasi (${clearRes.status}).`);
  }

  const writeRange = encodeURIComponent(`${sheetName}!A1:N${values.length}`);
  const writeRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${writeRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    }
  );

  if (!writeRes.ok) {
    throw new Error(`Gagal menulis data ke Google Spreadsheet (${writeRes.status}).`);
  }

  return registrations.length;
}
