import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Users, Plus, Shield, User, Edit2, Trash2, X, Check, Power } from 'lucide-react';
import CustomSelect from '../components/common/CustomSelect';

const INITIAL_MEMBERS = [
  { id: 1, name: 'Sarah M.', email: 'sarah@banoqabil.com', role: 'Trainer', status: 'active', avatar: 'SM', color: 'bg-orange-500' },
  { id: 2, name: 'David L.', email: 'david@banoqabil.com', role: 'Staff', status: 'active', avatar: 'DL', color: 'bg-blue-600' },
  { id: 3, name: 'John D.', email: 'john@banoqabil.com', role: 'Trainer', status: 'active', avatar: 'JD', color: 'bg-emerald-500' },
  { id: 4, name: 'Mike T.', email: 'mike@banoqabil.com', role: 'Staff', status: 'inactive', avatar: 'MT', color: 'bg-slate-500' },
];

const INITIAL_ROLES = [
  { id: 1, name: 'Admin', permissions: ['manage_tasks', 'manage_users', 'view_reports'], color: 'bg-indigo-500' },
  { id: 2, name: 'Trainer', permissions: ['create_tasks', 'manage_own_tasks'], color: 'bg-emerald-500' },
  { id: 3, name: 'Staff', permissions: ['manage_own_tasks'], color: 'bg-slate-500' },
  { id: 4, name: 'Guest', permissions: ['view_only'], color: 'bg-slate-600' },
];

const PERMISSIONS = [
  'manage_tasks', 'manage_users', 'view_reports', 'create_tasks', 'manage_own_tasks', 'view_only'
];

