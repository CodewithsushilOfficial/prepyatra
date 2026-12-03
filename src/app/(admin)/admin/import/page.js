'use client';

import { useEffect, useState } from 'react';
import Papa from 'papaparse';
import { Upload, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function AdminCsvImportPage() {
  const [sheets, setSheets] = useState([]);
  const [sheetId, setSheetId] = useState('');
  const [fileName, setFileName] = useState('');
  const [headers, setHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [mapping, setMapping] = useState({
    section: '',
    topic: '',
    subtopic: '',
    title: '',
    difficulty: '',
    externalUrl: '',
  });
  const [mode, setMode] = useState('ADD_NEW');
  const [publishImmediately, setPublishImmediately] = useState(false);
  const [importing, setImporting] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/sheets')
      .then((res) => res.json())
      .then((json) => {
        setSheets(json.sheets || []);
        if (json.sheets?.[0]?.id) setSheetId(json.sheets[0].id);
      });
  }, []);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setReport(null);
    setError('');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const cols = results.meta.fields || [];
        setHeaders(cols);
        setRawRows(results.data || []);

        const findCol = (candidates) =>
          cols.find((c) => candidates.some((k) => c.toLowerCase().includes(k))) || '';

        setMapping({
          section: findCol(['section', 'step', 'module']),
          topic: findCol(['topic', 'lecture']),
          subtopic: findCol(['subtopic', 'sub-topic']),
          title: findCol(['question', 'title', 'problem', 'name']),
          difficulty: findCol(['difficulty', 'level']),
          externalUrl: findCol(['link', 'url', 'leetcode', 'gfg']),
        });
      },
      error: () => setError('Failed to parse CSV file.'),
    });
  }

  async function handleImport() {
    if (!sheetId || !mapping.title) {
      setError('Please select a target sheet and map the Question Title column.');
      return;
    }
    setImporting(true);
    setError('');

    let lastTopic = '';
    let lastSubtopic = '';
    const cleanHierarchyLabel = (val) =>
      String(val || '')
        .replace(/\s*\(\d+\/\d+\)\s*$/, '')
        .trim();

    const mappedRows = rawRows.map((row, idx) => {
      const rawTopic = mapping.topic ? cleanHierarchyLabel(row[mapping.topic]) : '';
      const rawSubtopic = mapping.subtopic ? cleanHierarchyLabel(row[mapping.subtopic]) : '';

      if (rawTopic) {
        lastTopic = rawTopic;
        lastSubtopic = '';
      }
      if (rawSubtopic) {
        lastSubtopic = rawSubtopic;
      }

      return {
        section: mapping.section ? cleanHierarchyLabel(row[mapping.section]) : '',
        topic: rawTopic || lastTopic,
        subtopic: rawSubtopic || lastSubtopic,
        title: row[mapping.title],
        difficulty: mapping.difficulty ? row[mapping.difficulty] : 'MEDIUM',
        externalUrl: mapping.externalUrl ? row[mapping.externalUrl] : '',
        problemUrl: row.Problem_Link || '',
        leetcodeUrl: row.LeetCode_Link || '',
        gfgUrl: row.GFG_Link || '',
        youtubeUrl: row.YouTube_Link || '',
        displayOrder: idx + 1,
      };
    });

    try {
      const res = await fetch('/api/admin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sheetId,
          fileName,
          mode,
          publishImmediately,
          rows: mappedRows,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Import failed');
      } else {
        setReport(json.summary);
      }
    } catch {
      setError('Network error during import.');
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-(--ink)">
          Bulk CSV Import Engine
        </h1>
        <p className="text-sm text-(--mute) mt-1">
          Upload any DSA/SQL CSV (e.g. Striver A2Z), map columns, preview rows, and import into PostgreSQL.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {report && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-2">
            <CheckCircle2 className="h-5 w-5" />
            <span>Import Completed</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div>Total: <strong>{report.totalRows}</strong></div>
            <div>Imported: <strong>{report.importedRows}</strong></div>
            <div>Updated: <strong>{report.updatedRows}</strong></div>
            <div>Skipped: <strong>{report.skippedRows}</strong></div>
            <div>Failed: <strong>{report.failedRows}</strong></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-(--line) bg-(--panel) p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-(--ink) mb-1.5">Target Sheet</label>
            <select
              value={sheetId}
              onChange={(e) => setSheetId(e.target.value)}
              className="w-full h-10 rounded-lg border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
            >
              {sheets.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-(--ink) mb-1.5">Duplicate Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full h-10 rounded-lg border border-(--line) bg-(--bg) px-3 text-sm text-(--ink)"
            >
              <option value="ADD_NEW">Add New Only</option>
              <option value="UPDATE_EXISTING">Update Existing</option>
              <option value="SKIP_DUPLICATES">Skip Duplicates</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-(--ink) mb-1.5">Upload CSV File</label>
            <label className="h-10 flex items-center justify-center gap-2 rounded-lg border border-dashed border-(--line) bg-(--bg) px-3 text-xs font-medium text-(--mute) hover:border-(--pri) cursor-pointer">
              <Upload className="h-4 w-4 text-(--pri)" />
              <span className="truncate">{fileName || 'Choose .csv file'}</span>
              <input type="file" accept=".csv" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        </div>

        {headers.length > 0 && (
          <>
            <div className="border-t border-(--line) pt-5">
              <h2 className="font-display text-sm font-bold text-(--ink) mb-3">
                Column Mapping ({rawRows.length} rows detected)
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.keys(mapping).map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-medium text-(--mute) mb-1 capitalize">
                      {field} {field === 'title' && <span className="text-red-400">*</span>}
                    </label>
                    <select
                      value={mapping[field]}
                      onChange={(e) => setMapping({ ...mapping, [field]: e.target.value })}
                      className="w-full h-9 rounded-lg border border-(--line) bg-(--bg) px-2.5 text-xs text-(--ink)"
                    >
                      <option value="">-- Ignore --</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-(--line)">
              <label className="inline-flex items-center gap-2 text-xs text-(--mute)">
                <input
                  type="checkbox"
                  checked={publishImmediately}
                  onChange={(e) => setPublishImmediately(e.target.checked)}
                />
                Publish imported questions immediately (default: Draft)
              </label>

              <button
                type="button"
                onClick={handleImport}
                disabled={importing}
                className="inline-flex items-center gap-2 rounded-lg bg-(--pri) hover:bg-(--pri-hover) text-black font-semibold text-xs px-5 py-2.5 disabled:opacity-60"
              >
                {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {importing ? 'Importing...' : `Import ${rawRows.length} Rows`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
