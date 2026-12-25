import { useRef, useState, type ReactNode } from 'react';
import {
  LuAlignLeft,
  LuArrowDown,
  LuArrowUp,
  LuBriefcaseBusiness,
  LuCamera,
  LuChevronDown,
  LuCircleCheck,
  LuCircleDashed,
  LuFolderOpen,
  LuGlobe,
  LuGraduationCap,
  LuLanguages,
  LuLinkedin,
  LuMail,
  LuMapPin,
  LuPhone,
  LuPlus,
  LuSparkles,
  LuTrash2,
  LuUserRound,
  LuWrench,
} from 'react-icons/lu';
import { Draft, Section, sections, templates, fonts, colors } from '@/constants/resumeData';
import { readPortrait, safeLink } from '@/utils/drafts';

export type Panel = 'content' | 'design' | 'check';
type Group = Section | 'personal' | 'summary';
type Edit = (delta: Partial<Draft>, field?: string) => void;
type EditorProps = {
  draft: Draft;
  edit: Edit;
  notify: (message: string) => void;
  panel: Panel;
  switchPanel: (panel: Panel) => void;
};
const icons = {
  personal: LuUserRound,
  summary: LuAlignLeft,
  experience: LuBriefcaseBusiness,
  education: LuGraduationCap,
  skills: LuWrench,
  projects: LuFolderOpen,
  languages: LuLanguages,
};
const personalFields = [
  ['fullName', 'Họ và tên', 'Nguyễn Văn An', null],
  ['jobTitle', 'Vị trí ứng tuyển', 'Software Engineer', null],
  ['email', 'Email', 'an@example.com', LuMail],
  ['phone', 'Số điện thoại', '0900 000 000', LuPhone],
  ['address', 'Địa chỉ', 'Thành phố, Quốc gia', LuMapPin],
  ['website', 'Website', 'portfolio.com', LuGlobe],
  ['linkedin', 'LinkedIn', 'linkedin.com/in/username', LuLinkedin],
] as const;
const dates = { startDate: 'Bắt đầu', endDate: 'Kết thúc' };
const labels = {
  experience: {
    position: 'Chức danh',
    company: 'Công ty',
    ...dates,
    description: 'Thành tích và công việc',
  },
  education: { school: 'Trường', degree: 'Bằng cấp', field: 'Chuyên ngành', ...dates },
  skills: { name: 'Kỹ năng', level: 'Trình độ' },
  projects: {
    name: 'Tên dự án',
    link: 'Liên kết',
    techStack: 'Công nghệ sử dụng',
    description: 'Mô tả dự án',
  },
  languages: { name: 'Ngôn ngữ', level: 'Trình độ' },
};

