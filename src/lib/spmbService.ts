import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { EducationLevelId } from '../data/schoolData';

export interface PersistentSpmbRegistration {
  registrationNumber: string;
  studentName: string;
  birthInfo: string;
  level: EducationLevelId;
  programMode: 'Fullday School' | 'Boarding School';
  track: string;
  previousSchool: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
  submittedAt: string;
  status:
    | 'Menunggu Verifikasi Berkas'
    | 'Jadwal Observasi Siswa'
    | 'Diterima — Daftar Ulang';
  observationSchedule: string;
  notes: string;
  syncedToSheet: boolean;
}

export interface PublicStatusRecord {
  registrationNumber: string;
  studentName: string;
  level: EducationLevelId;
  programMode: 'Fullday School' | 'Boarding School';
  submittedAt: string;
  status:
    | 'Menunggu Verifikasi Berkas'
    | 'Jadwal Observasi Siswa'
    | 'Diterima — Daftar Ulang';
  observationSchedule: string;
  notes: string;
}

export interface SheetConfigSetting {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetName: string;
  googleFormUrl: string;
  lastSyncedAt: string;
  updatedByEmail: string;
}

export const ADMIN_EMAIL = 'Maulanateguh2324@gmail.com';

const clampStr = (val: string, maxLen: number): string =>
  val.trim().slice(0, maxLen);

export async function submitSpmbRegistration(input: {
  studentName: string;
  birthInfo: string;
  level: EducationLevelId;
  programMode: 'Fullday School' | 'Boarding School';
  previousSchool: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
}): Promise<PersistentSpmbRegistration> {
  const timePart = String(Date.now()).slice(-3);
  const randPart = String(Math.floor(100 + Math.random() * 900));
  const registrationNumber = `SPMB-2027-${timePart}${randPart}`;
  const submittedAt = clampStr(
    new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date()),
    60
  );

  const levelAdjustedProgram: 'Fullday School' | 'Boarding School' =
    input.level === 'sdit' ? input.programMode : 'Fullday School';

  const status: PersistentSpmbRegistration['status'] = 'Menunggu Verifikasi Berkas';
  const observationSchedule = clampStr(
    'Sabtu, 16 Januari 2027 · Menunggu Konfirmasi Jadwal Panitia',
    200
  );
  const notes = clampStr(
    'Data pendaftaran telah tersimpan permanen di basis data sekolah. Mohon siapkan salinan Akta Kelahiran dan KK saat verifikasi berkas.',
    500
  );

  const fullPayload = {
    registrationNumber,
    studentName: clampStr(input.studentName, 120),
    birthInfo: clampStr(input.birthInfo, 120),
    level: input.level,
    programMode: levelAdjustedProgram,
    track: 'Jalur Reguler',
    previousSchool: clampStr(input.previousSchool.trim() || 'Pendaftar Baru', 120),
    parentName: clampStr(input.parentName, 120),
    parentPhone: clampStr(input.parentPhone, 30),
    parentEmail: clampStr(input.parentEmail, 120),
    address: clampStr(input.address.trim(), 250),
    submittedAt,
    status,
    observationSchedule,
    notes,
    syncedToSheet: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const statusPayload = {
    registrationNumber,
    studentName: fullPayload.studentName,
    level: fullPayload.level,
    programMode: fullPayload.programMode,
    submittedAt,
    status,
    observationSchedule,
    notes,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'registrations', registrationNumber), fullPayload);
  batch.set(doc(db, 'registrationStatus', registrationNumber), statusPayload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `registrations/${registrationNumber}`
    );
  }

  return {
    registrationNumber,
    studentName: fullPayload.studentName,
    birthInfo: fullPayload.birthInfo,
    level: fullPayload.level,
    programMode: fullPayload.programMode,
    track: fullPayload.track,
    previousSchool: fullPayload.previousSchool,
    parentName: fullPayload.parentName,
    parentPhone: fullPayload.parentPhone,
    parentEmail: fullPayload.parentEmail,
    address: fullPayload.address,
    submittedAt,
    status,
    observationSchedule,
    notes,
    syncedToSheet: false,
  };
}

