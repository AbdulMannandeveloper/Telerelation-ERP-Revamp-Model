import React, { useMemo, useState } from 'react';
import { ClientTeam } from './pages/ClientTeam';
import { ClientWorkspace } from './pages/ClientWorkspace';
import { Layout } from './components/Layout';
import { Careers } from './pages/Careers';
import { Dashboard } from './pages/Dashboard';
import { Employees } from './pages/Employees';
import { Finance } from './pages/Finance';
import { LeavesManage } from './pages/LeavesManage';
import { LeavesMe } from './pages/LeavesMe';
import { Login } from './pages/Login';
import { ManagerTeam } from './pages/ManagerTeam';
import { MyContract } from './pages/MyContract';
import { EmployeeUtilization } from './pages/EmployeeUtilization';
import { Policies } from './pages/Policies';
import { PerformanceDevelopment } from './pages/PerformanceDevelopment';
import { Profile } from './pages/Profile';
import { EmploymentContracts } from './pages/EmploymentContracts';
import { Page, UserRole } from './types';

const roleToUserId: Record<UserRole, number> = {
  [UserRole.EMPLOYEE]: 101,
  [UserRole.MANAGER]: 102,
  [UserRole.HR]: 900,
  [UserRole.ADMIN]: 900,
  [UserRole.CLIENT]: 1201,
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.DASHBOARD);

  const userId = useMemo(() => (userRole ? roleToUserId[userRole] : 101), [userRole]);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    setIsLoggedIn(true);
    setCurrentPage(Page.DASHBOARD);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole(null);
    setCurrentPage(Page.DASHBOARD);
  };

  const renderPage = () => {
    switch (currentPage) {
      case Page.CLIENT_WORKSPACE:
        return <ClientWorkspace userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.PROFILE:
        return <Profile userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.CONTRACT:
        return <MyContract userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.EMPLOYMENT_CONTRACTS:
        return <EmploymentContracts userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.POLICIES:
        return <Policies userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.UTILIZATION:
        return <EmployeeUtilization userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.LEAVES_ME:
        return <LeavesMe userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.LEAVES_WORK:
        return <LeavesManage userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.MANAGER_TEAM:
        return <ManagerTeam userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.CLIENT_TEAM:
        return <ClientTeam userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.PERFORMANCE:
        return <PerformanceDevelopment userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.FINANCE:
        return <Finance userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.CAREERS:
        return <Careers userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.PEOPLE:
        if (userRole === UserRole.CLIENT) {
          return <ClientTeam userRole={userRole} userId={userId} />;
        }
        return <Employees userRole={userRole || UserRole.EMPLOYEE} userId={userId} />;
      case Page.DASHBOARD:
      default:
        return <Dashboard userRole={userRole || undefined} userId={userId} />;
    }
  };

  if (!isLoggedIn || !userRole) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage} userRole={userRole} onLogout={handleLogout}>
      {renderPage()}
    </Layout>
  );
};

export default App;
