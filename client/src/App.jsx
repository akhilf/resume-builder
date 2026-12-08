import React, { useState, useEffect, useCallback } from 'react';
import { PenLine, Eye } from 'lucide-react';
import Toolbar from './components/Toolbar';
import EditorPanel from './components/EditorPanel';
import ResumePreview from './components/ResumePreview';
import AtsModal from './components/AtsModal';
import SavedResumesModal from './components/SavedResumesModal';
import ImportResumeModal from './components/ImportResumeModal';
import { SAMPLE_RESUMES, DEFAULT_SECTION_ORDER } from './data/templates';
import { autoFixResume } from './utils/autoFix';

const LOCAL_DRAFT_KEY = 'resume_studio_draft_v1';

function clonePreset(presetKey) {
  const source = SAMPLE_RESUMES[presetKey] || SAMPLE_RESUMES.swe;
  return {
    spacing: 'balanced',
    ...JSON.parse(JSON.stringify(source)),
  };
}

function loadInitialResume() {
  try {
    const saved = localStorage.getItem(LOCAL_DRAFT_KEY) || localStorage.getItem('resumecraft_draft_v1');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.data) {
        return {
          ...clonePreset('blank'),
          ...parsed,
          spacing: parsed.spacing || 'balanced',
          sectionOrder: parsed.sectionOrder || [...DEFAULT_SECTION_ORDER],
        };
      }
    }
  } catch {
    // Ignore invalid localStorage
  }
  return clonePreset('swe');
}