const RoleModal = ({ isOpen, onClose, role, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    permissions: [],
    color: 'bg-blue-500'
  });

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name || '',
        permissions: role.permissions || [],
        color: role.color || 'bg-blue-500'
      });
    } else {
      setFormData({ name: '', permissions: [], color: 'bg-blue-500' });
    }
  }, [role, isOpen]);

  if (!isOpen) return null;

  const togglePermission = (perm) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter(p => p !== perm)
        : [...prev.permissions, perm]
    }));
  };

  const colors = [
    { bg: 'bg-blue-500' }, { bg: 'bg-purple-500' }, { bg: 'bg-red-500' },
    { bg: 'bg-emerald-500' }, { bg: 'bg-amber-500' }, { bg: 'bg-slate-500' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-navy-800 border border-navy-700 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-navy-700">
          <h2 className="text-xl font-bold text-text-bright">{role ? 'Edit Role' : 'Create New Role'}</h2>
          <button onClick={onClose} className="p-2 text-text-muted rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...role, ...formData }); onClose(); }} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Role Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Project Manager"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-3">Permissions</label>
            <div className="grid grid-cols-2 gap-2">
              {PERMISSIONS.map(perm => (
                <button
                  key={perm}
                  type="button"
                  onClick={() => togglePermission(perm)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${formData.permissions.includes(perm)
                    ? 'bg-blue-500/10 border-blue-500/50 text-blue-400'
                    : 'bg-navy-700 border-navy-600 text-text-muted hover:border-navy-500'
                    }`}
                >
                  <div className={`w-2 h-2 rounded-full ${formData.permissions.includes(perm) ? 'bg-blue-400' : 'bg-slate-500'}`} />
                  <span className="capitalize">{perm.replace(/_/g, ' ')}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-3">Theme Color</label>
            <div className="flex gap-3">
              {colors.map(c => (
                <button
                  key={c.bg}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: c.bg })}
                  className={`w-8 h-8 rounded-lg ${c.bg} transition-all ${formData.color === c.bg ? 'ring-2 ring-white ring-offset-2 ring-offset-navy-800 scale-110' : 'opacity-60 hover:opacity-100'}`}
                />
              ))}
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-navy-700 hover:bg-navy-600 rounded-xl text-text-bright font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold transition-all shadow-lg shadow-blue-500/20"
            >
              {role ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


const MemberModal = ({ isOpen, onClose, member, onSave, roles = [], initialRole = 'Staff' }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: initialRole,
    department: '',
    status: 'active',
    bio: '',
    password: 'password123'
  });

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name || '',
        email: member.email || '',
        phone: member.phone || '',
        role: member.role || initialRole,
        department: member.department || '',
        status: member.status || 'active',
        bio: member.bio || '',
        password: member.password || 'password123'
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: initialRole,
        department: '',
        status: 'active',
        bio: '',
        password: 'password123'
      });
    }
  }, [member, isOpen, initialRole]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...member, ...formData });
    onClose();
  };

  const roleOptions = roles.map(r => ({ value: r.name, label: r.name }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm transition-opacity">
      <div className="bg-navy-800 border border-navy-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-navy-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500">
              <User className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-text-bright">{member ? 'Edit Member Properties' : 'Assign Role Properties'}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-text-muted hover:text-red-400 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter name..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="email@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Login Password</label>
                <input
                  type="text"
                  required
                  value={formData.password}
                  onChange={e => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Default: password123"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+1 234 567 890"
                />
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Role</label>
                <CustomSelect
                  value={formData.role}
                  onChange={val => setFormData({ ...formData, role: val })}
                  options={roleOptions}
                  icon={Shield}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={e => setFormData({ ...formData, department: e.target.value })}
                  className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Design, Development"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-2">Status</label>
                <div className="flex gap-2">
                  {['active', 'inactive'].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFormData({ ...formData, status: s })}
                      className={`flex-1 py-2 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all ${formData.status === s
                        ? s === 'active' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-500/10 border-slate-500 text-slate-400'
                        : 'bg-navy-700 border-navy-600 text-text-muted'
                        }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-text-muted mb-2">Bio / Notes</label>
            <textarea
              rows={3}
              value={formData.bio}
              onChange={e => setFormData({ ...formData, bio: e.target.value })}
              className="w-full bg-navy-600 border border-navy-700 rounded-lg px-4 py-2.5 text-text-bright focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Tell us something about the member..."
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-navy-700 hover:bg-navy-600 rounded-xl text-text-bright font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold transition-all shadow-lg shadow-blue-500/20"
            >
              {member ? 'Save Changes' : 'Assign to Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


const TeamsList = ({ roles = [], members = [], setMembers }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const saveMember = (memberData) => {
    let updatedMembers;
    const isEditing = !!memberData.id;

    if (isEditing) {
      updatedMembers = members.map(m => m.id === memberData.id ? memberData : m);
      localStorage.setItem('team_members', JSON.stringify(updatedMembers));
    } else {
      const newMember = {
        ...memberData,
        id: Date.now(),
        avatar: memberData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
        color: roles.find(r => r.name === memberData.role)?.color || 'bg-slate-500'
      };
      updatedMembers = [...members, newMember];
      localStorage.setItem('team_members', JSON.stringify(updatedMembers));
    }
    setMembers(updatedMembers);
  };


  const deleteMember = (id) => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      const updated = members.filter(m => m.id !== id);
      setMembers(updated);
      localStorage.setItem('team_members', JSON.stringify(updated));
    }
  };

  const toggleStatus = (id) => {
    const updated = members.map(m =>
      m.id === id ? { ...m, status: m.status === 'active' ? 'inactive' : 'active' } : m
    );
    setMembers(updated);
    localStorage.setItem('team_members', JSON.stringify(updated));
  };

  return (
    <div className="space-y-6">
      <MemberModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingMember(null); }}
        member={editingMember}
        onSave={saveMember}
        roles={roles}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Existing Personnel</h1>
          <p className="text-text-muted">Manage all members that have been assigned to roles</p>
        </div>
      </div>


      {/* Team Members */}
      <div className="glass-panel rounded-xl overflow-hidden">
        <div className="p-6 border-b border-navy-700">
          <h2 className="text-lg font-semibold text-text-bright">Team Members</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-900/50 text-xs uppercase font-bold text-text-muted">
              <tr>
                <th className="px-6 py-4 text-left">Member</th>
                <th className="px-6 py-4 text-left">Role</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/50">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-navy-700/30 transition-colors group">
                  <td className="px-6 py-4 text-left">
                    <div className="flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl overflow-hidden ${member.color} flex items-center justify-center text-white font-bold shadow-lg shadow-black/20 border border-white/10`}>
                        {member.photo ? (
                          <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          member.avatar
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-text-bright font-bold truncate">{member.name}</h3>
                        <p className="text-xs text-text-muted truncate">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-left">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-navy-700 text-text-muted border border-navy-600">
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-left">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-emerald-500' : 'bg-slate-500'} shadow-[0_0_8px_rgba(16,185,129,0.3)]`}></div>
                      <span className={`text-xs font-bold uppercase tracking-wider ${member.status === 'active' ? 'text-emerald-400' : 'text-text-muted'}`}>
                        {member.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => toggleStatus(member.id)}
                        className={`p-2 rounded-lg transition-colors ${member.status === 'active' ? 'text-text-muted hover:text-red-400 hover:bg-red-500/10' : 'text-text-muted hover:text-emerald-400 hover:bg-emerald-500/10'}`}
                        title={member.status === 'active' ? "Deactivate" : "Activate"}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { setEditingMember(member); setIsModalOpen(true); }}
                        className="p-2 text-text-muted hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                        title="Edit Properties"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteMember(member.id)}
                        className="p-2 text-text-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Remove Member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {members.length === 0 && (
            <div className="p-12 text-center text-text-muted">
              Add members from the Roles page.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const TeamsRoles = ({ roles, setRoles, members, onSaveMember }) => {
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [targetRoleName, setTargetRoleName] = useState('Staff');

  const saveRole = (roleData) => {
    let updatedRoles;
    if (roleData.id) {
      updatedRoles = roles.map(r => r.id === roleData.id ? roleData : r);
    } else {
      updatedRoles = [...roles, { ...roleData, id: Date.now() }];
    }
    setRoles(updatedRoles);
    localStorage.setItem('team_roles', JSON.stringify(updatedRoles));
  };

  const deleteRole = (id) => {
    if (window.confirm('Are you sure you want to delete this role?')) {
      const updated = roles.filter(r => r.id !== id);
      setRoles(updated);
      localStorage.setItem('team_roles', JSON.stringify(updated));
    }
  };

  const getMemberCount = (roleName) => {
    return members.filter(m => m.role === roleName).length;
  };

  return (
    <div className="space-y-6">
      <RoleModal
        isOpen={isRoleModalOpen}
        onClose={() => { setIsRoleModalOpen(false); setEditingRole(null); }}
        role={editingRole}
        onSave={saveRole}
      />

      <MemberModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        initialRole={targetRoleName}
        onSave={onSaveMember}
        roles={roles}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-bright">Management Roles</h1>
          <p className="text-text-muted">Define system roles and assign new members directly</p>
        </div>
        <button
          onClick={() => setIsRoleModalOpen(true)}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Add New Role
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((role) => (
          <div key={role.id} className="glass-panel rounded-xl group hover:border-blue-500/30 transition-all duration-300">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${role.color} flex items-center justify-center`}>
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-text-bright">{role.name}</h3>
                    <p className="text-xs text-text-muted">{getMemberCount(role.name)} Members</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditingRole(role); setIsRoleModalOpen(true); }}
                    className="p-1.5 text-text-muted hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteRole(role.id)}
                    className="p-1.5 text-text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-6 h-24 overflow-y-auto">
                {role.permissions.map((perm, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-text-muted">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    <span className="capitalize">{perm.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => { setTargetRoleName(role.name); setIsMemberModalOpen(true); }}
                className="w-full py-2.5 bg-navy-700 hover:bg-blue-600/10 border border-navy-600 hover:border-blue-500/50 rounded-lg text-text-bright hover:text-blue-400 font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4" />
                Add Member to Role
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


const TeamsNew = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    lead: ''
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Team name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.lead) newErrors.lead = 'Team lead is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      alert('Team created successfully!');
      // Reset form or navigate
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-bright">Create New Team</h1>
        <p className="text-text-muted">Add a new team to organize your tasks</p>
      </div>
      <form onSubmit={handleSubmit} className="glass-panel rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Team Name <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors(prev => ({ ...prev, name: null }));
            }}
            className={`w-full bg-navy-600 border ${errors.name ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Enter team name..."
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Description <span className="text-red-500">*</span></label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, description: e.target.value }));
              if (errors.description) setErrors(prev => ({ ...prev, description: null }));
            }}
            className={`w-full bg-navy-600 border ${errors.description ? 'border-red-500' : 'border-navy-700'} rounded-lg px-4 py-3 text-text-main transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500`}
            placeholder="Team description..."
          />
          {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-text-muted mb-2">Team Lead <span className="text-red-500">*</span></label>
          <CustomSelect
            value={formData.lead}
            onChange={(val) => {
              setFormData(prev => ({ ...prev, lead: val }));
              if (errors.lead) setErrors(prev => ({ ...prev, lead: null }));
            }}
            options={JSON.parse(localStorage.getItem('team_members') || '[]').map(m => ({ value: m.name, label: m.name }))}
            placeholder="Select team lead..."
            error={errors.lead}
            icon={User}
          />
          {errors.lead && <p className="mt-1 text-xs text-red-500">{errors.lead}</p>}
        </div>
        <div className="pt-4">
          <button type="submit" className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-[0.98]">
            Create Team
          </button>
        </div>
      </form>
    </div>
  );
};

const Teams = () => {
  const [roles, setRoles] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    const loadData = () => {
      const storedRoles = JSON.parse(localStorage.getItem('team_roles') || '[]');
      if (storedRoles.length === 0) {
        localStorage.setItem('team_roles', JSON.stringify(INITIAL_ROLES));
        setRoles(INITIAL_ROLES);
      } else {
        setRoles(storedRoles);
      }

      const storedMembers = JSON.parse(localStorage.getItem('team_members') || '[]');
      setMembers(storedMembers.length > 0 ? storedMembers : INITIAL_MEMBERS);
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const handleSaveMember = (memberData) => {
    const stored = JSON.parse(localStorage.getItem('team_members') || '[]');
    let updated;
    if (memberData.id) {
      updated = stored.map(m => m.id === memberData.id ? memberData : m);
    } else {
      const newMember = {
        ...memberData,
        id: Date.now(),
        avatar: memberData.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase(),
        color: roles.find(r => r.name === memberData.role)?.color || 'bg-slate-500'
      };
      updated = [...stored, newMember];
    }
    setMembers(updated);
    localStorage.setItem('team_members', JSON.stringify(updated));
  };

  return (
    <Routes>
      <Route index element={<TeamsList roles={roles} members={members} setMembers={setMembers} />} />
      <Route path="roles" element={<TeamsRoles roles={roles} setRoles={setRoles} members={members} onSaveMember={handleSaveMember} />} />
      <Route path="new" element={<TeamsNew />} />
      <Route path="existing" element={<TeamsList roles={roles} members={members} setMembers={setMembers} />} />
    </Routes>
  );
};



export default Teams;
