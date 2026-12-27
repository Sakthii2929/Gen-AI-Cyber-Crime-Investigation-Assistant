
import { useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";

function Complaints() {
  const translations = {
    title: "Submit Cyber Crime Complaint",
    subtitle:
      "Provide the details below to register a cybercrime complaint for preliminary investigation.",
    name: "Complainant Name",
    namePlaceholder: "Enter your full name",
    email: "Email Address",
    emailPlaceholder: "Enter your email address",
    type: "Cybercrime Type",
    selectType: "Select cybercrime type",
    phishing: "Phishing",
    financialFraud: "Online Financial Fraud",
    identityTheft: "Identity Theft",
    socialMedia: "Social Media Crime",
    cyberstalking: "Cyberstalking",
    harassment: "Online Harassment",
    malware: "Malware Attack",
    other: "Other",
    description: "Complaint Description",
    descriptionPlaceholder: "Describe what happened...",
    url: "Suspicious URL (Optional)",
    submit: "Submit Complaint",
    submitting: "Submitting...",
    success: "Complaint submitted successfully!",
    complaintNumber: "Your Complaint Number:",
    failure: "Complaint submission failed",
    serverError: "Unable to connect to the backend."
  };

  const t = translations;

  const [formData, setFormData] = useState({
    complainant_name: "",
    email: "",
    cybercrime_type: "",
    complaint_description: "",
    suspicious_url: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [complaintNumber, setComplaintNumber] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setComplaintNumber("");

    try {
      const response = await authenticatedFetch(
        `${API_BASE_URL}/api/complaints`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.failure);
      }

      setMessage(t.success);
      setComplaintNumber(result.complaint.complaint_number);

      setFormData({
        complainant_name: "",
        email: "",
        cybercrime_type: "",
        complaint_description: "",
        suspicious_url: ""
      });

    } catch (error) {
      setMessage(error.message || t.serverError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaints-page">
      <div className="complaints-header">
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </div>

      <form className="complaint-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>{t.name} *</label>
          <input
            type="text"
            name="complainant_name"
            value={formData.complainant_name}
            onChange={handleChange}
            placeholder={t.namePlaceholder}
            required
          />
        </div>

        <div className="form-group">
          <label>{t.email}</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={t.emailPlaceholder}
          />
        </div>

        <div className="form-group">
          <label>{t.type} *</label>
          <select
            name="cybercrime_type"
            value={formData.cybercrime_type}
            onChange={handleChange}
            required
          >
            <option value="">{t.selectType}</option>
            <option value="Phishing">{t.phishing}</option>
            <option value="Online Financial Fraud">{t.financialFraud}</option>
            <option value="Identity Theft">{t.identityTheft}</option>
            <option value="Social Media Crime">{t.socialMedia}</option>
            <option value="Cyberstalking">{t.cyberstalking}</option>
            <option value="Online Harassment">{t.harassment}</option>
            <option value="Malware Attack">{t.malware}</option>
            <option value="Other">{t.other}</option>
          </select>
        </div>

        <div className="form-group">
          <label>{t.description} *</label>
          <textarea
            name="complaint_description"
            value={formData.complaint_description}
            onChange={handleChange}
            placeholder={t.descriptionPlaceholder}
            rows="6"
            required
          />
        </div>

        <div className="form-group">
          <label>{t.url}</label>
          <input
            type="url"
            name="suspicious_url"
            value={formData.suspicious_url}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>

        {message && (
          <div className="complaint-message" role="status">
            {message}

            {complaintNumber && (
              <p>
                {t.complaintNumber} <strong>{complaintNumber}</strong>
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          className="submit-complaint-btn"
          disabled={loading}
        >
          {loading ? t.submitting : t.submit}
        </button>
      </form>
    </div>
  );
}

export default Complaints;
