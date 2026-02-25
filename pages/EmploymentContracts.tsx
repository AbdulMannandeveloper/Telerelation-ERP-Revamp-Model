import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { mockContractService, AllContractsListItem, ContractWorkspaceData } from '../services/mockContractService';
import { ToastMessage, ToastStack, ToastType } from '../components/ToastStack';
import { 
  FileText, 
  Plus, 
  Upload, 
  Eye, 
  AlertTriangle, 
  X, 
  Calendar,
  DollarSign,
  User,
  Briefcase,
} from 'lucide-react';

interface Props {
  userRole: UserRole;
  userId: number;
}

export const EmploymentContracts: React.FC<Props> = ({ userRole }) => {
  const [contracts, setContracts] = useState<AllContractsListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedContract, setSelectedContract] = useState<ContractWorkspaceData | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);

  // Create contract form state
  const [employeeId, setEmployeeId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [designation, setDesignation] = useState('');
  const [contractType, setContractType] = useState<'Permanent' | 'Fixed Term' | 'Contractor'>('Permanent');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [probationMonths, setProbationMonths] = useState('3');
  const [noticeDays, setNoticeDays] = useState('30');
  const [currency, setCurrency] = useState('PKR');
  const [basePay, setBasePay] = useState('');
  const [allowances, setAllowances] = useState('');
  const [clauses, setClauses] = useState<Array<{ title: string; legal_text: string }>>([
    { title: '', legal_text: '' }
  ]);

  // Upload form state
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const addToast = (message: string, type: ToastType = 'success') => {
    const newToast: ToastMessage = { id: Date.now(), message, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => dismissToast(newToast.id), 5000);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      setLoading(true);
      const data = await mockContractService.getAllContracts();
      setContracts(data);
    } catch (error) {
      addToast('Failed to load contracts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEmployeeId('');
    setEmployeeName('');
    setDesignation('');
    setContractType('Permanent');
    setStartDate('');
    setEndDate('');
    setProbationMonths('3');
    setNoticeDays('30');
    setCurrency('PKR');
    setBasePay('');
    setAllowances('');
    setClauses([{ title: '', legal_text: '' }]);
    setShowCreateDialog(true);
  };

  const submitCreateContract = async () => {
    if (!employeeId || !employeeName || !designation || !startDate || !basePay) {
      addToast('Please fill all required fields', 'error');
      return;
    }

    try {
      const validClauses = clauses.filter((c) => c.title && c.legal_text);
      if (validClauses.length === 0) {
        addToast('Please add at least one contract clause', 'error');
        return;
      }

      const result = await mockContractService.createContract(
        Number(employeeId),
        employeeName,
        designation,
        contractType,
        startDate,
        contractType === 'Permanent' ? null : endDate,
        Number(probationMonths),
        Number(noticeDays),
        currency,
        Number(basePay),
        Number(allowances),
        validClauses
      );

      addToast(result.message, 'success');
      setShowCreateDialog(false);
      loadContracts();
    } catch (error) {
      addToast(error instanceof Error ? error.message : 'Failed to create contract', 'error');
    }
  };

  const viewContractDetails = async (employeeId: number) => {
    try {
      const details = await mockContractService.getContractDetails(employeeId);
      if (details) {
        setSelectedContract(details);
        setShowDetailsDialog(true);
      }
    } catch (error) {
      addToast('Failed to load contract details', 'error');
    }
  };

  const openUploadDialog = (employeeId: number) => {
    setSelectedEmployeeId(employeeId);
    setUploadFile(null);
    setShowUploadDialog(true);
  };

  const submitUploadDocument = async () => {
    if (!uploadFile || !selectedEmployeeId) {
      addToast('Please select a file', 'error');
      return;
    }

    try {
      const fileSizeKb = Math.round(uploadFile.size / 1024);
      const result = await mockContractService.uploadSignedContract(
        selectedEmployeeId,
        uploadFile.name,
        fileSizeKb
      );
      addToast(result.message, 'success');
      setShowUploadDialog(false);
      loadContracts();
    } catch (error) {
      addToast(error instanceof Error ? error.message : 'Failed to upload document', 'error');
    }
  };

  const addClause = () => {
    setClauses([...clauses, { title: '', legal_text: '' }]);
  };

  const updateClause = (index: number, field: 'title' | 'legal_text', value: string) => {
    const updated = [...clauses];
    updated[index][field] = value;
    setClauses(updated);
  };

  const removeClause = (index: number) => {
    setClauses(clauses.filter((_, i) => i !== index));
  };

  const getRenewalBadge = (days: number | null) => {
    if (days === null) return null;
    if (days < 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-700">
          <AlertTriangle className="w-3 h-3" />
          Expired
        </span>
      );
    }
    if (days <= 45) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-700">
          <AlertTriangle className="w-3 h-3" />
          Due in {days}d
        </span>
      );
    }
    return null;
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      Active: 'bg-emerald-100 text-emerald-700',
      'Pending Renewal': 'bg-amber-100 text-amber-700',
      Expired: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-700'}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]" />
          <p className="mt-4 text-gray-600">Loading contracts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl p-12 mb-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Employment Contracts</h1>
          </div>
          <p className="text-white/90 text-lg max-w-3xl">
            Generate employment contracts, upload signed copies, and track renewal dates for all employees.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
        <div className="absolute bottom-0 right-32 w-48 h-48 bg-white/10 rounded-full -mb-24" />
      </div>

      {/* Action Bar */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">All Contracts</h2>
          <p className="text-gray-600 mt-1">{contracts.length} employee contracts</p>
        </div>
        <button
          onClick={openCreateDialog}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-5 h-5" />
          Create Contract
        </button>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Employee</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Designation</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Contract Type</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Status</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Start Date</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">End Date</th>
              <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">Renewal</th>
              <th className="text-right px-6 py-4 text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.employee_id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                      {contract.employee_name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-medium text-gray-800">{contract.employee_name}</div>
                      <div className="text-sm text-gray-500">ID: {contract.employee_id}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-700">{contract.designation}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                    {contract.contract_type}
                  </span>
                </td>
                <td className="px-6 py-4">{getStatusBadge(contract.status)}</td>
                <td className="px-6 py-4 text-gray-600">{contract.start_date}</td>
                <td className="px-6 py-4 text-gray-600">{contract.end_date || 'N/A'}</td>
                <td className="px-6 py-4">{getRenewalBadge(contract.renewal_due_days)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => viewContractDetails(contract.employee_id)}
                      className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-600 hover:text-blue-600"
                      title="View Details"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => openUploadDialog(contract.employee_id)}
                      className="p-2 rounded-lg hover:bg-gray-100 transition text-gray-600 hover:text-green-600"
                      title="Upload Signed Contract"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Contract Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-2xl font-bold text-gray-800">Create Employment Contract</h2>
              <button onClick={() => setShowCreateDialog(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <div className="px-8 py-6 space-y-6">
              {/* Employee Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Employee Information
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Employee ID *</label>
                    <input
                      type="number"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 105"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Employee Name *</label>
                    <input
                      type="text"
                      value={employeeName}
                      onChange={(e) => setEmployeeName(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Designation *</label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Job title"
                    />
                  </div>
                </div>
              </div>

              {/* Contract Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Contract Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contract Type *</label>
                    <select
                      value={contractType}
                      onChange={(e) => setContractType(e.target.value as any)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="Permanent">Permanent</option>
                      <option value="Fixed Term">Fixed Term</option>
                      <option value="Contractor">Contractor</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Notice Period (Days) *</label>
                    <input
                      type="number"
                      value={noticeDays}
                      onChange={(e) => setNoticeDays(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Contract Period
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date *</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date (if Fixed Term)</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      disabled={contractType === 'Permanent'}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Probation (Months) *</label>
                    <input
                      type="number"
                      value={probationMonths}
                      onChange={(e) => setProbationMonths(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Compensation */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Compensation
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Currency *</label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="PKR">PKR</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Base Pay *</label>
                    <input
                      type="number"
                      value={basePay}
                      onChange={(e) => setBasePay(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 150000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Allowances</label>
                    <input
                      type="number"
                      value={allowances}
                      onChange={(e) => setAllowances(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 15000"
                    />
                  </div>
                </div>
              </div>

              {/* Contract Clauses */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Contract Clauses
                  </h3>
                  <button
                    onClick={addClause}
                    className="text-sm px-3 py-1.5 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition"
                  >
                    + Add Clause
                  </button>
                </div>
                <div className="space-y-4">
                  {clauses.map((clause, index) => (
                    <div key={index} className="border border-gray-200 rounded-xl p-4 relative">
                      {clauses.length > 1 && (
                        <button
                          onClick={() => removeClause(index)}
                          className="absolute top-3 right-3 p-1 hover:bg-red-50 rounded-lg text-red-600 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                      <div className="space-y-3">
                        <input
                          type="text"
                          value={clause.title}
                          onChange={(e) => updateClause(index, 'title', e.target.value)}
                          placeholder="Clause Title (e.g., Confidentiality)"
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <textarea
                          value={clause.legal_text}
                          onChange={(e) => updateClause(index, 'legal_text', e.target.value)}
                          placeholder="Legal text for this clause..."
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-8 py-6 flex justify-end gap-3 rounded-b-3xl">
              <button
                onClick={() => setShowCreateDialog(false)}
                className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={submitCreateContract}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition"
              >
                Create Contract
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contract Details Dialog */}
      {showDetailsDialog && selectedContract && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between rounded-t-3xl">
              <h2 className="text-2xl font-bold text-gray-800">Contract Details: {selectedContract.employee_name}</h2>
              <button onClick={() => setShowDetailsDialog(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            <div className="px-8 py-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Designation</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.employee_designation}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Contract Type</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.contract_type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Start Date</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.contract_start_date}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">End Date</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.contract_end_date || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Probation Period</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.probation_months} months</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Notice Period</label>
                  <p className="text-lg font-semibold text-gray-800 mt-1">{selectedContract.notice_period_days} days</p>
                </div>
              </div>

              {/* Compensation */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Compensation</h3>
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Monthly Base Pay</label>
                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: selectedContract.compensation_currency,
                      }).format(selectedContract.monthly_base_pay)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Allowances</label>
                    <p className="text-2xl font-bold text-gray-800 mt-1">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: selectedContract.compensation_currency,
                      }).format(selectedContract.allowances)}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Total Monthly</label>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: selectedContract.compensation_currency,
                      }).format(selectedContract.monthly_base_pay + selectedContract.allowances)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clauses */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Contract Clauses</h3>
                <div className="space-y-3">
                  {selectedContract.clauses.map((clause) => (
                    <div key={clause.id} className="border border-gray-200 rounded-xl p-4">
                      <h4 className="font-semibold text-gray-800 mb-2">{clause.title}</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{clause.legal_text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Uploaded Documents</h3>
                {selectedContract.documents.length > 0 ? (
                  <div className="space-y-2">
                    {selectedContract.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="w-8 h-8 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-800">{doc.name}</p>
                            <p className="text-sm text-gray-500">
                              {doc.size_kb} KB • Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Dialog */}
      {showUploadDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full">
            <div className="px-8 py-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Upload Signed Contract</h2>
                <button onClick={() => setShowUploadDialog(false)} className="p-2 hover:bg-gray-100 rounded-xl transition">
                  <X className="w-6 h-6 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="px-8 py-6">
              <label className="block">
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-500 transition cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-700 font-medium mb-2">Click to upload or drag and drop</p>
                  <p className="text-sm text-gray-500">PDF files only (Max 10MB)</p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </div>
              </label>
              {uploadFile && (
                <div className="mt-4 flex items-center gap-3 bg-blue-50 rounded-xl p-4">
                  <FileText className="w-8 h-8 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{uploadFile.name}</p>
                    <p className="text-sm text-gray-500">{Math.round(uploadFile.size / 1024)} KB</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-8 py-6 bg-gray-50 rounded-b-3xl flex justify-end gap-3">
              <button
                onClick={() => setShowUploadDialog(false)}
                className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={submitUploadDocument}
                disabled={!uploadFile}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Upload Document
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
};
