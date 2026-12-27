
import { useEffect, useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function Reports() {
  const [evidenceList, setEvidenceList] = useState([]);
  const [selectedEvidence, setSelectedEvidence] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [error, setError] = useState("");

  const loadError = "Unable to load evidence.";
  const selectError = "Please select an evidence record.";
  const reportError = "Unable to retrieve report.";
  const pdfError = "Unable to generate PDF report.";

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN");
  };

  useEffect(() => {
    loadEvidence();
  }, []);

  const loadEvidence = async () => {
    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence`
      );

      if (!response.ok) {
        throw new Error(loadError);
      }

      const data = await response.json();
      setEvidenceList(data.evidence || []);
    } catch (err) {
      setError(loadError);
    }
  };

  const viewReport = async () => {
    if (!selectedEvidence) {
      setError(selectError);
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence/${selectedEvidence}/analysis`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(reportError);
      }

      setAnalysis(data);
    } catch (err) {
      setError(reportError);
    } finally {
      setLoading(false);
    }
  };

  // Download text report
  const downloadReport = () => {
    if (!analysis) return;

    const report = `
CYBER CRIME INVESTIGATION ASSISTANT
DIGITAL EVIDENCE ANALYSIS REPORT

Evidence Number: ${analysis.evidence_number}
Generated On: ${formatDate(new Date())}

CLEANED EVIDENCE:
${analysis.cleaned_text || "Not available"}

EXTRACTED URLs:
${(analysis.extracted_urls || []).join("\n") || "None"}

EXTRACTED EMAIL ADDRESSES:
${(analysis.extracted_emails || []).join("\n") || "None"}

SUSPICIOUS KEYWORDS:
${(analysis.suspicious_keywords || []).join(", ") || "None"}

NOTE:
This report contains preliminary automated analysis. All findings must be independently verified by an investigator.
`;

    const blob = new Blob([report], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${analysis.evidence_number}_report.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Download PDF report
  const downloadPdfReport = async () => {
    if (!selectedEvidence || !analysis) return;

    setPdfLoading(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence/${selectedEvidence}/report/pdf`
      );

      if (!response.ok) {
        throw new Error(pdfError);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${analysis.evidence_number}_report.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

    } catch (err) {
      setError(pdfError);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "25px",
        color: "#e5e7eb",
        fontFamily: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
      }}
    >
      <h2>Investigation Reports</h2>

      <p style={{ color: "#9ca3af" }}>
        Retrieve digital evidence analysis and generate downloadable reports.
      </p>

      <div
        style={{
          background: "#1e293b",
          padding: "22px",
          borderRadius: "12px",
          maxWidth: "850px",
        }}
      >
        <label>Select Evidence Record</label>

        <select
          value={selectedEvidence}
          onChange={(e) => {
            setSelectedEvidence(e.target.value);
            setAnalysis(null);
            setError("");
          }}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "10px 0 20px",
            borderRadius: "6px",
          }}
        >
          <option value="">Choose evidence</option>

          {evidenceList.map((item) => (
            <option key={item.id} value={item.id}>
              {item.evidence_number} - {item.evidence_type}
            </option>
          ))}
        </select>

        <button
          onClick={viewReport}
          disabled={loading}
          style={{
            background: "#2563eb",
            color: "white",
            padding: "12px 22px",
            border: "none",
            borderRadius: "7px",
            cursor: "pointer",
          }}
        >
          {loading ? "Loading..." : "Generate Report"}
        </button>
      </div>

      {error && (
        <p style={{ color: "#f87171", marginTop: "20px" }}>
          {error}
        </p>
      )}

      {analysis && (
        <div
          style={{
            background: "#1e293b",
            padding: "22px",
            borderRadius: "12px",
            marginTop: "25px",
            maxWidth: "850px",
            overflowWrap: "anywhere",
          }}
        >
          <h3>Digital Evidence Analysis Report</h3>

          <p>
            <strong>Evidence Number:</strong>{" "}
            {analysis.evidence_number}
          </p>

          <p>
            <strong>Generated On:</strong>{" "}
            {formatDate(new Date())}
          </p>

          <h4>Cleaned Evidence</h4>
          <p style={{ whiteSpace: "pre-wrap" }}>
            {analysis.cleaned_text || "Not available"}
          </p>

          <h4>Extracted URLs</h4>
          <p>{(analysis.extracted_urls || []).join(", ") || "None"}</p>

          <h4>Extracted Email Addresses</h4>
          <p>{(analysis.extracted_emails || []).join(", ") || "None"}</p>

          <h4>Suspicious Keywords</h4>
          <p>{(analysis.suspicious_keywords || []).join(", ") || "None"}</p>

          <p
            style={{
              color: "#fbbf24",
              marginTop: "20px",
            }}
          >
            Preliminary automated analysis only. Findings must be verified by a qualified investigator.
          </p>

          <button
            onClick={downloadReport}
            style={{
              background: "#059669",
              color: "white",
              padding: "12px 22px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
              marginRight: "10px",
              marginBottom: "10px",
            }}
          >
            Download Report (.txt)
          </button>

          <button
            onClick={downloadPdfReport}
            disabled={pdfLoading}
            style={{
              background: "#2563eb",
              color: "white",
              padding: "12px 22px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
            }}
          >
            {pdfLoading ? "Generating PDF..." : "Download PDF Report"}
          </button>
        </div>
      )}
    </div>
  );
}

export default Reports;
