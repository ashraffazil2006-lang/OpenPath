import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { askAiCompanion, savePersonalNote } from '../api/aiApi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/apiError';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

const QUICK_ACTIONS = [
  { key: 'EXPLAIN_PAGE', label: 'Explain page', question: 'Explain the main concepts on this page clearly.' },
  { key: 'EXPLAIN_SELECTED', label: 'Explain selected text', question: 'Explain the selected paragraph in simple terms.' },
  { key: 'SIMPLE_ENGLISH', label: 'Simple English', question: 'Rewrite this concept in very simple English for a beginner.' },
  { key: 'REAL_WORLD_EXAMPLE', label: 'Real-world example', question: 'Give a practical real-world example for this concept.' },
  { key: 'STEP_BY_STEP', label: 'Step by step', question: 'Break this concept down step by step.' },
  { key: 'SUMMARIZE', label: 'Summarize concept', question: 'Summarize the key takeaways from this page.' },
  { key: 'TRANSLATE_PAGE', label: 'Translate (if permitted)', question: 'Translate the key paragraph on this page into my preferred language if permitted by the license.' },
  { key: 'PRACTICE_QUESTIONS', label: 'Practice questions', question: 'Generate 3 beginner practice questions from this page.' },
  { key: 'EXPLAIN_CODE', label: 'Explain code', question: 'Explain the programming code snippet on this page line by line.' },
];

const LANGUAGES = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'Marathi', 'Bengali'];

/**
 * Integrated Resource Reader (PDF.js on left for PDFs, or structured resource view)
 * paired with the Context-Aware Multilingual AI Companion on the right (collapsible on mobile).
 */
