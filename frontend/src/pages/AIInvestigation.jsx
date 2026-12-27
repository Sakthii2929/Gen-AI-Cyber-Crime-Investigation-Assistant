
import { useEffect, useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function AIInvestigation() {
  const [evidenceList, setEvidenceList] = useState([]);
  const [selectedEvidence, setSelectedEvidence] = useState("");
  const [question, setQuestion] = useState("");
  const [investigation, setInvestigation] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEvidence();
  }, []);

  const fetchEvidence = async () => {
    setFetching(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence`
      );

      if (!response.ok) {
        throw new Error("Unable to load evidence records.");
      }

      const data = await response.json();
      setEvidenceList(data.evidence || []);
    } catch {
      setError("Unable to load evidence records. Please try again.");
    } finally {
      setFetching(false);
    }
  };

  const handleInvestigation = async (event) => {
    event.preventDefault();

    const selectedRecord = evidenceList.find(
      (item) => String(item.id) === selectedEvidence
    );

    if (!selectedRecord || !selectedRecord.evidence_text?.trim()) {
      setError("Please select evidence that contains submitted text.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter your investigation question.");
      return;
    }

    setLoading(true);
    setError("");
    setInvestigation("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/ai/investigate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            evidence_id: selectedRecord.id,
            evidence_text: selectedRecord.evidence_text,
            question: question.trim(),
            language: "en",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error("AI investigation failed.");
      }

      setInvestigation(data.investigation);
    } catch {
      setError("AI investigation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "25px",
        color: "#e5e7eb",
        fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif',
        fontSynthesis: "none",
      }}
    >
      <h2>AI Investigation Assistant</h2>

      <p style={{ color: "#9ca3af" }}>
        Analyse digital evidence and receive AI-generated investigation guidance.
      </p>

      <form
        onSubmit={handleInvestigation}
        style={{
          background: "#1e293b",
          padding: "22px",
          borderRadius: "12px",
          maxWidth: "850px",
        }}
      >
        <label>Select Digital Evidence</label>

        <select
          value={selectedEvidence}
          onChange={(e) => {
            setSelectedEvidence(e.target.value);
            setInvestigation("");
            setError("");
          }}
          disabled={fetching || loading}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "10px 0 20px",
            borderRadius: "6px",
            fontFamily: "inherit",
          }}
        >
          <option value="">
            {fetching ? "Loading evidence..." : "Choose evidence"}
          </option>

          {evidenceList.map((item) => (
            <option key={item.id} value={item.id}>
              {item.evidence_number} - {item.evidence_type}
            </option>
          ))}
        </select>

        <label>Investigation Question</label>

        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Example: Analyse this evidence and suggest investigation steps."
          rows="4"
          disabled={loading}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            margin: "10px 0 20px",
            borderRadius: "6px",
            resize: "vertical",
            boxSizing: "border-box",
            fontFamily: "inherit",
          }}
        />

        <button
          type="submit"
          disabled={loading || fetching}
          style={{
            background: "#2563eb",
            color: "white",
            padding: "12px 22px",
            border: "none",
            borderRadius: "7px",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          {loading ? "Analysing Evidence..." : "Generate Investigation"}
        </button>

        <button
          type="button"
          onClick={fetchEvidence}
          disabled={fetching || loading}
          style={{
            marginLeft: "10px",
            padding: "12px 18px",
            borderRadius: "7px",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Refresh Evidence
        </button>
      </form>

      {error && (
        <p style={{ color: "#f87171", marginTop: "20px" }}>
          {error}
        </p>
      )}

      {investigation && (
        <div
          style={{
            background: "#1e293b",
            padding: "22px",
            borderRadius: "12px",
            marginTop: "25px",
            maxWidth: "850px",
          }}
        >
          <h3>AI Investigation Report</h3>

          <div
            style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              lineHeight: "2",
              color: "#e5e7eb",
              fontSize: "16px",
              fontWeight: 400,
              letterSpacing: "normal",
              textAlign: "left",
            }}
          >
            {investigation}
          </div>

          <p
            style={{
              color: "#fbbf24",
              marginTop: "20px",
            }}
          >
            AI-generated guidance only. Findings must be verified by a qualified investigator.
          </p>
        </div>
      )}
    </div>
  );
}

export default AIInvestigation;
