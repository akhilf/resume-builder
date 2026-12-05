import React from 'react';
import { getContactItems, parseBullets, hasSectionContent } from './templateHelpers';

export default function ClassicTemplate({ data, accentColor, sectionOrder }) {
  const personal = data.personal || {};
  const contacts = getContactItems(personal);

  const renderSection = (key) => {
    if (!hasSectionContent(key, data)) return null;

    if (key === 'summary') {
      return (
        <section key="summary" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Professional Summary
          </h3>
          <p className="tpl-body-text">{data.summary}</p>
        </section>
      );
    }

    if (key === 'experience') {
      return (
        <section key="experience" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Work Experience
          </h3>
          <div className="tpl-stack-md">
            {data.experience.map((exp) => {
              const bullets = parseBullets(exp.highlights);
              return (
                <div key={exp.id} className="tpl-entry">
                  <div className="tpl-entry-header">
                    <div>
                      <span className="tpl-entry-title">{exp.role || 'Role Title'}</span>
                      {exp.company && <span className="tpl-entry-inline-company"> — {exp.company}</span>}
                    </div>
                    <div className="tpl-entry-date">
                      {[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}
                    </div>
                  </div>
                  {exp.location && <div className="tpl-entry-meta">{exp.location}</div>}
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
        </section>
      );
    }

    if (key === 'projects') {
      return (
        <section key="projects" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Selected Projects
          </h3>
          <div className="tpl-stack-sm">
            {data.projects.map((proj) => (
              <div key={proj.id} className="tpl-entry">
                <div className="tpl-entry-header">
                  <div>
                    <span className="tpl-entry-title">{proj.name}</span>
                    {proj.tech && <span className="tpl-entry-inline-company"> ({proj.tech})</span>}
                  </div>
                  {proj.link && <div className="tpl-entry-date">{proj.link}</div>}
                </div>
                {proj.description && <p className="tpl-body-text">{proj.description}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'education') {
      return (
        <section key="education" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Education
          </h3>
          <div className="tpl-stack-sm">
            {data.education.map((edu) => (
              <div key={edu.id} className="tpl-entry-header">
                <div>
                  <span className="tpl-entry-title">{edu.degree}</span>
                  {edu.school && <span className="tpl-entry-inline-company">, {edu.school}</span>}
                  {edu.gpa && <span className="tpl-entry-meta"> · GPA {edu.gpa}</span>}
                </div>
                <div className="tpl-entry-date">
                  {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'skills') {
      return (
        <section key="skills" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Technical &amp; Core Skills
          </h3>
          <p className="tpl-body-text">{data.skills.filter(Boolean).join(' · ')}</p>
        </section>
      );
    }

    if (key === 'certifications') {
      return (
        <section key="certifications" className="tpl-section">
          <h3 className="tpl-classic-heading" style={{ color: accentColor, borderBottomColor: accentColor }}>
            Certifications
          </h3>
          <div className="tpl-stack-xs">
            {data.certifications.map((cert) => (
              <div key={cert.id} className="tpl-entry-header">
                <div className="tpl-body-text">
                  <strong>{cert.name}</strong>
                  {cert.issuer ? ` — ${cert.issuer}` : ''}
                </div>
                {cert.year && <div className="tpl-entry-date">{cert.year}</div>}
              </div>
            ))}
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="tpl-classic">
      <header className="tpl-classic-header">
        <h1 className="tpl-classic-name" style={{ color: accentColor }}>
          {personal.fullName || 'Your Name'}
        </h1>
        {personal.jobTitle && <div className="tpl-classic-role">{personal.jobTitle}</div>}
        <div className="tpl-classic-contacts">
          {contacts.map((item, idx) => (
            <React.Fragment key={item.key}>
              {idx > 0 && <span className="tpl-dot">•</span>}
              <span>{item.text}</span>
            </React.Fragment>
          ))}
        </div>
      </header>
      <div className="tpl-classic-body">{sectionOrder.map(renderSection)}</div>
    </div>
  );
}
