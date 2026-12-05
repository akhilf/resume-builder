import React from 'react';
import { getContactItems, parseBullets, hasSectionContent } from './templateHelpers';

const SECTION_TITLES = {
  summary: 'About',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  skills: 'Skills',
  certifications: 'Credentials',
};

export default function MinimalTemplate({ data, accentColor, sectionOrder }) {
  const personal = data.personal || {};
  const contacts = getContactItems(personal);

  const renderContent = (key) => {
    if (key === 'summary') {
      return <p className="tpl-body-text">{data.summary}</p>;
    }
    if (key === 'experience') {
      return (
        <div className="tpl-stack-md">
          {data.experience.map((exp) => {
            const bullets = parseBullets(exp.highlights);
            return (
              <div key={exp.id} className="tpl-entry">
                <div className="tpl-entry-header">
                  <div>
                    <div className="tpl-entry-title">{exp.role || 'Role Title'}</div>
                    <div className="tpl-entry-sub">
                      {exp.company}
                      {exp.location ? `, ${exp.location}` : ''}
                    </div>
                  </div>
                  <div className="tpl-entry-date">
                    {[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}
                  </div>
                </div>
                {bullets.length > 0 && (
                  <ul className="tpl-bullets">
                    {bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      );
    }
    if (key === 'projects') {
      return (
        <div className="tpl-stack-sm">
          {data.projects.map((proj) => (
            <div key={proj.id} className="tpl-entry">
              <div className="tpl-entry-header">
                <div className="tpl-entry-title">{proj.name}</div>
                {proj.link && <div className="tpl-entry-date">{proj.link}</div>}
              </div>
              {proj.tech && <div className="tpl-entry-meta">{proj.tech}</div>}
              {proj.description && <p className="tpl-body-text">{proj.description}</p>}
            </div>
          ))}
        </div>
      );
    }
    if (key === 'education') {
      return (
        <div className="tpl-stack-sm">
          {data.education.map((edu) => (
            <div key={edu.id} className="tpl-entry-header">
              <div>
                <div className="tpl-entry-title">{edu.degree}</div>
                <div className="tpl-entry-sub">
                  {edu.school}
                  {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                </div>
              </div>
              <div className="tpl-entry-date">
                {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (key === 'skills') {
      return <p className="tpl-body-text">{data.skills.filter(Boolean).join('  /  ')}</p>;
    }
    if (key === 'certifications') {
      return (
        <div className="tpl-stack-xs">
          {data.certifications.map((cert) => (
            <div key={cert.id} className="tpl-entry-header">
              <span className="tpl-body-text">
                <strong>{cert.name}</strong>
                {cert.issuer ? ` · ${cert.issuer}` : ''}
              </span>
              {cert.year && <span className="tpl-entry-date">{cert.year}</span>}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="tpl-minimal">
      <header className="tpl-minimal-header" style={{ borderBottomColor: accentColor }}>
        <div>
          <h1 className="tpl-minimal-name">{personal.fullName || 'Your Name'}</h1>
          {personal.jobTitle && (
            <p className="tpl-minimal-role" style={{ color: accentColor }}>
              {personal.jobTitle}
            </p>
          )}
        </div>
        <div className="tpl-minimal-contacts">
          {contacts.map((item) => (
            <div key={item.key}>{item.text}</div>
          ))}
        </div>
      </header>

      <div className="tpl-minimal-grid">
        {sectionOrder.map((key) => {
          if (!hasSectionContent(key, data)) return null;
          return (
            <div key={key} className="tpl-minimal-row">
              <div className="tpl-minimal-label" style={{ color: accentColor }}>
                {SECTION_TITLES[key]}
              </div>
              <div className="tpl-minimal-content">{renderContent(key)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
