import React, { useState, useEffect } from 'react';
import { memberApi } from '../api/client';
import { Users, UserPlus, RefreshCw, CheckCircle, Ban, Mail, Phone, MapPin, Edit2, X } from 'lucide-react';

export default function MemberManagement() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    email: '',
    address: '',
    emergencyContact: ''
  });

  // Edit Member State
  const [editingMember, setEditingMember] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    contact: '',
    email: '',
    address: '',
    emergencyContact: ''
  });

  const [message, setMessage] = useState('');

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await memberApi.getAll();
      setMembers(res.data);
    } catch (err) {
      console.error('Failed to load members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleCreateMember = async (e) => {
    e.preventDefault();
    try {
      await memberApi.create(formData);
      setShowAddModal(false);
      setFormData({ name: '', contact: '', email: '', address: '', emergencyContact: '' });
      setMessage('New member created successfully!');
      setTimeout(() => setMessage(''), 4000);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Failed to create member');
    }
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setEditFormData({
      name: member.name || '',
      contact: member.contact || '',
      email: member.email || '',
      address: member.address || '',
      emergencyContact: member.emergencyContact || ''
    });
  };

  const handleUpdateMember = async (e) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      await memberApi.update(editingMember.memberId, editFormData);
      setEditingMember(null);
      setMessage(`Member #${editingMember.memberId} (${editFormData.name}) updated successfully!`);
      setTimeout(() => setMessage(''), 4000);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || 'Failed to update member');
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm(`Are you sure you want to deactivate Member ID ${id}? This will revoke their turnstile entry access.`)) return;
    try {
      await memberApi.deactivate(id);
      setMessage(`Member #${id} deactivated successfully!`);
      setTimeout(() => setMessage(''), 4000);
      fetchMembers();
    } catch (err) {
      alert('Failed to deactivate member');
    }
  };

  return (
    <div>
      {/* Top Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Member Directory</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>Manage club member records served by Member Service (:8082)</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={fetchMembers} className="btn btn-secondary" style={{ padding: '8px 14px' }}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <UserPlus size={15} />
            <span>Register New Member</span>
          </button>
        </div>
      </div>

      {message && (
        <div style={{ padding: '10px 16px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-md)', color: '#34d399', fontSize: '0.84rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={15} />
          {message}
        </div>
      )}

      {/* Members Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table className="custom-table">
          <thead>
            <tr>
              <th>Member ID</th>
              <th>Full Name</th>
              <th>Contact Info</th>
              <th>Address</th>
              <th>Emergency Contact</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Loading member profiles from Member Service...
                </td>
              </tr>
            ) : members.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No members found in system.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.memberId}>
                  <td>
                    <span className="font-mono" style={{ fontWeight: 700, color: 'var(--accent-cyan)' }}>
                      #{m.memberId}
                    </span>
                  </td>
                  <td>
                    <strong style={{ fontSize: '0.88rem' }}>{m.name}</strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '0.78rem' }}>
                      <span style={{ color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Phone size={11} color="var(--text-dim)" /> {m.contact}
                      </span>
                      {m.email && (
                        <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={11} color="var(--text-dim)" /> {m.email}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={11} color="var(--text-dim)" /> {m.address || 'N/A'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                      {m.emergencyContact || 'None'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${m.status === 'ACTIVE' ? 'badge-green' : 'badge-red'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                      <button
                        onClick={() => openEditModal(m)}
                        className="btn btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '0.74rem', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)' }}
                        title="Edit Member Profile (Update)"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>

                      {m.status === 'ACTIVE' ? (
                        <button
                          onClick={() => handleDeactivate(m.memberId)}
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '0.74rem', color: '#f87171', borderColor: 'rgba(248, 113, 113, 0.3)' }}
                          title="Deactivate Member"
                        >
                          <Ban size={13} />
                          <span>Deactivate</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>Deactivated</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Member Modal (CREATE) */}
      {showAddModal && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-overlay)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}
        >
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '480px', padding: '28px', boxShadow: 'var(--shadow-xl)' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '4px', letterSpacing: '-0.02em' }}>Register New Member Profile</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Persisted in Member Service table: member_id, name, contact
            </p>

            <form onSubmit={handleCreateMember} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: 'Full Name *', key: 'name', type: 'text', required: true, placeholder: 'e.g. Johnathan Davis' },
                { label: 'Contact Phone *', key: 'contact', type: 'text', required: true, placeholder: 'e.g. +1-555-0188' },
                { label: 'Email Address', key: 'email', type: 'email', required: false, placeholder: 'e.g. jdavis@fitmail.com' },
                { label: 'Residential Address', key: 'address', type: 'text', required: false, placeholder: 'e.g. 500 Market St, San Francisco' },
                { label: 'Emergency Contact', key: 'emergencyContact', type: 'text', required: false, placeholder: 'e.g. +1-555-9922' },
              ].map(field => (
                <div key={field.key}>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    required={field.required}
                    className="input-field"
                    value={formData[field.key]}
                    onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                  />
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Member Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal (UPDATE) */}
      {editingMember && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-overlay)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setEditingMember(null); }}
        >
          <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '480px', padding: '28px', boxShadow: 'var(--shadow-xl)', border: '1px solid rgba(56, 189, 248, 0.4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit2 size={18} color="#38bdf8" />
                <span>Edit Member #{editingMember.memberId}</span>
              </h3>
              <button onClick={() => setEditingMember(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Update profile details persisted in MySQL: <code className="font-mono">pulsefit_member.member</code>
            </p>

            <form onSubmit={handleUpdateMember} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  placeholder="e.g. Alex Mercer"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                  Contact Phone *
                </label>
                <input
                  type="text"
                  required
                  className="input-field"
                  value={editFormData.contact}
                  onChange={(e) => setEditFormData({ ...editFormData, contact: e.target.value })}
                  placeholder="e.g. +1-555-0192"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-field"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  placeholder="e.g. alex@pulsefit.com"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                  Residential Address
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  placeholder="e.g. 742 Evergreen Terrace"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px' }}>
                  Emergency Contact
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={editFormData.emergencyContact}
                  onChange={(e) => setEditFormData({ ...editFormData, emergencyContact: e.target.value })}
                  placeholder="e.g. +1-555-9988"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setEditingMember(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: '#0284c7', borderColor: '#0284c7' }}>
                  <Edit2 size={14} />
                  <span>Update Member Profile</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
