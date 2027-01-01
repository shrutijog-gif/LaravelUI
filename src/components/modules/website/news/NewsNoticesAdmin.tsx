import React, { useState, useEffect } from 'react';
import { Search, Edit3, Trash2, Plus, X } from 'lucide-react';

export interface NewsNoticeItem {
  id: string;
  title: string;
  link?: string;
  description?: string;
  category: string;
  department?: string;
  committee?: string;
  fromDate?: string;
  tillDate?: string;
  markAsNew?: boolean;
  showOnWebsite?: boolean;
  markAsImportant?: boolean;
  linkType?: 'url' | 'file';
  targetWindow?: '_self' | '_blank';
  photos?: Array<{ name: string; url: string }>;
  createdAt: string;
}

export const NEWS_STORAGE_KEY = 'college_news_notices';

const DEFAULT_NEWS: NewsNoticeItem[] = [
  {
    id: 'news-1',
    title: 'PPT Competition from Department of Commerce',
    link: 'https://preprodvazecollege.whitecodetech.com/senior/newsFiles/PPT-Competition-Department-of-Commerce.pdf',
    category: 'News & Circulars',
    department: 'Commerce',
    createdAt: '2026-12-20',
  },
  {
    id: 'news-2',
    title: 'Debate Competition from Department of Commerce',
    link: 'https://preprodvazecollege.whitecodetech.com/senior/newsFiles/Debate-Competition-Poster.pdf',
    category: 'News & Circulars',
    department: 'Commerce',
    createdAt: '2026-12-18',
  },
  {
    id: 'news-3',
    title: 'Science Fest 2023-2024',
    link: 'https://preprodvazecollege.whitecodetech.com/senior/newsFiles/Science-Fest-2023-24.pdf',
    category: 'News & Circulars',
    department: 'Science',
    createdAt: '2026-12-15',
  },
];

