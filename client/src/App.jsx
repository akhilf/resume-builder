import React, { useState, useEffect, useCallback } from 'react';
import Toolbar from './components/Toolbar';
import EditorPanel from './components/EditorPanel';
import ResumePreview from './components/ResumePreview';
import AtsModal from './components/AtsModal';
import SavedResumesModal from './components/SavedResumesModal';
import { SAMPLE_RESUMES, DEFAULT_SECTION_ORDER } from './data/templates';

const LOCAL_DRAFT_KEY = 'resumecraft_draft_v1';

function clonePreset(presetKey) {
  const source = SAMPLE_RESUMES[presetKey] || SAMPLE_RESUMES.swe;
  return JSON.parse(JSON.stringify(source));
}

function loadInitialResume() {
  try {
    const saved = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.data) {
        return {
          ...clonePreset('blank'),
          ...parsed,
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
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [toast, setToast] = useState(null);

  const [atsOpen, setAtsOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [savedList, setSavedList] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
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
      if (!res.ok) throw new Error('Could not reach backend');
      const json = await res.json();
      setSavedList(json.resumes || []);
    } catch (err) {
      showToast(err.message || 'Failed to load saved resumes', 'error');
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
          sectionOrder: resume.sectionOrder,
          data: resume.data,
        }),
      });

      if (res.status === 404 && isUpdate) {
        // Record was deleted on server; create a fresh copy
        const retry = await fetch('/api/resumes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(resume),
        });
        const retryJson = await retry.json();
        setResume((prev) => ({ ...prev, id: retryJson.resume.id }));
      } else if (!res.ok) {
        throw new Error('Failed to save resume');
      } else {
        const json = await res.json();
        setResume((prev) => ({ ...prev, id: json.resume.id }));
      }

      setSaveStatus('saved');
      showToast('Saved to Node.js backend', 'success');
      setTimeout(() => setSaveStatus('idle'), 2200);
    } catch (err) {
      showToast(err.message || 'Backend save failed', 'error');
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
      if (!res.ok) throw new Error('Could not load resume');
      const json = await res.json();
      setResume(json.resume);
      setSavedOpen(false);
      showToast(`Loaded "${json.resume.title}"`, 'success');
    } catch (err) {
      showToast(err.message || 'Load failed', 'error');
    }
  };

  const handleDuplicateFromServer = async (id) => {
    try {
      const res = await fetch(`/api/resumes/${id}`);
      if (!res.ok) throw new Error('Could not fetch resume');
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
      if (!createRes.ok) throw new Error('Duplicate failed');
      await fetchSavedResumes();
      showToast('Resume duplicated', 'success');
    } catch (err) {
      showToast(err.message || 'Duplicate failed', 'error');
    }
  };

  const handleDeleteFromServer = async (id) => {
    try {
      const res = await fetch(`/api/resumes/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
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
      showToast(err.message || 'Delete failed', 'error');
    }
  };

  const handleLoadPreset = (presetKey) => {
    const next = clonePreset(presetKey);
    setResume(next);
    showToast(
      presetKey === 'blank' ? 'Started blank resume' : `Loaded ${next.title} preset`,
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
    showToast('Exported JSON backup', 'success');
  };

  const handleImportJson = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.data?.personal) {
          throw new Error('Invalid resume JSON format');
        }
        setResume({
          ...clonePreset('blank'),
          ...parsed,
          id: undefined,
          sectionOrder: parsed.sectionOrder || [...DEFAULT_SECTION_ORDER],
        });
        showToast('Imported resume JSON', 'success');
      } catch (err) {
        showToast(err.message || 'Invalid JSON file', 'error');
      }
    };
    reader.readAsText(file);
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
        onLoadPreset={handleLoadPreset}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onPrint={handlePrint}
      />

      <main className="workspace">
        <EditorPanel resume={resume} onChange={setResume} />
        <ResumePreview resume={resume} zoom={zoom} onZoomChange={setZoom} />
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

      {toast && (
        <div className={`toast toast-${toast.type} no-print`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
