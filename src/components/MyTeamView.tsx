import React, { useState, useEffect } from 'react';
import { AppUser } from '../lib/authStore.ts';
import {
  TeamMember,
  getStoredTeamMembers,
  subscribeToTeamMembers,
  updateTeamMemberDetails,
} from '../lib/teamStore.ts';
import {
  Users,
  Mail,
  Upload,
  Camera,
  Trash2,
  Check,
  X,
  Lock,
  Shield,
  AlertCircle,
  Network,
  User,
} from 'lucide-react';

interface MyTeamViewProps {
  currentUser: AppUser | null;
  onOpenLogin: () => void;
  theme?: 'light' | 'dark';
}

function compressImageToDataUrl(file: File, maxDimension = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const MyTeamView: React.FC<MyTeamViewProps> = ({
  currentUser,
  onOpenLogin,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const isAdmin = currentUser?.role === 'admin';

  const [members, setMembers] = useState<TeamMember[]>(getStoredTeamMembers);
  const [viewMode, setViewMode] = useState<'orgchart' | 'cards'>('orgchart');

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
  const [editBgTheme, setEditBgTheme] = useState<'red' | 'yellow' | 'blue' | 'slate'>('blue');

  useEffect(() => {
    const unsub = subscribeToTeamMembers((fresh) => {
      setMembers(fresh);
    });
    return () => unsub();
  }, []);

  const openAdminModal = (member: TeamMember) => {
    if (!isAdmin) return;
    setEditingMember(member);
    setPreviewPhoto(member.photoUrl || '');
    setInputUrl(member.photoUrl && !member.photoUrl.startsWith('data:') ? member.photoUrl : '');
    setEditName(member.name);
    setEditDesignation(member.designation);
    setEditRole(member.roleDescription || '');
    setEditEmail(member.email);
    setEditBgTheme(member.bgTheme);
    setUploadError('');
    setSaveSuccess('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setUploadError('Please select a valid image file (PNG, JPG, WEBP).');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setUploadError('Image size should be less than 10MB.');
        return;
      }
      setUploadError('');
      try {
        const compressed = await compressImageToDataUrl(file);
        setPreviewPhoto(compressed);
        setInputUrl('');
      } catch {
        setUploadError('Could not process selected image. Please try another file.');
      }
    }
  };

  const handleApplyUrl = () => {
    if (!inputUrl.trim()) return;
    setPreviewPhoto(inputUrl.trim());
    setUploadError('');
  };

  const handleSaveMember = () => {
    if (!editingMember || !isAdmin) return;
    try {
      const updated = updateTeamMemberDetails(editingMember.id, {
        name: editName.trim() || editingMember.name,
        designation: editDesignation.trim() || editingMember.designation,
        roleDescription: editRole.trim(),
        email: editEmail.trim() || editingMember.email,
        bgTheme: editBgTheme,
        photoUrl: previewPhoto || undefined,
      });
      setMembers(updated);
      setSaveSuccess('Team member updated successfully!');
      setTimeout(() => {
        setEditingMember(null);
        setSaveSuccess('');
      }, 900);
    } catch (err) {
      setUploadError((err as Error).message);
    }
  };

  const handleRemovePhoto = () => {
    if (!editingMember || !isAdmin) return;
    setPreviewPhoto('');
    setInputUrl('');
  };

  const findMember = (id: string) => members.find((m) => m.id === id);
  const gopalan = findMember('team-gopalan');
  const ubilas = findMember('team-ubilas');
  const sonson = findMember('team-sonson');
  const beninsig = findMember('team-beninsig');
  const recordsUnitMembers = members.filter((m) => m.sectionGroup === 'RECORDS UNIT');
  const digitizationUnitMembers = members.filter(
    (m) => m.sectionGroup === 'DIGITIZATION AND INFORMATION SYSTEM UNIT'
  );

  // Group members by sectionGroup for Directory view
  const sectionGroups = [
    'OFFICE OF THE REGIONAL DIRECTOR & EXECUTIVE LEADERSHIP',
    'ADMINISTRATIVE DIVISION',
    'RECORDS AND ARCHIVES MANAGEMENT SECTION (RAMS)',
    'RECORDS UNIT',
    'DIGITIZATION AND INFORMATION SYSTEM UNIT',
  ];

  const renderOrgChartCard = (member: TeamMember, highlight = false) => {
    return (
      <div
        key={member.id}
        className={`w-full max-w-[340px] rounded-xl border-2 p-3 shadow-sm transition-all flex items-center gap-3.5 relative ${
          highlight
            ? isDark
              ? 'border-sky-500 bg-slate-900'
              : 'border-[#1d5a96] bg-white shadow-md'
            : isDark
            ? 'border-slate-700 bg-slate-900'
            : 'border-[#25639e] bg-white'
        }`}
      >
        {/* Photo Slot (Blank placeholder until Admin uploads photo) */}
        <div
          className={`w-16 h-20 rounded-lg border overflow-hidden shrink-0 flex flex-col items-center justify-center relative ${
            isDark
              ? 'bg-slate-800 border-slate-700 text-slate-500'
              : 'bg-slate-50 border-slate-300 text-slate-400'
          }`}
        >
          {member.photoUrl ? (
            <img
              src={member.photoUrl}
              alt={member.name}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-1 select-none">
              <User className="w-6 h-6 opacity-50" />
              <span className="text-[8px] font-bold uppercase tracking-tight mt-0.5 leading-none">
                No Photo
              </span>
            </div>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => openAdminModal(member)}
              className="absolute inset-x-0 bottom-0 py-0.5 bg-blue-600/90 hover:bg-blue-700 text-white text-[9px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              title={`Upload photo for ${member.name}`}
            >
              <Camera className="w-2.5 h-2.5" />
              <span>{member.photoUrl ? 'Edit' : 'Upload'}</span>
            </button>
          )}
        </div>

        {/* Name & Position */}
        <div className="flex-1 min-w-0 text-left space-y-0.5">
          <h4
            className={`font-extrabold text-xs sm:text-sm leading-tight uppercase ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            {member.name}
          </h4>
          <p
            className={`text-xs font-semibold ${
              isDark ? 'text-sky-300' : 'text-slate-700'
            }`}
          >
            {member.designation}
          </p>

          {isAdmin && (
            <button
              type="button"
              onClick={() => openAdminModal(member)}
              className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 text-[10px] font-bold hover:bg-sky-100 dark:hover:bg-sky-900/60 transition-colors cursor-pointer"
            >
              <Upload className="w-2.5 h-2.5" />
              <span>{member.photoUrl ? 'Update Photo' : 'Upload Photo'}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div
        className={`p-6 sm:p-8 rounded-2xl border shadow-sm transition-colors ${
          isDark
            ? 'bg-slate-900 border-slate-800'
            : 'bg-gradient-to-r from-blue-50 via-sky-50/60 to-indigo-50 border-sky-100'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-600 text-white shadow-2xs">
                Organizational Chart
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-600 border border-sky-500/20">
                AD-RAMS Leadership & Personnel
              </span>
              <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                DSWD Field Office 1 - San Fernando City, La Union
              </span>
            </div>

            <h1
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Our Team
            </h1>

            <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Official personnel and organizational structure of the Records and Archives Management Section
              (AD-RAMS). Administrators can upload and manage official portrait photos for each team member.
            </p>
          </div>

          {/* Controls: Org Chart View vs Directory List + Admin Indicator */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div
              className={`p-1 rounded-xl border flex items-center gap-1 ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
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
                <span>Organizational Chart</span>
              </button>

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
                <span>Name & Position List</span>
              </button>
            </div>

            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Mode: Upload Photos Active</span>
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

      {/* 2. VIEWS: Organizational Chart or Name & Position Directory */}
      {viewMode === 'orgchart' ? (
        <div
          className={`p-5 sm:p-8 lg:p-10 rounded-2xl border shadow-sm space-y-6 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-col items-center">
            {/* Level 1: Regional Director */}
            {gopalan && renderOrgChartCard(gopalan, true)}
            <div className="w-0.5 h-5 bg-slate-400 dark:bg-slate-600" />

            {/* Level 2: Director III / ARDA */}
            {ubilas && renderOrgChartCard(ubilas)}
            <div className="w-0.5 h-5 bg-slate-400 dark:bg-slate-600" />

            {/* Level 3: SAO / AD */}
            {sonson && renderOrgChartCard(sonson)}
            <div className="w-0.5 h-5 bg-slate-400 dark:bg-slate-600" />

            {/* Level 4: AO V / Head, RAMS */}
            {beninsig && renderOrgChartCard(beninsig, true)}

            {/* Vertical connector to horizontal branch */}
            <div className="w-0.5 h-6 bg-slate-400 dark:bg-slate-600" />
            <div className="hidden lg:block w-1/2 max-w-md h-0.5 bg-slate-400 dark:bg-slate-600" />

            {/* Level 5: Two Units (Records Unit, Digitization and Information System Unit) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full max-w-4xl pt-4 lg:pt-0">
              {/* Branch 1: RECORDS UNIT */}
              <div className="flex flex-col items-center">
                <div className="hidden lg:block w-0.5 h-5 bg-slate-400 dark:bg-slate-600" />
                <div className="w-full max-w-[340px] bg-[#004f8c] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-2.5 px-4 text-center rounded-md shadow-xs">
                  RECORDS UNIT
                </div>
                <div className="w-full flex flex-col items-center space-y-3 pt-3">
                  {recordsUnitMembers.map((member) => (
                    <React.Fragment key={member.id}>
                      <div className="w-0.5 h-3 bg-slate-400 dark:bg-slate-600 -mt-3" />
                      {renderOrgChartCard(member)}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Branch 2: DIGITIZATION AND INFORMATION SYSTEM UNIT */}
              <div className="flex flex-col items-center">
                <div className="hidden lg:block w-0.5 h-5 bg-slate-400 dark:bg-slate-600" />
                <div className="w-full max-w-[340px] bg-[#004f8c] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-2 px-4 text-center rounded-md shadow-xs leading-snug">
                  DIGITIZATION AND INFORMATION SYSTEM UNIT
                </div>
                <div className="w-full flex flex-col items-center space-y-3 pt-3">
                  {digitizationUnitMembers.map((member) => (
                    <React.Fragment key={member.id}>
                      <div className="w-0.5 h-3 bg-slate-400 dark:bg-slate-600 -mt-3" />
                      {renderOrgChartCard(member)}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PERSONNEL DIRECTORY LIST VIEW */
        <div className="space-y-10">
          {sectionGroups.map((groupTitle) => {
            const groupMembers = members.filter((m) => m.sectionGroup === groupTitle);
            if (groupMembers.length === 0) return null;

            return (
              <section key={groupTitle} className="space-y-5">
                <div className="w-full bg-[#173273] text-white py-3.5 px-4 sm:px-6 shadow-md rounded-lg flex items-center justify-center text-center">
                  <h2 className="text-xs sm:text-sm md:text-base font-extrabold tracking-wider uppercase">
                    {groupTitle}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                  {groupMembers.map((member) => (
                    <div
                      key={member.id}
                      className={`rounded-2xl border p-5 shadow-xs transition-all relative flex flex-col sm:flex-row items-center sm:items-start gap-5 ${
                        isDark
                          ? 'bg-slate-900 border-slate-800 text-white'
                          : 'bg-white border-slate-200 text-slate-900'
                      } ${member.isVacant ? 'opacity-85 border-dashed' : ''}`}
                    >
                      {/* Portrait Photo Container (Empty slot until Admin uploads photo) */}
                      <div className="relative shrink-0">
                        <div
                          className={`w-32 h-40 sm:w-36 sm:h-44 rounded-xl overflow-hidden shadow-sm flex flex-col items-center justify-center relative border ${
                            isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-400'
                              : 'bg-slate-100 border-slate-300 text-slate-500'
                          }`}
                        >
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.name}
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center p-3 text-center space-y-1.5 select-none">
                              <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                <User className="w-7 h-7 opacity-60" />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-tight">
                                {member.isVacant ? 'Position Vacant' : 'No Photo Uploaded'}
                              </span>
                            </div>
                          )}

                          {isAdmin && !member.isVacant && (
                            <button
                              type="button"
                              onClick={() => openAdminModal(member)}
                              className="absolute bottom-2 right-2 p-2 rounded-lg bg-black/75 hover:bg-blue-600 text-white shadow-md transition-all cursor-pointer"
                              title="Admin: Upload or change photo"
                            >
                              <Camera className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {member.isVacant && (
                          <span className="absolute -top-2 -left-2 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500 text-slate-950 shadow-xs">
                            Vacant
                          </span>
                        )}
                      </div>

                      {/* Name, Position & Details */}
                      <div className="flex-1 space-y-2 min-w-0 text-center sm:text-left">
                        <div>
                          <h3
                            className={`font-black text-sm sm:text-base leading-snug tracking-tight uppercase ${
                              isDark ? 'text-sky-300' : 'text-[#0f2766]'
                            }`}
                          >
                            {member.name}
                          </h3>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-0.5">
                            {member.designation}
                          </p>
                          {member.roleDescription && (
                            <p className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {member.roleDescription}
                            </p>
                          )}
                        </div>

                        {!member.isVacant && (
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
                        )}

                        <div className="pt-1">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-bold ${
                              isDark
                                ? 'bg-slate-800 text-slate-300 border border-slate-700'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {member.office}
                          </span>
                        </div>

                        {isAdmin && !member.isVacant && (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => openAdminModal(member)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-2xs transition-colors cursor-pointer"
                            >
                              <Upload className="w-3 h-3" />
                              <span>{member.photoUrl ? 'Change Photo / Edit' : 'Upload Photo (Admin)'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 3. Admin Photo Upload & Details Edit Modal */}
      {editingMember && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className={`relative w-full max-w-lg rounded-2xl shadow-2xl border flex flex-col max-h-[92vh] overflow-hidden ${
              isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Modal Header */}
            <div
              className={`p-4 sm:p-5 border-b flex items-center justify-between shrink-0 ${
                isDark ? 'bg-slate-850 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Upload Photo & Member Details</h3>
                  <p className="text-[11px] text-slate-400">{editingMember.name}</p>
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
                <div className="w-28 h-36 rounded-xl overflow-hidden shadow-sm relative border border-slate-300 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {previewPhoto ? (
                    <img src={previewPhoto} alt="Preview" className="w-full h-full object-cover object-top" />
                  ) : (
                    <div className="text-center p-2 text-slate-400">
                      <Camera className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-[10px] block">No Photo</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 flex-1 w-full">
                  <div>
                    <label className="block font-bold mb-1">Choose Photo File from Device</label>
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
                    <label className="block font-bold mb-1">Position / Designation</label>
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
              </div>
            </div>

            {/* Modal Footer */}
            <div
              className={`p-4 border-t flex items-center justify-end gap-2 shrink-0 ${
                isDark ? 'bg-slate-850 border-slate-700' : 'bg-slate-50 border-slate-200'
              }`}
            >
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
