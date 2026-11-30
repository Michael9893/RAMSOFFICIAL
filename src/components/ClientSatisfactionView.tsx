import React, { useState } from 'react';
import {
  AppUser,
  SopFile,
  ClientSatisfactionFeedback,
  deleteSatisfactionFeedback,
  deleteSopFile,
  getGoogleDriveEmbedUrl,
} from '../lib/authStore.ts';
import {
  HeartHandshake,
  Star,
  Upload,
  Eye,
  ExternalLink,
  FileText,
  BarChart3,
  Trash2,
  Lock,
  LifeBuoy,
  Globe,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { AdminFormUploadModal } from './AdminFormUploadModal.tsx';
import { ConfirmDeleteModal } from './ConfirmDeleteModal.tsx';

interface ClientSatisfactionViewProps {
  currentUser: AppUser | null;
  files: SopFile[];
  feedbacks: ClientSatisfactionFeedback[];
  onPreviewDriveLink: (file: SopFile) => void;
  onRefreshData: () => void;
  onOpenLogin: () => void;
  onNavigateToTab?: (tab: 'client-satisfaction' | 'ticketing' | 'rmds') => void;
  theme?: 'light' | 'dark';
}

export const ClientSatisfactionView: React.FC<ClientSatisfactionViewProps> = ({
  currentUser,
  files,
  feedbacks,
  onPreviewDriveLink,
  onRefreshData,
  onNavigateToTab,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const isAdmin = currentUser?.role === 'admin';

  // Active view tab: 'preview' (Official Form preview) | 'responses' (Summary/Admin view)
  const [activeSubTab, setActiveSubTab] = useState<'preview' | 'responses'>('preview');

  // Form files for client-satisfaction
  const csfFiles = files.filter((f) => f.sopId === 'client-satisfaction');
  const primaryDoc = csfFiles[0] || null;

  // Admin upload & delete modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [feedbackToDelete, setFeedbackToDelete] = useState<string | null>(null);
  const [docToDelete, setDocToDelete] = useState<SopFile | null>(null);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);

  const handleDeleteFeedback = async () => {
    if (!feedbackToDelete) return;
    await deleteSatisfactionFeedback(feedbackToDelete);
    setFeedbackToDelete(null);
    onRefreshData();
  };

  const handleDeleteDoc = async () => {
    if (!docToDelete) return;
    await deleteSopFile(docToDelete.id);
    setDocToDelete(null);
    onRefreshData();
  };

  // Calculate Average Satisfaction Score
  const totalFeedbacks = feedbacks.length;
  const overallAvg =
    totalFeedbacks > 0
      ? (
          feedbacks.reduce((acc, f) => acc + (f.ratings?.overall || 5), 0) /
          totalFeedbacks
        ).toFixed(1)
      : '5.0';

  const previewEmbedUrl = primaryDoc ? getGoogleDriveEmbedUrl(primaryDoc.driveUrl || primaryDoc.fileData) : null;

  return (
    <div className="space-y-6">
      {/* Assistance & Feedback Forms Sub-Navigation */}
      <div className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 flex-wrap ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
            Assistance & Forms:
          </span>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-default flex items-center gap-1.5 bg-rose-500 text-white shadow-xs"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-white" />
            <span>Client Satisfaction (CSF)</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToTab?.('ticketing')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark
                ? 'text-slate-300 hover:bg-slate-800'
                : 'text-slate-700 hover:bg-white hover:shadow-2xs'
            }`}
          >
            <LifeBuoy className="w-3.5 h-3.5 text-amber-500" />
            <span>Ticketing Support</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToTab?.('rmds')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              isDark
                ? 'text-slate-300 hover:bg-slate-800'
                : 'text-slate-700 hover:bg-white hover:shadow-2xs'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-blue-500" />
            <span>RMDS</span>
          </button>
        </div>
      </div>

      {/* 1. Header Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl border shadow-sm transition-colors ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-r from-sky-50 via-white to-blue-50 border-sky-100'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/10 text-rose-600 border border-rose-500/20">
                ARTA & Citizen&apos;s Charter Compliant
              </span>
              <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Republic Act No. 11032
              </span>
            </div>
            <h1 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              Client Satisfaction Measurement (CSM / CSF)
            </h1>
            <p className={`text-xs sm:text-sm max-w-3xl leading-relaxed ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}>
              Help us improve our records management and public service. Upload, preview, and submit the official DSWD Client Satisfaction Feedback form for all services availed at the Records and Archives Management Section.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className={`p-4 rounded-xl border flex items-center gap-4 shrink-0 shadow-2xs ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="w-12 h-12 rounded-xl bg-amber-400/20 flex items-center justify-center text-amber-500">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-amber-500">{overallAvg}</span>
                <span className="text-xs text-slate-400">/ 5.0</span>
                <Star className="w-4 h-4 fill-amber-400 text-amber-400 inline" />
              </div>
              <span className={`text-[11px] font-semibold block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Based on {totalFeedbacks} Client Response{totalFeedbacks === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('preview')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'preview'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Official Form & Preview</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('responses')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === 'responses'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-750'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Client Ratings ({feedbacks.length})</span>
            </button>
          </div>

          {/* Admin Upload Action */}
          {isAdmin ? (
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload CSF Form (Google Docs / Link)</span>
            </button>
          ) : (
            <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
              <Lock className="w-3 h-3" />
              <span>Form Uploads Restricted to AD-RAMS Admin</span>
            </span>
          )}
        </div>
      </div>

      {/* 2. Sub-tab Content */}
      {activeSubTab === 'preview' ? (
        /* PREVIEW SUB-TAB: Desktop & Mobile Responsive Preview */
        <div className="space-y-4">
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">
                  {primaryDoc ? primaryDoc.fileName : 'DSWD Official Client Satisfaction Measurement (CSM) Form'}
                </h3>
                <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {primaryDoc
                    ? primaryDoc.isDriveLink
                      ? 'Interactive Google Docs / Drive Document'
                      : 'Admin Uploaded Document'
                    : 'No form uploaded yet — awaiting Administrator upload'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {primaryDoc && (
                <>
                  <button
                    type="button"
                    onClick={() => onPreviewDriveLink(primaryDoc)}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Open Fullscreen Modal</span>
                  </button>

                  <a
                    href={primaryDoc.driveUrl || primaryDoc.fileData}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Open in new window"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setDocToDelete(primaryDoc)}
                      className="p-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      title="Delete uploaded CSF form"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Embedded Google Docs / Form View (Desktop & Mobile Viewport) */}
          <div className={`${
            isPreviewFullscreen
              ? 'fixed inset-0 z-50 w-screen h-screen rounded-none'
              : 'rounded-2xl border shadow-sm'
          } overflow-hidden flex flex-col ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs shrink-0">
              <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-sky-500" />
                <span>Embedded Google Docs Live Preview (Desktop & Mobile Adaptive)</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Scroll to view entire form
                </span>
                <button
                  type="button"
                  onClick={() => setIsPreviewFullscreen((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {isPreviewFullscreen ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      <span>Exit Full Screen</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Full Screen</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className={`${isPreviewFullscreen ? 'flex-1' : 'h-[88vh] min-h-[650px]'} w-full bg-slate-50 dark:bg-slate-950 flex flex-col`}>
              {previewEmbedUrl ? (
                <iframe
                  src={previewEmbedUrl}
                  title="Client Satisfaction Form Preview"
                  className="w-full h-full border-0"
                  allow="fullscreen"
                  sandbox="allow-scripts allow-same-origin allow-popups"
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <FileText className="w-16 h-16 text-slate-400" />
                  <div className="space-y-1">
                    <h4 className="font-bold text-base">No Preview Document Uploaded Yet</h4>
                    <p className={`text-xs max-w-md ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Administrator can click &ldquo;Upload CSF Form&rdquo; above to attach the official Google Docs or Google Form link for immediate interactive preview.
                    </p>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setIsUploadModalOpen(true)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition-colors"
                    >
                      + Upload Google Docs Form Now
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* RESPONSES & ANALYTICS SUB-TAB */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs font-semibold text-slate-400 block mb-1">Total Submissions</span>
              <span className="text-3xl font-black text-sky-600 dark:text-sky-400">{feedbacks.length}</span>
              <span className="text-[11px] text-slate-400 block mt-1">Verified Client Responses</span>
            </div>

            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs font-semibold text-slate-400 block mb-1">Average Satisfaction</span>
              <div className="flex items-center gap-1.5">
                <span className="text-3xl font-black text-amber-500">{overallAvg}</span>
                <span className="text-xs text-slate-400">/ 5.0</span>
              </div>
              <span className="text-[11px] text-emerald-500 font-bold block mt-1">Outstanding Rating</span>
            </div>

            <div className={`p-5 rounded-2xl border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
              <span className="text-xs font-semibold text-slate-400 block mb-1">ARTA Compliance</span>
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">100%</span>
              <span className="text-[11px] text-slate-400 block mt-1">Standard Citizen&apos;s Charter</span>
            </div>
          </div>
        </div>
      )}

      {/* Admin Upload Modal */}
      {isUploadModalOpen && (
        <AdminFormUploadModal
          isOpen={true}
          onClose={() => setIsUploadModalOpen(false)}
          currentUser={currentUser}
          sectionId="client-satisfaction"
          sectionTitle="Client Satisfaction Measurement (CSM/CSF) Form"
          onRefreshData={() => {
            onRefreshData();
            setIsUploadModalOpen(false);
          }}
          theme={theme}
        />
      )}

      {/* Confirm Delete Feedback Modal */}
      {feedbackToDelete && (
        <ConfirmDeleteModal
          isOpen={true}
          itemTitle="Selected Client Feedback"
          onConfirm={handleDeleteFeedback}
          onClose={() => setFeedbackToDelete(null)}
        />
      )}

      {/* Confirm Delete Uploaded Form Modal */}
      {docToDelete && (
        <ConfirmDeleteModal
          isOpen={true}
          itemTitle={docToDelete.fileName}
          onConfirm={handleDeleteDoc}
          onClose={() => setDocToDelete(null)}
        />
      )}
    </div>
  );
};
