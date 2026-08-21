import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { Users, Search, ShieldCheck, Trash2, CheckCircle2, UserCheck, ShieldAlert } from "lucide-react";

interface UserItem {
  _id: string;
  fullName: string;
  email: string;
  role: "NORMAL" | "COMPANY" | "ADMIN";
  canContribute?: boolean;
  createdAt: string;
}

interface ToggleTarget {
  userId: string;
  name: string;
  currentStatus: boolean;
}

interface DeleteTarget {
  userId: string;
  name: string;
}

export const ManageUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  // Overlay state
  const [toggleTarget, setToggleTarget] = useState<ToggleTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/users/all");
      setUsers(res.data.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: string, newRole: "NORMAL" | "COMPANY" | "ADMIN") => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      setMessage("User role updated successfully!");
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update user role.");
    }
  };

  const confirmToggleContributor = async () => {
    if (!toggleTarget) return;
    const { userId, currentStatus, name } = toggleTarget;
    try {
      await api.put(`/users/${userId}/role`, { canContribute: !currentStatus });
      setMessage(`Contributor privileges ${!currentStatus ? "granted to" : "revoked from"} ${name} successfully!`);
      setToggleTarget(null);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update contributor status.");
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    const { userId, name } = deleteTarget;
    try {
      await api.delete(`/users/${userId}`);
      setMessage(`User ${name} deleted successfully.`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete user.");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      <SectionHeader
        kicker="Admin Governance"
        title="User & Access Control Management"
        description="View registered platform users, assign role privileges, and toggle contributor authoring permissions."
      />

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-[var(--r-lg)] flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-2xs">
        <div className="flex-1 flex items-center gap-2 bg-[var(--cream)] px-3 py-1.5 rounded border border-[var(--border-dk)]">
          <Search className="w-4 h-4 text-[#8a9e8c]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by full name or email..."
            className="flex-1 bg-transparent text-xs text-[var(--ink)] focus:outline-none placeholder:text-[#8a9e8c]"
          />
        </div>
        <div className="shrink-0 flex items-center text-xs font-semibold text-[var(--ink)] px-2">
          Total Users: {users.length}
        </div>
      </div>

      {/* Users Table */}
      <Card className="p-0 overflow-hidden border border-[var(--border-dk)] shadow-2xs">
        {loading ? (
          <div className="p-12 text-center">
            <Spinner size={24} />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#5a6e5c]">
            <Users className="w-8 h-8 text-[#8a9e8c] mx-auto mb-2" />
            <p>No matching users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-dk)] text-[10px] uppercase font-bold tracking-wider text-[#5a6e5c] bg-[var(--cream)]/60">
                  <th className="p-3.5">User Details</th>
                  <th className="p-3.5">System Role</th>
                  <th className="p-3.5">Contributor Status</th>
                  <th className="p-3.5">Joined Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-[var(--cream)]/20 transition-colors">
                    <td className="p-3.5">
                      <p className="font-semibold text-[var(--ink)] text-sm">{u.fullName}</p>
                      <p className="text-[11px] text-[#5a6e5c]">{u.email}</p>
                    </td>
                    <td className="p-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value as any)}
                        className="p-1.5 bg-[var(--cream)] border border-[var(--border-dk)] rounded text-xs font-semibold text-[var(--ink)] focus:outline-none cursor-pointer"
                      >
                        <option value="NORMAL">NORMAL User</option>
                        <option value="COMPANY">COMPANY Account</option>
                        <option value="ADMIN">ADMIN Console</option>
                      </select>
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() =>
                          setToggleTarget({
                            userId: u._id,
                            name: u.fullName,
                            currentStatus: Boolean(u.canContribute),
                          })
                        }
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer inline-flex items-center gap-1 ${
                          u.canContribute || u.role === "ADMIN"
                            ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                            : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {u.canContribute || u.role === "ADMIN" ? (
                          <>
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>Approved Contributor</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3 h-3 text-gray-400" />
                            <span>Regular Access</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-3.5 text-[#8a9e8c]">
                      {new Date(u.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setDeleteTarget({ userId: u._id, name: u.fullName })}
                        className="!py-1 !px-2.5 text-rose-700 border-rose-200 hover:bg-rose-50 text-[11px]"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Sleek Overlay Modal: Contributor Status Toggle Confirmation */}
      {toggleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <Card className="max-w-md w-full p-6 bg-white border border-[var(--border-dk)] shadow-xl space-y-4 animate-in zoom-in-95 duration-150 rounded-[var(--r-lg)]">
            <div className="flex items-center gap-3 border-b border-[var(--border-dk)] pb-3">
              <div className="p-2 rounded-full bg-amber-100 text-amber-800">
                <ShieldAlert className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="font-serif-display text-base text-[var(--ink)]">
                  Confirm Contributor Status Switch
                </h3>
                <p className="text-xs text-[#5a6e5c]">
                  User Governance Permission
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Are you sure you want to{" "}
              <strong>
                {!toggleTarget.currentStatus
                  ? "grant Approved Contributor authoring access to"
                  : "revoke Contributor authoring access from"}
              </strong>{" "}
              <span className="font-semibold text-emerald-800">{toggleTarget.name}</span>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-dk)]">
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                onClick={() => setToggleTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-semibold"
                onClick={confirmToggleContributor}
              >
                Confirm Switch
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Sleek Overlay Modal: Delete User Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <Card className="max-w-md w-full p-6 bg-white border border-rose-200 shadow-xl space-y-4 animate-in zoom-in-95 duration-150 rounded-[var(--r-lg)]">
            <div className="flex items-center gap-3 border-b border-rose-100 pb-3">
              <div className="p-2 rounded-full bg-rose-100 text-rose-800">
                <Trash2 className="w-5 h-5 text-rose-700" />
              </div>
              <div>
                <h3 className="font-serif-display text-base text-rose-950">
                  Confirm User Account Removal
                </h3>
                <p className="text-xs text-rose-700">
                  Permanent Governance Action
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Are you sure you want to permanently delete user account{" "}
              <span className="font-bold text-rose-900">{deleteTarget.name}</span>? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-dk)]">
              <Button
                type="button"
                variant="secondary"
                className="text-xs"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                className="text-xs bg-rose-700 text-white hover:bg-rose-800 font-semibold"
                onClick={confirmDeleteUser}
              >
                Delete Account
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

