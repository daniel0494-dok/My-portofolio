import { useState } from "react";
import { useNavigate } from "react-router-dom";

const USERS_API_URL =
  "https://6b0baa354c1437f1e5144458.mockapi.io/api/v1/users";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(USERS_API_URL);
      if (!response.ok)
        throw new Error("Gagal terhubung ke server autentikasi");

      const users = await response.json();
      const matchedUser = users.find(
        (u) => u.username === username && u.password === password,
      );
      if (matchedUser) {
        localStorage.setItem("rk_admin_auth", "true");
        localStorage.setItem("rk_admin_user", JSON.stringify(matchedUser));
        navigate("/admin", { replace: true });
      } else {
        setError("USERNAME ATAU PASSWORD SALAH!");
      }
    } catch (err) {
      setError(err.message || "Terjadi kesalahan jaringan saat login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-24 min-h-[70vh] flex items-center">
      <div className="w-full border border-brand-600 bg-brand-400 p-8">
        <h1 className="font-bold text-xl uppercase tracking-wider mb-6 border-b border-brand-600 pb-3">
          // ADMIN ACCESS LOGIN
        </h1>

        {error && (
          <div className="border border-brand-600 bg-brand-500 p-3 mb-4 font-mono text-xs text-red-700">
            [ ERROR: {error} ]
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs uppercase mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full border border-brand-600 bg-transparent px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••"
              className="w-full border border-brand-600 bg-transparent px-3 py-2 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-900 text-brand-400 py-2.5 text-sm font-bold uppercase tracking-wider hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? "MEMVERIFIKASI..." : "MASUK KE PANEL ADMIN"}
          </button>
        </form>
      </div>
    </section>
  );
}
