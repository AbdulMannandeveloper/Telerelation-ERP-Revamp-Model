import React, { useEffect, useMemo, useState } from 'react';
import { FileText, Plus, Search, X, CheckCircle2, AlertCircle, Eye } from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { mockContentService, ContentStatus, ContentSubmission, ContentWorkspace } from '../services/mockContentService';
import { UserRole } from '../types';

interface ContentManagerProps {
  userRole: UserRole;
  userId: number;
}

type ViewTab = 'my-content' | 'approval-queue' | 'published';

export const ContentManager: React.FC<ContentManagerProps> = ({ userRole, userId }) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const isHR = userRole === UserRole.HR;
  const canApprove = isAdmin || isHR;

  const [workspace, setWorkspace] = useState<ContentWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ViewTab>('my-content');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContent, setSelectedContent] = useState<ContentSubmission | null>(null);
  const [rejectComments, setRejectComments] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const loadWorkspace = async () => {
    try {
      const data = await mockContentService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load content workspace', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userId, userRole]);

  const getStatusColor = (status: ContentStatus) => {
    const colors: Record<ContentStatus, string> = {
      DRAFT: 'bg-slate-100 text-slate-700',
      SUBMITTED: 'bg-yellow-100 text-yellow-700',
      APPROVED: 'bg-blue-100 text-blue-700',
      PUBLISHED: 'bg-emerald-100 text-emerald-700',
      REJECTED: 'bg-rose-100 text-rose-700',
    };
    return colors[status];
  };

  const handleApprove = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.approveContent(selectedContent.id, userId, 'You');
      pushToast('Content approved successfully', 'success');
      setSelectedContent(null);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to approve', 'error');
    }
  };

  const handleReject = async () => {
    if (!selectedContent || !rejectComments) return;
    try {
      await mockContentService.rejectContent(selectedContent.id, userId, 'You', rejectComments);
      pushToast('Content rejected', 'info');
      setSelectedContent(null);
      setRejectComments('');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to reject', 'error');
    }
  };

  const handlePublish = async () => {
    if (!selectedContent) return;
    try {
      await mockContentService.publishContent(selectedContent.id);
      pushToast('Content published successfully', 'success');
      setSelectedContent(null);
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to publish', 'error');
    }
  };

  if (loading) return <WorkspaceLoading />;

  const tabContents = {
    'my-content': workspace?.submissions || [],
    'approval-queue': workspace?.approvalQueue || [],
    'published': workspace?.publishedContent || [],
  };

  const contents = useMemo(() => {
    const query = searchTerm.toLowerCase();
    return tabContents[activeTab].filter(
      (c) => c.title.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)
    );
  }, [activeTab, searchTerm, tabContents]);

  return (
    <div className="space-y-4">
      <ToastStack toasts={toasts} />

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#1e3c72] via-[#2a5298] to-[#3b6ba6] p-8 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Content & Learning</p>
            <h1 className="mt-2 text-3xl font-bold">Content Manager</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-200">Create, collaborate, and publish impactful content</p>
          </div>
          <FileText size={48} className="opacity-20" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Submissions</p>
          <p className="text-2xl font-bold mt-1">{workspace?.stats.totalSubmissions}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Pending</p>
          <p className="text-2xl font-bold text-yellow-700 mt-1">{workspace?.stats.pendingReview}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Published</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{workspace?.stats.published}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">This Month</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">{workspace?.stats.thisMonthtSubmissions}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-slate-100 p-4">
        <div className="flex gap-2 border-b border-slate-200 mb-4">
          {(['my-content', 'approval-queue', 'published'] as ViewTab[]).map((tab) => {
            const labels: Record<ViewTab, string> = {
              'my-content': 'My Content',
              'approval-queue': 'Review Queue',
              'published': 'Published',
            };
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                  isActive
                    ? 'border-indigo-600 text-indigo-700'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 mb-4">
          <Search size={15} className="text-slate-400" />
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search content..."
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>

        {/* Content List */}
        <div className="space-y-3">
          {contents.length === 0 && (
            <p className="text-center text-slate-500 py-8">No content found</p>
          )}

          {contents.map((content) => (
            <button
              key={content.id}
              onClick={() => setSelectedContent(content)}
              className="w-full text-left bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 p-4 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-900">{content.title}</h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusColor(content.status)}`}>
                      {content.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{content.description}</p>
                  <div className="flex gap-3 text-xs text-slate-600">
                    <span>📝 {content.type}</span>
                    <span>✍️ {content.author.name}</span>
                    {content.submittedAt && <span>📤 {new Date(content.submittedAt).toLocaleDateString()}</span>}
                  </div>
                </div>
                <Eye size={18} className="text-slate-400 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      {selectedContent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold">{selectedContent.title}</h2>
                <span className={`inline-block mt-2 text-xs font-semibold px-2 py-1 rounded-full ${getStatusColor(selectedContent.status)}`}>
                  {selectedContent.status}
                </span>
              </div>
              <button onClick={() => setSelectedContent(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-slate-600 mb-1">Type</p>
                <p className="font-semibold">{selectedContent.type}</p>
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-1">Author</p>
                <p className="font-semibold">{selectedContent.author.name} - {selectedContent.author.department}</p>
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-1">Description</p>
                <p className="text-sm">{selectedContent.description}</p>
              </div>

              <div>
                <p className="text-sm text-slate-600 mb-1">Content Preview</p>
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">{selectedContent.content.substring(0, 300)}...</div>
              </div>

              {selectedContent.reviewComments && (
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-rose-700 mb-1">Rejection Comments</p>
                  <p className="text-sm text-rose-600">{selectedContent.reviewComments}</p>
                </div>
              )}

              {canApprove && selectedContent.status === 'SUBMITTED' && (
                <div className="space-y-3 pt-4 border-t">
                  <textarea
                    value={rejectComments}
                    onChange={(e) => setRejectComments(e.target.value)}
                    placeholder="Comments (if rejecting)..."
                    className="w-full rounded-lg border border-slate-200 p-3 text-sm outline-none"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleApprove}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Approve
                    </button>
                    <button
                      onClick={handleReject}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2"
                    >
                      <AlertCircle size={16} /> Reject
                    </button>
                  </div>
                </div>
              )}

              {canApprove && selectedContent.status === 'APPROVED' && (
                <div className="pt-4 border-t">
                  <button
                    onClick={handlePublish}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg"
                  >
                    Publish
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
