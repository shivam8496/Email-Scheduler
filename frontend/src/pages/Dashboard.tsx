import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";


export default function Dashboard() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1">
        
        <Outlet />
      </div>
    </div>
  );
}