function Entries({ section, draft, edit }: { section: Section; draft: Draft; edit: Edit }) {
  const rows: Record<string, string | undefined>[] = draft[section].map((row) => ({ ...row }));
  const fields = Object.entries(labels[section]);
  function update(next: typeof rows, field?: string) {
    edit({ [section]: next }, field);
  }
  function move(i: number, to: number) {
    const next = rows.slice();
    next.splice(to, 0, ...next.splice(i, 1));
    update(next);
  }
  return (
    <>
      {rows.map((row, i) => (
        <div className="entry" key={i}>
          <div className="entry-top">
            <strong>{row[fields[0][0]] || sections[section] + ' ' + (i + 1)}</strong>
            <button title="Chuyển lên" disabled={!i} onClick={() => move(i, i - 1)}>
              <LuArrowUp />
            </button>
            <button
              title="Chuyển xuống"
              disabled={i === rows.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <LuArrowDown />
            </button>
            <button
              className="delete"
              title="Xóa mục"
              onClick={() => update(rows.filter((_, j) => i !== j))}
            >
              <LuTrash2 />
            </button>
          </div>
          <div className="fields">
            {fields.map(([key, label]) => {
              const props = {
                value: row[key] || '',
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  update(
                    rows.map((item, j) => (j === i ? { ...item, [key]: e.target.value } : item)),
                    section + i + key,
                  ),
              };
              return (
                <label
                  key={key}
                  className={['description', 'field', 'techStack'].includes(key) ? 'wide' : ''}
                >
                  {label}
                  {key === 'description' ? (
                    <>
                      <textarea
                        {...props}
                        rows={5}
                        placeholder="Kết quả đạt được, số liệu và cách bạn thực hiện…"
                      />
                      <small>
                        {section === 'experience' ? 'Mỗi dòng là một gạch đầu dòng. ' : ''}Gợi ý XYZ ·
                        Đạt kết quả X, đo bằng Y, nhờ làm Z.
                      </small>
                    </>
                  ) : (
                    <input
                      {...props}
                      placeholder={
                        key === 'startDate'
                          ? 'MM/YYYY'
                          : key === 'endDate'
                            ? 'Hiện tại'
                            : key === 'level'
                              ? 'Tùy chọn'
                              : label
                      }
                    />
                  )}
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <button
        className="outline add"
        onClick={() => {
          update([...rows, Object.fromEntries(fields.map(([k]) => [k, '']))]);
          requestAnimationFrame(() =>
            document
              .querySelector<HTMLInputElement>('#' + section + ' .entry:last-of-type input')
              ?.focus(),
          );
        }}
      >
        <LuPlus />
        Thêm {sections[section].toLowerCase()}
      </button>
    </>
  );
}

export function Swatches({ draft, edit }: Pick<EditorProps, 'draft' | 'edit'>) {
  return (
    <div className="swatches">
      {colors.map((color, i) => (
        <button
          key={color}
          title={['Xanh dương', 'Xanh ngọc', 'Tím', 'Cam đất', 'Xanh đen'][i]}
          style={{ background: color }}
          aria-pressed={draft.color === color}
          onClick={() => edit({ color })}
        />
      ))}
      <label
        title="Màu tùy chọn"
        className="picker"
        style={colors.includes(draft.color) ? {} : { background: draft.color }}
      >
        <input
          type="color"
          aria-label="Màu tùy chọn"
          value={draft.color}
          onChange={(e) => edit({ color: e.target.value }, 'color')}
        />
      </label>
    </div>
  );
}
export function Design({ draft, edit }: Pick<EditorProps, 'draft' | 'edit'>) {
  return (
    <div className="settings">
      <h2>Mẫu CV</h2>
      <div className="template-options">
        {(Object.keys(templates) as Draft['template'][]).map((template) => (
          <button
            key={template}
            aria-pressed={draft.template === template}
            onClick={() => edit({ template })}
          >
            <span className={'mini ' + template} style={{ color: draft.color }}>
              <b />
              <i />
              <i />
              <b />
              <i />
              <i />
            </span>
            {templates[template]}
          </button>
        ))}
      </div>
      <h3>Màu chủ đạo</h3>
      <Swatches draft={draft} edit={edit} />
      <div className="fields">
        <label>
          Phông chữ
          <select value={draft.font} onChange={(e) => edit({ font: e.target.value as Draft['font'] })}>
            {Object.entries(fonts).map(([v, name]) => (
              <option key={v} value={v}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tiêu đề các mục
          <select
            value={draft.locale}
            onChange={(e) => edit({ locale: e.target.value as Draft['locale'] })}
          >
            <option value="vi">Tiếng Việt</option>
            <option value="en">English</option>
          </select>
        </label>
        <label className="wide">
          Cỡ chữ nội dung · {draft.size}px
          <input
            type="range"
            min="12"
            max="18"
            value={draft.size}
            onChange={(e) => edit({ size: Number(e.target.value) }, 'size')}
          />
        </label>
      </div>
    </div>
  );
}
export function checks(d: Draft) {
  const list: [Group, string, boolean][] = [
    ['personal', 'Họ tên và vị trí ứng tuyển', !!(d.fullName.trim() && d.jobTitle.trim())],
    ['personal', 'Địa chỉ email hợp lệ', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)],
    [
      'personal',
      'Số điện thoại từ 8 đến 15 chữ số',
      /^\+?[\d ().-]+$/.test(d.phone) && /^\d{8,15}$/.test(d.phone.replace(/\D/g, '')),
    ],
    [
      'summary',
      'Giới thiệu từ 80 đến 500 ký tự',
      d.summary.trim().length >= 80 && d.summary.length <= 500,
    ],
    [
      'experience',
      'Kinh nghiệm có vị trí, công ty và mô tả',
      d.experience.some((e) => !!(e.company.trim() && e.position.trim() && e.description.trim())),
    ],
    [
      'projects',
      'Dự án có tên và mô tả',
      d.projects.some((p) => !!(p.name.trim() && p.description.trim())),
    ],
    [
      'experience',
      'Số liệu minh họa kết quả công việc hoặc dự án',
      [...d.experience, ...d.projects].some((e) => /\d/.test(e.description)),
    ],
    [
      'skills',
      'Ít nhất 3 kỹ năng khác nhau',
      new Set(d.skills.map((s) => s.name.trim().toLowerCase()).filter(Boolean)).size >= 3,
    ],
    [
      'education',
      'Tên trường và chuyên ngành',
      d.education.some((e) => !!(e.school.trim() && e.field.trim())),
    ],
    [
      'personal',
      'Website hoặc LinkedIn liên kết đúng định dạng',
      !!(d.website || d.linkedin) &&
        [d.website, d.linkedin].filter(Boolean).every((s) => !!safeLink(s)),
    ],
  ];
  return list;
}

export default function Editor({ draft, edit, notify, panel, switchPanel }: EditorProps) {
  const [opened, setOpened] = useState<Group[]>(['personal', 'summary']);
  const upload = useRef<HTMLInputElement>(null);
  function section(id: Group, name: string, children: ReactNode) {
    const Icon = icons[id];
    const open = opened.includes(id);
    return (
      <section key={id} id={id}>
        <button
          className="accordion"
          aria-expanded={open}
          onClick={() => setOpened(open ? opened.filter((x) => x !== id) : [...opened, id])}
        >
          <span>
            <Icon />
          </span>
          {name}
          {id !== 'personal' && id !== 'summary' && draft[id].length > 0 && (
            <small>{draft[id].length}</small>
          )}
          <LuChevronDown />
        </button>
        {open && <div className="group">{children}</div>}
      </section>
    );
  }
  if (panel === 'design') return <Design draft={draft} edit={edit} />;
  if (panel === 'check') {
    const items = checks(draft);
    const count = items.filter((i) => i[2]).length;
    return (
      <div className="settings checks">
        <h2>
          Đã đạt {count}/{items.length} tiêu chí
        </h2>
        <progress value={count} max={items.length} />
        <p>
          Chọn một tiêu chí để chỉnh sửa. Danh sách này chỉ kiểm tra nội dung cơ bản và định dạng, không
          dự đoán kết quả tuyển dụng.
        </p>
        {items.map(([id, text, ok]) => (
          <button
            key={text}
            onClick={() => {
              setOpened((old) => (old.includes(id) ? old : [...old, id]));
              switchPanel('content');
              requestAnimationFrame(() =>
                document.getElementById(id)?.scrollIntoView({ block: 'start' }),
              );
            }}
          >
            {ok ? (
              <LuCircleCheck className="good" aria-label="Đạt" />
            ) : (
              <LuCircleDashed aria-label="Cần bổ sung" />
            )}
            {text}
            <LuChevronDown />
          </button>
        ))}
      </div>
    );
  }
  return (
    <>
      {section(
        'personal',
        'Thông tin cá nhân',
        <>
          <div className="portrait-row">
            {draft.photo ? (
              <img src={draft.photo} alt="Ảnh đại diện" />
            ) : (
              <span>
                <LuUserRound />
              </span>
            )}
            <div>
              <div className="row">
                <button className="outline" onClick={() => upload.current?.click()}>
                  <LuCamera />
                  {draft.photo ? 'Thay ảnh' : 'Tải ảnh lên'}
                </button>
                {draft.photo && (
                  <button className="delete" onClick={() => edit({ photo: '' })} title="Xóa ảnh">
                    <LuTrash2 />
                  </button>
                )}
              </div>
              <small>JPG, PNG hoặc WebP · Tối đa 5 MB</small>
            </div>
            <input
              type="file"
              ref={upload}
              hidden
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file)
                  try {
                    edit({ photo: await readPortrait(file) });
                  } catch {
                    notify('Chọn ảnh JPG, PNG hoặc WebP dưới 5 MB.');
                  }
              }}
            />
          </div>
          <div className="fields">
            {personalFields.map(([key, label, placeholder, Icon]) => (
              <label key={key} className={key === 'address' ? 'wide' : ''}>
                {label}
                <span>
                  {Icon && <Icon />}
                  <input
                    type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                    value={draft[key]}
                    placeholder={placeholder}
                    onChange={(e) => edit({ [key]: e.target.value }, key)}
                  />
                </span>
              </label>
            ))}
          </div>
        </>,
      )}
      {section(
        'summary',
        'Giới thiệu bản thân',
        <>
          <textarea
            aria-label="Giới thiệu bản thân"
            rows={5}
            value={draft.summary}
            placeholder="Chuyên môn, kinh nghiệm và điểm mạnh nổi bật của bạn…"
            onChange={(e) => edit({ summary: e.target.value }, 'summary')}
          />
          <div className="hint">
            <LuSparkles />
            Gợi ý 80–500 ký tự <span>{draft.summary.length} ký tự</span>
          </div>
        </>,
      )}
      {(Object.keys(sections) as Section[]).map((k) =>
        section(k, sections[k], <Entries draft={draft} edit={edit} section={k} />),
      )}
    </>
  );
}
