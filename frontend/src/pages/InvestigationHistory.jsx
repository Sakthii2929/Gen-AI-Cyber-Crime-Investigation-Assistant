
import { useEffect, useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function InvestigationHistory() {
  const [history, setHistory] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/ai/history`
      );

      if (!response.ok) {
        throw new Error("Unable to retrieve investigation history.");
      }

      const data = await response.json();
      setHistory(data.history || []);
    } catch (err) {
      setError(
        err.message || "Unable to retrieve investigation history."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN");
  };

  const cellStyle = {
    padding: "16px 12px",
    borderBottom: "1px solid #334155",
    verticalAlign: "middle",
    textAlign: "left",
    overflowWrap: "anywhere",
  };

  const headerStyle = {
    padding: "16px 12px",
    color: "#cbd5e1",
    borderBottom: "1px solid #475569",
    textAlign: "left",
    verticalAlign: "middle",
    fontSize: "13px",
    fontWeight: "600",
  };

  return (
    <div style={{ padding: "25px", color: "#e5e7eb" }}>
      <h2>Investigation History</h2>

      <p style={{ color: "#9ca3af", marginBottom: "22px" }}>
        View previously generated AI investigation reports.
      </p>

      <button
        onClick={loadHistory}
        disabled={loading}
        style={{
          background: "#2563eb",
          color: "white",
          padding: "10px 18px",
          border: "none",
          borderRadius: "7px",
          cursor: loading ? "not-allowed" : "pointer",
          marginBottom: "20px",
        }}
      >
        {loading ? "Refreshing..." : "Refresh History"}
      </button>

      {loading && <p>Loading investigation records...</p>}

      {error && (
        <p style={{ color: "#f87171" }}>{error}</p>
      )}

      {!loading && !error && history.length === 0 && (
        <p>No investigation history available.</p>
      )}

      {!loading && !error && history.length > 0 && (
        <div
          style={{
            background: "#1e293b",
            padding: "20px",
            borderRadius: "12px",
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              minWidth: "750px",
              tableLayout: "fixed",
              borderCollapse: "collapse",
            }}
          >
            <colgroup>
              <col style={{ width: "7%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "40%" }} />
              <col style={{ width: "22%" }} />
              <col style={{ width: "14%" }} />
            </colgroup>

            <thead>
              <tr>
                <th style={headerStyle}>ID</th>
                <th style={headerStyle}>Evidence Number</th>
                <th style={headerStyle}>Investigator Question</th>
                <th style={headerStyle}>Date</th>
                <th style={headerStyle}>Action</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>{item.id}</td>

                  <td style={cellStyle}>
                    {item.evidence_number}
                  </td>

                  <td style={cellStyle}>
                    <div
                      style={{
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: 3,
                        overflow: "hidden",
                        lineHeight: "1.6",
                      }}
                    >
                      {item.question}
                    </div>
                  </td>

                  <td
                    style={{
                      ...cellStyle,
                      fontSize: "13px",
                      whiteSpace: "normal",
                    }}
                  >
                    {formatDate(item.created_at)}
                  </td>

                  <td style={cellStyle}>
                    <button
                      onClick={() => setSelectedRecord(item)}
                      style={{
                        background: "#059669",
                        color: "white",
                        padding: "8px 14px",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedRecord && (
        <div
          style={{
            background: "#1e293b",
            padding: "22px",
            borderRadius: "12px",
            marginTop: "25px",
            maxWidth: "900px",
          }}
        >
          <h3>Investigation Details</h3>

          <p>
            <strong>Investigation ID:</strong>{" "}
            {selectedRecord.id}
          </p>

          <p>
            <strong>Evidence Number:</strong>{" "}
            {selectedRecord.evidence_number}
          </p>

          <p>
            <strong>Investigator Question:</strong>{" "}
            {selectedRecord.question}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {formatDate(selectedRecord.created_at)}
          </p>

          <h4>AI Investigation Response</h4>

          <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.8" }}>
            {selectedRecord.investigation}
          </div>

          <p style={{ color: "#fbbf24", marginTop: "20px" }}>
            AI-generated guidance only. Findings require independent verification.
          </p>

          <button
            onClick={() => setSelectedRecord(null)}
            style={{
              background: "#475569",
              color: "white",
              padding: "10px 18px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
              marginTop: "15px",
            }}
          >
            Close Details
          </button>
        </div>
      )}
    </div>
  );
}

export default InvestigationHistory;
