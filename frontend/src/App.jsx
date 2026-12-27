
import { useState, useEffect } from "react";

import API_BASE_URL, {
  authenticatedFetch,
  getCurrentUser,
  clearAuthSession,
} from "./services/api";

import "./App.css";

import Complaints from "./pages/Complaints";
import ComplaintList from "./pages/ComplaintList";
import EvidenceAnalysis from "./pages/EvidenceAnalysis";
import AIInvestigation from "./pages/AIInvestigation";
import Reports from "./pages/Reports";
import AdminMonitoring from "./pages/AdminMonitoring";
import InvestigationHistory from "./pages/InvestigationHistory";
import Login from "./pages/Login";

import { useLanguage } from "./translations/LanguageContext";

function App() {
  const { t } = useLanguage();

  const [activePage, setActivePage] = useState("Dashboard");
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const [complaints, setComplaints] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [history, setHistory] = useState([]);

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const handleLogin = (user) => {
    setCurrentUser(user);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    clearAuthSession();
    setCurrentUser(null);
    setActivePage("Dashboard");
  };

  // Load dashboard information
  useEffect(() => {
    if (!currentUser) {
      setDashboardLoading(false);
      return;
    }

    setDashboardLoading(true);

    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const [
          complaintsResponse,
          evidenceResponse,
          historyResponse,
        ] = await Promise.all([
          authenticatedFetch(`${API_BASE_URL}/api/complaints`),
          authenticatedFetch(`${API_BASE_URL}/api/evidence`),
          authenticatedFetch(`${API_BASE_URL}/api/ai/history`),
        ]);

        if (
          !complaintsResponse.ok ||
          !evidenceResponse.ok ||
          !historyResponse.ok
        ) {
          throw new Error("Unable to load dashboard information.");
        }

        const complaintsData = await complaintsResponse.json();
        const evidenceData = await evidenceResponse.json();
        const historyData = await historyResponse.json();

        if (isMounted) {
          setComplaints(complaintsData.complaints || []);
          setEvidence(evidenceData.evidence || []);
          setHistory(historyData.history || []);
          setDashboardError("");
        }
      } catch (error) {
        if (isMounted) {
          setDashboardError(error.message);
        }
      } finally {
        if (isMounted) {
          setDashboardLoading(false);
        }
      }
    };

    loadDashboard();

    const refreshInterval = setInterval(() => {
      loadDashboard();
    }, 10000);

    return () => {
      isMounted = false;
      clearInterval(refreshInterval);
    };
  }, [currentUser]);

  const pendingComplaints = complaints.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

  // Navigation items
  const menuItems = [
    {
      name: "Dashboard",
      label: t("dashboard"),
      icon: "◫",
    },
    {
      name: "Complaints",
      label: t("complaints"),
      icon: "▤",
    },
    {
      name: "Complaint Management",
      label: t("complaintManagement"),
      icon: "▤",
    },
    {
      name: "Evidence Analysis",
      label: t("evidenceAnalysis"),
      icon: "⌕",
    },
    {
      name: "AI Investigation",
      label: t("aiInvestigation"),
      icon: "✧",
    },
    {
      name: "Investigation History",
      label: t("investigationHistory"),
      icon: "◷",
    },
    {
      name: "Reports",
      label: t("reports"),
      icon: "▧",
    },
    ...(currentUser?.role === "admin"
      ? [
          {
            name: "Admin Monitoring",
            label: t("adminMonitoring"),
            icon: "◉",
          },
        ]
      : []),
  ];

  // Format date in English
  const formatDate = (dateValue) => {
    if (!dateValue) {
      return t("dateUnavailable");
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return t("dateUnavailable");
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Show Login page when the user is not authenticated
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⌘</div>

          <div>
            <h2>CyberAssist</h2>
            <span>{t("systemName")}</span>
          </div>
        </div>

        <div className="menu-label">{t("mainMenu")}</div>

        <nav className="navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-status">
            <span className="status-dot"></span>
            {t("systemOperational")}
          </div>

          <div className="profile">
            <div className="avatar">
              {currentUser?.full_name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div>
              <strong>{currentUser?.full_name || "User"}</strong>
              <span>
                {currentUser?.role?.toUpperCase() || "INVESTIGATOR"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Navigation */}
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              {t("workspace")} /
            </span>

            <strong>
              {menuItems.find((item) => item.name === activePage)?.label ||
                activePage}
            </strong>
          </div>

          <div className="topbar-right">
            <span className="online-indicator"></span>
            <span>{t("systemOnline")}</span>

            <div className="top-avatar">ST</div>

            <button
              onClick={handleLogout}
              style={{
                padding: "9px 16px",
                borderRadius: "6px",
                border: "1px solid #dc2626",
                background: "transparent",
                color: "#dc2626",
                cursor: "pointer",
                marginLeft: "12px",
              }}
            >
              {t("logout")}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <section className="page-content">
          {activePage === "Dashboard" ? (
            <>
              {/* Welcome Section */}
              <div className="welcome-section">
                <div>
                  <span className="eyebrow">
                    {t("cybersecurityPlatform")}
                  </span>

                  <h1>{t("dashboard")}</h1>

                  <p>{t("welcomeMessage")}</p>
                </div>

                <div className="date-card">
                  <span>{t("projectStatus")}</span>
                  <strong>{t("developmentPhase")}</strong>
                </div>
              </div>

              {dashboardError && (
                <div className="panel">
                  <p style={{ color: "#dc2626", padding: "12px" }}>
                    {dashboardError}
                  </p>
                </div>
              )}

              {/* Statistics */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>{t("totalComplaints")}</span>
                    <span className="stat-icon blue">▤</span>
                  </div>

                  <h2>
                    {dashboardLoading ? "--" : complaints.length}
                  </h2>

                  <small>{t("registeredComplaints")}</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{t("evidenceRecords")}</span>
                    <span className="stat-icon purple">⌕</span>
                  </div>

                  <h2>
                    {dashboardLoading ? "--" : evidence.length}
                  </h2>

                  <small>{t("submittedEvidence")}</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{t("aiInvestigations")}</span>
                    <span className="stat-icon red">✧</span>
                  </div>

                  <h2>
                    {dashboardLoading ? "--" : history.length}
                  </h2>

                  <small>{t("investigationSessions")}</small>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>{t("pendingComplaints")}</span>
                    <span className="stat-icon green">◷</span>
                  </div>

                  <h2>
                    {dashboardLoading ? "--" : pendingComplaints}
                  </h2>

                  <small>{t("awaitingReview")}</small>
                </div>
              </div>

              {/* Dashboard Panels */}
              <div className="content-grid">
                <div className="panel activity-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>{t("investigationOverview")}</h3>
                      <p>{t("recentActivities")}</p>
                    </div>

                    <span className="live-badge">
                      ● {t("live")}
                    </span>
                  </div>

                  {dashboardLoading ? (
                    <div className="empty-state">
                      <h3>{t("loadingRecords")}</h3>
                    </div>
                  ) : history.length > 0 ? (
                    <div style={{ padding: "16px" }}>
                      {history.slice(0, 4).map((item) => (
                        <div
                          key={item.id}
                          style={{
                            padding: "14px",
                            marginBottom: "12px",
                            borderRadius: "10px",
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          <strong>{item.evidence_number}</strong>

                          <p style={{ margin: "8px 0" }}>
                            {item.question}
                          </p>

                          <small style={{ opacity: 0.7 }}>
                            {formatDate(item.created_at)}
                          </small>
                        </div>
                      ))}

                      <button
                        className="primary-button"
                        onClick={() =>
                          setActivePage("Investigation History")
                        }
                      >
                        {t("viewAllInvestigations")} →
                      </button>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">⌕</div>

                      <h3>{t("noRecords")}</h3>

                      <p>{t("startInvestigation")}</p>

                      <button
                        className="primary-button"
                        onClick={() =>
                          setActivePage("Evidence Analysis")
                        }
                      >
                        {t("analyseEvidence")}
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="panel quick-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>{t("quickActions")}</h3>
                      <p>{t("startActivity")}</p>
                    </div>
                  </div>

                  <button
                    className="quick-action"
                    onClick={() => setActivePage("Complaints")}
                  >
                    <span className="action-icon blue">＋</span>

                    <span>
                      <strong>{t("registerComplaint")}</strong>
                      <small>{t("submitCase")}</small>
                    </span>

                    <span className="arrow">›</span>
                  </button>

                  <button
                    className="quick-action"
                    onClick={() =>
                      setActivePage("Complaint Management")
                    }
                  >
                    <span className="action-icon green">▤</span>

                    <span>
                      <strong>{t("viewComplaints")}</strong>
                      <small>{t("manageCases")}</small>
                    </span>

                    <span className="arrow">›</span>
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => setActivePage("Evidence Analysis")}
                  >
                    <span className="action-icon purple">⌕</span>

                    <span>
                      <strong>{t("analyseEvidence")}</strong>
                      <small>{t("reviewEvidence")}</small>
                    </span>

                    <span className="arrow">›</span>
                  </button>

                  <button
                    className="quick-action"
                    onClick={() => setActivePage("AI Investigation")}
                  >
                    <span className="action-icon green">✧</span>

                    <span>
                      <strong>{t("aiAssistant")}</strong>
                      <small>{t("getAssistance")}</small>
                    </span>

                    <span className="arrow">›</span>
                  </button>
                </div>
              </div>

              {/* AI Information Section */}
              <div className="bottom-panel">
                <div>
                  <span className="eyebrow">
                    {t("generativeAI")}
                  </span>

                  <h2>{t("intelligentAssistance")}</h2>

                  <p>{t("aiDescription")}</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setActivePage("AI Investigation")}
                >
                  {t("openAIAssistant")} →
                </button>
              </div>
            </>
          ) : activePage === "Complaints" ? (
            <Complaints />
          ) : activePage === "Complaint Management" ? (
            <ComplaintList />
          ) : activePage === "Evidence Analysis" ? (
            <EvidenceAnalysis />
          ) : activePage === "AI Investigation" ? (
            <AIInvestigation />
          ) : activePage === "Investigation History" ? (
            <InvestigationHistory />
          ) : activePage === "Reports" ? (
            <Reports />
          ) : activePage === "Admin Monitoring" ? (
            <AdminMonitoring />
          ) : (
            <>
              <div className="welcome-section">
                <div>
                  <span className="eyebrow">
                    {t("cybersecurityPlatform")}
                  </span>

                  <h1>{activePage}</h1>

                  <p>{t("manageActivities")}</p>
                </div>
              </div>

              <div className="panel placeholder-panel">
                <div className="empty-icon">✧</div>

                <h2>{activePage}</h2>

                <p>{t("modulePreparing")}</p>

                <button
                  className="secondary-button"
                  onClick={() => setActivePage("Dashboard")}
                >
                  {t("backToDashboard")}
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
