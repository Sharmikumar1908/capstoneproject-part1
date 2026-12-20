
import { useEffect, useState } from "react";

function MyReports() {
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState("");

  const fetchReports = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/reports", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setReports(Array.isArray(data) ? data : data.reports || []);
      } else {
        setMessage(data.message || "Unable to load reports.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const deleteReport = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:5000/api/reports/${id}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Report deleted successfully.");
        fetchReports();
      } else {
        setMessage(data.message || "Unable to delete report.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  return (
    <div>
      <h2>My Reports</h2>

      <p>{message}</p>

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
            <p>Date: {new Date(report.date).toLocaleDateString()}</p>

            {report.status === "Reported" && (
              <button onClick={() => deleteReport(report._id)}>
                Delete
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default MyReports;