export default function App() {
  const [resume, setResume] = useState(loadInitialResume);
  const [zoom, setZoom] = useState(0.82);
  const [mobileView, setMobileView] = useState('edit');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [toast, setToast] = useState(null);

  const [atsOpen, setAtsOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [savedList, setSavedList] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(resume));
    } catch {
      // Ignore storage quota errors
    }
  }, [resume]);

  const fetchSavedResumes = useCallback(async () => {
    setSavedLoading(true);
    try {
      const res = await fetch('/api/resumes');
      if (!res.ok) throw new Error('Could not load saved resumes');
      const json = await res.json();
      setSavedList(json.resumes || []);
    } catch (err) {
      showToast(err.message || 'Could not load saved resumes', 'error');
    } finally {
      setSavedLoading(false);
    }
  }, [showToast]);

  const handleSaveToServer = async () => {
    setIsSaving(true);
    try {
      const isUpdate = Boolean(resume.id);
      const url = isUpdate ? `/api/resumes/${resume.id}` : '/api/resumes';
      const method = isUpdate ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: resume.title || resume.data.personal.fullName || 'Untitled Resume',
          template: resume.template,
          accentColor: resume.accentColor,
          fontFamily: resume.fontFamily,
          spacing: resume.spacing || 'balanced',
          sectionOrder: resume.sectionOrder,
          data: resume.data,
        }),
      });

      if (res.status === 404 && isUpdate) {
        const retry = await fetch('/api/resumes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(resume),
        });
        const retryJson = await retry.json();
        setResume((prev) => ({ ...prev, id: retryJson.resume.id }));
      } else if (!res.ok) {
        throw new Error('Could not save resume');
      } else {
        const json = await res.json();
        setResume((prev) => ({ ...prev, id: json.resume.id }));
      }

      setSaveStatus('saved');
      showToast('Resume saved!', 'success');
      setTimeout(() => setSaveStatus('idle'), 2200);
    } catch (err) {
      showToast(err.message || 'Could not save resume', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenSaved = () => {
    setSavedOpen(true);
    fetchSavedResumes();
  };

  const handleLoadFromServer = async (id) => {
    try {
      const res = await fetch(`/api/resumes/${id}`);
      if (!res.ok) throw new Error('Could not open resume');
      const json = await res.json();
      setResume({ spacing: 'balanced', ...json.resume });
      setSavedOpen(false);
      showToast(`Opened "${json.resume.title}"`, 'success');
    } catch (err) {
      showToast(err.message || 'Could not open resume', 'error');
    }
  };

  const handleDuplicateFromServer = async (id) => {
    try {
      const res = await fetch(`/api/resumes/${id}`);
      if (!res.ok) throw new Error('Could not copy resume');
      const { resume: source } = await res.json();
      const createRes = await fetch('/api/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...source,
          id: undefined,
          title: `${source.title} (Copy)`,
        }),
      });
      if (!createRes.ok) throw new Error('Could not duplicate resume');
      await fetchSavedResumes();
      showToast('Resume duplicated', 'success');
    } catch (err) {
      showToast(err.message || 'Could not duplicate resume', 'error');
    }
  };

  const handleDeleteFromServer = async (id) => {
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not delete resume');
      if (resume.id === id) {
        setResume((prev) => {
          const copy = { ...prev };
          delete copy.id;
          return copy;
        });
      }
      await fetchSavedResumes();
      showToast('Resume deleted', 'info');
    } catch (err) {
      showToast(err.message || 'Could not delete resume', 'error');
    }
  };

  const handleLoadPreset = (presetKey) => {
    const next = clonePreset(presetKey);
    setResume(next);
    showToast(
      presetKey === 'blank' ? 'Started a blank resume' : `Loaded ${next.title} sample`,
      'info'
    );
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(resume, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (resume.title || 'resume').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeName}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup file downloaded', 'success');
  };

  const handleApplyImport = (importedResume, { modernized, fixNotes }) => {
    setResume({
      ...importedResume,
      id: undefined,
    });
    const summaryNote = fixNotes?.length ? ` (${fixNotes[0]})` : '';
    showToast(
      modernized
        ? `Resume imported & converted to modernized layout${summaryNote}`
        : `Resume imported into editor${summaryNote}`,
      'success'
    );
  };

  const handleAutoFix = () => {
    const paperEl = document.getElementById('resume-paper');
    const currentHeight = paperEl ? paperEl.scrollHeight : 0;
    const { fixedResume, fixes } = autoFixResume(resume, currentHeight);
    setResume(fixedResume);
    showToast(fixes.slice(0, 2).join(' · '), 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="app-shell">
      <Toolbar
        resume={resume}
        onChange={setResume}
        onSave={handleSaveToServer}
        isSaving={isSaving}
        saveStatus={saveStatus}
        onOpenSaved={handleOpenSaved}
        onOpenAts={() => setAtsOpen(true)}
        onOpenImport={() => setImportOpen(true)}
        onAutoFix={handleAutoFix}
        onLoadPreset={handleLoadPreset}
        onExportJson={handleExportJson}
        onPrint={handlePrint}
      />

      <div className="mobile-view-switcher no-print" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'edit'}
          className={`mobile-switch-btn ${mobileView === 'edit' ? 'active' : ''}`}
          onClick={() => setMobileView('edit')}
        >
          <PenLine size={15} />
          <span>Edit Resume</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'preview'}
          className={`mobile-switch-btn ${mobileView === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileView('preview')}
        >
          <Eye size={15} />
          <span>Live Preview</span>
        </button>
      </div>

      <main className="workspace">
        <div className={`editor-wrapper ${mobileView === 'preview' ? 'mobile-hidden' : ''}`}>
          <EditorPanel resume={resume} onChange={setResume} />
        </div>
        <ResumePreview
          resume={resume}
          zoom={zoom}
          onZoomChange={setZoom}
          onAutoFix={handleAutoFix}
          isHiddenOnMobile={mobileView === 'edit'}
        />
      </main>

      <AtsModal
        isOpen={atsOpen}
        onClose={() => setAtsOpen(false)}
        resumeData={resume.data}
      />

      <SavedResumesModal
        isOpen={savedOpen}
        onClose={() => setSavedOpen(false)}
        resumes={savedList}
        currentId={resume.id}
        loading={savedLoading}
        onLoad={handleLoadFromServer}
        onDuplicate={handleDuplicateFromServer}
        onDelete={handleDeleteFromServer}
      />

      <ImportResumeModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        currentTemplate={resume.template}
        currentAccentColor={resume.accentColor}
        currentFontFamily={resume.fontFamily}
        onApplyImport={handleApplyImport}
      />

      {toast && (
        <div className={`toast toast-${toast.type} no-print`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
