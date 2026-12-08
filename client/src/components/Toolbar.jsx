import React from 'react';
import {
  Save,
  FolderOpen,
  Sparkles,
  Printer,
  Download,
  UploadCloud,
  FilePlus2,
  CheckCircle2,
  Wand2,
} from 'lucide-react';
import { TEMPLATES, ACCENT_COLORS, FONT_OPTIONS } from '../data/templates';
import { SPACING_OPTIONS } from '../utils/autoFix';

export default function Toolbar({
  resume,
  onChange,
  onSave,
  isSaving,
  saveStatus,
  onOpenSaved,
  onOpenAts,
  onOpenImport,
  onAutoFix,
  onLoadPreset,
  onExportJson,
  onPrint,
}) {
  return (
    <header className="toolbar no-print">
      <div className="toolbar-left">
        <div className="brand">
          <div className="brand-mark">R</div>
          <div className="brand-name">Resume Studio</div>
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
          <span className="pill-label">Layout</span>
          <select
            className="pill-select"
            aria-label="Resume layout"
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

        <div className="control-pill">
          <span className="pill-label">Spacing</span>
          <select
            className="pill-select"
            aria-label="Page spacing"
            value={resume.spacing || 'balanced'}
            onChange={(e) => onChange({ ...resume, spacing: e.target.value })}
          >
            {SPACING_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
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
        <button
          type="button"
          className="btn-ghost"
          onClick={onOpenImport}
          title="Import PDF, Word, or Text resume from your laptop"
        >
          <UploadCloud size={15} />
          <span>Import Resume</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={onAutoFix}
          title="Auto-fix spacing, bullets, and alignment issues"
        >
          <Wand2 size={15} />
          <span>Auto-Fix Layout</span>
        </button>

        <button type="button" className="btn-ghost" onClick={onOpenAts} title="Check Resume Score">
          <Sparkles size={15} />
          <span>Resume Score</span>
        </button>

        <button type="button" className="btn-ghost" onClick={onOpenSaved} title="Saved Resumes">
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

        <button type="button" className="btn-ghost" onClick={onExportJson} title="Download Backup">
          <Download size={15} />
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={onSave}
          disabled={isSaving}
          title="Save Resume"
        >
          {saveStatus === 'saved' ? <CheckCircle2 size={15} /> : <Save size={15} />}
          <span>{isSaving ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : 'Save Resume'}</span>
        </button>

        <button type="button" className="btn-primary" onClick={onPrint}>
          <Printer size={15} />
          <span>Export PDF</span>
        </button>
      </div>
    </header>
  );
}
