import React from 'react';
import { X, Trash2, FileText, Copy } from 'lucide-react';

export default function SavedResumesModal({
  isOpen,
  onClose,
  resumes,
  currentId,
  loading,
  onLoad,
  onDuplicate,
  onDelete,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <FileText size={18} className="text-accent" />
            <h2>Saved Resumes (Node.js Storage)</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="empty-card">Loading saved resumes…</div>
          ) : resumes.length === 0 ? (
            <div className="empty-card">
              No resumes saved to the backend yet. Click <strong>Save</strong> in the top toolbar to store your current resume.
            </div>
          ) : (
            <div className="saved-list">
              {resumes.map((item) => {
                const isCurrent = item.id === currentId;
                return (
                  <div key={item.id} className={`saved-row ${isCurrent ? 'current' : ''}`}>
                    <div className="saved-info" onClick={() => onLoad(item.id)}>
                      <div className="saved-title">
                        {item.title}
                        {isCurrent && <span className="current-badge">Active</span>}
                      </div>
                      <div className="saved-meta">
                        {item.fullName || 'Unnamed'} · Template: {item.template} · Updated{' '}
                        {new Date(item.updatedAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="saved-actions">
                      <button
                        type="button"
                        className="btn-secondary-sm"
                        onClick={() => onLoad(item.id)}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Duplicate"
                        onClick={() => onDuplicate(item.id)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-danger-icon"
                        title="Delete"
                        onClick={() => onDelete(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
