import { CSSProperties, ReactNode } from 'react';
import {
  LuMail,
  LuPhone,
  LuGlobe,
  LuLinkedin,
  LuMapPin,
  LuUserRound,
  LuBriefcaseBusiness,
  LuGraduationCap,
  LuWrench,
  LuLanguages,
  LuFolderOpen,
} from 'react-icons/lu';
import { Draft, fonts, sections } from '@/constants/resumeData';
import { safeLink } from '@/utils/drafts';
import './TemplateStyles.css';

const headings = {
  vi: { ...sections, summary: 'Giới thiệu bản thân' },
  en: {
    summary: 'Profile',
    experience: 'Work experience',
    education: 'Education',
    skills: 'Skills',
    languages: 'Languages',
    projects: 'Projects',
  },
};
const icons = {
  summary: LuUserRound,
  experience: LuBriefcaseBusiness,
  education: LuGraduationCap,
  skills: LuWrench,
  languages: LuLanguages,
  projects: LuFolderOpen,
};
const join = (...parts: string[]) => parts.filter((s) => s.trim()).join(' – ');
function link(text: string, href?: string) {
  return href ? (
    <a href={href} target="_blank" rel="noreferrer">
      {text}
    </a>
  ) : (
    text
  );
}
function lines(text: string) {
  return text
    .split('\n')
    .map((s) => s.trim().replace(/^[-•*]\s*/, ''))
    .filter(Boolean);
}
export default function Resume({ draft: d }: { draft: Draft }) {
  function block(id: keyof typeof icons, children: ReactNode) {
    const Icon = icons[id];
    return (
      <section>
        <h2>
          <Icon />
          {headings[d.locale][id]}
        </h2>
        {children}
      </section>
    );
  }
  const rows = <T extends object>(items: T[]) =>
    items.filter((row) => Object.values(row).some((s) => s?.trim()));
  const jobs = rows(d.experience);
  const schools = rows(d.education);
  const skills = rows(d.skills);
  const projects = rows(d.projects);
  const languages = rows(d.languages);
  const profile = (
    <header>
      <div className="identity">
        <h1>
          {d.fullName || (
            <span className="name-placeholder">{d.locale === 'vi' ? 'Họ và tên' : 'Your name'}</span>
          )}
        </h1>
        {d.jobTitle && <div className="role">{d.jobTitle}</div>}
        <div className="contact">
          {d.email && (
            <span>
              <LuMail />
              {link(d.email, 'mailto:' + d.email)}
            </span>
          )}
          {d.phone && (
            <span>
              <LuPhone />
              {link(d.phone, 'tel:' + d.phone.replace(/[^\d+]/g, ''))}
            </span>
          )}
          {d.address && (
            <span>
              <LuMapPin />
              {d.address}
            </span>
          )}
          {d.website && (
            <span>
              <LuGlobe />
              {link(d.website, safeLink(d.website))}
            </span>
          )}
          {d.linkedin && (
            <span>
              <LuLinkedin />
              {link(d.linkedin, safeLink(d.linkedin))}
            </span>
          )}
        </div>
      </div>
      {d.photo && <img alt="" src={d.photo} />}
    </header>
  );
  const intro = d.summary.trim() && block('summary', <p>{d.summary}</p>);
  const experience =
    jobs.length > 0 &&
    block(
      'experience',
      jobs.map((j, i) => (
        <article key={i}>
          <div className="pair">
            <h3>{j.position}</h3>
            <time>{join(j.startDate, j.endDate)}</time>
          </div>
          {j.company && <strong>{j.company}</strong>}
          {j.description && (
            <ul>
              {lines(j.description).map((s, k) => (
                <li key={k}>{s}</li>
              ))}
            </ul>
          )}
        </article>
      )),
    );
  const education =
    schools.length > 0 &&
    block(
      'education',
      schools.map((s, i) => (
        <article key={i}>
          <div className="pair">
            <h3>{s.school}</h3>
            <time>{join(s.startDate, s.endDate)}</time>
          </div>
          <div>{join(s.degree, s.field)}</div>
        </article>
      )),
    );
  const work =
    projects.length > 0 &&
    block(
      'projects',
      projects.map((p, i) => (
        <article key={i}>
          <div className="pair">
            <h3>{p.name}</h3>
            <span>{link(p.link, safeLink(p.link))}</span>
          </div>
          {p.techStack && <strong>{p.techStack}</strong>}
          <p>{p.description}</p>
        </article>
      )),
    );
  const abilities =
    skills.length > 0 &&
    block(
      'skills',
      <div className="skill-tags">
        {skills.map((s, i) => (
          <span key={i}>{join(s.name, s.level || '')}</span>
        ))}
      </div>,
    );
  const language =
    languages.length > 0 &&
    block(
      'languages',
      languages.map((l, i) => <p key={i}>{join(l.name, l.level)}</p>),
    );

  return (
    <div
      className={'paper ' + d.template}
      lang={d.locale}
      style={
        {
          '--ink': d.color,
          fontSize: d.size,
          fontFamily: d.font === 'inter' ? 'var(--inter)' : fonts[d.font],
        } as CSSProperties
      }
    >
      {profile}
      {d.template === 'professional' ? (
        <div className="columns">
          <div>
            {intro}
            {experience}
            {work}
          </div>
          <div>
            {education}
            {abilities}
            {language}
          </div>
        </div>
      ) : (
        <>
          {intro}
          {experience}
          {education}
          {abilities}
          {work}
          {language}
        </>
      )}
    </div>
  );
}
