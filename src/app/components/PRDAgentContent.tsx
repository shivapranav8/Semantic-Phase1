import { useState, useRef, useCallback } from 'react';
import { Upload, FileArchive, CheckCircle2, Loader2, Download, AlertCircle, Sparkles, X } from 'lucide-react';

type Stage = 'idle' | 'uploading' | 'extracting' | 'analysing' | 'building' | 'done' | 'error';

const STEPS = [
  { id: 'extracting', label: 'Extracting source files',        detail: 'Reading TypeScript, components, context & docs' },
  { id: 'analysing',  label: 'Analysing with AI',              detail: 'Extracting UI flows, lifecycle & project specifics' },
  { id: 'building',   label: 'Building Excel PRD',             detail: 'Populating all 8 sheets with pre-seeded concepts' },
];

export function PRDAgentContent() {
  const [stage, setStage]         = useState<Stage>('idle');
  const [file, setFile]           = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('');
  const [error, setError]         = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const inputRef                  = useRef<HTMLInputElement>(null);
  const timerRef                  = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];
  };

  const handleFile = useCallback((f: File) => {
    if (!f.name.endsWith('.zip')) {
      setError('Please upload a .zip file of your React project.');
      return;
    }
    setFile(f);
    setError('');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, [handleFile]);

  const handleGenerate = async () => {
    if (!file) return;
    clearTimers();
    setStage('uploading');
    setActiveStep(0);
    setDownloadUrl(null);
    setError('');

    // Animate steps while waiting for the API
    timerRef.current.push(setTimeout(() => setStage('extracting'), 600));
    timerRef.current.push(setTimeout(() => { setStage('analysing'); setActiveStep(1); }, 4000));
    timerRef.current.push(setTimeout(() => { setStage('building');  setActiveStep(2); }, 25000));

    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/generate-prd', { method: 'POST', body: form });

      clearTimers();

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Server error ${res.status}`);
      }

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const name = (res.headers.get('content-disposition') || '')
        .match(/filename="?([^"]+)"?/)?.[1] ?? 'PRD.xlsx';

      setDownloadUrl(url);
      setDownloadName(name);
      setStage('done');
      setActiveStep(3);
    } catch (err: unknown) {
      clearTimers();
      setStage('error');
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    }
  };

  const reset = () => {
    clearTimers();
    setStage('idle');
    setFile(null);
    setError('');
    setDownloadUrl(null);
    setActiveStep(0);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  };

  const isRunning = ['uploading','extracting','analysing','building'].includes(stage);

  return (
    <div className="flex-1 overflow-y-auto bg-white p-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-1">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-neutral-900">PRD Agent</h2>
      </div>
      <p className="text-sm text-neutral-500 mb-8 ml-11">
        Upload a React project zip — get a complete, structured PRD Excel in seconds.
      </p>

      <div className="max-w-2xl space-y-6">

        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !file && !isRunning && inputRef.current?.click()}
          className={`
            relative rounded-xl border-2 border-dashed p-10 text-center transition-all
            ${isDragging        ? 'border-blue-500 bg-blue-50'      : ''}
            ${file && !isRunning ? 'border-green-400 bg-green-50 cursor-default' : ''}
            ${!file && !isRunning ? 'border-neutral-300 bg-neutral-50 hover:border-blue-400 hover:bg-blue-50 cursor-pointer' : ''}
            ${isRunning          ? 'border-neutral-200 bg-neutral-50 cursor-not-allowed opacity-70' : ''}
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip"
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="flex flex-col items-center gap-2">
              <FileArchive className="w-10 h-10 text-green-500" />
              <p className="font-medium text-neutral-900">{file.name}</p>
              <p className="text-xs text-neutral-500">{(file.size / 1024).toFixed(0)} KB</p>
              {!isRunning && (
                <button
                  onClick={e => { e.stopPropagation(); reset(); }}
                  className="mt-1 text-xs text-neutral-400 hover:text-red-500 flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <Upload className="w-10 h-10 text-neutral-400" />
              <div>
                <p className="font-medium text-neutral-700">Drop your React project zip here</p>
                <p className="text-sm text-neutral-500 mt-1">or click to browse</p>
              </div>
              <p className="text-xs text-neutral-400 bg-white border border-neutral-200 rounded-full px-3 py-1">
                .zip only — node_modules excluded automatically
              </p>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {/* Progress steps */}
        {(isRunning || stage === 'done') && (
          <div className="rounded-xl border border-neutral-200 bg-white overflow-hidden">
            <div className="px-5 py-3 border-b border-neutral-100 bg-neutral-50">
              <p className="text-xs font-medium text-neutral-500 uppercase tracking-wide">Pipeline</p>
            </div>
            <div className="divide-y divide-neutral-100">
              {STEPS.map((step, i) => {
                const done    = activeStep > i;
                const active  = activeStep === i && isRunning;
                const waiting = activeStep < i;
                return (
                  <div key={step.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                      {done   && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                      {active && <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />}
                      {waiting && <div className="w-4 h-4 rounded-full border-2 border-neutral-300" />}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${done ? 'text-green-700' : active ? 'text-blue-700' : 'text-neutral-400'}`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-neutral-400">{step.detail}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Done state */}
        {stage === 'done' && downloadUrl && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
              <div>
                <p className="font-medium text-green-900 text-sm">PRD ready</p>
                <p className="text-xs text-green-700">{downloadName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
              <button
                onClick={reset}
                className="text-sm text-neutral-500 hover:text-neutral-700 px-3 py-2 rounded-lg hover:bg-neutral-100"
              >
                New
              </button>
            </div>
          </div>
        )}

        {/* Generate button */}
        {stage !== 'done' && (
          <button
            onClick={handleGenerate}
            disabled={!file || isRunning}
            className={`
              w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all
              ${file && !isRunning
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'}
            `}
          >
            {isRunning ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Generating PRD…</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate PRD</>
            )}
          </button>
        )}

        {/* Info card */}
        {stage === 'idle' && (
          <div className="rounded-xl bg-neutral-50 border border-neutral-200 px-5 py-4 space-y-2">
            <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">What gets generated</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {[
                ['Overview', 'Module, owners, timeline'],
                ['Use Cases', '13 concepts + full lifecycle'],
                ['Error Handling', '10 error scenarios'],
                ['Affected Areas', 'Cross-feature dependencies'],
                ['Marketing', 'Launch checklist'],
                ['Limitations & Roadmap', 'Gaps + future work'],
              ].map(([name, desc]) => (
                <div key={name} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-neutral-700">{name}</p>
                    <p className="text-xs text-neutral-400">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
