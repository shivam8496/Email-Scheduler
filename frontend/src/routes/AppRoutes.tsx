import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Scheduled from "../pages/Scheduled";
import Sent from "../pages/Sent";
import Compose from "../pages/Compose";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />}>
          <Route path="scheduled" element={<Scheduled />} />
          <Route path="sent" element={<Sent />} />
          <Route path="compose" element={<Compose />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
