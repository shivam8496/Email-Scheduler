import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const user = {
    name: "Shivam Singh",
    email: "shivam@example.com",
    avatar:
      "https://ui-avatars.com/api/?name=Shivam+Singh&background=000&color=fff",
  };


export default function Sidebar() {

    
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();              // 🔹 clears localStorage + state
    navigate("/", { replace: true }); // 🔹 go to login page
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block px-4 py-2 rounded-lg text-sm font-medium ${
      isActive
        ? "bg-black text-white"
        : "text-gray-600 hover:bg-gray-100"
    }`;

  return (    
    <aside className="w-64 border-r bg-white flex flex-col">
        <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      
      {/* User Info */}
        <img
          src={user?.picture}
          alt="avatar"
          className="w-9 h-9 rounded-full"
        />
        <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">{user?.name}</p>
          <p className="text-xs text-gray-500">{user?.email}</p>
        </div>


        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:underline"
        >
          Logout
        </button>
      </div>
    </header>

      {/* Logo / Brand */}
      <div className="px-6 py-4 text-xl font-bold border-b">
        ReachInbox
      </div>
      {/* Compose Button */}
      <div className="p-4 border-t">
      <button
        onClick={() => navigate("/dashboard/Compose")}
        className="w-full bg-black text-white py-2 rounded-lg font-medium"
        >
        + Compose New Email
        </button>

      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        <NavLink to="/dashboard/scheduled" className={linkClass}>
          📅 Scheduled Emails
        </NavLink>

        <NavLink to="/dashboard/sent" className={linkClass}>
          📤 Sent Emails
        </NavLink>
      </nav>

    </aside>
  );
}
