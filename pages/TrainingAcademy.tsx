import React, { useEffect, useState } from 'react';
import { BookOpen, Play, Award, CheckCircle2, AlertCircle, BarChart3, Search, X } from 'lucide-react';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { WorkspaceLoading } from '../components/WorkspaceLoading';
import { mockTrainingService, TrainingWorkspace, Course, CourseEnrollment } from '../services/mockTrainingService';
import { UserRole } from '../types';

interface TrainingAcademyProps {
  userRole: UserRole;
  userId: number;
}

type ViewTab = 'courses' | 'enrollments' | 'certifications' | 'training-plans';

export const TrainingAcademy: React.FC<TrainingAcademyProps> = ({ userRole, userId }) => {
  const isAdmin = userRole === UserRole.ADMIN || userRole === UserRole.HR;

  const [workspace, setWorkspace] = useState<TrainingWorkspace | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ViewTab>('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState<CourseEnrollment | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  };

  const loadWorkspace = async () => {
    try {
      const data = await mockTrainingService.getWorkspace(userId, userRole);
      setWorkspace(data);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to load training workspace', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [userId, userRole]);

  const handleEnroll = async (courseId: number) => {
    try {
      await mockTrainingService.enrollCourse(userId, courseId, 'Current User', 'user@company.com');
      pushToast('Enrolled in course successfully', 'success');
      await loadWorkspace();
      setSelectedCourse(null);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to enroll', 'error');
    }
  };

  const handleUpdateProgress = async (enrollmentId: number, progress: number) => {
    try {
      await mockTrainingService.updateProgress(enrollmentId, progress);
      pushToast('Progress updated', 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to update progress', 'error');
    }
  };

  const handleCompleteAssessment = async (enrollmentId: number) => {
    try {
      const score = Math.floor(Math.random() * 30) + 70; // Random score 70-100
      await mockTrainingService.submitAssessment(201, userId, 'Current User', score, 70);
      pushToast(`Assessment completed! Score: ${score}%`, 'success');
      await loadWorkspace();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to submit assessment', 'error');
    }
  };

  if (loading) return <WorkspaceLoading />;

  const filteredCourses = (workspace?.courses || []).filter(
    (c) => c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <ToastStack toasts={toasts} />

      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#f093fb] p-8 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-200">Learning & Development</p>
            <h1 className="mt-2 text-3xl font-bold">Telerelation Academy</h1>
            <p className="mt-2 max-w-lg text-sm text-slate-200">Upskill, learn, and grow your career with our comprehensive courses</p>
          </div>
          <BookOpen size={48} className="opacity-20" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Total Courses</p>
          <p className="text-2xl font-bold mt-1">{workspace?.stats.totalCourses}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Enrolled</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">{workspace?.stats.activeEnrollments}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Completed</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{workspace?.stats.completedCourses}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-100 p-4">
          <p className="text-xs text-slate-500 font-semibold uppercase">Certified</p>
          <p className="text-2xl font-bold text-purple-700 mt-1">{workspace?.stats.certifications}</p>
        </div>
      </div>

      {/* Tabs and Content */}
      <div className="bg-white rounded-lg border border-slate-100 overflow-hidden">
        <div className="flex gap-2 border-b border-slate-200 p-4">
          {(['courses', 'enrollments', 'certifications', 'training-plans'] as ViewTab[]).map((tab) => {
            const labels: Record<ViewTab, string> = {
              'courses': 'Courses',
              'enrollments': 'My Learning',
              'certifications': 'Certificates',
              'training-plans': 'Training Plans',
            };
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                  isActive
                    ? 'border-purple-600 text-purple-700'
                    : 'border-transparent text-slate-600 hover:text-slate-800'
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        <div className="p-4">
          {/* Courses Tab */}
          {activeTab === 'courses' && (
            <div>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 mb-4">
                <Search size={15} className="text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search courses..."
                  className="w-full text-sm outline-none bg-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCourses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className="text-left bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 p-4 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-slate-900 flex-1">{course.title}</h3>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                        course.difficulty === 'beginner' ? 'bg-blue-100 text-blue-700' :
                        course.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {course.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-3">{course.description}</p>
                    <div className="flex gap-3 text-xs text-slate-500">
                      <span>⏱️ {course.duration}h</span>
                      <span>📚 {course.modules.length} modules</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Enrollments Tab */}
          {activeTab === 'enrollments' && (
            <div className="space-y-3">
              {(workspace?.enrollments || []).length === 0 ? (
                <p className="text-center text-slate-500 py-8">No active enrollments</p>
              ) : (
                (workspace?.enrollments || []).map((enrollment) => (
                  <div key={enrollment.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">Course {enrollment.courseId}</h4>
                        <p className="text-xs text-slate-600 mt-1">{enrollment.userName}</p>
                      </div>
                      {enrollment.completedAt ? (
                        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-emerald-100 text-emerald-700">Completed</span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700">In Progress</span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Progress</span>
                        <span className="font-semibold">{enrollment.progressPercent}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-purple-600 h-full transition-all"
                          style={{ width: `${enrollment.progressPercent}%` }}
                        />
                      </div>
                      {enrollment.progressPercent === 100 && (
                        <button
                          onClick={() => handleCompleteAssessment(enrollment.id)}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-2 rounded-lg mt-2"
                        >
                          Take Final Assessment
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Certifications Tab */}
          {activeTab === 'certifications' && (
            <div className="space-y-3">
              {(workspace?.certifications || []).length === 0 ? (
                <p className="text-center text-slate-500 py-8">No certifications yet. Complete a course assessment!</p>
              ) : (
                (workspace?.certifications || []).map((cert) => (
                  <div key={cert.id} className="border border-emerald-200 bg-emerald-50 rounded-lg p-4 flex items-start gap-3">
                    <Award size={24} className="text-emerald-700 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">Certificate {cert.certificateId}</h4>
                      <p className="text-xs text-slate-600 mt-1">Awarded {new Date(cert.awardedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Training Plans Tab */}
          {activeTab === 'training-plans' && isAdmin && (
            <div className="space-y-3">
              {(workspace?.rejectionPlans || []).length === 0 ? (
                <p className="text-center text-slate-500 py-8">No training plans assigned</p>
              ) : (
                (workspace?.rejectionPlans || []).map((plan) => (
                  <div key={plan.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-slate-900">{plan.candidateName}</h4>
                        <p className="text-xs text-slate-600 mt-1">{plan.rejectionReason}</p>
                      </div>
                      {plan.completionPercent === 100 ? (
                        <CheckCircle2 size={20} className="text-emerald-700" />
                      ) : (
                        <AlertCircle size={20} className="text-yellow-700" />
                      )}
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-slate-600">{plan.recommendedCourses.length} courses assigned</span>
                        <span className="font-semibold">{plan.completionPercent}% complete</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-full transition-all"
                          style={{ width: `${plan.completionPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold">{selectedCourse.title}</h2>
                <p className="text-sm text-slate-600 mt-1">{selectedCourse.description}</p>
              </div>
              <button onClick={() => setSelectedCourse(null)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Duration</p>
                  <p className="font-semibold">{selectedCourse.duration} hours</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Difficulty</p>
                  <p className="font-semibold capitalize">{selectedCourse.difficulty}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Modules</p>
                  <p className="font-semibold">{selectedCourse.modules.length}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Category</p>
                  <p className="font-semibold">{selectedCourse.category}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Course Modules</p>
                <div className="space-y-2">
                  {selectedCourse.modules.map((module, idx) => (
                    <div key={module.id} className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg">
                      <span className="text-sm font-semibold text-slate-500">{idx + 1}</span>
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{module.title}</p>
                        <p className="text-xs text-slate-600">{module.duration} minutes</p>
                      </div>
                      <Play size={16} className="text-slate-400" />
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleEnroll(selectedCourse.id)}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg mt-4"
              >
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
