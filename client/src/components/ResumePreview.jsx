import React from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import ModernTemplate from './templates/ModernTemplate';
import ClassicTemplate from './templates/ClassicTemplate';
import MinimalTemplate from './templates/MinimalTemplate';
import { FONT_OPTIONS } from '../data/templates';

export default function ResumePreview({
  resume,
  zoom,
  onZoomChange,
}) {
  const fontOption = FONT_OPTIONS.find((f) => f.id === resume.fontFamily) || FONT_OPTIONS[0];

  const renderTemplate = () => {
    const props = {
      data: resume.data,
      accentColor: resume.accentColor,
      sectionOrder: resume.sectionOrder,
    };

    switch (resume.template) {
      case 'classic':
        return <ClassicTemplate {...props} />;
      case 'minimal':
        return <MinimalTemplate {...props} />;
      case 'modern':
      default:
        return <ModernTemplate {...props} />;
    }
  };

  return (
    <div className="preview-pane">
      <div className="preview-controls no-print">
        <span className="preview-badge">A4 Live Preview</span>
        <div className="zoom-group">
          <button
            type="button"
            className="icon-btn"
            title="Zoom out"
            onClick={() => onZoomChange(Math.max(0.5, Number((zoom - 0.1).toFixed(2))))}
          >
            <ZoomOut size={15} />
          </button>
          <span className="zoom-value">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="icon-btn"
            title="Zoom in"
            onClick={() => onZoomChange(Math.min(1.25, Number((zoom + 0.1).toFixed(2))))}
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Reset zoom"
            onClick={() => onZoomChange(0.85)}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="preview-scroll">
        <div
          className="paper-scaler"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
          }}
        >
          <article
            id="resume-paper"
            className="resume-paper"
            style={{ fontFamily: fontOption.css }}
          >
            {renderTemplate()}
          </article>
        </div>
      </div>
    </div>
  );
}
