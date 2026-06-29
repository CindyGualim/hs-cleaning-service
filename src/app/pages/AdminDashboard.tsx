import { useState, useRef, useCallback, useEffect, Fragment } from 'react';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';
import { Toaster } from '../components/ui/sonner';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { signOut } from 'firebase/auth';
import {
  collection, doc, addDoc, updateDoc, deleteDoc, setDoc, getDoc,
  onSnapshot, query, orderBy, limit, serverTimestamp, getCountFromServer,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { auth, db, storage } from '@/lib/firebase';
import {
  LayoutDashboard, Inbox, Image as ImageIcon, MessageSquare,
  PenLine, LogOut, Upload, Trash2, Search, Check,
  Menu, X, Users, ChevronDown, ExternalLink, Loader2,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type Section    = 'dashboard' | 'leads' | 'gallery' | 'testimonials' | 'about';
type LeadStatus = 'new' | 'contacted' | 'completed';

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  message: string;
  status: LeadStatus;
  createdAt: any;
}

interface MediaItem {
  id: string;
  url: string;
  storagePath: string;
  alt: string;
  createdAt: any;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(ts: any): string {
  if (!ts) return '—';
  try { return ts.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  catch { return '—'; }
}

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE     = 10 * 1024 * 1024; // 10 MB

function validateFiles(files: File[]): { valid: File[]; rejected: string[] } {
  const valid: File[]    = [];
  const rejected: string[] = [];
  for (const f of files) {
    if (!VALID_IMAGE_TYPES.includes(f.type))  { rejected.push(`${f.name}: unsupported format`); continue; }
    if (f.size > MAX_FILE_SIZE)               { rejected.push(`${f.name}: exceeds 10 MB`);      continue; }
    valid.push(f);
  }
  return { valid, rejected };
}

async function uploadToStorage(file: File, folder: string): Promise<{ url: string; storagePath: string }> {
  const safeName    = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `${folder}/${Date.now()}_${safeName}`;
  const storageRef  = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: LeadStatus }) {
  const cfg = {
    new:       { label: 'New',       bg: 'bg-[#EDF8F9]', text: 'text-[#3A9098]', dot: 'bg-[#5BB8BE]' },
    contacted: { label: 'Contacted', bg: 'bg-[#FFF8ED]', text: 'text-[#B07A2A]', dot: 'bg-[#F59E0B]' },
    completed: { label: 'Completed', bg: 'bg-[#EDF9F3]', text: 'text-[#2A7A52]', dot: 'bg-[#3DB568]' },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${cfg.bg} ${cfg.text} px-2.5 py-1 rounded-full whitespace-nowrap`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

function DropZone({ onFiles, disabled = false, label = 'Drag & drop images here, or click to browse' }: {
  onFiles: (files: File[]) => void; disabled?: boolean; label?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const process = (files: FileList | null) => {
    if (!files || disabled) return;
    const imgs = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (imgs.length) onFiles(imgs);
  };

  return (
    <div
      onDragOver={e  => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e      => { e.preventDefault(); setDragging(false); process(e.dataTransfer.files); }}
      onClick={() => !disabled && inputRef.current?.click()}
      className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 select-none ${
        disabled  ? 'border-[rgba(91,184,190,0.2)] bg-[#F7FAFB] opacity-60 cursor-not-allowed' :
        dragging  ? 'border-[#5BB8BE] bg-[#EDF8F9] cursor-pointer' :
                    'border-[rgba(91,184,190,0.3)] bg-[#F7FAFB] hover:border-[#5BB8BE] hover:bg-[#EDF8F9]/60 cursor-pointer'
      }`}
    >
      <input ref={inputRef} type="file" accept="image/*" multiple hidden
        onChange={e => { process(e.target.files); e.target.value = ''; }} />
      <div className={`w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-colors ${dragging ? 'bg-[#5BB8BE]/18' : 'bg-[#E8EEF3]'}`}>
        {disabled
          ? <Loader2 className="w-6 h-6 text-[#5BB8BE] animate-spin" />
          : <Upload  className={`w-6 h-6 transition-colors ${dragging ? 'text-[#5BB8BE]' : 'text-[#7A9EA8]'}`} />
        }
      </div>
      <p className="text-[14px] font-bold text-[#253C48] mb-1">{disabled ? 'Uploading…' : label}</p>
      <p className="text-[12px] text-[#7A9EA8]">PNG, JPG, WEBP — up to 10 MB each</p>
    </div>
  );
}

// ─── Dashboard view ───────────────────────────────────────────────────────────

function DashboardView({ leads, totalLeads, galleryCount, testimonialCount, onGoto }: {
  leads: Lead[]; totalLeads: number; galleryCount: number; testimonialCount: number;
  onGoto: (s: Section) => void;
}) {
  const newCount = leads.filter(l => l.status === 'new').length;
  const stats = [
    { icon: Users,         label: 'Total Leads',    value: totalLeads,       sub: 'All time',        color: '#5BB8BE', bg: '#EDF8F9', goto: 'leads'        as Section },
    { icon: Inbox,         label: 'New Inquiries',   value: newCount,         sub: 'Needs attention', color: '#F59E0B', bg: '#FFF8ED', goto: 'leads'        as Section },
    { icon: ImageIcon,     label: 'Gallery Photos',  value: galleryCount,     sub: 'In library',      color: '#3DB568', bg: '#EDF9F3', goto: 'gallery'      as Section },
    { icon: MessageSquare, label: 'Testimonials',    value: testimonialCount, sub: 'Uploaded',        color: '#8B5CF6', bg: '#F5F0FF', goto: 'testimonials' as Section },
  ];
  const recent = [...leads].sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <button key={s.label} onClick={() => onGoto(s.goto)}
            className="bg-white rounded-2xl p-5 border border-[rgba(0,0,0,0.06)] shadow-sm text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: s.bg }}>
              <s.icon className="w-5 h-5" style={{ color: s.color }} />
            </div>
            <div className="text-3xl font-black text-[#253C48] mb-1">{s.value}</div>
            <div className="text-[13px] font-bold text-[#253C48]">{s.label}</div>
            <div className="text-[11px] text-[#7A9EA8] mt-0.5">{s.sub}</div>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-[rgba(0,0,0,0.05)] flex items-center justify-between">
          <h3 className="text-[15px] font-bold text-[#253C48]">Recent Leads</h3>
          <button onClick={() => onGoto('leads')} className="text-[12px] font-bold text-[#5BB8BE] hover:text-[#4AAAB0] transition-colors">
            View all →
          </button>
        </div>
        {recent.length === 0 ? (
          <div className="py-12 text-center text-[#7A9EA8] text-[14px]">No leads yet.</div>
        ) : (
          <div className="divide-y divide-[rgba(0,0,0,0.04)]">
            {recent.map(lead => (
              <div key={lead.id} className="px-6 py-3.5 flex items-center gap-4 hover:bg-[#F7FAFB] transition-colors">
                <div className="w-9 h-9 rounded-full bg-[#5BB8BE]/12 flex items-center justify-center shrink-0">
                  <span className="text-[11px] font-black text-[#5BB8BE]">
                    {lead.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-[#253C48]">{lead.name}</div>
                  <div className="text-[11px] text-[#7A9EA8] truncate">{lead.city} · {formatDate(lead.createdAt)}</div>
                </div>
                <StatusBadge status={lead.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Leads view ───────────────────────────────────────────────────────────────

function LeadsView({ leads, loading, hasMore, onLoadMore, onStatusChange }: {
  leads: Lead[]; loading: boolean; hasMore: boolean; onLoadMore: () => void;
  onStatusChange: (id: string, s: LeadStatus) => void;
}) {
  const [search,   setSearch]   = useState('');
  const [filter,   setFilter]   = useState<LeadStatus | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const rows = leads
    .filter(l => filter === 'all' || l.status === filter)
    .filter(l => {
      const q = search.toLowerCase();
      return l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q) || l.city.toLowerCase().includes(q);
    });

  return (
    <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-[rgba(0,0,0,0.05)] flex flex-wrap gap-3 items-center justify-between">
        <div>
          <h3 className="text-[16px] font-black text-[#253C48]">Inquiries</h3>
          <p className="text-[12px] text-[#7A9EA8] mt-0.5">{leads.length} loaded</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A9EA8]" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, email, city…"
              className="pl-9 pr-4 h-9 text-[13px] bg-[#F0F4F7] rounded-xl border border-transparent focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/15 outline-none transition-all w-52" />
          </div>
          <div className="flex gap-1">
            {(['all', 'new', 'contacted', 'completed'] as const).map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all capitalize ${
                  filter === s ? 'bg-[#5BB8BE] text-white' : 'bg-[#F0F4F7] text-[#7A9EA8] hover:bg-[#E4ECF0] hover:text-[#253C48]'
                }`}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-[#5BB8BE] animate-spin" /></div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead className="bg-[#F7FAFB] border-b border-[rgba(0,0,0,0.05)]">
                <tr>
                  {['Name', 'Phone', 'Email', 'City', 'Message', 'Date', 'Status', ''].map((h, i) => (
                    <th key={i} className="text-left text-[10px] font-black uppercase tracking-widest text-[#7A9EA8] px-4 py-3 first:pl-6 last:pr-6 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(0,0,0,0.04)]">
                {rows.map(lead => (
                  <Fragment key={lead.id}>
                    <tr onClick={() => setExpanded(expanded === lead.id ? null : lead.id)}
                      className={`cursor-pointer transition-colors ${expanded === lead.id ? 'bg-[#F0F8F9]' : 'hover:bg-[#F7FAFB]'}`}>
                      <td className="px-4 py-3 pl-6">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#5BB8BE]/12 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-black text-[#5BB8BE]">
                              {lead.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-[13px] font-bold text-[#253C48] whitespace-nowrap">{lead.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-[#253C48] whitespace-nowrap">{lead.phone}</td>
                      <td className="px-4 py-3 text-[13px] text-[#253C48]">{lead.email}</td>
                      <td className="px-4 py-3 text-[13px] text-[#253C48] whitespace-nowrap">{lead.city}</td>
                      <td className="px-4 py-3 max-w-[200px]">
                        <p className="text-[13px] text-[#7A9EA8] truncate">{lead.message}</p>
                      </td>
                      <td className="px-4 py-3 text-[13px] text-[#7A9EA8] whitespace-nowrap">{formatDate(lead.createdAt)}</td>
                      <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                      <td className="px-4 py-3 pr-6">
                        <ChevronDown className={`w-4 h-4 text-[#7A9EA8] transition-transform ${expanded === lead.id ? 'rotate-180' : ''}`} />
                      </td>
                    </tr>
                    {expanded === lead.id && (
                      <tr>
                        <td colSpan={8} className="bg-[#F0F8F9] px-6 py-5 border-b border-[rgba(91,184,190,0.15)]">
                          <div className="flex flex-col sm:flex-row gap-5 sm:items-start">
                            <div className="flex-1">
                              <p className="text-[10px] font-black uppercase tracking-widest text-[#7A9EA8] mb-2">Full Message</p>
                              <p className="text-[14px] text-[#253C48] leading-relaxed">{lead.message}</p>
                            </div>
                            <div className="shrink-0">
                              <p className="text-[10px] font-black uppercase tracking-widest text-[#7A9EA8] mb-2">Update Status</p>
                              <div className="flex gap-1.5">
                                {(['new', 'contacted', 'completed'] as const).map(s => (
                                  <button key={s}
                                    onClick={e => { e.stopPropagation(); onStatusChange(lead.id, s); }}
                                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg capitalize transition-all ${
                                      lead.status === s
                                        ? 'bg-[#5BB8BE] text-white'
                                        : 'bg-white border border-[rgba(0,0,0,0.1)] text-[#7A9EA8] hover:border-[#5BB8BE] hover:text-[#5BB8BE]'
                                    }`}>{s}</button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && !loading && (
              <div className="py-16 text-center">
                <p className="text-[#7A9EA8] text-[14px]">No leads match your search.</p>
              </div>
            )}
          </div>

          {hasMore && (
            <div className="px-6 py-4 border-t border-[rgba(0,0,0,0.05)] flex justify-center">
              <button onClick={onLoadMore}
                className="text-[13px] font-bold text-[#5BB8BE] hover:text-[#4AAAB0] transition-colors px-6 py-2 rounded-xl border border-[rgba(91,184,190,0.3)] hover:border-[#5BB8BE]">
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Media grid ───────────────────────────────────────────────────────────────

function MediaGrid({ items, aspectClass, onDelete }: {
  items: MediaItem[]; aspectClass: string; onDelete: (item: MediaItem) => void;
}) {
  const [confirm, setConfirm] = useState<string | null>(null);

  if (items.length === 0) return (
    <div className="py-14 text-center text-[#7A9EA8]">
      <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-35" />
      <p className="text-[14px]">Nothing uploaded yet.</p>
    </div>
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {items.map(item => (
        <div key={item.id} className={`relative group ${aspectClass} rounded-xl overflow-hidden bg-[#E8EEF3]`}>
          <img src={item.url} alt={item.alt} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#253C48]/55 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-center pb-4">
            <button onClick={() => {
                if (confirm === item.id) { onDelete(item); setConfirm(null); }
                else setConfirm(item.id);
              }}
              className={`flex items-center gap-1.5 text-[12px] font-bold px-4 py-2 rounded-full transition-all ${
                confirm === item.id ? 'bg-red-500 text-white shadow-lg' : 'bg-white text-[#253C48] hover:bg-red-500 hover:text-white'
              }`}>
              <Trash2 className="w-3.5 h-3.5" />
              {confirm === item.id ? 'Confirm delete' : 'Delete'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Gallery view ─────────────────────────────────────────────────────────────

function GalleryView({ items, uploading, hasMore, onLoadMore, onAdd, onDelete }: {
  items: MediaItem[]; uploading: boolean; hasMore: boolean; onLoadMore: () => void;
  onAdd: (f: File[]) => void; onDelete: (item: MediaItem) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <h3 className="text-[15px] font-black text-[#253C48] mb-1">Upload Photos</h3>
        <p className="text-[13px] text-[#7A9EA8] mb-5">Add photos to the "Our Work" gallery shown on the public website.</p>
        <DropZone onFiles={onAdd} disabled={uploading} />
      </div>
      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[15px] font-black text-[#253C48]">Photo Library</h3>
          <span className="text-[12px] font-bold text-[#7A9EA8] bg-[#F0F4F7] px-3 py-1 rounded-full">{items.length} photos</span>
        </div>
        <MediaGrid items={items} aspectClass="aspect-square" onDelete={onDelete} />
        {hasMore && (
          <div className="mt-5 flex justify-center">
            <button onClick={onLoadMore}
              className="text-[13px] font-bold text-[#5BB8BE] hover:text-[#4AAAB0] px-6 py-2 rounded-xl border border-[rgba(91,184,190,0.3)] hover:border-[#5BB8BE] transition-colors">
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Testimonials view ────────────────────────────────────────────────────────

function TestimonialsView({ items, uploading, hasMore, onLoadMore, onAdd, onDelete }: {
  items: MediaItem[]; uploading: boolean; hasMore: boolean; onLoadMore: () => void;
  onAdd: (f: File[]) => void; onDelete: (item: MediaItem) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <h3 className="text-[15px] font-black text-[#253C48] mb-1">Upload Client Screenshots</h3>
        <p className="text-[13px] text-[#7A9EA8] mb-5">Upload screenshot images of text messages or reviews from happy clients.</p>
        <DropZone onFiles={onAdd} disabled={uploading} label="Drag & drop screenshots here, or click to browse" />
      </div>
      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-[15px] font-black text-[#253C48]">Client Screenshots</h3>
          <span className="text-[12px] font-bold text-[#7A9EA8] bg-[#F0F4F7] px-3 py-1 rounded-full">{items.length} screenshots</span>
        </div>
        <MediaGrid items={items} aspectClass="aspect-[9/16]" onDelete={onDelete} />
        {hasMore && (
          <div className="mt-5 flex justify-center">
            <button onClick={onLoadMore}
              className="text-[13px] font-bold text-[#5BB8BE] hover:text-[#4AAAB0] px-6 py-2 rounded-xl border border-[rgba(91,184,190,0.3)] hover:border-[#5BB8BE] transition-colors">
              Load more
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── About view ───────────────────────────────────────────────────────────────

function AboutView() {
  const photoRef = useRef<HTMLInputElement>(null);
  const [text,             setText]             = useState('');
  const [photoUrl,         setPhotoUrl]         = useState('');
  const [photoStoragePath, setPhotoStoragePath] = useState('');
  const [loading,          setLoading]          = useState(true);
  const [saving,           setSaving]           = useState(false);
  const [saved,            setSaved]            = useState(false);
  const [uploading,        setUploading]        = useState(false);

  useEffect(() => {
    getDoc(doc(db, 'content', 'about')).then(snap => {
      if (snap.exists()) {
        const d = snap.data();
        setText(d.description ?? '');
        setPhotoUrl(d.teamPhotoUrl ?? '');
        setPhotoStoragePath(d.teamPhotoStoragePath ?? '');
      }
      setLoading(false);
    });
  }, []);

  async function saveDescription() {
    setSaving(true);
    try {
      await setDoc(doc(db, 'content', 'about'), { description: text, updatedAt: serverTimestamp() }, { merge: true });
      setSaved(true);
      toast.success('About Us saved!');
      setTimeout(() => setSaved(false), 2500);
    } catch {
      toast.error('Failed to save. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function uploadTeamPhoto(file: File) {
    setUploading(true);
    try {
      if (photoStoragePath) {
        await deleteObject(ref(storage, photoStoragePath)).catch(() => {});
      }
      const { url, storagePath } = await uploadToStorage(file, 'team-photo');
      await setDoc(doc(db, 'content', 'about'), {
        teamPhotoUrl: url, teamPhotoStoragePath: storagePath, updatedAt: serverTimestamp(),
      }, { merge: true });
      setPhotoUrl(url);
      setPhotoStoragePath(storagePath);
      toast.success('Team photo updated');
    } catch {
      toast.error('Failed to upload photo.');
    } finally {
      setUploading(false);
    }
  }

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-6 h-6 text-[#5BB8BE] animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <h3 className="text-[15px] font-black text-[#253C48] mb-1">Team Photo</h3>
        <p className="text-[13px] text-[#7A9EA8] mb-5">The photo displayed in the "About Us" section of your website.</p>
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="relative w-52 h-40 rounded-xl overflow-hidden bg-[#E8EEF3] shrink-0 border border-[rgba(0,0,0,0.07)]">
            {photoUrl
              ? <img src={photoUrl} alt="Current team photo" className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-[#7A9EA8] text-[13px]">No photo yet</div>
            }
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => photoRef.current?.click()} disabled={uploading}
              className="flex items-center gap-2 bg-[#5BB8BE] hover:bg-[#4AAAB0] disabled:opacity-60 text-white text-[13px] font-bold px-5 py-2.5 rounded-xl transition-colors w-fit">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {uploading ? 'Uploading…' : 'Upload New Photo'}
            </button>
            <p className="text-[12px] text-[#7A9EA8] max-w-xs leading-relaxed">Recommended: 800×600 px or larger. JPG or PNG.</p>
            <input ref={photoRef} type="file" accept="image/*" hidden onChange={e => {
              const f = e.target.files?.[0];
              if (f) uploadTeamPhoto(f);
              e.target.value = '';
            }} />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[rgba(0,0,0,0.06)] shadow-sm p-6">
        <h3 className="text-[15px] font-black text-[#253C48] mb-1">About Us Description</h3>
        <p className="text-[13px] text-[#7A9EA8] mb-5">The paragraph shown in the "About Us" section of your website.</p>
        <textarea value={text} onChange={e => { setText(e.target.value); setSaved(false); }} rows={6}
          className="w-full px-4 py-3 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F7FAFB] text-[#253C48] text-[14px] leading-relaxed focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/15 transition-all resize-none"
          placeholder="Write about H&S Cleaning Service…" />
        <div className="flex items-center justify-between mt-3">
          <span className="text-[12px] text-[#7A9EA8]">{text.length} characters</span>
          <button onClick={saveDescription} disabled={saving || saved}
            className={`flex items-center gap-2 text-[13px] font-bold px-7 py-2.5 rounded-xl transition-all ${
              saved ? 'bg-[#3DB568] text-white' : 'bg-[#5BB8BE] hover:bg-[#4AAAB0] text-white disabled:opacity-60'
            }`}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <><Check className="w-4 h-4" /> Saved!</> : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

const NAV = [
  { id: 'dashboard'    as Section, label: 'Dashboard',            Icon: LayoutDashboard },
  { id: 'leads'        as Section, label: 'Leads — Get in Touch', Icon: Inbox },
  { id: 'gallery'      as Section, label: 'Manage Gallery',       Icon: ImageIcon },
  { id: 'testimonials' as Section, label: 'Manage Testimonials',  Icon: MessageSquare },
  { id: 'about'        as Section, label: 'Edit About Us',        Icon: PenLine },
];

function Sidebar({ active, onSelect, newLeads, open, onClose }: {
  active: Section; onSelect: (s: Section) => void;
  newLeads: number; open: boolean; onClose: () => void;
}) {
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut(auth);
    navigate('/');
  }

  return (
    <>
      {open && <div className="lg:hidden fixed inset-0 bg-[#253C48]/35 backdrop-blur-sm z-40" onClick={onClose} />}
      <aside className={`fixed top-0 left-0 h-full w-[232px] bg-white border-r border-[rgba(0,0,0,0.07)] z-50 flex flex-col shadow-[2px_0_20px_rgba(0,0,0,0.05)] transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>

        <div className="flex items-center gap-2 px-4 py-4 border-b border-[rgba(0,0,0,0.06)]">
          <ImageWithFallback src={logoSrc} alt="H&S logo" className="h-14 w-14 object-contain shrink-0" />
          <div className="min-w-0">
            <div className="text-[12px] font-black text-[#253C48] leading-tight">H&amp;S Cleaning</div>
            <div className="text-[10px] font-bold text-[#5BB8BE] uppercase tracking-wider mt-0.5">Admin Portal</div>
          </div>
          <button className="lg:hidden ml-auto p-1 shrink-0" onClick={onClose}>
            <X className="w-4 h-4 text-[#7A9EA8]" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(({ id, label, Icon }) => {
            const isActive = active === id;
            return (
              <button key={id} onClick={() => { onSelect(id); onClose(); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold transition-all duration-150 group ${
                  isActive ? 'bg-[#EDF8F9] text-[#3A9098] font-bold' : 'text-[#253C48]/60 hover:bg-[#F4F7F9] hover:text-[#253C48]'
                }`}>
                <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-[#5BB8BE]' : 'group-hover:text-[#5BB8BE]'}`} />
                <span className="flex-1 leading-tight">{label}</span>
                {id === 'leads' && newLeads > 0 && (
                  <span className="bg-[#5BB8BE] text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0">{newLeads}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-3 pb-5 border-t border-[rgba(0,0,0,0.06)] pt-3 space-y-0.5">
          <button onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#253C48]/55 hover:bg-[#F4F7F9] hover:text-[#253C48] transition-all">
            <ExternalLink className="w-4 h-4 shrink-0" />
            View Website
          </button>
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-[#253C48]/50 hover:bg-red-50 hover:text-red-500 transition-all">
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TITLES: Record<Section, string> = {
  dashboard:    'Dashboard',
  leads:        'Leads — Get in Touch',
  gallery:      'Manage Gallery',
  testimonials: 'Manage Testimonials',
  about:        'Edit About Us',
};

const PAGE_SIZE = 15;

// Outer shell — guards against unconfigured Firebase before any hooks run
export default function AdminDashboard() {
  if (!db || !storage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F4F7]">
        <div className="text-center p-8">
          <p className="text-[#253C48] font-bold text-lg mb-2">Firebase not configured</p>
          <p className="text-[#7A9EA8] text-sm">
            Add your credentials to <code>.env</code> and restart the dev server.
          </p>
        </div>
      </div>
    );
  }
  return <AdminDashboardInner />;
}

function AdminDashboardInner() {
  const [active,      setActive]      = useState<Section>('leads');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ── Leads ──────────────────────────────────────────────────────
  const [leads,       setLeads]       = useState<Lead[]>([]);
  const [leadsLimit,  setLeadsLimit]  = useState(PAGE_SIZE);
  const [hasMoreLeads, setHasMoreLeads] = useState(false);
  const [leadsLoading, setLeadsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(leadsLimit));
    const unsub = onSnapshot(q, snap => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as Lead)));
      setHasMoreLeads(snap.docs.length === leadsLimit);
      setLeadsLoading(false);
    });
    return unsub;
  }, [leadsLimit]);

  // ── Gallery ────────────────────────────────────────────────────
  const [gallery,       setGallery]       = useState<MediaItem[]>([]);
  const [galleryLimit,  setGalleryLimit]  = useState(PAGE_SIZE);
  const [hasMoreGallery, setHasMoreGallery] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(galleryLimit));
    return onSnapshot(q, snap => {
      setGallery(snap.docs.map(d => ({ id: d.id, ...d.data() } as MediaItem)));
      setHasMoreGallery(snap.docs.length === galleryLimit);
    });
  }, [galleryLimit]);

  // ── Testimonials ───────────────────────────────────────────────
  const [testimonials,       setTestimonials]       = useState<MediaItem[]>([]);
  const [testimonialsLimit,  setTestimonialsLimit]  = useState(PAGE_SIZE);
  const [hasMoreTestimonials, setHasMoreTestimonials] = useState(false);
  const [testimonialsUploading, setTestimonialsUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'), limit(testimonialsLimit));
    return onSnapshot(q, snap => {
      setTestimonials(snap.docs.map(d => ({ id: d.id, ...d.data() } as MediaItem)));
      setHasMoreTestimonials(snap.docs.length === testimonialsLimit);
    });
  }, [testimonialsLimit]);

  // ── Dashboard stats ────────────────────────────────────────────
  const [totalLeads,       setTotalLeads]       = useState(0);
  const [galleryCount,     setGalleryCount]     = useState(0);
  const [testimonialCount, setTestimonialCount] = useState(0);

  useEffect(() => {
    if (active !== 'dashboard') return;
    Promise.all([
      getCountFromServer(collection(db, 'leads')),
      getCountFromServer(collection(db, 'gallery')),
      getCountFromServer(collection(db, 'testimonials')),
    ]).then(([l, g, t]) => {
      setTotalLeads(l.data().count);
      setGalleryCount(g.data().count);
      setTestimonialCount(t.data().count);
    });
  }, [active]);

  // ── Handlers ──────────────────────────────────────────────────

  const updateLeadStatus = useCallback(async (id: string, status: LeadStatus) => {
    await updateDoc(doc(db, 'leads', id), { status, updatedAt: serverTimestamp() });
    toast.success('Status updated');
  }, []);

  const addGalleryImages = useCallback(async (files: File[]) => {
    const { valid, rejected } = validateFiles(files);
    rejected.forEach(msg => toast.error(msg));
    if (!valid.length) return;
    setGalleryUploading(true);
    try {
      await Promise.all(valid.map(async file => {
        const { url, storagePath } = await uploadToStorage(file, 'gallery');
        await addDoc(collection(db, 'gallery'), { url, storagePath, alt: file.name, createdAt: serverTimestamp() });
      }));
      toast.success(`${valid.length} photo${valid.length > 1 ? 's' : ''} added`);
    } catch {
      toast.error('Upload failed. Try again.');
    } finally {
      setGalleryUploading(false);
    }
  }, []);

  const deleteGalleryImage = useCallback(async (item: MediaItem) => {
    try {
      await deleteObject(ref(storage, item.storagePath));
      await deleteDoc(doc(db, 'gallery', item.id));
      toast.success('Photo removed');
    } catch {
      toast.error('Delete failed. Try again.');
    }
  }, []);

  const addTestimonialImages = useCallback(async (files: File[]) => {
    const { valid, rejected } = validateFiles(files);
    rejected.forEach(msg => toast.error(msg));
    if (!valid.length) return;
    setTestimonialsUploading(true);
    try {
      await Promise.all(valid.map(async file => {
        const { url, storagePath } = await uploadToStorage(file, 'testimonials');
        await addDoc(collection(db, 'testimonials'), { url, storagePath, alt: file.name, createdAt: serverTimestamp() });
      }));
      toast.success(`${valid.length} screenshot${valid.length > 1 ? 's' : ''} uploaded`);
    } catch {
      toast.error('Upload failed. Try again.');
    } finally {
      setTestimonialsUploading(false);
    }
  }, []);

  const deleteTestimonialImage = useCallback(async (item: MediaItem) => {
    try {
      await deleteObject(ref(storage, item.storagePath));
      await deleteDoc(doc(db, 'testimonials', item.id));
      toast.success('Screenshot removed');
    } catch {
      toast.error('Delete failed. Try again.');
    }
  }, []);

  const newLeads = leads.filter(l => l.status === 'new').length;

  return (
    <div className="min-h-screen bg-[#F0F4F7]" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <Toaster position="top-right" richColors />

      <Sidebar active={active} onSelect={setActive} newLeads={newLeads}
        open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-[232px] min-h-screen flex flex-col">
        <header className="bg-white border-b border-[rgba(0,0,0,0.06)] px-5 sm:px-7 h-[60px] flex items-center gap-4 sticky top-0 z-30 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
          <button className="lg:hidden p-2 rounded-xl hover:bg-[#F0F4F7] transition-colors" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5 text-[#253C48]" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-[16px] font-black text-[#253C48] leading-tight truncate">{TITLES[active]}</h1>
            <p className="text-[11px] text-[#7A9EA8] hidden sm:block">H&amp;S Cleaning Service LLC · CMS</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {newLeads > 0 && active !== 'leads' && (
              <button onClick={() => setActive('leads')}
                className="flex items-center gap-1.5 bg-[#EDF8F9] text-[#3A9098] text-[11px] font-bold px-3 py-1.5 rounded-full hover:bg-[#5BB8BE]/15 transition-colors">
                <span className="w-1.5 h-1.5 bg-[#5BB8BE] rounded-full animate-pulse" />
                {newLeads} new {newLeads === 1 ? 'lead' : 'leads'}
              </button>
            )}
            <div className="w-8 h-8 rounded-full bg-[#5BB8BE]/15 flex items-center justify-center">
              <span className="text-[11px] font-black text-[#5BB8BE]">HS</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7">
          {active === 'dashboard' && (
            <DashboardView leads={leads} totalLeads={totalLeads}
              galleryCount={galleryCount} testimonialCount={testimonialCount} onGoto={setActive} />
          )}
          {active === 'leads' && (
            <LeadsView leads={leads} loading={leadsLoading} hasMore={hasMoreLeads}
              onLoadMore={() => setLeadsLimit(l => l + PAGE_SIZE)} onStatusChange={updateLeadStatus} />
          )}
          {active === 'gallery' && (
            <GalleryView items={gallery} uploading={galleryUploading} hasMore={hasMoreGallery}
              onLoadMore={() => setGalleryLimit(l => l + PAGE_SIZE)}
              onAdd={addGalleryImages} onDelete={deleteGalleryImage} />
          )}
          {active === 'testimonials' && (
            <TestimonialsView items={testimonials} uploading={testimonialsUploading} hasMore={hasMoreTestimonials}
              onLoadMore={() => setTestimonialsLimit(l => l + PAGE_SIZE)}
              onAdd={addTestimonialImages} onDelete={deleteTestimonialImage} />
          )}
          {active === 'about' && <AboutView />}
        </main>
      </div>
    </div>
  );
}
