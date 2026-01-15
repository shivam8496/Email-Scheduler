export default function Header() {
  // Temporary mock user (replace with real Google user later)
  const user = {
    name: "Shivam Singh",
    email: "shivam@example.com",
    avatar:
      "https://ui-avatars.com/api/?name=Shivam+Singh&background=000&color=fff",
  };

  

  return (
    <header className="h-16 border-b bg-white flex items-center justify-between px-6">
      {/* Page Title */}
      <h1 className="text-lg font-semibold">Dashboard</h1>
    </header>
  );
}
