
import { useState, useEffect } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function EvidenceAnalysis() {
  const t = {
    eyebrow: "DIGITAL FORENSIC WORKSPACE",
    title: "Digital Evidence Analysis",
    subtitle: "Submit suspicious URLs, messages, emails and text files for preliminary cybercrime analysis.",
    collection: "Evidence Collection",
    collectionDesc: "Provide digital evidence for investigation.",
    processing: "Evidence Processing",
    processingDesc: "Prepare submitted evidence for analysis.",
    classification: "Cybercrime Classification",
    classificationDesc: "Identify potential suspicious categories.",
    submitTitle: "Submit Digital Evidence",
    submitDesc: "Enter evidence details or upload a supported text file.",
    evidenceType: "Evidence Type",
    description: "Evidence Description / Content",
    descriptionPlaceholder: "Paste the suspicious URL, message or email content here...",
    upload: "Upload Evidence File (Optional)",
    selectFile: "Select Evidence File",
    supported: "Supported formats: TXT, EML, CSV, LOG and PDF",
    selected: "Selected:",
    submit: "Submit Evidence →",
    submitting: "Submitting Evidence...",
    success: "Digital evidence submitted successfully!",
    evidenceNumber: "Evidence Number:",
    required: "Please enter evidence text or select a file.",
    disclaimer: "Note: This module provides preliminary digital evidence analysis. Its results are indicators for review, not proof of a cybercrime. Original evidence should be preserved for formal investigation.",
    history: "Submitted Evidence History",
    historyDesc: "Previously submitted digital evidence records.",
    loadingHistory: "Loading evidence history...",
    noHistory: "No evidence records found.",
    type: "Type:",
    status: "Status:",
    date: "Date:",
    file: "File:",
    viewAnalysis: "View Analysis Results",
    retrieving: "Retrieving analysis results...",
    analysisResults: "Evidence Analysis Results",
    cleanedText: "Cleaned Evidence Text",
    noText: "No text available",
    urls: "Extracted URLs",
    noUrls: "No URLs detected.",
    emails: "Extracted Email Addresses",
    noEmails: "No email addresses detected.",
    keywords: "Suspicious Keywords",
    noKeywords: "No suspicious keywords detected.",
    analysisDate: "Analysis Date:",
    classify: "Classify Cybercrime",
    classifying: "Classifying Evidence...",
    classificationResults: "Cybercrime Classification Results",
    classificationDesc: "Preliminary rule-based assessment of the submitted evidence.",
    category: "Detected Category",
    risk: "Risk Level",
    indicators: "Matched Indicators",
    noIndicators: "No predefined indicators matched.",
    explanation: "Explanation",
    classificationDisclaimer: "Classification is based on predefined text patterns. It is not a confirmed finding of criminal activity. Further investigation is required.",
    suspiciousUrl: "Suspicious URL",
    sms: "SMS / Text Message",
    suspiciousEmail: "Suspicious Email",
    social: "Social Media Message",
    other: "Other Digital Evidence",
    submissionFailed: "Evidence submission failed",
    historyError: "Unable to load evidence history",
    analysisError: "Unable to retrieve analysis results",
    classificationError: "Cybercrime classification failed",
    noClassificationText: "No evidence text available for classification.",
    backendError: "Unable to connect to backend."
  };

  const [evidenceType, setEvidenceType] = useState("Suspicious URL");
  const [evidenceText, setEvidenceText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [evidenceNumber, setEvidenceNumber] = useState("");

  const [evidenceHistory, setEvidenceHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const [classification, setClassification] = useState(null);
  const [classificationLoading, setClassificationLoading] = useState(false);
  const [classificationError, setClassificationError] = useState("");

  useEffect(() => {
    fetchEvidenceHistory();
  }, []);

  const fetchEvidenceHistory = async () => {
    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence`
      );

      if (!response.ok) {
        throw new Error(t.historyError);
      }

      const result = await response.json();
      setEvidenceHistory(result.evidence || []);
    } catch (error) {
      console.error("Evidence History Error:", error);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setSelectedFile(file);
      setMessage("");
      setEvidenceNumber("");
      setClassification(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setEvidenceNumber("");
    setSelectedAnalysis(null);
    setClassification(null);
    setClassificationError("");

    if (!evidenceText.trim() && !selectedFile) {
      setMessage(t.required);
      return;
    }

    const formData = new FormData();

    formData.append("evidence_type", evidenceType);
    formData.append("evidence_text", evidenceText);

    if (selectedFile) {
      formData.append("evidence_file", selectedFile);
    }

    setLoading(true);

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.submissionFailed);
      }

      setMessage(t.success);
      setEvidenceNumber(result.evidence.evidence_number);

      await fetchEvidenceHistory();

      setEvidenceText("");
      setSelectedFile(null);

      const fileInput = document.getElementById("evidence-file");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      setMessage(error.message || t.backendError);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAnalysis = async (evidenceId) => {
    setAnalysisLoading(true);
    setAnalysisError("");
    setSelectedAnalysis(null);
    setClassification(null);
    setClassificationError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/evidence/${evidenceId}/analysis`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.analysisError);
      }

      setSelectedAnalysis(result);
    } catch (error) {
      setAnalysisError(error.message);
    } finally {
      setAnalysisLoading(false);
    }
  };

  const handleClassification = async (textToClassify) => {
    if (!textToClassify || !textToClassify.trim()) {
      setClassificationError(t.noClassificationText);
      return;
    }

    setClassificationLoading(true);
    setClassification(null);
    setClassificationError("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/classify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            evidence_text: textToClassify
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.classificationError);
      }

      setClassification(result.classification);
    } catch (error) {
      setClassificationError(error.message);
    } finally {
      setClassificationLoading(false);
    }
  };

  return (
    <div className="evidence-page">

      <div className="evidence-header">
        <span className="eyebrow">{t.eyebrow}</span>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </div>

      <div className="evidence-info-grid">
        <div className="evidence-info-card">
          <span>01</span>
          <h3>{t.collection}</h3>
          <p>{t.collectionDesc}</p>
        </div>

        <div className="evidence-info-card">
          <span>02</span>
          <h3>{t.processing}</h3>
          <p>{t.processingDesc}</p>
        </div>

        <div className="evidence-info-card">
          <span>03</span>
          <h3>{t.classification}</h3>
          <p>{t.classificationDesc}</p>
        </div>
      </div>

      <div className="evidence-form-panel">
        <div className="evidence-form-heading">
          <h2>{t.submitTitle}</h2>
          <p>{t.submitDesc}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="evidence-form-group">
            <label>{t.evidenceType} *</label>

            <select
              value={evidenceType}
              onChange={(e) => setEvidenceType(e.target.value)}
            >
              <option value="Suspicious URL">{t.suspiciousUrl}</option>
              <option value="SMS / Text Message">{t.sms}</option>
              <option value="Suspicious Email">{t.suspiciousEmail}</option>
              <option value="Social Media Message">{t.social}</option>
              <option value="Other Digital Evidence">{t.other}</option>
            </select>
          </div>

          <div className="evidence-form-group">
            <label>{t.description}</label>

            <textarea
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder={t.descriptionPlaceholder}
              rows="6"
            />
          </div>

          <div className="evidence-form-group">
            <label>{t.upload}</label>

            <div className="evidence-upload-box">
              <span className="upload-icon">⇧</span>
              <h3>{t.selectFile}</h3>
              <p>{t.supported}</p>

              <input
                id="evidence-file"
                type="file"
                accept=".txt,.eml,.csv,.log,.pdf"
                onChange={handleFileChange}
              />

              {selectedFile && (
                <p className="selected-file">
                  {t.selected} {selectedFile.name}
                </p>
              )}
            </div>
          </div>

          {message && (
            <div className="evidence-message" role="status">
              {message}

              {evidenceNumber && (
                <p>
                  {t.evidenceNumber} <strong>{evidenceNumber}</strong>
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="evidence-submit-btn"
            disabled={loading}
          >
            {loading ? t.submitting : t.submit}
          </button>
        </form>
      </div>

      <p className="evidence-disclaimer">{t.disclaimer}</p>

      <div className="evidence-history-panel">
        <div className="evidence-form-heading">
          <h2>{t.history}</h2>
          <p>{t.historyDesc}</p>
        </div>

        {historyLoading ? (
          <p>{t.loadingHistory}</p>
        ) : evidenceHistory.length === 0 ? (
          <p>{t.noHistory}</p>
        ) : (
          <div className="evidence-history-list">
            {evidenceHistory.map((item) => (
              <div className="evidence-history-card" key={item.id}>
                <div>
                  <h3>{item.evidence_number}</h3>

                  <p>
                    <strong>{t.type}</strong> {item.evidence_type}
                  </p>

                  <p>
                    <strong>{t.status}</strong> {item.analysis_status}
                  </p>

                  <p>
                    <strong>{t.date}</strong>{" "}
                    {new Date(item.created_at).toLocaleString("en-IN")}
                  </p>

                  {item.original_filename && (
                    <p>
                      <strong>{t.file}</strong> {item.original_filename}
                    </p>
                  )}

                  {item.evidence_text && (
                    <p className="evidence-history-text">
                      {item.evidence_text}
                    </p>
                  )}

                  <button
                    type="button"
                    className="evidence-submit-btn"
                    onClick={() => handleViewAnalysis(item.id)}
                    disabled={analysisLoading || classificationLoading}
                  >
                    {t.viewAnalysis}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {analysisLoading && (
        <div className="evidence-form-panel">
          <p>{t.retrieving}</p>
        </div>
      )}

      {analysisError && (
        <div className="evidence-form-panel">
          <p role="alert">{analysisError}</p>
        </div>
      )}

      {selectedAnalysis && (
        <div className="evidence-form-panel">
          <div className="evidence-form-heading">
            <h2>{t.analysisResults}</h2>
            <p>
              {t.evidenceNumber}{" "}
              <strong>{selectedAnalysis.evidence_number}</strong>
            </p>
          </div>

          <div className="evidence-analysis-result">
            <h3>{t.cleanedText}</h3>
            <p>{selectedAnalysis.cleaned_text || t.noText}</p>

            <h3>{t.urls}</h3>
            {selectedAnalysis.extracted_urls?.length > 0 ? (
              <ul>
                {selectedAnalysis.extracted_urls.map((url, index) => (
                  <li key={index}>{url}</li>
                ))}
              </ul>
            ) : (
              <p>{t.noUrls}</p>
            )}

            <h3>{t.emails}</h3>
            {selectedAnalysis.extracted_emails?.length > 0 ? (
              <ul>
                {selectedAnalysis.extracted_emails.map((email, index) => (
                  <li key={index}>{email}</li>
                ))}
              </ul>
            ) : (
              <p>{t.noEmails}</p>
            )}

            <h3>{t.keywords}</h3>
            {selectedAnalysis.suspicious_keywords?.length > 0 ? (
              <ul>
                {selectedAnalysis.suspicious_keywords.map((keyword, index) => (
                  <li key={index}>{keyword}</li>
                ))}
              </ul>
            ) : (
              <p>{t.noKeywords}</p>
            )}

            <p>
              <strong>{t.analysisDate}</strong>{" "}
              {new Date(selectedAnalysis.created_at).toLocaleString("en-IN")}
            </p>

            <button
              type="button"
              className="evidence-submit-btn"
              onClick={() =>
                handleClassification(selectedAnalysis.cleaned_text)
              }
              disabled={classificationLoading}
            >
              {classificationLoading ? t.classifying : t.classify}
            </button>
          </div>
        </div>
      )}

      {classificationError && (
        <div className="evidence-form-panel">
          <p role="alert">{classificationError}</p>
        </div>
      )}

      {classification && (
        <div className="evidence-form-panel">
          <div className="evidence-form-heading">
            <h2>{t.classificationResults}</h2>
            <p>{t.classificationDesc}</p>
          </div>

          <div className="evidence-analysis-result">
            <h3>{t.category}</h3>
            <p>{classification.category}</p>

            <h3>{t.risk}</h3>
            <p>{classification.risk_level}</p>

            <h3>{t.indicators}</h3>
            {classification.matched_indicators?.length > 0 ? (
              <ul>
                {classification.matched_indicators.map((indicator, index) => (
                  <li key={index}>{indicator}</li>
                ))}
              </ul>
            ) : (
              <p>{t.noIndicators}</p>
            )}

            <h3>{t.explanation}</h3>
            <p>{classification.explanation}</p>

            <p className="evidence-disclaimer">
              {t.classificationDisclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default EvidenceAnalysis;
