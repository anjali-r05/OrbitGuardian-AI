import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { LandingPage } from './components/landing/LandingPage';
import { AuthModal } from './components/auth/AuthModal';
import { MissionControl } from './components/dashboard/MissionControl';
import { SatelliteIntelligence } from './components/dashboard/SatelliteIntelligence';
import { RiskIntelligence } from './components/dashboard/RiskIntelligence';
import { AutonomousMissionPlanner } from './components/dashboard/AutonomousMissionPlanner';
import { GuardianCopilotPanel } from './components/dashboard/GuardianCopilotPanel';
import { SimulationLab } from './components/dashboard/SimulationLab';
import { ReportsAnalytics } from './components/dashboard/ReportsAnalytics';
import { SettingsView } from './components/dashboard/SettingsView';
import { GlobalSpaceMonitor } from './components/dashboard/GlobalSpaceMonitor';
import { useSpaceTelemetry } from './hooks/useSpaceTelemetry';

function CopilotFullView() {
  const { selectedConjunction, executeManeuver } = useSpaceTelemetry();
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <GuardianCopilotPanel
        conjunction={selectedConjunction}
        onExecuteManeuver={executeManeuver}
      />
    </div>
  );
}

function MainLayout() {
  const { activeRoute, showAuthModal, closeAuthModal, setActiveRoute } = useAuth();
  const { utcTime, conjunctions } = useSpaceTelemetry();
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const criticalCount = conjunctions.filter((c) => c.overallRisk === 'CRITICAL' && c.status !== 'THREAT_MITIGATED').length;

  // Show Landing Page if active route is landing
  if (activeRoute === 'landing') {
    return (
      <>
        <LandingPage />
        {showAuthModal && <AuthModal onClose={closeAuthModal} />}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 flex font-sans select-none overflow-x-hidden">
      {/* COLLAPSIBLE LEFT SIDEBAR ONLY */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* MAIN CONTENT CONTAINER ADJUSTING TO SIDEBAR WIDTH */}
      <div
        className={`flex-1 min-h-screen flex flex-col transition-all duration-300 print:ml-0 print:p-0 ${
          sidebarCollapsed ? 'ml-20' : 'ml-72'
        }`}
      >
        {/* COMPACT HUD HEADER */}
        <Header
          utcTime={utcTime}
          criticalCount={criticalCount}
          onOpenCopilotPrompt={() => setActiveRoute('copilot')}
        />

        {/* ACTIVE VIEW CONTENT AREA */}
        <main className="flex-1 overflow-y-auto">
          {activeRoute === 'mission-control' && <MissionControl />}
          {activeRoute === 'satellite-intelligence' && <SatelliteIntelligence />}
          {activeRoute === 'risk-intelligence' && <RiskIntelligence />}
          {activeRoute === 'mission-response' && <AutonomousMissionPlanner />}
          {activeRoute === 'copilot' && <CopilotFullView />}
          {activeRoute === 'simulation-lab' && <SimulationLab />}
          {activeRoute === 'analytics' && <ReportsAnalytics />}
          {activeRoute === 'global-space-monitor' && <GlobalSpaceMonitor />}
          {(activeRoute === 'settings' || activeRoute === 'about') && <SettingsView />}
        </main>
      </div>

      {/* AUTH MODAL OVERLAY */}
      {showAuthModal && <AuthModal onClose={closeAuthModal} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
