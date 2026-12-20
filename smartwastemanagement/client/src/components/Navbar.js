
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div>
      <h2>Smart Waste Management</h2>

      <Link to="/">Home</Link> {" | "}
      <Link to="/register">Register</Link> {" | "}
      <Link to="/login">Login</Link> {" | "}
      <Link to="/report">Report Garbage</Link> {" | "}
      <Link to="/my-reports">My Reports</Link> {" | "}
      <Link to="/admin">Admin</Link>
    </div>
  );
}

export default Navbar;
