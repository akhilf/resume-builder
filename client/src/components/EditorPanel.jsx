import React, { useState } from 'react';
import {
  User,
  FileText,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Wrench,
  Award,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
} from 'lucide-react';
import { SECTION_LABELS } from '../data/templates';

const SECTION_ICONS = {
  personal: User,
  summary: FileText,
  experience: Briefcase,
  projects: FolderGit2,
  education: GraduationCap,
  skills: Wrench,
  certifications: Award,
};

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function EditorPanel({ resume, onChange }) {
  const [activeTab, setActiveTab] = useState('personal');
  const [skillInput, setSkillInput] = useState('');

  const { data, sectionOrder } = resume;

  const updateData = (patch) => {
    onChange({
      ...resume,
      data: {
        ...data,
        ...patch,
      },
    });
  };

  const updatePersonal = (field, value) => {
    updateData({
      personal: {
        ...data.personal,
        [field]: value,
      },
    });
  };

  const moveSection = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sectionOrder.length) return;
    const copy = [...sectionOrder];
    [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
    onChange({ ...resume, sectionOrder: copy });
  };

  const updateArrayItem = (key, id, field, value) => {
    updateData({
      [key]: data[key].map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    });
  };

  const addArrayItem = (key, templateItem) => {
    updateData({
      [key]: [...data[key], { ...templateItem, id: makeId(key) }],
    });
  };

  const removeArrayItem = (key, id) => {
    updateData({
      [key]: data[key].filter((item) => item.id !== id),
    });
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    const parts = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !data.skills.includes(s));
    if (parts.length > 0) {
      updateData({ skills: [...data.skills, ...parts] });
    }
    setSkillInput('');
  };

  const removeSkill = (idx) => {
    updateData({ skills: data.skills.filter((_, i) => i !== idx) });
  };

  const tabs = ['personal', ...sectionOrder];

  return (
    <aside className="editor-pane no-print">
      <div className="editor-tabs" role="tablist" aria-label="Resume sections">
        {tabs.map((key) => {
          const Icon = SECTION_ICONS[key] || FileText;
          const label = key === 'personal' ? 'Personal' : SECTION_LABELS[key];
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`editor-tab ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="editor-body">
        {activeTab === 'personal' && (
          <div className="editor-section">
            <div className="section-head">
              <h2>Personal Information</h2>
              <p>Contact details displayed in your resume header.</p>
            </div>
            <div className="form-grid">
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  placeholder="e.g. Aarav Mehta"
                  value={data.personal.fullName}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Headline / Target Role</span>
                <input
                  type="text"
                  placeholder="e.g. Senior Full-Stack Engineer"
                  value={data.personal.jobTitle}
                  onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={data.personal.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Phone</span>
                <input
                  type="text"
                  placeholder="+1 (555) 123-4567"
                  value={data.personal.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Location</span>
                <input
                  type="text"
                  placeholder="San Francisco, CA"
                  value={data.personal.location}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                />
              </label>
              <label className="field">
                <span>Portfolio / Website</span>
                <input
                  type="text"
                  placeholder="yourdomain.dev"
                  value={data.personal.website}
                  onChange={(e) => updatePersonal('website', e.target.value)}
                />
              </label>
              <label className="field">
                <span>LinkedIn</span>
                <input
                  type="text"
                  placeholder="linkedin.com/in/username"
                  value={data.personal.linkedin}
                  onChange={(e) => updatePersonal('linkedin', e.target.value)}
                />
              </label>
              <label className="field">
                <span>GitHub</span>
                <input
                  type="text"
                  placeholder="github.com/username"
                  value={data.personal.github}
                  onChange={(e) => updatePersonal('github', e.target.value)}
                />
              </label>
            </div>

            <div className="reorder-box">
              <h3>Section Order</h3>
              <p className="hint-text">Reorder how sections appear on your resume.</p>
              <div className="reorder-list">
                {sectionOrder.map((key, idx) => (
                  <div key={key} className="reorder-item">
                    <span>{SECTION_LABELS[key]}</span>
                    <div className="reorder-actions">
                      <button
                        type="button"
                        className="icon-btn-sm"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, -1)}
                        title="Move up"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn-sm"
                        disabled={idx === sectionOrder.length - 1}
                        onClick={() => moveSection(idx, 1)}
                        title="Move down"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="editor-section">
            <div className="section-head">
              <h2>Professional Summary</h2>
              <p>2–4 crisp sentences highlighting experience, strengths, and measurable impact.</p>
            </div>
            <label className="field">
              <span>Summary</span>
              <textarea
                rows={6}
                placeholder="Write a concise overview of your background..."
                value={data.summary}
                onChange={(e) => updateData({ summary: e.target.value })}
              />
            </label>
            <div className="char-counter">
              {data.summary.trim().split(/\s+/).filter(Boolean).length} words (recommended: 25–80)
            </div>
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="editor-section">
            <div className="section-head row-between">
              <div>
                <h2>Work Experience</h2>
                <p>Use one bullet per line; start with strong action verbs and numbers.</p>
              </div>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() =>
                  addArrayItem('experience', {
                    role: '',
                    company: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    highlights: '',
                  })
                }
              >
                <Plus size={14} /> Add Role
              </button>
            </div>

            {data.experience.length === 0 && (
              <div className="empty-card">No experience added yet. Click “Add Role” to start.</div>
            )}

            <div className="card-stack">
              {data.experience.map((exp, idx) => (
                <div key={exp.id} className="item-card">
                  <div className="item-card-header">
                    <strong>{exp.role || `Role #${idx + 1}`}</strong>
                    <button
                      type="button"
                      className="btn-danger-icon"
                      onClick={() => removeArrayItem('experience', exp.id)}
                      title="Remove role"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="form-grid">
                    <label className="field">
                      <span>Job Title</span>
                      <input
                        type="text"
                        value={exp.role}
                        placeholder="Software Engineer"
                        onChange={(e) => updateArrayItem('experience', exp.id, 'role', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Company</span>
                      <input
                        type="text"
                        value={exp.company}
                        placeholder="Acme Corp"
                        onChange={(e) => updateArrayItem('experience', exp.id, 'company', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Location</span>
                      <input
                        type="text"
                        value={exp.location}
                        placeholder="Remote / New York"
                        onChange={(e) => updateArrayItem('experience', exp.id, 'location', e.target.value)}
                      />
                    </label>
                    <div className="field-row">
                      <label className="field">
                        <span>Start</span>
                        <input
                          type="text"
                          value={exp.startDate}
                          placeholder="Jan 2022"
                          onChange={(e) => updateArrayItem('experience', exp.id, 'startDate', e.target.value)}
                        />
                      </label>
                      <label className="field">
                        <span>End</span>
                        <input
                          type="text"
                          value={exp.endDate}
                          placeholder="Present"
                          onChange={(e) => updateArrayItem('experience', exp.id, 'endDate', e.target.value)}
                        />
                      </label>
                    </div>
                  </div>
                  <label className="field mt-sm">
                    <span>Impact Bullets (one per line)</span>
                    <textarea
                      rows={4}
                      value={exp.highlights}
                      placeholder="Built X using Y, improving Z by 30%..."
                      onChange={(e) => updateArrayItem('experience', exp.id, 'highlights', e.target.value)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="editor-section">
            <div className="section-head row-between">
              <div>
                <h2>Projects</h2>
                <p>Highlight personal, open-source, or flagship initiatives.</p>
              </div>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() =>
                  addArrayItem('projects', {
                    name: '',
                    tech: '',
                    link: '',
                    description: '',
                  })
                }
              >
                <Plus size={14} /> Add Project
              </button>
            </div>

            {data.projects.length === 0 && (
              <div className="empty-card">No projects added yet.</div>
            )}

            <div className="card-stack">
              {data.projects.map((proj, idx) => (
                <div key={proj.id} className="item-card">
                  <div className="item-card-header">
                    <strong>{proj.name || `Project #${idx + 1}`}</strong>
                    <button
                      type="button"
                      className="btn-danger-icon"
                      onClick={() => removeArrayItem('projects', proj.id)}
                      title="Remove project"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="form-grid">
                    <label className="field">
                      <span>Project Name</span>
                      <input
                        type="text"
                        value={proj.name}
                        placeholder="FlowQueue"
                        onChange={(e) => updateArrayItem('projects', proj.id, 'name', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Tech Stack</span>
                      <input
                        type="text"
                        value={proj.tech}
                        placeholder="React, Node.js, PostgreSQL"
                        onChange={(e) => updateArrayItem('projects', proj.id, 'tech', e.target.value)}
                      />
                    </label>
                    <label className="field full-span">
                      <span>Link</span>
                      <input
                        type="text"
                        value={proj.link}
                        placeholder="github.com/user/project"
                        onChange={(e) => updateArrayItem('projects', proj.id, 'link', e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="field mt-sm">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={proj.description}
                      placeholder="What did you build and what impact did it have?"
                      onChange={(e) => updateArrayItem('projects', proj.id, 'description', e.target.value)}
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'education' && (
          <div className="editor-section">
            <div className="section-head row-between">
              <div>
                <h2>Education</h2>
                <p>Degrees, institutions, and graduation years.</p>
              </div>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() =>
                  addArrayItem('education', {
                    degree: '',
                    school: '',
                    location: '',
                    startDate: '',
                    endDate: '',
                    gpa: '',
                  })
                }
              >
                <Plus size={14} /> Add Education
              </button>
            </div>

            {data.education.length === 0 && (
              <div className="empty-card">No education entries yet.</div>
            )}

            <div className="card-stack">
              {data.education.map((edu, idx) => (
                <div key={edu.id} className="item-card">
                  <div className="item-card-header">
                    <strong>{edu.degree || `Education #${idx + 1}`}</strong>
                    <button
                      type="button"
                      className="btn-danger-icon"
                      onClick={() => removeArrayItem('education', edu.id)}
                      title="Remove education"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="form-grid">
                    <label className="field">
                      <span>Degree / Major</span>
                      <input
                        type="text"
                        value={edu.degree}
                        placeholder="B.S. in Computer Science"
                        onChange={(e) => updateArrayItem('education', edu.id, 'degree', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Institution</span>
                      <input
                        type="text"
                        value={edu.school}
                        placeholder="University Name"
                        onChange={(e) => updateArrayItem('education', edu.id, 'school', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Start Year</span>
                      <input
                        type="text"
                        value={edu.startDate}
                        placeholder="2016"
                        onChange={(e) => updateArrayItem('education', edu.id, 'startDate', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>End Year</span>
                      <input
                        type="text"
                        value={edu.endDate}
                        placeholder="2020"
                        onChange={(e) => updateArrayItem('education', edu.id, 'endDate', e.target.value)}
                      />
                    </label>
                    <label className="field full-span">
                      <span>GPA / Honors (optional)</span>
                      <input
                        type="text"
                        value={edu.gpa}
                        placeholder="3.85 / 4.0"
                        onChange={(e) => updateArrayItem('education', edu.id, 'gpa', e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="editor-section">
            <div className="section-head">
              <h2>Skills</h2>
              <p>Type a skill (or comma-separated list) and press Enter to add.</p>
            </div>
            <form className="skill-form" onSubmit={handleAddSkill}>
              <input
                type="text"
                placeholder="e.g. React, Node.js, TypeScript"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
              />
              <button type="submit" className="btn-primary-sm">
                <Plus size={14} /> Add
              </button>
            </form>
            <div className="skill-editor-chips">
              {data.skills.map((skill, idx) => (
                <span key={`${skill}-${idx}`} className="skill-editor-chip">
                  {skill}
                  <button
                    type="button"
                    aria-label={`Remove ${skill}`}
                    onClick={() => removeSkill(idx)}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              {data.skills.length === 0 && (
                <span className="hint-text">No skills added yet.</span>
              )}
            </div>
          </div>
        )}

        {activeTab === 'certifications' && (
          <div className="editor-section">
            <div className="section-head row-between">
              <div>
                <h2>Certifications</h2>
                <p>Licenses, cloud certifications, or awards.</p>
              </div>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() =>
                  addArrayItem('certifications', {
                    name: '',
                    issuer: '',
                    year: '',
                  })
                }
              >
                <Plus size={14} /> Add Certification
              </button>
            </div>

            {data.certifications.length === 0 && (
              <div className="empty-card">No certifications added yet.</div>
            )}

            <div className="card-stack">
              {data.certifications.map((cert, idx) => (
                <div key={cert.id} className="item-card">
                  <div className="item-card-header">
                    <strong>{cert.name || `Certification #${idx + 1}`}</strong>
                    <button
                      type="button"
                      className="btn-danger-icon"
                      onClick={() => removeArrayItem('certifications', cert.id)}
                      title="Remove certification"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="form-grid">
                    <label className="field full-span">
                      <span>Certification Name</span>
                      <input
                        type="text"
                        value={cert.name}
                        placeholder="AWS Solutions Architect"
                        onChange={(e) => updateArrayItem('certifications', cert.id, 'name', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Issuer</span>
                      <input
                        type="text"
                        value={cert.issuer}
                        placeholder="Amazon Web Services"
                        onChange={(e) => updateArrayItem('certifications', cert.id, 'issuer', e.target.value)}
                      />
                    </label>
                    <label className="field">
                      <span>Year</span>
                      <input
                        type="text"
                        value={cert.year}
                        placeholder="2025"
                        onChange={(e) => updateArrayItem('certifications', cert.id, 'year', e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
