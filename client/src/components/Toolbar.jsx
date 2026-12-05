import React, { useRef } from 'react';
import {
  Save,
  FolderOpen,
  Sparkles,
  Printer,
  Download,
  Upload,
  FilePlus2,
  CheckCircle2,
} from 'lucide-react';
import { TEMPLATES, ACCENT_COLORS, FONT_OPTIONS } from '../data/templates';

export default function Toolbar({
  resume,
  onChange,
  onSave,
  isSaving,
  saveStatus,
  onOpenSaved,
  onOpenAts,
  onLoadPreset,
  onExportJson,
  onImportJson,
  onPrint,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onImportJson(file);
    e.target.value = '';
  };

  return (
    <header className="toolbar no-print">
      <div className="toolbar-left">
        <div className="brand">
          <div className="brand-mark">R</div>
          <div>
            <div className="brand-name">ResumeCraft</div>
            <div className="brand-sub">React + Node.js Studio</div>
          </div>
        </div>

        <div className="divider-v" />

        <input
          type="text"
          className="resume-title-input"
          aria-label="Resume title"
          value={resume.title}
          placeholder="Untitled Resume"
          onChange={(e) => onChange({ ...resume, title: e.target.value })}
        />

        <select
          className="toolbar-select"
          aria-label="Load starter preset"
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) {
              onLoadPreset(e.target.value);
              e.target.value = '';
            }
          }}
        >
          <option value="" disabled>
            Presets…
          </option>
          <option value="swe">Sample: Full-Stack Engineer</option>
          <option value="designer">Sample: Product Designer</option>
          <option value="blank">Start Blank Resume</option>
        </select>
      </div>

      <div className="toolbar-center">
        <div className="control-pill">
          <span className="pill-label">Template</span>
          <select
            className="pill-select"
            aria-label="Resume template"
            value={resume.template}
            onChange={(e) => onChange({ ...resume, template: e.target.value })}
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>
        </div>

        <div className="control-pill">
          <span className="pill-label">Font</span>
          <select
            className="pill-select"
            aria-label="Font family"
            value={resume.fontFamily}
            onChange={(e) => onChange({ ...resume, fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.name}
              </option>
            ))}
          </select>
        </div>

        <div className="color-swatches" role="group" aria-label="Accent colors">
          {ACCENT_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              className={`color-dot ${resume.accentColor === color.value ? 'selected' : ''}`}
              style={{ backgroundColor: color.value }}
              title={color.name}
              onClick={() => onChange({ ...resume, accentColor: color.value })}
            />
          ))}
          <input
            type="color"
            className="color-picker-native"
            aria-label="Custom accent color"
            value={resume.accentColor}
            onChange={(e) => onChange({ ...resume, accentColor: e.target.value })}
          />
        </div>
      </div>

      <div className="toolbar-right">
        <button type="button" className="btn-ghost" onClick={onOpenAts} title="ATS & Job Keyword Check">
          <Sparkles size={15} />
          <span>ATS Check</span>
        </button>

        <button type="button" className="btn-ghost" onClick={onOpenSaved} title="Saved Resumes on Server">
          <FolderOpen size={15} />
          <span>Saved</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => onLoadPreset('blank')}
          title="New blank resume"
        >
          <FilePlus2 size={15} />
        </button>

        <button type="button" className="btn-ghost" onClick={onExportJson} title="Export JSON">
          <Download size={15} />
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() => fileInputRef.current?.click()}
          title="Import JSON"
        >
          <Upload size={15} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          hidden
          onChange={handleFileChange}
        />

        <button
          type="button"
          className="btn-secondary"
          onClick={onSave}
          disabled={isSaving}
          title="Save resume to Node.js backend"
        >
          {saveStatus === 'saved' ? <CheckCircle2 size={15} /> : <Save size={15} />}
          <span>{isSaving ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : 'Save'}</span>
        </button>

        <button type="button" className="btn-primary" onClick={onPrint}>
          <Printer size={15} />
          <span>Export PDF</span>
        </button>
      </div>
    </header>
  );
}
