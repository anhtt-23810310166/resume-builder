import { Draft, fonts, initialData, sampleData, templates } from '@/constants/resumeData';

export interface DocumentRecord {
  key: string;
  draft: Draft;
  remote?: string;
}
export const storageKey = 'resume_builder_library_v2';
export const createRecord = (draft: Draft, remote?: string): DocumentRecord => ({
  key: crypto.getRandomValues(new Uint32Array(4)).join('-'),
  draft,
  remote,
});
const fields = {
  experience: ['company', 'position', 'startDate', 'endDate', 'description'],
  education: ['school', 'degree', 'field', 'startDate', 'endDate'],
  projects: ['name', 'techStack', 'link', 'description'],
  skills: ['name', 'level'],
  languages: ['name', 'level'],
};
const str = (v: unknown) => (typeof v === 'string' ? v : '');
export function readDraft(raw: unknown): Draft {
  if (!raw || typeof raw !== 'object' || !('fullName' in raw) || typeof raw.fullName !== 'string')
    throw Error('Hồ sơ không đúng định dạng');
  const v = raw as Record<string, unknown>;
  const result = { ...initialData };
  for (const k of [
    'fullName',
    'jobTitle',
    'email',
    'phone',
    'address',
    'linkedin',
    'website',
    'summary',
  ] as const) {
    result[k] = str(v[k]);
  }
  for (const k of Object.keys(fields) as (keyof typeof fields)[]) {
    const rows = v[k] ?? [];
    if (!Array.isArray(rows)) throw Error('Danh sách không hợp lệ');
    Object.assign(result, {
      [k]: rows.map((row) => Object.fromEntries(fields[k].map((f) => [f, str(row[f])]))),
    });
  }
  result.title = str(v.title) || ('CV ' + result.fullName).trim();
  if (v.locale === 'en' || !v.locale) result.locale = 'en';
  if (typeof v.template === 'string' && Object.hasOwn(templates, v.template))
    result.template = v.template as Draft['template'];
  if (typeof v.font === 'string' && Object.hasOwn(fonts, v.font)) result.font = v.font as Draft['font'];
  if (typeof v.size === 'number' && v.size >= 12 && v.size <= 18) result.size = v.size;
  if (/^#[0-9a-f]{6}$/i.test(str(v.color))) result.color = str(v.color);
  const photo = str(v.photo);
  if (photo === sampleData.photo || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))
    result.photo = photo;
  return result;
}
export function restoreLibrary(saved: string | null): DocumentRecord[] {
  if (saved) {
    const records: DocumentRecord[] = JSON.parse(saved);
    if (Array.isArray(records) && records.length) {
      return records.map((r) => ({
        key: str(r.key) || createRecord(initialData).key,
        draft: readDraft(r.draft),
        remote: str(r.remote) || undefined,
      }));
    }
    throw Error('Không đọc được thư viện');
  }
  const old = localStorage.getItem('resume_builder_data');
  if (!old) return [createRecord(sampleData)];
  const draft = readDraft({
    ...JSON.parse(old),
    template: localStorage.getItem('resume_builder_template') || 'classic',
  });
  return [createRecord(draft, localStorage.getItem('resume_builder_id') || undefined)];
}

export async function readPortrait(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 ** 2)
    throw Error();
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const edge = Math.min(bitmap.width, bitmap.height);
  canvas.width = canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 360, 360);
  ctx.drawImage(
    bitmap,
    (bitmap.width - edge) / 2,
    (bitmap.height - edge) / 2,
    edge,
    edge,
    0,
    0,
    360,
    360,
  );
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

export function safeLink(input: string) {
  const s = input.trim();
  if (!s || /\s/.test(s)) return;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : 'https://' + s);
    if (['http:', 'https:'].includes(u.protocol) && u.hostname.includes('.')) return u.href;
  } catch {
    return;
  }
}
export function backup(draft: Draft) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }),
  );
  a.download = (draft.title.trim() || 'CV') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