export function getStoredNewsNotices(): NewsNoticeItem[] {
  try {
    const raw = localStorage.getItem(NEWS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_NEWS;
}

export function addNewsNoticeToStore(item: Omit<NewsNoticeItem, 'id' | 'createdAt'>): NewsNoticeItem {
  const existing = getStoredNewsNotices();
  const created: NewsNoticeItem = {
    ...item,
    id: `news-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  try {
    localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify([created, ...existing]));
  } catch {
    // ignore
  }
  return created;
}

export const NewsNoticesAdmin: React.FC = () => {
  const [items, setItems] = useState<NewsNoticeItem[]>(() => getStoredNewsNotices());
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('News & Circulars');
  const [department, setDepartment] = useState('');
  const [committee, setCommittee] = useState('');
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [tillDate, setTillDate] = useState('');
  const [markAsNew, setMarkAsNew] = useState(false);
  const [showOnWebsite, setShowOnWebsite] = useState(true);
  const [markAsImportant, setMarkAsImportant] = useState(false);
  const [linkType, setLinkType] = useState<'url' | 'file'>('url');
  const [linkUrl, setLinkUrl] = useState('');
  const [targetWindow, setTargetWindow] = useState<'_self' | '_blank'>('_self');
  const [photos, setPhotos] = useState<Array<{ name: string; url: string }>>([]);

  useEffect(() => {
    try {
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('News & Circulars');
    setDepartment('');
    setCommittee('');
    setFromDate(new Date().toISOString().slice(0, 10));
    setTillDate('');
    setMarkAsNew(false);
    setShowOnWebsite(true);
    setMarkAsImportant(false);
    setLinkType('url');
    setLinkUrl('');
    setTargetWindow('_self');
    setPhotos([]);
    setIsModalOpen(true);
  };

  const openEditModal = (item: NewsNoticeItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description || '');
    setCategory(item.category || 'News & Circulars');
    setDepartment(item.department || '');
    setCommittee(item.committee || '');
    setFromDate(item.fromDate || new Date().toISOString().slice(0, 10));
    setTillDate(item.tillDate || '');
    setMarkAsNew(Boolean(item.markAsNew));
    setShowOnWebsite(item.showOnWebsite ?? true);
    setMarkAsImportant(Boolean(item.markAsImportant));
    setLinkType(item.linkType || 'url');
    setLinkUrl(item.link || '');
    setTargetWindow(item.targetWindow || '_self');
    setPhotos(item.photos || []);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category.trim()) return;

    if (editingId) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === editingId
            ? {
                ...it,
                title: title.trim(),
                description: description.trim(),
                category,
                department,
                committee,
                fromDate,
                tillDate,
                markAsNew,
                showOnWebsite,
                markAsImportant,
                linkType,
                link: linkUrl.trim() || undefined,
                targetWindow,
                photos,
              }
            : it
        )
      );
    } else {
      const newItem: NewsNoticeItem = {
        id: `news-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        category,
        department,
        committee,
        fromDate,
        tillDate,
        markAsNew,
        showOnWebsite,
        markAsImportant,
        linkType,
        link: linkUrl.trim() || undefined,
        targetWindow,
        photos,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setItems((prev) => [newItem, ...prev]);
    }
    setIsModalOpen(false);
  };

  const filtered = items
    .filter((it) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        it.title.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        (it.description || '').toLowerCase().includes(q)
      );
    })
    .slice(0, pageSize);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0f2748]">News &amp; Notices</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Manage Categories
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add News</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span>Show :</span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search.."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">News Title &amp; Link</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    {item.link && item.link.startsWith('#notice-pdf-') && item.description ? (
                      <button
                        type="button"
                        onClick={() => {
                          const w = window.open('', '_blank', 'width=800,height=900');
                          if (w) {
                            const formattedHtml = (item.description || '')
                              .replace(/</g, '&lt;')
                              .replace(/>/g, '&gt;')
                              .replace(/^###\s*(.+)$/gm, '<h3 style="margin:14px 0 4px;font-size:15px;color:#0f2748;">$1</h3>')
                              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                              .replace(/^\s*\*\s+(.+)$/gm, '<div style="margin-left:14px;">• $1</div>')
                              .replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #cbd5e1;margin:12px 0;" />');
                            w.document.write(`<html><head><title>${item.title}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:48px;max-width:780px;margin:0 auto;line-height:1.65;color:#1e293b;white-space:pre-wrap;}</style></head><body><div style="display:flex;justify-content:flex-end;margin-bottom:16px;"><button onclick="window.print()" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#0f2748;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Print / Save PDF</button></div>${formattedHtml}</body></html>`);
                            w.document.close();
                            w.focus();
                          }
                        }}
                        className="text-[11px] text-blue-600 hover:underline cursor-pointer mt-0.5"
                      >
                        View Notice PDF
                      </button>
                    ) : item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-600 hover:underline break-all"
                      >
                        {item.link}
                      </a>
                    ) : null}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-full border border-slate-200 bg-white text-[11px] font-medium text-slate-700">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((it) => it.id !== item.id))}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-slate-600 hover:text-rose-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit News Right Drawer */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            className="bg-white shadow-2xl border-l border-slate-200 max-w-xl w-full h-full flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0f2748]">
                {editingId ? 'Edit News' : 'Add News'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Title: <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description:</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Categories: <span className="text-rose-500">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="News & Circulars">News &amp; Circulars</option>
                  <option value="Events">Events</option>
                  <option value="Examination">Examination</option>
                  <option value="IQAC">IQAC</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Departments:</label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="Commerce">Commerce</option>
                  <option value="Science">Science</option>
                  <option value="Arts">Arts</option>
                  <option value="Computer Science">Computer Science</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Committees:</label>
                <select
                  value={committee}
                  onChange={(e) => setCommittee(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Committees (Optional)...</option>
                  <option value="IQAC">IQAC</option>
                  <option value="NSS">NSS</option>
                  <option value="Cultural Committee">Cultural Committee</option>
                </select>
              </div>

              <div>
                <p className="font-semibold text-slate-700 mb-2">
                  Schedule news only for specific period:
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">From:</label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Till:</label>
                    <input
                      type="date"
                      value={tillDate}
                      onChange={(e) => setTillDate(e.target.value)}
                      className="w-full p-2 rounded-lg border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markAsNew}
                    onChange={(e) => setMarkAsNew(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="font-medium text-slate-700">Mark as New</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOnWebsite}
                    onChange={(e) => setShowOnWebsite(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="font-medium text-slate-700">Show on website</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={markAsImportant}
                    onChange={(e) => setMarkAsImportant(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  <span className="font-medium text-slate-700">Mark as Important Notice</span>
                </label>
              </div>

              {/* News Link */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <p className="font-semibold text-slate-700">News Link:</p>
                <div>
                  <span className="block text-slate-600 font-medium mb-1">Link Type:</span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={linkType === 'url'}
                        onChange={() => setLinkType('url')}
                      />
                      <span>URL</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={linkType === 'file'}
                        onChange={() => setLinkType('file')}
                      />
                      <span>Attach File</span>
                    </label>
                  </div>
                </div>

                {linkType === 'url' ? (
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Link URL:</label>
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Attach File:</label>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setLinkUrl(f.name);
                      }}
                      className="w-full text-xs text-slate-600"
                    />
                  </div>
                )}

                <div>
                  <span className="block text-slate-600 font-medium mb-1">Target Window:</span>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={targetWindow === '_self'}
                        onChange={() => setTargetWindow('_self')}
                      />
                      <span>Same Window (_self)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={targetWindow === '_blank'}
                        onChange={() => setTargetWindow('_blank')}
                      />
                      <span>New Window (_blank)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Photo Gallery */}
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <p className="font-semibold text-slate-700">Photo Gallery:</p>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="w-24 h-28 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 flex flex-col items-center justify-center gap-1 text-slate-500 cursor-pointer">
                    <Plus className="w-4 h-4" />
                    <span className="text-[11px] font-medium">Add Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        files.forEach((f) => {
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setPhotos((prev) => [...prev, { name: f.name, url: reader.result as string }]);
                            }
                          };
                          reader.readAsDataURL(f);
                        });
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {photos.map((p, idx) => (
                    <img
                      key={idx}
                      src={p.url}
                      alt={p.name}
                      className="w-24 h-28 object-cover rounded-xl border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