export default function PdfReaderWithAi({ resource, onNoteSaved }) {
  const { user } = useAuth();
  const canvasRef = useRef(null);

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageText, setPageText] = useState('');
  const [pageRendering, setPageRendering] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'Telugu');
  const [question, setQuestion] = useState('');
  const [actionType, setActionType] = useState('EXPLAIN_PAGE');
  const [aiResponse, setAiResponse] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [noteStatus, setNoteStatus] = useState('');

  const isLocalPdf = resource?.format === 'PDF' && resource?.resourceUrl?.startsWith('/samples/');
  const isPdfUrl = resource?.format === 'PDF' && (isLocalPdf || resource?.resourceUrl?.toLowerCase().endsWith('.pdf'));

  useEffect(() => {
    let cancelled = false;
    setPdfDoc(null);
    setNumPages(0);
    setPageNumber(1);
    setPageText('');
    setPdfError('');
    setAiResponse(null);
    setChatHistory([]);
    setAiError('');

    if (!isPdfUrl) {
      setPageText(
        `${resource?.title || ''}\nTopic: ${resource?.topic || ''}\n${resource?.description || ''}\nAccessibility notes: ${resource?.accessibilityNotes || ''}`
      );
      return undefined;
    }

    async function loadPdf() {
      setPdfLoading(true);
      try {
        const loadingTask = pdfjsLib.getDocument({ url: resource.resourceUrl });
        const doc = await loadingTask.promise;
        if (!cancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
        }
      } catch (err) {
        if (!cancelled) {
          setPdfError('Could not render remote PDF inline (CORS or offline restriction). You can still open the resource link or paste text for AI help.');
          setPageText(`${resource.title}\n${resource.description}`);
        }
      } finally {
        if (!cancelled) {
          setPdfLoading(false);
        }
      }
    }

    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [resource?.id, resource?.resourceUrl, isPdfUrl]);

  useEffect(() => {
    let cancelled = false;
    if (!pdfDoc) {
      return undefined;
    }

    async function renderPage() {
      setPageRendering(true);
      try {
        const page = await pdfDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.3 });
        const canvas = canvasRef.current;
        if (canvas && !cancelled) {
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          await page.render({ canvasContext: context, viewport }).promise;
        }
        const textContent = await page.getTextContent();
        const extracted = textContent.items.map((item) => item.str).join(' ').trim();
        if (!cancelled) {
          setPageText(extracted);
        }
      } catch (err) {
        if (!cancelled) {
          setPdfError('Failed to render this PDF page.');
        }
      } finally {
        if (!cancelled) {
          setPageRendering(false);
        }
      }
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber]);

  function captureSelection() {
    const sel = window.getSelection()?.toString()?.trim();
    if (sel) {
      setSelectedText(sel);
    }
  }

  async function runAiQuery(customAction, customQuestion) {
    const finalAction = customAction || actionType;
    const finalQuestion = (customQuestion || question || 'Explain this page clearly.').trim();
    const recentHistory = chatHistory.slice(-6).map((turn) => ({
      role: turn.role,
      content: turn.content,
    }));

    setAiError('');
    setNoteStatus('');
    setAiLoading(true);
    try {
      const data = await askAiCompanion({
        resourceId: resource?.id || null,
        pageNumber,
        pageText,
        selectedText,
        question: finalQuestion,
        actionType: finalAction,
        preferredLanguage,
        history: recentHistory,
      });
      setAiResponse(data);
      setChatHistory((prev) => [
        ...prev,
        { role: 'user', content: finalQuestion, pageNumber },
        { role: 'assistant', content: data.answer, pageNumber, modeLabel: data.modeLabel, liveAi: data.liveAi },
      ]);
    } catch (err) {
      setAiError(getApiErrorMessage(err, 'Unable to reach AI Companion.'));
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSaveAiAsNote() {
    if (!aiResponse) return;
    setNoteStatus('');
    try {
      await savePersonalNote({
        resourceId: resource?.id || null,
        pageNumber,
        title: `${resource?.title || 'Study'} (Page ${pageNumber}) — ${aiResponse.actionType}`,
        content: aiResponse.answer,
        aiGenerated: true,
      });
      setNoteStatus('Saved to Personal Notes.');
      if (onNoteSaved) {
        onNoteSaved();
      }
    } catch (err) {
      setNoteStatus(getApiErrorMessage(err, 'Could not save note.'));
    }
  }

  return (
    <div className="op-reader-split">
      {/* Left: Resource / PDF.js Reader */}
      <div className="op-reader-pane" onMouseUp={captureSelection}>
        <div className="op-reader-toolbar">
          <div>
            <strong>{resource?.title}</strong>
            <span className="op-muted-sm"> · {resource?.format?.replace('_', ' ')}</span>
          </div>
          {pdfDoc && (
            <div className="op-reader-pager">
              <button
                type="button"
                className="op-btn op-btn-outline op-btn-xs"
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
              >
                Prev
              </button>
              <span>Page {pageNumber} of {numPages}</span>
              <button
                type="button"
                className="op-btn op-btn-outline op-btn-xs"
                onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                disabled={pageNumber >= numPages}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {pdfLoading && <p className="op-muted-sm">Loading PDF document...</p>}
        {pdfError && <div className="op-alert op-alert-warning" role="status">{pdfError}</div>}

        {pdfDoc ? (
          <div className="op-pdf-wrap">
            {!pageRendering && !pageText && (
              <div className="op-alert op-alert-warning" role="status">
                No selectable text detected on page {pageNumber} (this may be an image-only scanned PDF). You can still type or paste a paragraph into the AI Companion panel.
              </div>
            )}
            <canvas ref={canvasRef} className="op-pdf-canvas" aria-label={`PDF page ${pageNumber}`} />
            <details className="op-extracted-text">
              <summary>Accessible Page Text (select any sentence for AI Companion)</summary>
              <p onMouseUp={captureSelection}>
                {pageText || 'No selectable text detected on this page (may be a scanned image or diagram).'}
              </p>
            </details>
          </div>
        ) : (
          <div className="op-reader-fallback">
            <p>{resource?.description}</p>
            <div className="op-reader-meta-box">
              <p><strong>Topic:</strong> {resource?.topic} · <strong>Level:</strong> {resource?.difficultyLevel}</p>
              <p><strong>License:</strong> {resource?.contentLicense || 'Educational link'}</p>
              <p><strong>Accessibility Notes:</strong> {resource?.accessibilityNotes || 'Verified accessible resource.'}</p>
            </div>
            <a
              href={resource?.resourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="op-btn op-btn-primary op-btn-sm"
            >
              Open External Resource
              <i className="bi bi-box-arrow-up-right" aria-hidden="true"></i>
            </a>
          </div>
        )}
      </div>

      {/* Right: Context-Aware AI Companion (collapsible on mobile) */}
      <aside className="op-ai-pane" aria-label="AI Companion">
        <div className="op-ai-header">
          <div>
            <span className="op-pill">
              <i className="bi bi-stars" aria-hidden="true"></i>
              Context-Aware AI Companion
            </span>
            <p className="op-muted-sm">Reads only the current page context — private study aid.</p>
          </div>
          <button
            type="button"
            className="op-btn op-btn-outline op-btn-xs op-ai-mobile-toggle"
            onClick={() => setMobilePanelOpen((o) => !o)}
            aria-expanded={mobilePanelOpen}
          >
            {mobilePanelOpen ? 'Hide AI' : 'Show AI'}
          </button>
        </div>

        {mobilePanelOpen && (
          <div className="op-ai-body">
            <div className="op-ai-controls">
              <label htmlFor="ai-lang-select">Explain in language</label>
              <select
                id="ai-lang-select"
                className="op-input op-select"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="op-field">
              <label htmlFor="ai-selected-text">Selected / Focused Text (optional)</label>
              <textarea
                id="ai-selected-text"
                rows={2}
                className="op-input"
                placeholder="Highlight text on the left or paste a paragraph/code snippet here..."
                value={selectedText}
                onChange={(e) => setSelectedText(e.target.value)}
              />
            </div>

            <div className="op-ai-chips" role="group" aria-label="Quick AI actions">
              {QUICK_ACTIONS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className="op-chip-btn"
                  disabled={aiLoading || pageRendering}
                  onClick={() => {
                    setActionType(item.key);
                    setQuestion(item.question);
                    runAiQuery(item.key, item.question);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <form
              className="op-ai-form"
              onSubmit={(e) => {
                e.preventDefault();
                runAiQuery(actionType, question);
              }}
            >
              <label htmlFor="ai-question-input">Ask a doubt about page {pageNumber}</label>
              <textarea
                id="ai-question-input"
                rows={2}
                className="op-input"
                placeholder="Type your question about this page..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <div className="op-btn-row">
                <button type="submit" className="op-btn op-btn-primary op-btn-sm" disabled={aiLoading || pageRendering}>
                  {aiLoading ? 'Thinking...' : pageRendering ? 'Reading page...' : 'Ask AI Companion'}
                </button>
                {chatHistory.length > 0 && (
                  <button
                    type="button"
                    className="op-btn op-btn-ghost op-btn-sm"
                    onClick={() => {
                      setChatHistory([]);
                      setAiResponse(null);
                      setNoteStatus('');
                    }}
                  >
                    Clear chat ({Math.floor(chatHistory.length / 2)})
                  </button>
                )}
              </div>
            </form>

            {aiError && <div className="op-alert op-alert-danger" role="alert">{aiError}</div>}

            {chatHistory.length > 2 && (
              <details className="op-subcard">
                <summary className="op-muted-sm">
                  Previous turns in this conversation ({Math.floor((chatHistory.length - 2) / 2)})
                </summary>
                <div className="op-stack" style={{ marginTop: '8px' }}>
                  {chatHistory.slice(0, -2).map((turn, idx) => (
                    <div key={`${turn.role}-${idx}`} className="op-muted-sm">
                      <strong>{turn.role === 'user' ? `You (p.${turn.pageNumber})` : 'AI Companion'}:</strong>{' '}
                      {turn.content.length > 280 ? `${turn.content.slice(0, 280)}...` : turn.content}
                    </div>
                  ))}
                </div>
              </details>
            )}

            {aiResponse && (
              <div className="op-ai-answer-box" aria-live="polite">
                <div className="op-ai-badge-row">
                  <span className={`op-badge ${aiResponse.liveAi ? 'op-badge-success' : 'op-badge-cream'}`}>
                    {aiResponse.modeLabel}
                  </span>
                  <span className="op-muted-sm">{aiResponse.targetLanguage}</span>
                </div>
                <pre className="op-ai-answer-text">{aiResponse.answer}</pre>
                <p className="op-ai-disclaimer">{aiResponse.disclaimer}</p>
                <div className="op-ai-save-row">
                  <button type="button" className="op-btn op-btn-outline op-btn-xs" onClick={handleSaveAiAsNote}>
                    <i className="bi bi-journal-plus" aria-hidden="true"></i>
                    Save to Personal Notes
                  </button>
                  {noteStatus && <span className="op-muted-sm">{noteStatus}</span>}
                </div>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