export async function lookupPublicStatus(
  registrationNumber: string
): Promise<PublicStatusRecord | null> {
  const cleanId = registrationNumber.trim().toUpperCase();
  if (!/^SPMB-2027-[0-9]{4,6}$/.test(cleanId)) {
    return null;
  }
  const path = `registrationStatus/${cleanId}`;
  try {
    const snap = await getDoc(doc(db, 'registrationStatus', cleanId));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      registrationNumber: data.registrationNumber,
      studentName: data.studentName,
      level: data.level,
      programMode: data.programMode,
      submittedAt: data.submittedAt,
      status: data.status,
      observationSchedule: data.observationSchedule,
      notes: data.notes,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllRegistrationsAdmin(): Promise<
  PersistentSpmbRegistration[]
> {
  const path = 'registrations';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        registrationNumber: data.registrationNumber,
        studentName: data.studentName,
        birthInfo: data.birthInfo,
        level: data.level,
        programMode: data.programMode,
        track: data.track,
        previousSchool: data.previousSchool,
        parentName: data.parentName,
        parentPhone: data.parentPhone,
        parentEmail: data.parentEmail,
        address: data.address,
        submittedAt: data.submittedAt,
        status: data.status,
        observationSchedule: data.observationSchedule,
        notes: data.notes,
        syncedToSheet: Boolean(data.syncedToSheet),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateRegistrationStatusAdmin(
  registrationNumber: string,
  updates: {
    status: PersistentSpmbRegistration['status'];
    observationSchedule: string;
    notes: string;
  }
): Promise<void> {
  const batch = writeBatch(db);
  const cleanSchedule = clampStr(updates.observationSchedule, 200);
  const cleanNotes = clampStr(updates.notes, 500);

  batch.update(doc(db, 'registrations', registrationNumber), {
    status: updates.status,
    observationSchedule: cleanSchedule,
    notes: cleanNotes,
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'registrationStatus', registrationNumber), {
    status: updates.status,
    observationSchedule: cleanSchedule,
    notes: cleanNotes,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `registrations/${registrationNumber}`
    );
  }
}

export async function markRegistrationsSyncedAdmin(
  registrationNumbers: string[]
): Promise<void> {
  if (registrationNumbers.length === 0) return;
  const batch = writeBatch(db);
  for (const regNo of registrationNumbers) {
    batch.update(doc(db, 'registrations', regNo), {
      syncedToSheet: true,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'registrations');
  }
}

export async function getSheetConfigAdmin(): Promise<SheetConfigSetting | null> {
  const path = 'schoolSettings/spmbSheet';
  try {
    const snap = await getDoc(doc(db, 'schoolSettings', 'spmbSheet'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      spreadsheetId: data.spreadsheetId,
      spreadsheetTitle: data.spreadsheetTitle,
      spreadsheetUrl: data.spreadsheetUrl,
      sheetName: data.sheetName,
      googleFormUrl: data.googleFormUrl || '',
      lastSyncedAt: data.lastSyncedAt || '',
      updatedByEmail: data.updatedByEmail,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSheetConfigAdmin(
  config: SheetConfigSetting
): Promise<void> {
  const path = 'schoolSettings/spmbSheet';
  try {
    await setDoc(doc(db, 'schoolSettings', 'spmbSheet'), {
      spreadsheetId: clampStr(config.spreadsheetId, 128),
      spreadsheetTitle: clampStr(config.spreadsheetTitle, 160),
      spreadsheetUrl: clampStr(config.spreadsheetUrl, 300),
      sheetName: clampStr(config.sheetName, 80),
      googleFormUrl: clampStr(config.googleFormUrl, 300),
      lastSyncedAt: clampStr(config.lastSyncedAt, 80),
      updatedByEmail: clampStr(config.updatedByEmail, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitInquiryToFirestore(input: {
  topic: string;
  senderName: string;
  senderPhone: string;
  message: string;
}): Promise<string> {
  const ticketCode = `CQ-${Math.floor(10000 + Math.random() * 89999)}`;
  const path = `inquiries/${ticketCode}`;
  try {
    await setDoc(doc(db, 'inquiries', ticketCode), {
      ticketCode,
      topic: clampStr(input.topic, 120),
      senderName: clampStr(input.senderName, 120),
      senderPhone: clampStr(input.senderPhone, 30),
      message: clampStr(input.message, 1000),
      status: 'Baru',
      createdAt: serverTimestamp(),
    });
    return ticketCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
