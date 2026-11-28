import React, { useState, useEffect } from "react";
import { getAdminAllUsers, getAllUsers } from "../services/userService";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { Users as UsersIcon, Shield, Mail, Calendar, Search } from "lucide-react";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      // Try GET /api/users/admin/all first, fallback to /api/users
      let data;
      try {
        data = await getAdminAllUsers();
      } catch (err) {
        data = await getAllUsers();
      }
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load admin user list", err);
      setError("Unable to load user directory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <span className="text-xs font-mono text-indigo-400 font-bold uppercase tracking-widest">
          Admin Control
        </span>
        <h1 className="text-3xl font-extrabold text-slate-100">Registered Users Directory</h1>
        <p className="text-slate-400 text-sm mt-1">
          Inspect registered user profiles and access roles in StageFlow
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="glass-card p-4 rounded-2xl flex items-center space-x-3 max-w-md">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search users by name, email, or role..."
          className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
        />
      </div>

      {/* Users Table */}
      {loading ? (
        <Loader message="Loading user directory..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchUsers} />
      ) : filteredUsers.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden border-slate-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs font-mono uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Full Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredUsers.map((usr) => (
                  <tr key={usr.id || usr.userId} className="hover:bg-slate-900/40 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">#{usr.id || usr.userId}</td>
                    <td className="px-6 py-4 font-semibold text-slate-100 flex items-center space-x-2">
                      <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-bold">
                        {usr.name ? usr.name.charAt(0).toUpperCase() : "U"}
                      </div>
                      <span>{usr.name || "User"}</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-300 font-mono">{usr.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          usr.role?.replace(/^ROLE_/, "") === "ADMIN"
                            ? "bg-purple-500/10 text-purple-400 border-purple-500/30"
                            : "bg-indigo-500/10 text-indigo-400 border-indigo-500/30"
                        }`}
                      >
                        {usr.role ? usr.role.replace(/^ROLE_/, "") : "USER"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {usr.createdAt ? new Date(usr.createdAt).toLocaleDateString() : "Registered"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl max-w-md mx-auto space-y-3">
          <UsersIcon className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No Users Found</h3>
          <p className="text-slate-400 text-xs">No registered users match your search query.</p>
        </div>
      )}
    </div>
  );
};

export default Users;
