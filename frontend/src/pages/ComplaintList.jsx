import { useEffect, useState } from "react";
import API_BASE_URL, { authenticatedFetch } from "../services/api";
function ComplaintList() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");

  const fetchComplaints = async () => {
    try {
     const response = await authenticatedFetch(
  `${API_BASE_URL}/api/complaints`
);
      if (!response.ok) {
        throw new Error("Unable to retrieve complaints");
      }

      const data = await response.json();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleStatusChange = async (complaintId, newStatus) => {
    setUpdatingId(complaintId);
    setMessage("");
    setError("");

    try {
     const response = await authenticatedFetch(
      `${API_BASE_URL}/api/complaints/${complaintId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Status update failed");
      }

      setComplaints((previousComplaints) =>
        previousComplaints.map((complaint) =>
          complaint.id === complaintId
            ? { ...complaint, status: result.complaint.status }
            : complaint
        )
      );

      setMessage(
        `Complaint ${result.complaint.complaint_number} updated to ${newStatus}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="complaints-page">
      <div className="complaints-header">
        <h1>Complaint Management</h1>
        <p>
          View and manage all registered cybercrime complaints.
        </p>
      </div>

      <div className="complaint-list-summary">
        <h2>Total Complaints: {complaints.length}</h2>
      </div>

      {message && (
        <div className="complaint-success-message" role="status">
          {message}
        </div>
      )}

      {error && (
        <p className="complaint-error" role="alert">
          {error}
        </p>
      )}

      {loading && <p>Loading complaints...</p>}

      {!loading && !error && complaints.length === 0 && (
        <p>No complaints found.</p>
      )}

      {!loading && complaints.length > 0 && (
        <div className="complaint-table-container">
          <table className="complaint-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Complainant</th>
                <th>Cybercrime Type</th>
                <th>Email</th>
                <th>Status</th>
                <th>Update Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>{complaint.complaint_number}</td>
                  <td>{complaint.complainant_name}</td>
                  <td>{complaint.cybercrime_type}</td>
                  <td>{complaint.email || "N/A"}</td>

                  <td>
                    <span className="complaint-status">
                      {complaint.status}
                    </span>
                  </td>

                  <td>
                    <select
                      className="status-select"
                      value={complaint.status}
                      disabled={updatingId === complaint.id}
                      onChange={(e) =>
                        handleStatusChange(
                          complaint.id,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Investigation">
                        Under Investigation
                      </option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    {updatingId === complaint.id && (
                      <small>Updating...</small>
                    )}
                  </td>

                  <td>
                    {new Date(
                      complaint.created_at
                    ).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ComplaintList;
