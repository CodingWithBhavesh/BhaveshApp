import React, { useEffect, useMemo, useState } from 'react';

const DRAFT_KEY = 'bhaveshapp.draft';
const HISTORY_LIMIT = 30;

function savedDraft() {
  try { return localStorage.getItem(DRAFT_KEY); }
  catch { return null; }
}

function toBubbles(text) {
  const letters = '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩';
  const bubbles = Array.from(letters);
  const digits = '⓪①②③④⑤⑥⑦⑧⑨';
  return Array.from(text).map(char => {
    if (/[a-z]/i.test(char)) return bubbles[char.toUpperCase().charCodeAt(0) - 65];
    if (/[0-9]/.test(char)) return digits[Number(char)];
    return char;
  }).join('');
}

export default function TextForm({ showAlert }) {
  const [editor, setEditor] = useState(() => ({ past: [], text: savedDraft() ?? '', future: [] }));
  const [saveDraft, setSaveDraft] = useState(() => savedDraft() !== null);
  const [showMore, setShowMore] = useState(false);
  const [originalText, setOriginalText] = useState(null);
  const [duplicateOpen, setDuplicateOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [find, setFind] = useState('');
  const [replacement, setReplacement] = useState('');
  const text = editor.text;

  // Every edit uses one history, including typing and all transformations.
  function changeText(next) {
    setEditor(prev => next === prev.text ? prev : {
      past: [...prev.past, prev.text].slice(-HISTORY_LIMIT),
      text: next,
      future: []
    });
  }

  function undo() {
    setEditor(prev => prev.past.length === 0 ? prev : {
      past: prev.past.slice(0, -1),
      text: prev.past[prev.past.length - 1],
      future: [prev.text, ...prev.future]
    });
  }

  function redo() {
    setEditor(prev => prev.future.length === 0 ? prev : {
      past: [...prev.past, prev.text].slice(-HISTORY_LIMIT),
      text: prev.future[0],
      future: prev.future.slice(1)
    });
  }

  // Saving is optional, local to this browser, and disabled by default.
  useEffect(() => {
    if (!saveDraft) return;
    try { localStorage.setItem(DRAFT_KEY, text); }
    catch { setSaveDraft(false); showAlert('Could not save the draft on this device.', 'error'); }
  }, [text, saveDraft]);

  function toggleSaving(checked) {
    setSaveDraft(checked);
    if (!checked) {
      try { localStorage.removeItem(DRAFT_KEY); }
      catch { showAlert('Could not remove the saved draft.', 'error'); }
    }
  }

  function keyboardShortcuts(event) {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === 'z') {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    } else if (key === 'y') {
      event.preventDefault();
      redo();
    }
  }

  function transform(next, message) {
    changeText(next);
    if (message) showAlert(message);
  }

  function clearText() {
    if (window.confirm('Clear all text? You can undo this change.')) {
      transform('', 'Text cleared.');
      setDuplicateOpen(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      showAlert('Text copied.');
    } catch {
      showAlert('Clipboard unavailable. Select the text and copy it manually.', 'error');
    }
  }

  function downloadText() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bhavesh-text.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showAlert('Text file ready.');
  }

  function bubbleFormat() {
    const next = toBubbles(text);
    if (next === text) return;
    setOriginalText(text);
    changeText(next);
    showAlert('Bubble format applied.');
  }

  function restoreOriginal() {
    if (originalText === null) return;
    changeText(originalText);
    setOriginalText(null);
    showAlert('Original text restored.');
  }

  const duplicates = useMemo(() => {
    if (!duplicateOpen) return [];
    const counts = new Map();
    text.split('\n').forEach(line => counts.set(line, (counts.get(line) || 0) + 1));
    return [...counts].filter(([, count]) => count > 1);
  }, [text, duplicateOpen]);

  function removeDuplicates(selectedLine) {
    const seen = new Set();
    const next = text.split('\n').filter(line => {
      if (selectedLine !== undefined && line !== selectedLine) return true;
      if (seen.has(line)) return false;
      seen.add(line);
      return true;
    }).join('\n');
    transform(next, 'Duplicate copies removed.');
  }

  function replaceAll() {
    if (!find) return;
    const pieces = text.split(find);
    const count = pieces.length - 1;
    if (!count) { showAlert('No matching text found.', 'error'); return; }
    transform(pieces.join(replacement), count + ' occurrence(s) replaced.');
  }

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const seconds = Math.ceil(words * 60 / 200);
    return {
      words,
      characters: Array.from(text).length,
      sentences: trimmed ? trimmed.split(/[.!?]+/).filter(part => part.trim()).length : 0,
      paragraphs: trimmed ? trimmed.split(/\n\s*\n/).length : 0,
      lines: text ? text.split('\n').length : 0,
      readingTime: Math.floor(seconds / 60) + ' min ' + (seconds % 60) + ' sec'
    };
  }, [text]);

  const empty = text.length === 0;
  const textButton = (label, action, disabled = empty) =>
    <button key={label} type="button" className="btn btn-outline-primary" onClick={action} disabled={disabled}>{label}</button>;

  return <div className="text-editor">
    <h1 className="h2 mb-3">Enter text to analyze</h1>
    <label htmlFor="myBox" className="form-label">Your text</label>
    <textarea id="myBox" className="form-control editor-input" value={text}
      placeholder="Type or paste your text here…" spellCheck={false}
      onChange={event => changeText(event.target.value)} onKeyDown={keyboardShortcuts} />

    <div className="d-flex flex-wrap gap-2 mt-3" aria-label="Text editing tools">
      {textButton('UPPERCASE', () => transform(text.toUpperCase(), 'Converted to uppercase.'))}
      {textButton('lowercase', () => transform(text.toLowerCase(), 'Converted to lowercase.'))}
      {textButton('Clear Text', clearText)}
      {textButton('Copy text', copyText)}
      {textButton('Undo', undo, editor.past.length === 0)}
      {textButton('Redo', redo, editor.future.length === 0)}
      <button className="btn btn-secondary" type="button" aria-expanded={showMore}
        onClick={() => setShowMore(v => !v)}>{showMore ? 'Show Less' : 'More'}</button>
    </div>

    {showMore && <div className="d-flex flex-wrap gap-2 mt-2">
      {textButton('Title Case', () => transform(text.replace(/\S+/g, word =>
        word.toLowerCase().replace(/\p{L}/u, char => char.toUpperCase())), 'Title case applied.'))}
      {textButton('Bubble Format', bubbleFormat)}
      {textButton('Restore Original', restoreOriginal, originalText === null)}
      {textButton('Find Duplicates', () => setDuplicateOpen(v => !v))}
      {textButton('Find & Replace', () => setReplaceOpen(v => !v), false)}
      {textButton('Remove Extra Spaces', () => transform(text.split('\n')
        .map(line => line.replace(/[ \t]+/g, ' ').trim()).join('\n'), 'Extra spaces removed.'))}
      {textButton('Remove Empty Lines', () => transform(text.split('\n')
        .filter(line => line.trim() !== '').join('\n'), 'Empty lines removed.'))}
      {textButton('Download TXT', downloadText)}
    </div>}

    {duplicateOpen && <section className="tool-panel mt-3" aria-label="Duplicate lines">
      <div className="d-flex align-items-center justify-content-between gap-2">
        <h2 className="h5 mb-0">Duplicate Lines Found</h2>
        <button type="button" className="btn-close" aria-label="Close duplicate lines" onClick={() => setDuplicateOpen(false)} />
      </div>
      {duplicates.length === 0 ? <p className="mb-0 mt-2">No duplicate lines found.</p> : <>
        <ul className="list-group list-group-flush my-2">
          {duplicates.map(([line, count]) => <li className="list-group-item d-flex align-items-center gap-2" key={line}>
            <span className="duplicate-line flex-grow-1">{line || '(empty line)'} <small>({count} copies)</small></span>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => removeDuplicates(line)}>Remove copies</button>
          </li>)}
        </ul>
        <button type="button" className="btn btn-primary" onClick={() => removeDuplicates()}>Remove all duplicate copies</button>
      </>}
    </section>}

    {replaceOpen && <section className="tool-panel mt-3" aria-label="Find and replace">
      <h2 className="h5">Find &amp; Replace</h2>
      <div className="row g-2">
        <div className="col-sm-6"><label className="form-label" htmlFor="find">Find (case-sensitive)</label>
          <input className="form-control" id="find" value={find} onChange={e => setFind(e.target.value)} /></div>
        <div className="col-sm-6"><label className="form-label" htmlFor="replacement">Replace with</label>
          <input className="form-control" id="replacement" value={replacement} onChange={e => setReplacement(e.target.value)} /></div>
      </div>
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-primary" type="button" disabled={!find || empty} onClick={replaceAll}>Replace all</button>
        <button className="btn btn-outline-secondary" type="button" onClick={() => setReplaceOpen(false)}>Close</button>
      </div>
    </section>}

    <div className="form-check mt-3">
      <input className="form-check-input" type="checkbox" id="saveDraft" checked={saveDraft}
        onChange={event => toggleSaving(event.target.checked)} />
      <label className="form-check-label" htmlFor="saveDraft">Save draft on this browser</label>
      <p className="small text-body-secondary mb-0">Optional. Text stays on this device; avoid saving private text on shared devices.</p>
    </div>

    <section className="mt-4" aria-label="Text statistics">
      <h2 className="h5">Text summary</h2>
      <dl className="stats-grid">
        {[['Words', stats.words], ['Characters', stats.characters], ['Sentences (est.)', stats.sentences],
          ['Paragraphs', stats.paragraphs], ['Lines', stats.lines], ['Reading time', stats.readingTime]].map(([label, value]) =>
          <div className="stat" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
    <section className="mt-4">
      <h2 className="h5">Preview</h2>
      <div id="preview-msg" className="preview border rounded p-3">{text || 'Your text preview will appear here.'}</div>
    </section>
  </div>;
}
