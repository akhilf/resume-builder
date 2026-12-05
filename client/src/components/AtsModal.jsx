import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertTriangle, XCircle, Sparkles } from 'lucide-react';

export default function AtsModal({ isOpen, onClose, resumeData }) {
  const [jobDescription, setJobDescription] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runAnalysis = async (jdText = jobDescription) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: resumeData, jobDescription: jdText }),
      });
      if (!res.ok) throw new Error('Failed to analyze resume');
      const json = await res.json();
      setReport(json.report);
    } catch (err) {
      setError(err.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runAnalysis(jobDescription);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const scoreColor =
    !report ? '#2563eb' : report.score >= 80 ? '#059669' : report.score >= 55 ? '#d97706' : '#dc2626';

  return (
    <div className="modal-backdrop no-print" onClick={onClose}>
      <div className="modal-card modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Sparkles size={18} className="text-accent" />
            <h2>ATS Readiness &amp; Job Keyword Analyzer</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="alert-error">{error}</div>}

          {report && (
            <div className="ats-summary-banner">
              <div className="ats-score-ring" style={{ borderColor: scoreColor, color: scoreColor }}>
                <span className="ats-score-num">{report.score}</span>
                <span className="ats-score-den">/ 100</span>
              </div>
              <div className="ats-stats-grid">
                <div>
                  <div className="stat-label">Bullets</div>
                  <div className="stat-val">{report.stats.bulletCount}</div>
                </div>
                <div>
                  <div className="stat-label">Quantified</div>
                  <div className="stat-val">{report.stats.quantifiedCount}</div>
                </div>
                <div>
                  <div className="stat-label">Skills</div>
                  <div className="stat-val">{report.stats.skillCount}</div>
                </div>
                <div>
                  <div className="stat-label">Summary Words</div>
                  <div className="stat-val">{report.stats.summaryWords}</div>
                </div>
              </div>
            </div>
          )}

          <div className="ats-jd-box">
            <label className="field">
              <span>Target Job Description (optional — compares keywords)</span>
              <textarea
                rows={4}
                placeholder="Paste a job description here to see matched and missing keywords..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </label>
            <div className="ats-jd-actions">
              <button
                type="button"
                className="btn-primary-sm"
                disabled={loading}
                onClick={() => runAnalysis(jobDescription)}
              >
                {loading ? 'Analyzing…' : 'Run ATS & Keyword Check'}
              </button>
            </div>
          </div>

          {report?.jobMatch && (
            <div className="ats-match-box">
              <div className="row-between">
                <h3>Job Keyword Match</h3>
                <span className="match-pill">{report.jobMatch.matchPercent}% match</span>
              </div>
              {report.jobMatch.matchedKeywords.length > 0 && (
                <div className="kw-group">
                  <div className="kw-title">Matched Keywords</div>
                  <div className="kw-list">
                    {report.jobMatch.matchedKeywords.map((kw) => (
                      <span key={kw} className="kw-chip kw-good">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {report.jobMatch.missingKeywords.length > 0 && (
                <div className="kw-group">
                  <div className="kw-title">Consider Adding (if applicable)</div>
                  <div className="kw-list">
                    {report.jobMatch.missingKeywords.map((kw) => (
                      <span key={kw} className="kw-chip kw-miss">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {report?.checks && (
            <div className="ats-checks">
              <h3>Quality Checklist</h3>
              {report.checks.map((item) => (
                <div key={item.id} className="ats-check-row">
                  {item.status === 'pass' && <CheckCircle2 size={16} className="status-pass" />}
                  {item.status === 'warn' && <AlertTriangle size={16} className="status-warn" />}
                  {item.status === 'fail' && <XCircle size={16} className="status-fail" />}
                  <div>
                    <div className="check-label">{item.label}</div>
                    <div className="check-detail">{item.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
