/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './components/LandingPage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from './components/AuthPages';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { BranchesView } from './components/BranchesView';
import { TransactionsView } from './components/TransactionsView';
import { InventoryView } from './components/InventoryView';
import { EmployeesView } from './components/EmployeesView';
import { AgreementsView } from './components/AgreementsView';
import { FinancialsView } from './components/FinancialsView';
import { ReportsView } from './components/ReportsView';
import { AIAnalystView } from './components/AIAnalystView';
import { SettingsView } from './components/SettingsView';
import { BranchDetailDrawer } from './components/BranchDetailDrawer';
import { CommandPalette } from './components/CommandPalette';
import {
  AddBranchModal,
  NewTransactionModal,
  TransactionDrawer,
  ToastHost,
} from './components/Modals';

function ProtectedAppShell() {
  const { user } = useApp();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return (
    <div className="min-h-screen flex bg-[#FAFAF9] text-[#18181B]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobile={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1380px]">
            <Routes>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardView />} />
              <Route path="branches" element={<BranchesView />} />
              <Route path="sales" element={<TransactionsView />} />
              <Route path="inventory" element={<InventoryView />} />
              <Route path="employees" element={<EmployeesView />} />
              <Route path="agreements" element={<AgreementsView />} />
              <Route path="royalties" element={<FinancialsView />} />
              <Route path="reports" element={<ReportsView />} />
              <Route path="ai-analyst" element={<AIAnalystView />} />
              <Route path="settings" element={<SettingsView />} />
              <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>

      <BranchDetailDrawer />
      <TransactionDrawer />
      <AddBranchModal />
      <NewTransactionModal />
      <CommandPalette />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Protected Private Application */}
          <Route path="/app/*" element={<ProtectedAppShell />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastHost />
      </BrowserRouter>
    </AppProvider>
  );
}
