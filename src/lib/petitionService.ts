import {onValue, push, ref, set} from 'firebase/database';
import {isFirebaseConfigured, realtimeDb} from './firebase';

export interface PetitionSignature {
  id: string;
  name: string;
  classLevel: string;
  section: string;
  note?: string;
  signedAtIST: string;
  createdAtMs: number;
}

export interface SubmitSignatureInput {
  name: string;
  classLevel: string;
  section: string;
  note?: string;
}

const RTDB_SIGNATURES_PATH = 'Jais-petition';
const LOCAL_STORAGE_KEY = 'class12_farewell_petition_signatures_v1';
const LOCAL_SYNC_EVENT = 'farewell-petition-signatures-updated';

export function formatISTTimestamp(ms: number): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
    .format(new Date(ms))
    .replace(/\b(am|pm)\b/gi, (match) => match.toUpperCase());

  return `${formatted} IST`;
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function readLocalSignatures(): PetitionSignature[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is PetitionSignature =>
          Boolean(item && typeof item.id === 'string' && typeof item.name === 'string')
      )
      .map((item) => {
        const ms =
          typeof item.createdAtMs === 'number'
            ? item.createdAtMs
            : Date.now();
        return {
          ...item,
          createdAtMs: ms,
          signedAtIST: item.signedAtIST || formatISTTimestamp(ms),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

function writeLocalSignatures(signatures: PetitionSignature[]): void {
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(signatures));
  window.dispatchEvent(new Event(LOCAL_SYNC_EVENT));
}

export function subscribeToSignatures(
  onData: (signatures: PetitionSignature[]) => void,
  onError?: (error: Error) => void
): () => void {
  if (isFirebaseConfigured && realtimeDb) {
    const signaturesRef = ref(realtimeDb, RTDB_SIGNATURES_PATH);
    const unsubscribe = onValue(
      signaturesRef,
      (snapshot) => {
        const val = snapshot.val() as Record<string, Record<string, unknown>> | null;
        if (!val) {
          onData([]);
          return;
        }
        const list: PetitionSignature[] = Object.entries(val)
          .map(([id, entry]) => {
            const rawMs =
              typeof entry?.createdAtMs === 'number'
                ? entry.createdAtMs
                : typeof entry?.createdAt === 'number'
                  ? entry.createdAt
                  : Date.now();

            const rawIST =
              typeof entry?.signedAtIST === 'string' && entry.signedAtIST.trim().length > 0
                ? entry.signedAtIST
                : formatISTTimestamp(rawMs);

            return {
              id,
              name: String(entry?.name || ''),
              classLevel: String(entry?.classLevel || '12th'),
              section: String(entry?.section || ''),
              note: entry?.note ? String(entry.note) : undefined,
              signedAtIST: rawIST,
              createdAtMs: rawMs,
            };
          })
          .filter((item) => item.name.length > 0)
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        onData(list);
      },
      (error) => {
        if (onError) {
          onError(error instanceof Error ? error : new Error('Failed to load petition signatures.'));
        }
      }
    );
    return unsubscribe;
  }

  onData(readLocalSignatures());

  const handleStorageChange = (event: StorageEvent) => {
    if (event.key === LOCAL_STORAGE_KEY) {
      onData(readLocalSignatures());
    }
  };

  const handleLocalSync = () => {
    onData(readLocalSignatures());
  };

  window.addEventListener('storage', handleStorageChange);
  window.addEventListener(LOCAL_SYNC_EVENT, handleLocalSync);

  return () => {
    window.removeEventListener('storage', handleStorageChange);
    window.removeEventListener(LOCAL_SYNC_EVENT, handleLocalSync);
  };
}

export async function submitSignature(
  input: SubmitSignatureInput,
  existingSignatures: PetitionSignature[]
): Promise<PetitionSignature> {
  const name = normalizeText(input.name);
  const classLevel = normalizeText(input.classLevel);
  const section = normalizeText(input.section).toUpperCase();
  const note = input.note ? normalizeText(input.note).slice(0, 160) : undefined;

  if (name.length < 2) {
    throw new Error('Please enter your full name.');
  }
  if (!classLevel) {
    throw new Error('Please choose your class.');
  }
  if (!section) {
    throw new Error('Please choose your section.');
  }

  const duplicate = existingSignatures.find(
    (entry) =>
      entry.name.toLowerCase() === name.toLowerCase() &&
      entry.classLevel.toLowerCase() === classLevel.toLowerCase() &&
      entry.section.toLowerCase() === section.toLowerCase()
  );

  if (duplicate) {
    throw new Error(`${name} (${classLevel} · ${section}) has already signed this petition.`);
  }

  const createdAtMs = Date.now();
  const signedAtIST = formatISTTimestamp(createdAtMs);

  const payload = {
    name,
    classLevel,
    section,
    ...(note ? {note} : {}),
    signedAtIST,
    createdAtMs,
  };

  if (isFirebaseConfigured && realtimeDb) {
    const signaturesRef = ref(realtimeDb, RTDB_SIGNATURES_PATH);
    const newSignatureRef = push(signaturesRef);
    await set(newSignatureRef, payload);
    return {
      id: newSignatureRef.key || `sig_${createdAtMs}`,
      ...payload,
    };
  }

  const newEntry: PetitionSignature = {
    id: `local_${createdAtMs}_${Math.random().toString(36).slice(2, 7)}`,
    ...payload,
  };
  const current = readLocalSignatures();
  writeLocalSignatures([newEntry, ...current]);
  return newEntry;
}
