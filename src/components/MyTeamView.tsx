import React, { useState } from 'react';
import {
  AppUser,
} from '../lib/authStore.ts';
import {
  TeamMember,
  getStoredTeamMembers,
  updateTeamMemberPhoto,
  updateTeamMemberDetails,
} from '../lib/teamStore.ts';
import {
  Users,
  Mail,
  Building,
  Upload,
  Camera,
  Edit2,
  Trash2,
  Check,
  X,
  Lock,
  Layers,
  Sparkles,
  ExternalLink,
  Shield,
  Briefcase,
  AlertCircle,
  Network,
} from 'lucide-react';

interface MyTeamViewProps {
  currentUser: AppUser | null;
  onOpenLogin: () => void;
  theme?: 'light' | 'dark';
}

export const MyTeamView: React.FC<MyTeamViewProps> = ({
  currentUser,
  onOpenLogin,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const isAdmin = currentUser?.role === 'admin';

  const [members, setMembers] = useState<TeamMember[]>(getStoredTeamMembers);
  const [viewMode, setViewMode] = useState<'cards' | 'orgchart'>('cards');

  // Admin Photo Upload Modal State
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string>('');
  const [inputUrl, setInputUrl] = useState<string>('');
  const [uploadError, setUploadError] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<string>('');

  // Admin Detail Edit State
  const [editName, setEditName] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editBgTheme, setEditBgTheme] = useState<'red' | 'yellow' | 'blue' | 'slate'>('red');

  const openAdminModal = (member: TeamMember) => {
    setEditingMember(member);
    setPreviewPhoto(member.photoUrl || '');
    setInputUrl(member.photoUrl || '');
    setEditName(member.name);
    setEditDesignation(member.designation);
    setEditRole(member.roleDescription || '');
    setEditEmail(member.email);
    setEditBgTheme(member.bgTheme);
    setUploadError('');
    setSaveSuccess('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setUploadError('Image size should be less than 5MB.');
        return;
      }
      setUploadError('');
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setPreviewPhoto(result);
        setInputUrl('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = () => {
    if (!inputUrl.trim()) return;
    setPreviewPhoto(inputUrl.trim());
    setUploadError('');
  };

  const handleSaveMember = () => {
    if (!editingMember) return;
    const updated = updateTeamMemberDetails(editingMember.id, {
      name: editName.trim(),
      designation: editDesignation.trim(),
      roleDescription: editRole.trim(),
      email: editEmail.trim(),
      bgTheme: editBgTheme,
      photoUrl: previewPhoto || undefined,
    });
    setMembers(updated);
    setSaveSuccess('Team member updated successfully!');
    setTimeout(() => {
      setEditingMember(null);
      setSaveSuccess('');
    }, 1200);
  };

  const handleRemovePhoto = () => {
    if (!editingMember) return;
    setPreviewPhoto('');
    setInputUrl('');
  };

  // Group members by sectionGroup
  const sectionGroups = [
    'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    'ADMINISTRATIVE DIVISION',
    'RECORDS AND ARCHIVES MANAGEMENT SECTION (RAMS)',
    'RECORDS UNIT',
    'ARCHIVAL UNIT',
    'INFORMATION AND DIGITIZATION UNIT',
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border shadow-sm transition-colors ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-r from-blue-50 via-sky-50/60 to-indigo-50 border-sky-100'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-600 text-white shadow-2xs">
                Organizational Directory
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-600 border border-sky-500/20">
                AD-RAMS Leadership & Personnel
              </span>
              <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Field Office 1 - San Fernando City, La Union
              </span>
            </div>

            <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              My Team & Organizational Structure
            </h1>

            <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}>
              Official roster of the Records and Archives Management Section (AD-RAMS), under the supervision of the
              Administrative Division and Regional Directorate of DSWD Field Office 1.
            </p>
          </div>

          {/* Controls: Directory View vs Org Chart View + Admin Indicator */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className={`p-1 rounded-xl border flex items-center gap-1 ${
              isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'cards'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Personnel Directory</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('orgchart')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  viewMode === 'orgchart'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isDark
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Hierarchy Tree Chart</span>
              </button>
            </div>

            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Mode: Upload & Edit Photos Active</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span>Admin Login to Upload Photos</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. VIEWS: Cards (matching Photo 1 style) or Org Chart (matching Photo 2) */}
      {viewMode === 'cards' ? (
        <div className="space-y-10">
          {sectionGroups.map((groupTitle) => {
            const groupMembers = members.filter((m) => m.sectionGroup === groupTitle);
            if (groupMembers.length === 0) return null;

            return (
              <section key={groupTitle} className="space-y-5">
                {/* Navy Blue Header Bar (exact styling from first photo) */}
                <div className="w-full bg-[#173273] text-white py-3.5 px-4 sm:px-6 shadow-md rounded-lg flex items-center justify-center text-center">
                  <h2 className="text-xs sm:text-sm md:text-base font-extrabold tracking-wider uppercase">
                    {groupTitle}
                  </h2>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                  {groupMembers.map((member) => {
                    const isRed = member.bgTheme === 'red';
                    const isYellow = member.bgTheme === 'yellow';
                    const isSlate = member.bgTheme === 'slate';

                    const bgBannerClass = isRed
                      ? 'bg-[#991b1b]'
                      : isYellow
                      ? 'bg-[#d97706]'
                      : isSlate
                      ? 'bg-slate-600'
                      : 'bg-[#1e3a8a]';

                    return (
                      <div
                        key={member.id}
                        className={`rounded-2xl border p-5 shadow-xs transition-all relative flex flex-col sm:flex-row items-center sm:items-start gap-5 ${
                          isDark
                            ? 'bg-slate-900 border-slate-800 text-white'
                            : 'bg-white border-slate-200 text-slate-900'
                        } ${member.isVacant ? 'opacity-80 border-dashed' : ''}`}
                      >
                        {/* Portrait Photo Container */}
                        <div className="relative shrink-0">
                          <div
                            className={`w-32 h-40 sm:w-36 sm:h-44 rounded-xl overflow-hidden shadow-sm flex flex-col items-center justify-center relative border border-slate-300/40 ${bgBannerClass}`}
                          >
                            {member.photoUrl ? (
                              <img
                                src={member.photoUrl}
                                alt={member.name}
                                className="w-full h-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center p-3 text-center text-white space-y-1.5 select-none">
                                <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center font-black text-xl shadow-inner">
                                  {member.isVacant ? '?' : member.name.charAt(0)}
                                </div>
                                <span className="text-[10px] font-bold uppercase tracking-tight text-white/90">
                                  {member.isVacant ? 'Position Vacant' : 'Photo Pending'}
                                </span>
                              </div>
                            )}

                            {/* Admin Quick Upload Button over the photo */}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => openAdminModal(member)}
                                className="absolute bottom-2 right-2 p-2 rounded-lg bg-black/70 hover:bg-blue-600 text-white shadow-md transition-all cursor-pointer"
                                title="Admin: Upload or change photo"
                              >
                                <Camera className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Vacant Badge */}
                          {member.isVacant && (
                            <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-xs">
                              Vacant
                            </span>
                          )}
                        </div>

                        {/* Text Information Details (matching first photo formatting) */}
                        <div className="flex-1 space-y-2 min-w-0 text-center sm:text-left">
                          <div>
                            <h3 className={`font-black text-sm sm:text-base leading-snug tracking-tight uppercase ${
                              isDark ? 'text-sky-300' : 'text-[#0f2766]'
                            }`}>
                              {member.name}
                            </h3>
                            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
                              {member.designation}
                            </p>
                            {member.roleDescription && (
                              <p className={`text-[11px] font-medium ${
                                isDark ? 'text-slate-400' : 'text-slate-500'
                              }`}>
                                {member.roleDescription}
                              </p>
                            )}
                          </div>

                          {/* Email with Envelope Icon */}
                          <div className="pt-1">
                            <a
                              href={`mailto:${member.email}`}
                              className={`inline-flex items-center gap-1.5 text-xs font-medium hover:underline transition-colors ${
                                isDark ? 'text-sky-400' : 'text-blue-700'
                              }`}
                            >
                              <Mail className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate max-w-[200px] sm:max-w-xs">{member.email}</span>
                            </a>
                          </div>

                          {/* Office / Unit tag */}
                          <div className="pt-1">
                            <span className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                              isDark
                                ? 'bg-slate-800 text-slate-300 border border-slate-700'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}>
                              {member.office}
                            </span>
                          </div>

                          {/* Admin Action Button */}
                          {isAdmin && (
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={() => openAdminModal(member)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[11px] font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-2xs transition-colors cursor-pointer"
                              >
                                <Upload className="w-3 h-3" />
                                <span>{member.photoUrl ? 'Change Photo / Edit' : 'Upload Photo (Admin)'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* ORGANIZATIONAL CHART TREE VIEW (Interactive reproduction of second photo) */
        <div className={`p-6 sm:p-10 rounded-2xl border shadow-sm space-y-8 ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <div className="text-center space-y-1 max-w-xl mx-auto">
            <h3 className="text-base sm:text-lg font-bold">
              DSWD Field Office 1 AD-RAMS Hierarchical Chart
            </h3>
            <p className="text-xs text-slate-400">
              Interactive visualization matching the official Regional Office Records management structure.
            </p>
          </div>

          <div className="flex flex-col items-center space-y-6 overflow-x-auto py-4">
            {/* Level 1: Regional Director */}
            <div className="w-80 p-4 rounded-xl bg-[#0e2554] text-white text-center shadow-md space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-200 block">
                Regional Director
              </span>
              <h4 className="font-extrabold text-sm sm:text-base">MARIA ANGELA S. GOPALAN</h4>
              <span className="text-xs text-sky-300 block">Office of the Regional Director</span>
            </div>

            {/* Connecting Vertical Line */}
            <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700"></div>

            {/* Level 2: ARDA */}
            <div className="w-80 p-4 rounded-xl border border-blue-400 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-center shadow-md space-y-1">
              <h4 className="font-extrabold text-sm sm:text-base">MELECIO C. UBILAS, JR.</h4>
              <span className="text-xs text-blue-600 dark:text-blue-400 font-bold block">
                Assistant Regional Director for Administration
              </span>
            </div>

            {/* Connecting Vertical Line */}
            <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700"></div>

            {/* Level 3: Supervising Administrative Officer */}
            <div className="w-80 p-4 rounded-xl border border-blue-400 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-center shadow-md space-y-1">
              <h4 className="font-extrabold text-sm sm:text-base">HERMINIGILDA A. SONSON</h4>
              <span className="text-xs text-blue-600 dark:text-blue-400 font-bold block">
                Supervising Administrative Officer, AD
              </span>
            </div>

            {/* Connecting Vertical Line */}
            <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700"></div>

            {/* Level 4: Section Head RAMS */}
            <div className="w-80 p-4 rounded-xl border-2 border-blue-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-center shadow-lg space-y-1">
              <h4 className="font-black text-sm sm:text-base">CLEMCY S. BENINSIG</h4>
              <span className="text-xs text-blue-700 dark:text-blue-300 font-extrabold block">
                AOV / Head, RAMS
              </span>
            </div>

            {/* Connecting Vertical Line & Horizontal Branching */}
            <div className="w-0.5 h-6 bg-blue-600"></div>
            <div className="hidden sm:block w-3/4 max-w-2xl h-0.5 bg-blue-600 -mt-6"></div>

            {/* Level 5: 3 Sub-Units Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-4xl pt-2">
              {/* Branch 1: Records Unit */}
              <div className={`p-4 rounded-xl border-2 border-blue-400 text-center space-y-3 shadow-xs ${
                isDark ? 'bg-slate-950' : 'bg-blue-50/50'
              }`}>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 block border-b border-blue-200 dark:border-blue-900 pb-1">
                  Records Unit
                </span>
                <div className="space-y-3 pt-1 text-left">
                  <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 flex items-center gap-2.5">
                    <img
                      src="/assets/team/nierissa_romero.png"
                      alt="Nierissa Joy Romero"
                      className="w-10 h-12 object-cover rounded shadow-2xs border border-red-500 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-xs">NIERISSA JOY ROMERO</p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Admin. Aide IV</p>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 flex items-center gap-2.5">
                    <img
                      src="/assets/team/michael_baniqued.png"
                      alt="Michael John A. Baniqued"
                      className="w-10 h-12 object-cover rounded shadow-2xs border border-red-500 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-xs">MICHAEL JOHN A. BANIQUED</p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Admin. Aide IV</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Branch 2: Archival Unit */}
              <div className={`p-4 rounded-xl border-2 border-blue-400 text-center space-y-3 shadow-xs ${
                isDark ? 'bg-slate-950' : 'bg-blue-50/50'
              }`}>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 block border-b border-blue-200 dark:border-blue-900 pb-1">
                  Archival Unit
                </span>
                <div className="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center space-y-1">
                  <span className="text-xs font-bold text-slate-400 italic">(Vacant)</span>
                  <span className="text-[10px] text-slate-400">Archival Unit</span>
                </div>
              </div>

              {/* Branch 3: Information and Digitization Unit */}
              <div className={`p-4 rounded-xl border-2 border-blue-400 text-center space-y-3 shadow-xs ${
                isDark ? 'bg-slate-950' : 'bg-blue-50/50'
              }`}>
                <span className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 block border-b border-blue-200 dark:border-blue-900 pb-1">
                  Information and Digitization Unit
                </span>
                <div className="space-y-3 pt-1 text-left">
                  <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 flex items-center gap-2.5">
                    <img
                      src="/assets/team/rochelle_binongcal.png"
                      alt="Rochelle G. Binongcal"
                      className="w-10 h-12 object-cover rounded shadow-2xs border border-red-500 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-xs">ROCHELLE G. BINONGCAL</p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Admin. Assistant I</p>
                    </div>
                  </div>

                  <div className="p-2 rounded-lg border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 flex items-center gap-2.5">
                    <img
                      src="/assets/team/jan_yuri_reyes.png"
                      alt="Jan Yuri C. Reyes"
                      className="w-10 h-12 object-cover rounded shadow-2xs border border-red-500 shrink-0"
                    />
                    <div>
                      <p className="font-bold text-xs">JAN YURI C. REYES</p>
                      <p className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">Admin. Aide IV</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Admin Photo Upload & Details Edit Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl border flex flex-col max-h-[92vh] overflow-hidden ${
            isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            {/* Modal Header */}
            <div className={`p-4 sm:p-5 border-b flex items-center justify-between shrink-0 ${
              isDark ? 'bg-slate-850 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Upload Photo & Member Details</h3>
                  <p className="text-[11px] text-slate-400">{editingMember.sectionGroup}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              {saveSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>{saveSuccess}</span>
                </div>
              )}

              {uploadError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Photo Preview & Upload Controls */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-28 h-36 rounded-xl overflow-hidden shadow-sm relative border border-slate-300 dark:border-slate-700 shrink-0 bg-slate-800 flex items-center justify-center">
                  {previewPhoto ? (
                    <img
                      src={previewPhoto}
                      alt="Preview"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <Camera className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-[10px] block">No Photo</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 flex-1 w-full">
                  <div>
                    <label className="block font-bold mb-1">
                      Choose Photo File from Device
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 file:cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Or Paste Image URL</label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        placeholder="https://... image link"
                        className={`flex-1 px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={handleApplyUrl}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {previewPhoto && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="text-[11px] text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove current photo</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Editable Fields */}
              <div className="space-y-3">
                <div>
                  <label className="block font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase ${
                      isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Designation</label>
                    <input
                      type="text"
                      value={editDesignation}
                      onChange={(e) => setEditDesignation(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Role Description</label>
                    <input
                      type="text"
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Official Email</label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">Card Accent Theme</label>
                    <select
                      value={editBgTheme}
                      onChange={(e) => setEditBgTheme(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'
                      }`}
                    >
                      <option value="red">Red (Executive / Section Head)</option>
                      <option value="yellow">Yellow / Gold (Staff & Units)</option>
                      <option value="blue">Blue</option>
                      <option value="slate">Slate / Neutral</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className={`p-4 border-t flex items-center justify-end gap-2 shrink-0 ${
              isDark ? 'bg-slate-850 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveMember}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
