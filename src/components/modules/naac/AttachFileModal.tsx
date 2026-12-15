import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  FolderPlus,
  Upload,
  ArrowUp,
  Folder,
  FileText,
  Image as ImageIcon,
  File as FileIcon,
  ArrowUpNarrowWide,
  ArrowDownWideNarrow,
  ExternalLink,
  Check,
} from 'lucide-react';
import {
  ManagedFile,
  FolderItem,
  getStoredFiles,
  getStoredFolders,
  createStoredFolder,
  addFileToFolder,
} from '../../../data/fileManagerData';
import { SAMPLE_PDF_URL } from '../../../data/naacDmsData';
import { openFileInNewTab } from '../../../utils/fileHelper';

export interface SelectedAttachFile {
  id: string;
  name: string;
  url: string;
  size: string;
  type: 'image' | 'pdf' | 'document' | 'other';
  dateModified: string;
}

interface AttachFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetLabel?: string;
  targetDescription?: string;
  existingNaacFiles?: SelectedAttachFile[];
  onSelectFiles: (files: SelectedAttachFile[]) => void;
}

type SortKey = 'name' | 'date' | 'size';
type SortDir = 'asc' | 'desc';

const parseSizeToBytes = (sizeStr: string): number => {
  const match = (sizeStr || '').trim().match(/^([\d.]+)\s*(B|KB|MB|GB)?/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = (match[2] || 'B').toUpperCase();
  if (unit === 'GB') return val * 1024 * 1024 * 1024;
  if (unit === 'MB') return val * 1024 * 1024;
  if (unit === 'KB') return val * 1024;
  return val;
};

const formatFileSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
};

const detectFileType = (name: string, mime?: string): 'image' | 'pdf' | 'document' | 'other' => {
  const lower = name.toLowerCase();
  if (mime?.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/i.test(lower)) return 'image';
  if (mime?.includes('pdf') || lower.endsWith('.pdf')) return 'pdf';
  if (/\.(docx?|xlsx?|pptx?|csv|txt)$/i.test(lower)) return 'document';
  return 'other';
};

