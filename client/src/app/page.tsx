'use client';

import { useEffect, useRef, useState } from 'react';
import {
  LuCheckCheck,
  LuChevronDown,
  LuClipboardCheck,
  LuDownload,
  LuEye,
  LuFileText,
  LuFolderOpen,
  LuLayoutTemplate,
  LuMaximize,
  LuMinimize,
  LuMinus,
  LuMoon,
  LuPalette,
  LuPencil,
  LuPlus,
  LuRedo2,
  LuSun,
  LuUndo2,
  LuTriangleAlert,
} from 'react-icons/lu';
import { useTheme } from './ThemeProvider';
import Editor, { Panel, Swatches } from '@/components/Editor';
import Library from '@/components/Library';
import Resume from '@/templates/Resume';
import { Draft, sampleData, templates } from '@/constants/resumeData';
import { DocumentRecord, restoreLibrary, storageKey } from '@/utils/drafts';
import './page.css';

const tabs = [
  ['content', 'Nội dung', LuFileText],
  ['design', 'Thiết kế', LuPalette],
  ['check', 'Kiểm tra', LuClipboardCheck],
] as const;
const historyStart = { past: [] as Draft[], future: [] as Draft[], field: '', time: 0 };

export default function HomePage() {
  const [library, setLibrary] = useState<DocumentRecord[]>([{ key: 'sample', draft: sampleData }]);
  const [storage, setStorage] = useState<'loading' | 'ready' | 'blocked' | 'full'>('loading');
  const [modal, setModal] = useState(false);
  const [panel, setPanel] = useState<Panel>('content');
  const [preview, setPreview] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [fit, setFit] = useState(85);
  const [zoom, setZoom] = useState<number | null>(null);
  const [toast, notify] = useState('');
  const [history, setHistory] = useState(historyStart);
  const { theme, toggleTheme } = useTheme();
  const editor = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const lastSave = useRef<string | null>(null);
  const restored = useRef<DocumentRecord[] | null>(null);
  const [{ draft, key }] = library;
  const percent = zoom ?? fit;
  const loaded = storage !== 'loading';

  useEffect(() => {
    try {
      lastSave.current = localStorage.getItem(storageKey);
      const records = restoreLibrary(lastSave.current);
      // Reading an existing library may normalize optional fields. Only persist actual edits.
      restored.current = lastSave.current ? records : null;
      setLibrary(records);
      setStorage('ready');
    } catch {
      setStorage('blocked');
    }
  }, []);
  useEffect(() => {
    if (!loaded || storage === 'blocked' || library === restored.current) return;
    try {
      // A stale tab must never overwrite edits made in another window.
      if (localStorage.getItem(storageKey) !== lastSave.current) {
        setStorage('blocked');
        notify('Hồ sơ đã thay đổi ở tab khác. Tải JSON trước khi tải lại trang.');
        return;
      }
      const value = JSON.stringify(library);
      if (value !== lastSave.current) localStorage.setItem(storageKey, value);
      lastSave.current = value;
      setStorage('ready');
    } catch {
      setStorage('full');
    }
  }, [library, loaded, storage]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => notify(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0)
        setFit(Math.min(100, Math.floor((entry.contentRect.width * 100) / 794)));
    });
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, []);

  function replace(next: Draft) {
    setLibrary((old) => (old[0].key === key ? [{ ...old[0], draft: next }, ...old.slice(1)] : old));
  }
  function edit(change: Partial<Draft>, field = '') {
    const time = Date.now();
    const group = field && history.field === field && time - history.time < 750;
    setHistory({
      past: group ? history.past : [...history.past.slice(-59), draft],
      future: [],
      time,
      field,
    });
    setLibrary((old) =>
      old[0].key === key
        ? [{ ...old[0], draft: { ...old[0].draft, ...change } }, ...old.slice(1)]
        : old,
    );
  }
  function undo(redo = false) {
    const { past, future } = history;
    const stack = redo ? future : past;
    if (!stack.length) return;
    replace(stack[stack.length - 1]);
    setHistory({
      ...historyStart,
      past: redo ? [...past, draft] : past.slice(0, -1),
      future: redo ? future.slice(0, -1) : [...future, draft],
    });
  }
  function switchPanel(next: Panel) {
    setPanel(next);
    setPreview(false);
    editor.current?.scrollTo(0, 0);
  }
  function update(records: DocumentRecord[]) {
    if (records[0].key !== key) {
      setHistory(historyStart);
      switchPanel('content');
      canvas.current?.scrollTo(0, 0);
    }
    setLibrary(records);
  }
  function select(record: DocumentRecord) {
    update([record, ...library.filter((r) => r.key !== record.key)]);
    setModal(false);
  }
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (modal) return;
      if (e.key === 'Escape') setExpanded(false);
      if ((e.metaKey || e.ctrlKey) && !e.altKey && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        undo(e.shiftKey || e.key.toLowerCase() === 'y');
      }
    }
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  });
  async function print() {
    if (!draft.fullName.trim()) {
      notify('Nhập họ và tên trước khi xuất PDF.');
      return;
    }
    await document.fonts.ready;
    const photo = canvas.current?.querySelector('img');
    if (photo) await photo.decode().catch(() => undefined);
    const title = document.title;
    document.title = draft.title.trim() || draft.fullName;
    try {
      window.print();
    } finally {
      document.title = title;
    }
  }
  return (
    <div className={'studio' + (preview ? ' viewing' : '') + (expanded ? ' expanded' : '')}>
      <header className="top">
        <div className="brand">
          <img src="/mark.svg" alt="" />
          <span>
            Resume<span>Builder</span>
          </span>
        </div>
        <div className="divider" />
        <label className="filename">
          <input
            aria-label="Tên hồ sơ"
            disabled={!loaded}
            size={1}
            style={{ width: Math.max(6, draft.title.length * 0.56 + 1) + 'em' }}
            value={draft.title}
            maxLength={80}
            placeholder="Tên CV"
            onChange={(e) => edit({ title: e.target.value }, 'title')}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
          <LuPencil />
        </label>
        {storage === 'ready' ? (
          <span className="saved" title="Đã lưu trong trình duyệt này">
            <LuCheckCheck />
            Đã lưu
          </span>
        ) : (
          loaded && (
            <button className="warning" onClick={() => setModal(true)}>
              <LuTriangleAlert />
              Chưa lưu · Tải JSON
            </button>
          )
        )}
        <div className="actions">
          <button disabled={!history.past.length} title="Hoàn tác (Ctrl+Z)" onClick={() => undo()}>
            <LuUndo2 />
          </button>
          <button disabled={!history.future.length} title="Làm lại (Ctrl+Y)" onClick={() => undo(true)}>
            <LuRedo2 />
          </button>
          <button title={theme === 'light' ? 'Giao diện tối' : 'Giao diện sáng'} onClick={toggleTheme}>
            {theme === 'light' ? <LuMoon /> : <LuSun />}
          </button>
          <div className="divider" />
          <button
            className="outline"
            disabled={!loaded}
            title="Hồ sơ của tôi"
            onClick={() => setModal(true)}
          >
            <LuFolderOpen />
            <span>Hồ sơ</span>
          </button>
          <button
            className="primary"
            disabled={!loaded}
            onClick={print}
            title="Chọn Lưu dưới dạng PDF trong cửa sổ in"
          >
            <LuDownload />
            Xuất PDF
          </button>
        </div>
      </header>
      <nav className="mobile-nav">
        <button aria-pressed={!preview} onClick={() => setPreview(false)}>
          <LuPencil />
          Chỉnh sửa
        </button>
        <button aria-pressed={preview} onClick={() => setPreview(true)}>
          <LuEye />
          Xem trước
        </button>
      </nav>
      <main>
        <div className="editor">
          <nav className="tabs">
            {tabs.map(([id, text, Icon]) => (
              <button key={id} aria-pressed={id === panel} onClick={() => switchPanel(id)}>
                <Icon />
                {text}
              </button>
            ))}
          </nav>
          <div ref={editor} className="scroll">
            {loaded && (
              <Editor
                key={key}
                draft={draft}
                edit={edit}
                notify={notify}
                panel={panel}
                switchPanel={switchPanel}
              />
            )}
          </div>
        </div>
        <div className="preview">
          <div className="tools">
            <label className="template">
              <LuLayoutTemplate />
              {templates[draft.template]}
              <LuChevronDown />
              <select
                aria-label="Mẫu CV"
                disabled={!loaded}
                value={draft.template}
                onChange={(e) => edit({ template: e.target.value as Draft['template'] })}
              >
                {Object.entries(templates).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="divider" />
            <Swatches draft={draft} edit={edit} />
            <div className="zoom">
              <button
                title="Thu nhỏ"
                disabled={percent <= 30}
                onClick={() => setZoom(Math.max(30, percent - 10))}
              >
                <LuMinus />
              </button>
              <button title="Vừa chiều rộng" onClick={() => setZoom(null)}>
                {percent}%
              </button>
              <button
                title="Phóng to"
                disabled={percent >= 160}
                onClick={() => setZoom(Math.min(160, percent + 10))}
              >
                <LuPlus />
              </button>
            </div>
            <div className="divider" />
            <button
              className="expand"
              title={expanded ? 'Đóng xem trước' : 'Mở rộng bản xem trước'}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <LuMinimize /> : <LuMaximize />}
            </button>
          </div>
          <div className="canvas" ref={canvas}>
            <div className="sheet" style={{ zoom: percent / 100 }}>
              <Resume draft={draft} />
            </div>
          </div>
        </div>
      </main>
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
      {modal && (
        <Library
          library={library}
          saved={storage === 'ready'}
          update={update}
          select={select}
          close={() => setModal(false)}
        />
      )}
    </div>
  );
}
