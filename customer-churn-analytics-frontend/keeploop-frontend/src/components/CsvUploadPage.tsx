import {
  CheckCircle2,
  FileSpreadsheet,
  LogOut,
  Upload,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { type ChangeEvent, type DragEvent, useRef, useState } from 'react';
import { REQUIRED_CSV_COLUMNS } from '../shared/constants';
import type { AuthUser } from '../shared/types';
import { canAccessCsvUploadPage } from '../shared/workspaceHelpers';

interface CsvUploadPageProps {
  user: AuthUser;
  uploading: boolean;
  errorMsg: string | null;
  currentSourceLabel: string;
  onUploadFile: (file: File) => Promise<void>;
  onSignOut: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CsvUploadPage({
  user,
  uploading,
  errorMsg,
  currentSourceLabel,
  onUploadFile,
  onSignOut,
}: CsvUploadPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!canAccessCsvUploadPage(user.role)) {
    return null;
  }

  const acceptFile = (file: File | undefined) => {
    if (!file) return;
    const isCsv =
      file.name.toLowerCase().endsWith('.csv') ||
      file.type === 'text/csv' ||
      file.type === 'application/vnd.ms-excel';
    if (!isCsv) {
      setLocalError('Please select a valid .csv file.');
      setSelectedFile(null);
      return;
    }
    setLocalError(null);
    setSelectedFile(file);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    acceptFile(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;
    acceptFile(e.dataTransfer.files?.[0]);
  };

  const handleUploadClick = () => {
    if (uploading) return;
    if (!selectedFile) {
      setLocalError('Please choose a CSV file before uploading.');
      fileInputRef.current?.click();
      return;
    }
    setLocalError(null);
    void onUploadFile(selectedFile);
  };

  const displayError = localError || errorMsg;

  return (
    <div className="csv-upload-wrapper">
      <header className="site-topbar">
        <div className="site-topbar-inner">
          <div className="site-brand" aria-label="KeepLoop">
            <span className="site-logo-badge" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="12.5" stroke="#0B57D0" strokeWidth="2.1" />
                <path
                  d="M18.6 10.6C17.6 9.3 15.9 8.5 14 8.5C10.96 8.5 8.5 10.96 8.5 14C8.5 17.04 10.96 19.5 14 19.5C16.28 19.5 18.23 18.12 19.06 16.15"
                  stroke="#0B57D0"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M16.2 11.1H19.4V7.9"
                  stroke="#0B57D0"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="site-brand-name">KeepLoop</span>
          </div>

          <div className="csv-topbar-right">
            <span className="chip">
              {user.name} · {user.title}
            </span>
            <button
              type="button"
              id="btn-upload-signout"
              className="btn btn-outline btn-sm"
              onClick={onSignOut}
              disabled={uploading}
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="login-shell csv-upload-shell">
        <motion.section
          className="csv-upload-card"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          aria-label="CSV Data Upload"
        >
          <div className="csv-upload-head">
            <span className="section-kicker">Analyst Workspace · Data Ingestion</span>
            <h1 className="page-title-lg">CSV Data Upload</h1>
            <p className="ws-card-sub">
              Upload a subscriber cohort CSV file to evaluate retention signals and open the
              Analytical Dashboard.
            </p>
          </div>

          {displayError && (
            <div className="status-bar error" role="alert" style={{ marginBottom: '16px' }}>
              <span>{displayError}</span>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="csv-file-input"
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleInputChange}
          />

          <div
            role="button"
            tabIndex={0}
            className={`csv-dropzone ${isDragging ? 'is-dragging' : ''} ${
              selectedFile ? 'has-file' : ''
            }`}
            onClick={() => {
              if (!uploading) fileInputRef.current?.click();
            }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!uploading) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            aria-label="Choose CSV file"
          >
            {selectedFile ? (
              <div className="csv-selected-state">
                <div className="csv-file-icon is-ready">
                  <FileSpreadsheet size={22} />
                </div>
                <div className="csv-file-meta">
                  <strong>{selectedFile.name}</strong>
                  <span className="mono">
                    {formatFileSize(selectedFile.size)} · Ready to upload
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                    setLocalError(null);
                  }}
                  disabled={uploading}
                  aria-label="Remove selected file"
                >
                  <X size={13} />
                  <span>Clear</span>
                </button>
              </div>
            ) : (
              <div className="csv-empty-state">
                <div className="csv-file-icon">
                  <Upload size={22} />
                </div>
                <strong>Drop your subscriber CSV here, or click to browse</strong>
                <span>Supports .csv datasets ({REQUIRED_CSV_COLUMNS.length} subscriber fields)</span>
              </div>
            )}
          </div>

          <div className="csv-upload-actions">
            <button
              type="button"
              id="btn-csv-upload"
              className="btn btn-primary csv-upload-btn"
              onClick={handleUploadClick}
              disabled={uploading}
            >
              <Upload size={15} />
              <span>{uploading ? 'Uploading…' : 'Upload'}</span>
            </button>
          </div>

          <div className="csv-upload-foot">
            <div className="csv-upload-foot-row">
              <CheckCircle2 size={14} className="text-emerald" />
              <span>
                Active fallback dataset: <strong>{currentSourceLabel}</strong>
              </span>
            </div>
            <div className="csv-schema-note">
              Expected columns include{' '}
              <code>{REQUIRED_CSV_COLUMNS.slice(0, 6).join(', ')}</code>, and 38 additional
              subscriber telemetry fields.
            </div>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
