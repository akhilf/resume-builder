import React, { useRef, useState } from 'react';
import { X, UploadCloud, FileText, Wand2, CheckCircle2, Sparkles } from 'lucide-react';
import { TEMPLATES, DEFAULT_SECTION_ORDER } from '../data/templates';
import { autoFixResume } from '../utils/autoFix';

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file'));
    reader.readAsDataURL(file);
  });
}

export default function ImportResumeModal({
  isOpen,
  onClose,
  currentTemplate,
  currentAccentColor,
  currentFontFamily,
  onApplyImport,
}) {
  const fileInputRef = useRef(null);
  const [mode, setMode] = useState('file'); // 'file' | 'paste'
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [isBackupFile, setIsBackupFile] = useState(false);

  const [modernizeLayout, setModernizeLayout] = useState(true);
  const [targetTemplate, setTargetTemplate] = useState(
    currentTemplate === 'classic' ? 'modern' : currentTemplate || 'modern'
  );
  const [applyAutoFix, setApplyAutoFix] = useState(true);

  if (!isOpen) return null;

  const resetModal = () => {
    setError('');
    setPreviewData(null);
    setFileName('');
    setRawText('');
    setIsBackupFile(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const processUpload = async (file) => {
    if (!file) return;
    setError('');
    setLoading(true);
    setFileName(file.name);
    setPreviewData(null);

    try {
      const fileBase64 = await readFileAsBase64(file);
      const res = await fetch('/api/import-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          fileBase64,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not import this resume file');
      }
      setPreviewData(json.imported);
      setIsBackupFile(Boolean(json.isBackup));
    } catch (err) {
      setError(err.message || 'Could not read this file');
    } finally {
      setLoading(false);
    }
  };

  const processPastedText = async () => {
    if (!rawText.trim()) {
      setError('Please paste your existing resume text first.');
      return;
    }
    setError('');
    setLoading(true);
    setPreviewData(null);

    try {
      const res = await fetch('/api/import-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not read pasted text');
      }
      setPreviewData(json.imported);
      setIsBackupFile(false);
    } catch (err) {
      setError(err.message || 'Could not read pasted text');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (!previewData) return;

    let nextResume = {
      title: previewData.title || previewData.data?.personal?.fullName || 'Imported Resume',
      template: modernizeLayout ? targetTemplate : previewData.template || currentTemplate || 'modern',
      accentColor: previewData.accentColor || currentAccentColor || '#2563eb',
      fontFamily: previewData.fontFamily || currentFontFamily || 'inter',
      spacing: previewData.spacing || 'balanced',
      sectionOrder: previewData.sectionOrder || [...DEFAULT_SECTION_ORDER],
      data: previewData.data,
    };

    let fixNotes = [];
    if (applyAutoFix) {
      const { fixedResume, fixes } = autoFixResume(nextResume);
      nextResume = fixedResume;
      fixNotes = fixes;
    }

    onApplyImport(nextResume, { modernized: modernizeLayout, fixNotes });
    handleClose();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file) processUpload(file);
  };

  const stats = previewData?.data
    ? {
        name: previewData.data.personal?.fullName || 'Not detected',
        role: previewData.data.personal?.jobTitle || '',
        exp: previewData.data.experience?.length || 0,
        edu: previewData.data.education?.length || 0,
        skills: previewData.data.skills?.length || 0,
        proj: previewData.data.projects?.length || 0,
      }
    : null;

  return (
    <div className="modal-backdrop no-print" onClick={handleClose}>
      <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <UploadCloud size={18} className="text-accent" />
            <h2>Import Existing Resume</h2>
          </div>
          <button type="button" className="icon-btn" onClick={handleClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p className="hint-text" style={{ marginTop: 0 }}>
            Upload an old resume from your laptop (PDF, Word <code>.docx</code>, TXT, or backup file) or paste the text. You can edit every section, fix layout &amp; spacing issues, or convert it to a modernized format.
          </p>

          <div className="import-mode-tabs">
            <button
              type="button"
              className={`import-mode-btn ${mode === 'file' ? 'active' : ''}`}
              onClick={() => {
                setMode('file');
                setError('');
              }}
            >
              <UploadCloud size={15} />
              <span>Upload from Laptop</span>
            </button>
            <button
              type="button"
              className={`import-mode-btn ${mode === 'paste' ? 'active' : ''}`}
              onClick={() => {
                setMode('paste');
                setError('');
              }}
            >
              <FileText size={15} />
              <span>Paste Resume Text</span>
            </button>
          </div>

          {mode === 'file' ? (
            <div
              className="dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
            >
              <UploadCloud size={28} className="text-accent" />
              <div className="dropzone-title">
                {loading
                  ? 'Reading your resume…'
                  : fileName
                  ? `Selected: ${fileName}`
                  : 'Click to browse or drag & drop your resume'}
              </div>
              <div className="dropzone-sub">Supports PDF (.pdf), Word (.docx), Text (.txt), and Backup files</div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/json"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processUpload(file);
                  e.target.value = '';
                }}
              />
            </div>
          ) : (
            <div className="paste-box">
              <textarea
                rows={7}
                className="paste-textarea"
                placeholder="Paste your existing resume content here (name, contact info, summary, experience, education, skills)..."
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
              />
              <div className="ats-jd-actions">
                <button
                  type="button"
                  className="btn-primary-sm"
                  disabled={loading}
                  onClick={processPastedText}
                >
                  {loading ? 'Reading…' : 'Extract Resume Sections'}
                </button>
              </div>
            </div>
          )}

          {error && <div className="alert-error">{error}</div>}

          {stats && (
            <div className="import-preview-card">
              <div className="import-preview-head">
                <CheckCircle2 size={16} className="status-pass" />
                <strong>
                  Ready to import{isBackupFile ? ' (Backup)' : ''}: {stats.name}
                </strong>
                {stats.role && <span className="hint-text" style={{ margin: 0 }}>· {stats.role}</span>}
              </div>

              <div className="import-counts">
                <span>{stats.exp} Work Role(s)</span>
                <span>{stats.edu} Education</span>
                <span>{stats.skills} Skills</span>
                <span>{stats.proj} Project(s)</span>
              </div>

              <div className="import-options">
                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={modernizeLayout}
                    onChange={(e) => setModernizeLayout(e.target.checked)}
                  />
                  <div>
                    <div className="check-option-title">
                      <Sparkles size={14} className="text-accent" />
                      <span>Convert old format to a modernized layout</span>
                    </div>
                    <div className="hint-text" style={{ margin: 0 }}>
                      Restructures your content into a clean, modern template you can switch anytime.
                    </div>
                  </div>
                </label>

                {modernizeLayout && (
                  <div className="modernize-picker">
                    <span>Choose layout:</span>
                    <div className="template-pills">
                      {TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          className={`template-pill ${targetTemplate === tpl.id ? 'active' : ''}`}
                          onClick={() => setTargetTemplate(tpl.id)}
                        >
                          {tpl.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="check-option">
                  <input
                    type="checkbox"
                    checked={applyAutoFix}
                    onChange={(e) => setApplyAutoFix(e.target.checked)}
                  />
                  <div>
                    <div className="check-option-title">
                      <Wand2 size={14} className="text-accent" />
                      <span>Auto-fix spacing, broken lines &amp; alignment</span>
                    </div>
                    <div className="hint-text" style={{ margin: 0 }}>
                      Cleans messy bullets, fixes PDF line breaks, removes duplicate skills, and balances spacing.
                    </div>
                  </div>
                </label>
              </div>

              <div className="import-actions">
                <button type="button" className="btn-secondary-sm" onClick={resetModal}>
                  Choose Another
                </button>
                <button type="button" className="btn-primary" onClick={handleConfirmImport}>
                  <Sparkles size={15} />
                  <span>{modernizeLayout ? 'Modernize & Open in Editor' : 'Open in Editor'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
