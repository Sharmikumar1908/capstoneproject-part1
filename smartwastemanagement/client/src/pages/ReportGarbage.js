
import { useState } from "react";

function ReportGarbage() {
  const [area, setArea] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [wasteType, setWasteType] = useState("Household");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          area,
          landmark,
          description,
          wasteType
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("Garbage report submitted successfully!");

        setArea("");
        setLandmark("");
        setDescription("");
        setWasteType("Household");
      } else {
        setMessage(data.message || "Report submission failed.");
      }
    } catch (error) {
      setMessage("Server connection failed.");
    }
  };

  return (
    <div>
      <h2>Report Garbage</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter Area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          required
        />
        <br /><br />

        <input
          type="text"
          placeholder="Enter Landmark"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
          required
        />
        <br /><br />

        <textarea
          placeholder="Describe the waste (minimum 10 characters)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          minLength="10"
          required
        />
        <br /><br />

        <label>Waste Type: </label>

        <select
          value={wasteType}
          onChange={(e) => setWasteType(e.target.value)}
        >
          <option value="Household">Household</option>
          <option value="Plastic">Plastic</option>
          <option value="Construction">Construction</option>
          <option value="Other">Other</option>
        </select>
        <br /><br />

        <button type="submit">Submit Report</button>
      </form>

      <p>{message}</p>
    </div>
  );
}

export default ReportGarbage;
