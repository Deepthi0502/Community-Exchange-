import { useState, useEffect } from 'react';
import { Edit2, Star, X, Plus } from 'lucide-react';
import { getCurrentUser, getUsers, setStorage, STORAGE_KEYS, getRequests, getOffers } from '../lib/storage';
import { ProgressRing } from '../components/ProgressRing';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { Modal } from '../components/Modal';
import { useToast } from '../contexts/ToastContext';

export const Profile = () => {
  const [activeTab, setActiveTab] = useState('about');
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [newSkill, setNewSkill] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = () => {
    const currentUser = getCurrentUser();
    const allUsers = getUsers();
    setUsers(allUsers);
    const foundUser = allUsers.find(u => u.id === currentUser?.id || u.email === currentUser);
    setUser(foundUser);
    setEditData(foundUser || {});
  };

  const handleSaveProfile = () => {
    const allUsers = getUsers();
    const updatedUsers = allUsers.map(u => 
      u.id === user.id ? { ...u, ...editData } : u
    );
    setStorage(STORAGE_KEYS.USERS, updatedUsers);
    setUser({ ...user, ...editData });
    setIsEditing(false);
    setShowEditModal(false);
    showToast('Profile updated successfully!', 'success');
    loadUser();
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !user.skills.includes(newSkill.trim())) {
      const updatedSkills = [...(user.skills || []), newSkill.trim()];
      const updatedUser = { ...user, skills: updatedSkills };
      const allUsers = getUsers();
      const updatedUsers = allUsers.map(u => 
        u.id === user.id ? updatedUser : u
      );
      setStorage(STORAGE_KEYS.USERS, updatedUsers);
      setUser(updatedUser);
      setNewSkill('');
      showToast('Skill added!', 'success');
    }
  };

  const handleRemoveSkill = (skill) => {
    const updatedSkills = user.skills.filter(s => s !== skill);
    const updatedUser = { ...user, skills: updatedSkills };
    const allUsers = getUsers();
    const updatedUsers = allUsers.map(u => 
      u.id === user.id ? updatedUser : u
    );
    setStorage(STORAGE_KEYS.USERS, updatedUsers);
    setUser(updatedUser);
    showToast('Skill removed', 'success');
  };

  if (!user) {
    return <div className="card">Loading...</div>;
  }

  const requests = getRequests();
  const offers = getOffers();
  const userRequests = requests.filter(r => r.userId === user.id);
  const userOffers = offers.filter(o => o.userId === user.id);
  const helpedCount = userOffers.length;
  const receivedCount = userRequests.filter(r => r.solved).length;

  const reviews = [
    { id: 1, reviewer: 'John Doe', rating: 5, text: 'Very helpful and responsive!' },
    { id: 2, reviewer: 'Jane Smith', rating: 4, text: 'Great service, would recommend.' },
    { id: 3, reviewer: 'Bob Wilson', rating: 5, text: 'Went above and beyond. Thank you!' },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="card bg-gradient-to-br from-sage/10 to-mint/10">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="w-24 h-24 bg-sage rounded-full flex items-center justify-center text-white text-3xl font-bold">
            {user.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
              <h1 className="text-3xl font-bold">{user.name}</h1>
              {user.verified && <VerifiedBadge size={24} />}
            </div>
            <p className="text-taupe mb-4">{user.city}</p>
            <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
              <ProgressRing score={user.trustScore || 50} size={80} />
            </div>
            <button
              onClick={() => setShowEditModal(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-midgray/20">
        <div className="flex gap-4 overflow-x-auto">
          {[
            { id: 'about', label: 'About Me' },
            { id: 'skills', label: 'Skills & Interests' },
            { id: 'history', label: 'My History' },
            { id: 'reviews', label: 'Reviews' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-sage text-sage'
                  : 'border-transparent text-taupe hover:text-charcoal'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="card">
        {activeTab === 'about' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">About Me</h2>
              {isEditing ? (
                <div className="flex gap-2">
                  <button onClick={handleSaveProfile} className="btn-primary text-sm">
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditData(user);
                    }}
                    className="btn-secondary text-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button onClick={() => setIsEditing(true)} className="btn-secondary text-sm">
                  <Edit2 className="w-4 h-4 inline mr-1" />
                  Edit
                </button>
              )}
            </div>
            {isEditing ? (
              <textarea
                value={editData.about || ''}
                onChange={(e) => setEditData({ ...editData, about: e.target.value })}
                className="input-field"
                rows="6"
                placeholder="Tell us about yourself..."
              />
            ) : (
              <p className="text-taupe whitespace-pre-wrap">
                {user.about || 'No bio yet. Click Edit to add one.'}
              </p>
            )}
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Skills & Interests</h2>
            <div className="flex flex-wrap gap-2 mb-4">
              {user.skills?.map((skill) => (
                <span
                  key={skill}
                  className="bg-sage/20 text-charcoal px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {skill}
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-red-600"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                placeholder="Add a skill..."
                className="input-field flex-1"
              />
              <button onClick={handleAddSkill} className="btn-primary inline-flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">My History</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-3">Helped Others</h3>
                <div className="space-y-2">
                  {userOffers.length === 0 ? (
                    <p className="text-taupe text-sm">No offers made yet</p>
                  ) : (
                    userOffers.map((offer) => (
                      <div key={offer.id} className="bg-offwhite p-3 rounded-lg">
                        <p className="font-medium text-sm">{offer.title}</p>
                        <p className="text-xs text-taupe">{offer.category}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-3">Received Help</h3>
                <div className="space-y-2">
                  {receivedCount === 0 ? (
                    <p className="text-taupe text-sm">No help received yet</p>
                  ) : (
                    userRequests
                      .filter((r) => r.solved)
                      .map((request) => (
                        <div key={request.id} className="bg-offwhite p-3 rounded-lg">
                          <p className="font-medium text-sm">{request.title}</p>
                          <p className="text-xs text-taupe">{request.category}</p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div className="text-center">
                <p className="text-3xl font-bold text-sage">{helpedCount}</p>
                <p className="text-sm text-taupe">Helped</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-mint">{receivedCount}</p>
                <p className="text-sm text-taupe">Received</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Reviews</h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="bg-offwhite p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium">{review.reviewer}</p>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-midgray'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-taupe">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Profile"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input
              type="text"
              value={editData.name || ''}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Phone</label>
            <input
              type="tel"
              value={editData.phone || ''}
              onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">City</label>
            <input
              type="text"
              value={editData.city || ''}
              onChange={(e) => setEditData({ ...editData, city: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <select
              value={editData.role || 'Both'}
              onChange={(e) => setEditData({ ...editData, role: e.target.value })}
              className="input-field"
            >
              <option value="Helper">Helper</option>
              <option value="Seeker">Seeker</option>
              <option value="Both">Both</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Avatar (preview only)</label>
            <input type="file" accept="image/*" className="input-field" />
          </div>
          <div className="flex gap-4">
            <button onClick={handleSaveProfile} className="btn-primary flex-1">
              Save Changes
            </button>
            <button
              onClick={() => setShowEditModal(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
