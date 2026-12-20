
import { useEffect, useState } from "react";

function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [counts, setCounts] = useState({
    reported: 0,
    inProgress: 0,
    collected: 0
  });
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const fetchReports = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/reports", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setReports(data);
      } else {
        setMessage(data.message || "Unable to load reports.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  const fetchCounts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/admin/counts", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setCounts(data);
      } else {
        setMessage(data.message || "Unable to load counts.");
      }
    } catch (error) {
      setMessage("Unable to load report counts.");
    }
  };

  const loadDashboard = () => {
    fetchReports();
    fetchCounts();
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Status updated successfully.");
        loadDashboard();
      } else {
        setMessage(data.message || "Status update failed.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  const deleteReport = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Report deleted successfully.");
        loadDashboard();
      } else {
        setMessage(data.message || "Delete failed.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>

      <p>{message}</p>

      <h3>Report Counts</h3>

      <p>Reported: {counts.reported}</p>
      <p>In Progress: {counts.inProgress}</p>
      <p>Collected: {counts.collected}</p>

      <h3>All Waste Reports</h3>

      {reports.length === 0 ? (
        <p>No reports found.</p>
      ) : (
        reports.map((report) => (
          <div key={report._id}>
            <hr />

            <p>Area: {report.area}</p>
            <p>Landmark: {report.landmark}</p>
            <p>Description: {report.description}</p>
            <p>Waste Type: {report.wasteType}</p>
            <p>Status: {report.status}</p>

            <label>Update Status: </label>

            {report.status === "Reported" && (
              <select
                value="Reported"
                onChange={(e) => updateStatus(report._id, e.target.value)}
              >
                <option value="Reported">Reported</option>
                <option value="In Progress">In Progress</option>
              </select>
            )}

            {report.status === "In Progress" && (
              <select
                value="In Progress"
                onChange={(e) => updateStatus(report._id, e.target.value)}
              >
                <option value="In Progress">In Progress</option>
                <option value="Collected">Collected</option>
              </select>
            )}

            {report.status === "Collected" && (
              <p>Collection Completed</p>
            )}

            <br />

            <button onClick={() => deleteReport(report._id)}>
              Delete Report
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;
