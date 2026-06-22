import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function UserManager() {
  const { users, changeUserRole, currentUser } = useAuth();
  const { showToast } = useToast();

  const handleRoleChange = (userId, name, newRole) => {
    if (userId === currentUser.id) {
      showToast('You cannot change your own role to avoid lockout', 'error');
      return;
    }

    changeUserRole(userId, newRole);
    showToast(`Updated ${name}'s role to ${newRole.toUpperCase()}`, 'success');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-950/80 text-purple-300 border-purple-800/40';
      case 'staff':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-800/40';
      default:
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-800/40';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <span className="w-1.5 h-6 bg-cinema-cyan rounded-full"></span>
          User Accounts Directory
        </h1>
        <p className="text-zinc-400 text-xs mt-1">Audit user access, check loyalty memberships, and adjust system permissions.</p>
      </div>

      {/* Directory Grid */}
      <div className="glass-panel p-6 rounded-2xl border-zinc-800/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 font-bold uppercase text-[9px] tracking-wider">
                <th className="pb-3 pl-2">Name & ID</th>
                <th className="pb-3">Email Address</th>
                <th className="pb-3 text-center">Loyalty Points</th>
                <th className="pb-3 text-center">Role Status</th>
                <th className="pb-3 text-right pr-2">Reassign Access Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-zinc-900/40 text-xs">
                  <td className="py-4 pl-2">
                    <span className="font-bold text-white block">{user.name}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">UID: {user.id}</span>
                  </td>
                  <td className="py-4">
                    <span className="font-medium text-zinc-350">{user.email}</span>
                  </td>
                  <td className="py-4 text-center">
                    {user.role === 'customer' ? (
                      <span className="text-cinema-cyan-light font-bold">
                        ✨ {user.loyaltyPoints || 0} pts
                      </span>
                    ) : (
                      <span className="text-zinc-600 font-medium">—</span>
                    )}
                  </td>
                  <td className="py-4 text-center">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-4 text-right pr-2">
                    <div className="inline-flex gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-850">
                      <button
                        onClick={() => handleRoleChange(user.id, user.name, 'customer')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer
                          ${user.role === 'customer'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                            : 'text-zinc-500 hover:text-zinc-350'
                          }`}
                      >
                        Customer
                      </button>
                      <button
                        onClick={() => handleRoleChange(user.id, user.name, 'staff')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer
                          ${user.role === 'staff'
                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/40'
                            : 'text-zinc-500 hover:text-zinc-350'
                          }`}
                      >
                        Staff
                      </button>
                      <button
                        onClick={() => handleRoleChange(user.id, user.name, 'admin')}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer
                          ${user.role === 'admin'
                            ? 'bg-purple-950 text-purple-300 border border-purple-800/40'
                            : 'text-zinc-500 hover:text-zinc-350'
                          }`}
                      >
                        Admin
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
