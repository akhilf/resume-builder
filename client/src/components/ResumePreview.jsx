import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Wand2 } from 'lucide-react';
import ModernTemplate from './templates/ModernTemplate';
import ClassicTemplate from './templates/ClassicTemplate';
import MinimalTemplate from './templates/MinimalTemplate';
import { FONT_OPTIONS } from '../data/templates';
import { SPACING_OPTIONS } from '../utils/autoFix';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export default function ResumePreview({
  resume,
  zoom,
  onZoomChange,
  onAutoFix,
  isHiddenOnMobile = false,
}) {
  const scrollRef = useRef(null);
  const paperRef = useRef(null);
  const [fitZoom, setFitZoom] = useState(0.82);
  const [autoFit, setAutoFit] = useState(true);
  const [paperHeight, setPaperHeight] = useState(A4_HEIGHT_PX);

  const fontOption = FONT_OPTIONS.find((f) => f.id === resume.fontFamily) || FONT_OPTIONS[0];
  const spacingOption =
    SPACING_OPTIONS.find((s) => s.id === (resume.spacing || 'balanced')) || SPACING_OPTIONS[1];

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateFit = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      const horizontalPadding = width < 640 ? 24 : 48;
      const computed = Math.min(0.9, Math.max(0.32, (width - horizontalPadding) / A4_WIDTH_PX));
      setFitZoom(Number(computed.toFixed(2)));
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isHiddenOnMobile]);

  useEffect(() => {
    const paper = paperRef.current;
    if (!paper) return;

    const updateHeight = () => {
      setPaperHeight(Math.max(A4_HEIGHT_PX, paper.scrollHeight));
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(paper);
    return () => observer.disconnect();
  }, [resume]);

  const effectiveZoom = autoFit ? fitZoom : zoom;
  const isOverflowingPage = paperHeight > A4_HEIGHT_PX + 12;

  const handleStepZoom = (delta) => {
    setAutoFit(false);
    const next = Math.min(1.25, Math.max(0.35, Number((effectiveZoom + delta).toFixed(2))));
    onZoomChange(next);
  };

  const handleResetFit = () => {
    setAutoFit(true);
    onZoomChange(fitZoom);
  };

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
    <div className={`preview-pane ${isHiddenOnMobile ? 'mobile-hidden' : ''}`}>
      <div className="preview-controls no-print">
        <div className="preview-badges">
          <span className="preview-badge">A4 Live Preview</span>
          {isOverflowingPage && (
            <button
              type="button"
              className="overflow-fix-pill"
              onClick={onAutoFix}
              title="Content extends past 1 A4 page. Click to auto-fix spacing & fit."
            >
              <Wand2 size={12} />
              <span>Exceeds 1 page · Auto-Fix</span>
            </button>
          )}
        </div>

        <div className="zoom-group">
          <button
            type="button"
            className="icon-btn"
            title="Zoom out"
            onClick={() => handleStepZoom(-0.1)}
          >
            <ZoomOut size={15} />
          </button>
          <span className="zoom-value">{Math.round(effectiveZoom * 100)}%</span>
          <button
            type="button"
            className="icon-btn"
            title="Zoom in"
            onClick={() => handleStepZoom(0.1)}
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className={`fit-btn ${autoFit ? 'active' : ''}`}
            title="Fit page to screen"
            onClick={handleResetFit}
          >
            <RotateCcw size={13} />
            <span>Fit</span>
          </button>
        </div>
      </div>

      <div className="preview-scroll" ref={scrollRef}>
        <div
          className="paper-frame"
          style={{
            width: `${Math.round(A4_WIDTH_PX * effectiveZoom)}px`,
            height: `${Math.round(paperHeight * effectiveZoom)}px`,
          }}
        >
          <div
            className="paper-scaler"
            style={{
              transform: `scale(${effectiveZoom})`,
              transformOrigin: 'top left',
            }}
          >
            <article
              id="resume-paper"
              ref={paperRef}
              className="resume-paper"
              style={{
                fontFamily: fontOption.css,
                ...spacingOption.vars,
              }}
            >
              {renderTemplate()}
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}
