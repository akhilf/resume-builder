import React from 'react';
import { getContactItems, parseBullets, hasSectionContent } from './templateHelpers';

export default function ModernTemplate({ data, accentColor, sectionOrder }) {
  const personal = data.personal || {};
  const contacts = getContactItems(personal);

  const sidebarKeys = new Set(['skills', 'education', 'certifications']);
  const mainOrder = sectionOrder.filter((k) => !sidebarKeys.has(k) && hasSectionContent(k, data));
  const sideOrder = sectionOrder.filter((k) => sidebarKeys.has(k) && hasSectionContent(k, data));

  const renderMainSection = (key) => {
    if (key === 'summary') {
      return (
        <section key="summary" className="tpl-section">
          <h3 className="tpl-modern-heading" style={{ color: accentColor, borderColor: accentColor }}>
            Profile
          </h3>
          <p className="tpl-body-text">{data.summary}</p>
        </section>
      );
    }

    if (key === 'experience') {
      return (
        <section key="experience" className="tpl-section">
          <h3 className="tpl-modern-heading" style={{ color: accentColor, borderColor: accentColor }}>
            Experience
          </h3>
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
                        {exp.location ? ` · ${exp.location}` : ''}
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
        </section>
      );
    }

    if (key === 'projects') {
      return (
        <section key="projects" className="tpl-section">
          <h3 className="tpl-modern-heading" style={{ color: accentColor, borderColor: accentColor }}>
            Projects
          </h3>
          <div className="tpl-stack-sm">
            {data.projects.map((proj) => (
              <div key={proj.id} className="tpl-entry">
                <div className="tpl-entry-header">
                  <div className="tpl-entry-title">{proj.name || 'Project Name'}</div>
                  {proj.link && <div className="tpl-entry-date">{proj.link}</div>}
                </div>
                {proj.tech && (
                  <div className="tpl-tech-line" style={{ color: accentColor }}>
                    {proj.tech}
                  </div>
                )}
                {proj.description && <p className="tpl-body-text">{proj.description}</p>}
              </div>
            ))}
          </div>
        </section>
      );
    }
    return null;
  };

  const renderSideSection = (key) => {
    if (key === 'skills') {
      return (
        <section key="skills" className="tpl-section">
          <h3 className="tpl-modern-side-heading" style={{ color: accentColor }}>
            Skills
          </h3>
          <div className="tpl-skill-chips">
            {data.skills.filter(Boolean).map((skill, idx) => (
              <span
                key={idx}
                className="tpl-skill-chip"
                style={{ borderColor: `${accentColor}40`, backgroundColor: `${accentColor}10` }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'education') {
      return (
        <section key="education" className="tpl-section">
          <h3 className="tpl-modern-side-heading" style={{ color: accentColor }}>
            Education
          </h3>
          <div className="tpl-stack-sm">
            {data.education.map((edu) => (
              <div key={edu.id} className="tpl-side-entry">
                <div className="tpl-entry-title">{edu.degree || 'Degree'}</div>
                <div className="tpl-entry-sub">{edu.school}</div>
                <div className="tpl-entry-meta">
                  {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                  {edu.gpa ? ` · GPA ${edu.gpa}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === 'certifications') {
      return (
        <section key="certifications" className="tpl-section">
          <h3 className="tpl-modern-side-heading" style={{ color: accentColor }}>
            Certifications
          </h3>
          <div className="tpl-stack-sm">
            {data.certifications.map((cert) => (
              <div key={cert.id} className="tpl-side-entry">
                <div className="tpl-entry-title">{cert.name}</div>
                <div className="tpl-entry-meta">
                  {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }
    return null;
  };

  return (
    <div className="tpl-modern">
      <header className="tpl-modern-header" style={{ backgroundColor: accentColor }}>
        <div>
          <h1 className="tpl-modern-name">{personal.fullName || 'Your Name'}</h1>
          {personal.jobTitle && <p className="tpl-modern-role">{personal.jobTitle}</p>}
        </div>
        <div className="tpl-modern-contacts">
          {contacts.map(({ key, icon: Icon, text }) => (
            <span key={key} className="tpl-modern-contact-item">
              <Icon size={11} />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </header>

      <div className="tpl-modern-body">
        <div className="tpl-modern-main">{mainOrder.map(renderMainSection)}</div>
        <aside className="tpl-modern-side">{sideOrder.map(renderSideSection)}</aside>
      </div>
    </div>
  );
}