export const AttachFileModal: React.FC<AttachFileModalProps> = ({
  isOpen,
  onClose,
  targetLabel,
  targetDescription,
  existingNaacFiles = [],
  onSelectFiles,
}) => {
  const [folders, setFolders] = useState<FolderItem[]>(() => getStoredFolders());
  const [storedFiles, setStoredFiles] = useState<ManagedFile[]>(() => getStoredFiles());
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMap, setSelectedMap] = useState<Record<string, SelectedAttachFile>>({});
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFolders(getStoredFolders());
    setStoredFiles(getStoredFiles());
    setCurrentFolderId(null);
    setSearchQuery('');
    setSelectedMap({});
    setIsCreatingFolder(false);
    setNewFolderName('');
    setIsDraggingOver(false);
  }, [isOpen]);

  useEffect(() => {
    const sync = () => {
      setFolders(getStoredFolders());
      setStoredFiles(getStoredFiles());
    };
    window.addEventListener('file-manager-updated', sync);
    return () => window.removeEventListener('file-manager-updated', sync);
  }, []);

  useEffect(() => {
    if (isCreatingFolder) {
      setTimeout(() => folderInputRef.current?.focus(), 20);
    }
  }, [isCreatingFolder]);

  // Build unified file list (stored File Manager files + existing NAAC uploaded documents in NAAC Evidence folder)
  const allDisplayFiles = useMemo(() => {
    const list: (SelectedAttachFile & { folderId: string })[] = storedFiles.map((f) => ({
      id: f.id,
      name: f.name,
      url: f.url === '#' || !f.url ? SAMPLE_PDF_URL : f.url,
      size: f.size || '120 KB',
      type: f.type,
      dateModified: f.uploadedAt || 'Today',
      folderId: f.folder || 'home',
    }));

    const existingNamesInNaac = new Set(
      list.filter((f) => f.folderId === 'naac-evidence').map((f) => f.name.toLowerCase())
    );

    existingNaacFiles.forEach((nf) => {
      if (!existingNamesInNaac.has(nf.name.toLowerCase())) {
        existingNamesInNaac.add(nf.name.toLowerCase());
        list.push({
          ...nf,
          url: nf.url === '#' || !nf.url ? SAMPLE_PDF_URL : nf.url,
          folderId: 'naac-evidence',
        });
      }
    });

    return list;
  }, [storedFiles, existingNaacFiles]);

  // Breadcrumb path from Home -> ... -> currentFolderId
  const breadcrumbTrail = useMemo(() => {
    const trail: FolderItem[] = [];
    let cursor = currentFolderId;
    const guard = new Set<string>();
    while (cursor && !guard.has(cursor)) {
      guard.add(cursor);
      const found = folders.find((f) => f.id === cursor);
      if (!found) break;
      trail.unshift(found);
      cursor = found.parentId || null;
    }
    return trail;
  }, [currentFolderId, folders]);

  const activeFolderKey = currentFolderId ?? 'home';
  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Folders visible in current directory (or matching search across all folders)
  const visibleFolders = useMemo(() => {
    const filtered = folders.filter((f) => {
      if (normalizedQuery) {
        return f.name.toLowerCase().includes(normalizedQuery);
      }
      return (f.parentId || null) === currentFolderId;
    });
    return [...filtered].sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortKey === 'name' && sortDir === 'desc' ? -cmp : cmp;
    });
  }, [folders, currentFolderId, normalizedQuery, sortKey, sortDir]);

  // Files visible in current directory (or matching search across all folders)
  const visibleFiles = useMemo(() => {
    const filtered = allDisplayFiles.filter((f) => {
      if (normalizedQuery) {
        return f.name.toLowerCase().includes(normalizedQuery);
      }
      return f.folderId === activeFolderKey;
    });
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortKey === 'date') {
        cmp = a.dateModified.localeCompare(b.dateModified);
      } else if (sortKey === 'size') {
        cmp = parseSizeToBytes(a.size) - parseSizeToBytes(b.size);
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }, [allDisplayFiles, activeFolderKey, normalizedQuery, sortKey, sortDir]);

  if (!isOpen) return null;

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const handleGoUp = () => {
    if (!currentFolderId) return;
    const current = folders.find((f) => f.id === currentFolderId);
    setCurrentFolderId(current?.parentId || null);
  };

  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    createStoredFolder(trimmed, currentFolderId);
    setFolders(getStoredFolders());
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  const ingestUploadedFiles = (fileList: File[]) => {
    if (fileList.length === 0) return;
    const targetFolder = currentFolderId ?? 'home';

    fileList.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = (ev.target?.result as string) || SAMPLE_PDF_URL;
        const type = detectFileType(file.name, file.type);
        const sizeLabel = formatFileSize(file.size);
        const saved = addFileToFolder({
          name: file.name,
          folder: targetFolder,
          url: dataUrl,
          size: sizeLabel,
          type,
        });
        setStoredFiles(getStoredFiles());
        setSelectedMap((prev) => ({
          ...prev,
          [saved.id]: {
            id: saved.id,
            name: saved.name,
            url: saved.url,
            size: saved.size,
            type: saved.type,
            dateModified: saved.uploadedAt,
          },
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    ingestUploadedFiles(picked);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const toggleFileSelection = (file: SelectedAttachFile) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[file.id]) {
        delete next[file.id];
      } else {
        next[file.id] = file;
      }
      return next;
    });
  };

  const selectedFiles = Object.values(selectedMap);

  const getFolderItemCount = (folderId: string) => {
    const subFoldersCount = folders.filter((f) => f.parentId === folderId).length;
    const filesCount = allDisplayFiles.filter((f) => f.folderId === folderId).length;
    return subFoldersCount + filesCount;
  };

  const renderSortIcon = (key: SortKey) => {
    const isActive = sortKey === key;
    if (isActive && sortDir === 'desc') {
      return <ArrowDownWideNarrow className="w-3.5 h-3.5 text-slate-700 shrink-0" />;
    }
    return (
      <ArrowUpNarrowWide
        className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-slate-700' : 'text-slate-400'}`}
      />
    );
  };

  const renderFileTypeIcon = (type: SelectedAttachFile['type']) => {
    if (type === 'image') return <ImageIcon className="w-4 h-4 text-emerald-600 shrink-0" />;
    if (type === 'pdf') return <FileText className="w-4 h-4 text-rose-600 shrink-0" />;
    if (type === 'document') return <FileText className="w-4 h-4 text-blue-600 shrink-0" />;
    return <FileIcon className="w-4 h-4 text-slate-500 shrink-0" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setIsDraggingOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          const dropped = Array.from(e.dataTransfer.files || []);
          if (dropped.length > 0) ingestUploadedFiles(dropped);
        }}
      >
        {/* Modal Header */}
        <div className="px-6 pt-5 pb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Attach File</h3>
            {targetLabel && (
              <span
                className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-600 shrink-0"
                title={targetDescription}
              >
                {targetLabel}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar: Create Folder, Upload File, Search */}
        <div className="px-6 pb-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCreatingFolder((prev) => !prev)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isCreatingFolder
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
              }`}
            >
              <FolderPlus className="w-4 h-4 text-slate-700" />
              <span>Create Folder</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
              className="hidden"
              onChange={handleFileInputChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-slate-700" />
              <span>Upload File</span>
            </button>
          </div>

          <div className="w-full sm:w-64">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition-all"
            />
          </div>
        </div>

        {/* Inline Create Folder Bar */}
        {isCreatingFolder && (
          <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <Folder className="w-4 h-4 text-amber-500 shrink-0" />
            <input
              ref={folderInputRef}
              type="text"
              placeholder="New folder name (e.g. Academic Year 2025-26)..."
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateFolder();
                if (e.key === 'Escape') {
                  setIsCreatingFolder(false);
                  setNewFolderName('');
                }
              }}
              className="flex-1 rounded-lg border border-slate-300 focus:border-blue-500 px-3 py-1.5 text-xs bg-white text-slate-800 outline-none"
            />
            <button
              type="button"
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim()}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreatingFolder(false);
                setNewFolderName('');
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Breadcrumb Bar: [↑] Home / ... */}
        <div className="px-6 py-2.5 border-b border-slate-200 flex items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={handleGoUp}
            disabled={!currentFolderId}
            title="Go to parent folder"
            className="w-7 h-7 rounded-md border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center flex-wrap gap-1.5 font-semibold text-slate-800">
            <button
              type="button"
              onClick={() => {
                setCurrentFolderId(null);
                setSearchQuery('');
              }}
              className={`cursor-pointer transition-colors ${
                breadcrumbTrail.length === 0
                  ? 'text-slate-900 font-bold'
                  : 'text-blue-600 hover:underline'
              }`}
            >
              Home
            </button>

            {breadcrumbTrail.map((folder, idx) => {
              const isLast = idx === breadcrumbTrail.length - 1;
              return (
                <React.Fragment key={folder.id}>
                  <span className="text-slate-400 font-normal">/</span>
                  <button
                    type="button"
                    onClick={() => setCurrentFolderId(folder.id)}
                    className={`cursor-pointer transition-colors ${
                      isLast ? 'text-slate-900 font-bold' : 'text-blue-600 hover:underline'
                    }`}
                  >
                    {folder.name}
                  </button>
                </React.Fragment>
              );
            })}

            {normalizedQuery && (
              <>
                <span className="text-slate-400 font-normal">•</span>
                <span className="text-[11px] font-medium text-slate-500">
                  Search results across all folders
                </span>
              </>
            )}
          </div>
        </div>

        {/* File & Folder Table */}
        <div
          className={`flex-1 overflow-y-auto px-6 min-h-[280px] max-h-[380px] transition-colors ${
            isDraggingOver ? 'bg-blue-50/70 ring-2 ring-inset ring-blue-400' : 'bg-white'
          }`}
        >
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="border-b border-slate-200 text-xs text-slate-800">
                <th className="py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                  >
                    {renderSortIcon('name')}
                    <span>File Name</span>
                  </button>
                </th>
                <th className="py-3 font-semibold w-40">
                  <button
                    type="button"
                    onClick={() => toggleSort('date')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-950 cursor-pointer"
                  >
                    {renderSortIcon('date')}
                    <span>Date Modified</span>
                  </button>
                </th>
                <th className="py-3 font-semibold w-28 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('size')}
                    className="inline-flex items-center gap-1.5 justify-end hover:text-slate-950 cursor-pointer ml-auto"
                  >
                    {renderSortIcon('size')}
                    <span>Size</span>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {/* Folders */}
              {visibleFolders.map((folder) => {
                const count = getFolderItemCount(folder.id);
                return (
                  <tr
                    key={folder.id}
                    onClick={() => {
                      setCurrentFolderId(folder.id);
                      setSearchQuery('');
                    }}
                    className="hover:bg-slate-50 cursor-pointer transition-colors group"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-4 shrink-0" />
                        <Folder className="w-4 h-4 text-amber-500 fill-amber-100 shrink-0" />
                        <span className="font-medium text-slate-800 group-hover:text-blue-700 truncate">
                          {folder.name}
                        </span>
                        <span className="text-[11px] text-slate-400 font-normal">
                          ({count} {count === 1 ? 'item' : 'items'})
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-500">{folder.modifiedAt || 'Today'}</td>
                    <td className="py-2.5 text-right text-slate-400">—</td>
                  </tr>
                );
              })}

              {/* Files */}
              {visibleFiles.map((file) => {
                const isSelected = Boolean(selectedMap[file.id]);
                const folderName =
                  normalizedQuery && file.folderId !== 'home'
                    ? folders.find((fl) => fl.id === file.folderId)?.name
                    : null;

                return (
                  <tr
                    key={file.id}
                    onClick={() => toggleFileSelection(file)}
                    className={`cursor-pointer transition-colors group ${
                      isSelected ? 'bg-blue-50/75 hover:bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'border-slate-300 bg-white group-hover:border-blue-400'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        {renderFileTypeIcon(file.type)}
                        <span
                          className={`truncate ${
                            isSelected ? 'font-semibold text-blue-900' : 'font-medium text-slate-800'
                          }`}
                          title={file.name}
                        >
                          {file.name}
                        </span>
                        {folderName && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-500 font-medium shrink-0">
                            {folderName}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openFileInNewTab(file.url, file.name);
                          }}
                          title="Preview file in new tab"
                          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-slate-200/70 text-slate-500 hover:text-blue-700 transition-all cursor-pointer shrink-0 ml-auto"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-2.5 text-slate-500 whitespace-nowrap">{file.dateModified}</td>
                    <td className="py-2.5 text-right text-slate-500 whitespace-nowrap">{file.size}</td>
                  </tr>
                );
              })}

              {/* Empty state */}
              {visibleFolders.length === 0 && visibleFiles.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-16 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                      <Upload className="w-7 h-7 text-slate-300" />
                      <p className="text-xs font-medium text-slate-500">
                        {normalizedQuery
                          ? `No files or folders matching "${searchQuery}"`
                          : 'This folder is empty'}
                      </p>
                      {!normalizedQuery && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="mt-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                        >
                          Upload a file or drag &amp; drop here
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-white">
          <div className="text-xs text-slate-500">
            {selectedFiles.length > 0 ? (
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">
                  {selectedFiles.length} {selectedFiles.length === 1 ? 'file' : 'files'} selected
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMap({})}
                  className="text-slate-400 hover:text-slate-700 underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            ) : (
              <span>Select existing files or upload new ones (drag &amp; drop supported)</span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedFiles.length === 0}
              onClick={() => {
                if (selectedFiles.length === 0) return;
                onSelectFiles(selectedFiles);
                onClose();
              }}
              className="px-5 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors"
            >
              {selectedFiles.length > 1 ? `Select (${selectedFiles.length})` : 'Select'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
