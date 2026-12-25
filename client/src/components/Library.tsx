import { useRef, useState } from 'react';
import {
  LuCloudUpload,
  LuCopy,
  LuDownload,
  LuFileText,
  LuPlus,
  LuTrash2,
  LuUpload,
  LuX,
} from 'react-icons/lu';
import { Draft, initialData, sampleData } from '@/constants/resumeData';
import { backup, createRecord, DocumentRecord, readDraft } from '@/utils/drafts';

interface Props {
  saved: boolean;
  library: DocumentRecord[];
  select: (record: DocumentRecord) => void;
  close: () => void;
  update: (records: DocumentRecord[]) => void;
}
const url = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002') + '/api/resumes';
export default function Library({ library, select, close, update, saved }: Props) {
  const [current] = library;
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [id, setId] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const create = (draft: Draft) => select(createRecord(draft));
  async function sync(load: boolean) {
    setLoading(true);
    setMessage('');
    const key = load ? id.trim() : current.remote;
    try {
      const data = { ...current.draft, email: current.draft.email || undefined };
      const response = await fetch(url + (key ? '/' + encodeURIComponent(key) : ''), {
        method: load ? 'GET' : key ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: load ? undefined : JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        setMessage(
          response.status === 404
            ? 'Không tìm thấy mã hồ sơ.'
            : response.status === 400
              ? 'Vui lòng kiểm tra email và thông tin CV.'
              : 'Máy chủ chưa xử lý được yêu cầu.',
        );
        return;
      }
      const json = await response.json();
      const remote = json.shortId || json.id;
      if (typeof remote !== 'string') throw Error();
      if (load) {
        const restored = readDraft(json.data || json);
        select(createRecord(restored, remote));
      } else {
        update([{ ...current, remote }, ...library.slice(1)]);
        setMessage('Đã lưu trên máy chủ. Mã hồ sơ của bạn là ' + remote);
      }
    } catch {
      setMessage('Không kết nối được máy chủ. Bạn vẫn có thể tải bản sao JSON.');
    } finally {
      setLoading(false);
    }
  }
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) close();
      }}
      aria-label="Hồ sơ của tôi"
    >
      <div className="dialog-head">
        <h2>Hồ sơ của tôi</h2>
        <button title="Đóng" disabled={loading} onClick={close}>
          <LuX />
        </button>
      </div>
      <fieldset disabled={loading}>
        <div className="row wrap">
          <button className="primary" onClick={() => create(initialData)}>
            <LuPlus />
            Tạo CV mới
          </button>
          <button className="outline" onClick={() => create(sampleData)}>
            <LuFileText />
            Dùng CV mẫu
          </button>
        </div>
        <p>
          {saved
            ? 'Các bản nháp được lưu trong trình duyệt này. Tải bản sao JSON để chuyển sang máy khác.'
            : 'Trình duyệt chưa lưu được thay đổi. Hãy tải bản sao JSON của từng CV đang chỉnh sửa trước khi tải lại trang.'}
        </p>
        <div className="records">
          {library.map((record, i) => (
            <div key={record.key} className="row">
              <button className="doc" onClick={() => select(record)}>
                <LuFileText />
                <span>{record.draft.title || 'Chưa đặt tên'}</span>
                {i === 0 && <small>Đang mở</small>}
              </button>
              <button
                title="Nhân bản"
                onClick={() => create({ ...record.draft, title: record.draft.title + ' - Bản sao' })}
              >
                <LuCopy />
              </button>
              <button
                title="Xóa hồ sơ trên máy"
                className="delete"
                onClick={() => {
                  if (confirm('Xóa bản nháp “' + record.draft.title + '” trên máy này?')) {
                    const rest = library.filter((r) => r !== record);
                    update(rest.length ? rest : [createRecord(initialData)]);
                  }
                }}
              >
                <LuTrash2 />
              </button>
            </div>
          ))}
        </div>
        <div className="row wrap">
          <button className="outline" onClick={() => backup(current.draft)}>
            <LuDownload />
            Tải JSON
          </button>
          <button className="outline" onClick={() => input.current?.click()}>
            <LuUpload />
            Nhập JSON
          </button>
          <input
            type="file"
            accept=".json,application/json"
            ref={input}
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (!file) return;
              try {
                if (file.size > 2_000_000) throw Error();
                create(readDraft(JSON.parse(await file.text())));
              } catch {
                setMessage('Cần tệp JSON hợp lệ từ ResumeBuilder, tối đa 2 MB.');
              }
            }}
          />
        </div>
        <details>
          <summary>Lưu và mở trên máy chủ {current.remote && ' · ' + current.remote}</summary>
          <p>
            Máy chủ dùng mã hồ sơ để truy cập, chưa có tài khoản riêng. Chỉ dùng với máy chủ tin cậy và
            dữ liệu thử nghiệm.
          </p>
          <button className="outline" onClick={() => sync(false)}>
            <LuCloudUpload />
            {current.remote ? 'Cập nhật' : 'Lưu lên máy chủ'}
          </button>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              if (id.trim()) sync(true);
            }}
          >
            <input
              aria-label="Mã hồ sơ"
              placeholder="Mã hồ sơ"
              value={id}
              onChange={(e) => setId(e.target.value)}
            />
            <button className="outline" disabled={!id.trim()}>
              Mở bản sao
            </button>
          </form>
        </details>
        {(loading || message) && <p role="status">{loading ? 'Đang kết nối…' : message}</p>}
      </fieldset>
    </dialog>
  );
}
