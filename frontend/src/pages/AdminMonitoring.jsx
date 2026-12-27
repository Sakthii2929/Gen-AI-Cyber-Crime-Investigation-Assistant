
import { useEffect, useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function AdminMonitoring() {
  const [complaints, setComplaints] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/admin/monitoring`
      );

      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("Access denied. Admin permission is required.");
        }

        throw new Error("Unable to load admin monitoring data.");
      }

      const data = await response.json();

      setComplaints(data.complaints || []);
      setEvidence(data.evidence || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pendingComplaints = complaints.filter(
    (item) => item.status?.toLowerCase() === "pending"
  ).length;

  const resolvedComplaints = complaints.filter(
    (item) => item.status?.toLowerCase() === "resolved"
  ).length;

  const submittedEvidence = evidence.filter(
    (item) => item.analysis_status?.toLowerCase() === "submitted"
  ).length;

  const statistics = [
    { title: "Total Complaints", value: complaints.length },
    { title: "Total Evidence", value: evidence.length },
    { title: "Pending Complaints", value: pendingComplaints },
    { title: "Resolved Complaints", value: resolvedComplaints },
    { title: "Submitted Evidence", value: submittedEvidence },
  ];

  const complaintCategories = complaints.reduce((result, item) => {
    const category = item.cybercrime_type || "Other";
    result[category] = (result[category] || 0) + 1;
    return result;
  }, {});

  const complaintStatuses = complaints.reduce((result, item) => {
    const status = item.status || "Unknown";
    result[status] = (result[status] || 0) + 1;
    return result;
  }, {});

  const evidenceStatuses = evidence.reduce((result, item) => {
    const status = item.analysis_status || "Unknown";
    result[status] = (result[status] || 0) + 1;
    return result;
  }, {});

  const BarChart = ({ title, data }) => {
    const entries = Object.entries(data);
    const maximum = Math.max(...entries.map((item) => item[1]), 1);

    return (
      <div
        style={{
          background: "#1e293b",
          padding: "24px",
          borderRadius: "12px",
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        <h3
          style={{
            margin: "0 0 25px",
            textAlign: "left",
            fontSize: "17px",
            lineHeight: "1.5",
            minHeight: "48px",
            display: "flex",
            alignItems: "center",
          }}
        >
          {title}
        </h3>

        {entries.length === 0 ? (
          <p style={{ color: "#9ca3af" }}>No data available.</p>
        ) : (
          entries.map(([label, value]) => (
            <div key={label} style={{ marginTop: "18px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "9px",
                  fontSize: "14px",
                }}
              >
                <span style={{ overflowWrap: "anywhere" }}>{label}</span>
                <strong>{value}</strong>
              </div>

              <div
                style={{
                  height: "10px",
                  background: "#334155",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${(value / maximum) * 100}%`,
                    height: "100%",
                    background: "#3b82f6",
                    borderRadius: "10px",
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ padding: "25px", color: "#e5e7eb" }}>
        Loading monitoring data...
      </div>
    );
  }

  const tableHeaderStyle = {
    textAlign: "left",
    padding: "15px 14px",
    color: "#cbd5e1",
    fontSize: "13px",
    fontWeight: "600",
    borderBottom: "1px solid #475569",
    verticalAlign: "middle",
  };

  const tableCellStyle = {
    textAlign: "left",
    padding: "16px 14px",
    borderBottom: "1px solid #334155",
    verticalAlign: "middle",
    fontSize: "14px",
    lineHeight: "1.5",
    overflowWrap: "anywhere",
  };

  return (
    <div
      style={{
        padding: "25px",
        color: "#e5e7eb",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <h2 style={{ margin: "0 0 10px", textAlign: "center" }}>
        Admin Monitoring Dashboard
      </h2>

      <p style={{ color: "#9ca3af", marginBottom: "25px" }}>
        Monitor complaint records and digital evidence submissions.
      </p>

      {error && (
        <p style={{ color: "#f87171", marginBottom: "20px" }}>
          {error}
        </p>
      )}

      {/* Statistics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "18px",
          marginTop: "25px",
        }}
      >
        {statistics.map((item) => (
          <div
            key={item.title}
            style={{
              background: "#1e293b",
              padding: "22px",
              borderRadius: "12px",
              boxSizing: "border-box",
              minWidth: 0,
            }}
          >
            <p
              style={{
                color: "#9ca3af",
                margin: "0 0 12px",
                fontSize: "14px",
                textAlign: "left",
              }}
            >
              {item.title}
            </p>

            <h2
              style={{
                fontSize: "30px",
                margin: 0,
                textAlign: "left",
              }}
            >
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Analytics */}
      <h2
        style={{
          marginTop: "35px",
          marginBottom: "20px",
          textAlign: "left",
        }}
      >
        Data Analytics
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
          width: "100%",
        }}
      >
        <BarChart
          title="Complaint Category Analysis"
          data={complaintCategories}
        />

        <BarChart
          title="Complaint Status Analysis"
          data={complaintStatuses}
        />

        <BarChart
          title="Evidence Submission Analysis"
          data={evidenceStatuses}
        />
      </div>

      {/* Recent Complaints */}
      <div
        style={{
          background: "#1e293b",
          padding: "24px",
          borderRadius: "12px",
          marginTop: "25px",
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        <h3
          style={{
            margin: "0 0 20px",
            textAlign: "left",
          }}
        >
          Recent Complaints
        </h3>

        {complaints.length === 0 ? (
          <p>No complaints available.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: "600px",
                borderCollapse: "collapse",
                tableLayout: "fixed",
              }}
            >
              <colgroup>
                <col style={{ width: "32%" }} />
                <col style={{ width: "38%" }} />
                <col style={{ width: "30%" }} />
              </colgroup>

              <thead>
                <tr>
                  <th style={tableHeaderStyle}>Complaint Number</th>
                  <th style={tableHeaderStyle}>Cybercrime Type</th>
                  <th style={tableHeaderStyle}>Status</th>
                </tr>
              </thead>

              <tbody>
                {complaints.slice(0, 10).map((item) => (
                  <tr key={item.id}>
                    <td style={tableCellStyle}>
                      {item.complaint_number}
                    </td>

                    <td style={tableCellStyle}>
                      {item.cybercrime_type}
                    </td>

                    <td style={tableCellStyle}>
                      {item.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button
          onClick={loadDashboard}
          disabled={loading}
          style={{
            background: "#2563eb",
            color: "white",
            padding: "11px 20px",
            border: "none",
            borderRadius: "7px",
            marginTop: "22px",
            cursor: "pointer",
          }}
        >
          Refresh Dashboard
        </button>
      </div>
    </div>
  );
}

export default AdminMonitoring;
