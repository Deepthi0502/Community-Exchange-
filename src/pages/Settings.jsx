import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Shield, Phone, Trash2, LogOut, AlertTriangle } from 'lucide-react';
import { clearCurrentUser, getUsers, getCurrentUser, setStorage, STORAGE_KEYS } from '../lib/storage';
import { Modal } from '../components/Modal';
import { useToast } from '../contexts/ToastContext';

export const Settings = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    messageNotifications: true,
    publicProfile: true,
    emergencyContact: user?.phone || '',
  });
  const [showClearModal, setShowClearModal] = useState(false);

  const handleToggle = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
    showToast('Settings updated', 'success');
  };

  const handleEmergencyContactChange = (value) => {
    setSettings({ ...settings, emergencyContact: value });
  };

  const handleSaveEmergencyContact = () => {
    const allUsers = getUsers();
    const updatedUsers = allUsers.map(u =>
      u.id === user.id ? { ...u, phone: settings.emergencyContact } : u
    );
    setStorage(STORAGE_KEYS.USERS, updatedUsers);
    showToast('Emergency contact updated', 'success');
  };

  const handleClearStorage = () => {
    localStorage.clear();
    showToast('All data cleared', 'info');
    navigate('/');
    window.location.reload();
  };

  const handleLogout = () => {
    clearCurrentUser();
    navigate('/');
    showToast('Logged out successfully', 'success');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>

      {/* Notifications */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-sage" />
          Notifications
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-taupe">Receive updates via email</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={() => handleToggle('emailNotifications')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-midgray peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-sage rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sage"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Push Notifications</p>
              <p className="text-sm text-taupe">Browser push notifications</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.pushNotifications}
                onChange={() => handleToggle('pushNotifications')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-midgray peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-sage rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sage"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Message Notifications</p>
              <p className="text-sm text-taupe">Notify about new messages</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.messageNotifications}
                onChange={() => handleToggle('messageNotifications')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-midgray peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-sage rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sage"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-sage" />
          Privacy
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Public Profile</p>
              <p className="text-sm text-taupe">Allow others to see your profile</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.publicProfile}
                onChange={() => handleToggle('publicProfile')}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-midgray peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-sage rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sage"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Phone className="w-5 h-5 text-sage" />
          Emergency Contact
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Contact Number</label>
            <div className="flex gap-2">
              <input
                type="tel"
                value={settings.emergencyContact}
                onChange={(e) => handleEmergencyContactChange(e.target.value)}
                className="input-field flex-1"
                placeholder="Emergency contact number"
              />
              <button onClick={handleSaveEmergencyContact} className="btn-primary">
                Save
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card border-2 border-red-200">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-red-600">
          <AlertTriangle className="w-5 h-5" />
          Danger Zone
        </h2>
        <div className="space-y-4">
          <div>
            <p className="font-medium mb-2">Clear All Data</p>
            <p className="text-sm text-taupe mb-4">
              This will permanently delete all your data including requests, offers, and messages.
            </p>
            <button
              onClick={() => setShowClearModal(true)}
              className="btn-secondary border-red-300 text-red-600 hover:bg-red-50 inline-flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Clear All Data
            </button>
          </div>
          <div className="pt-4 border-t">
            <button
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 inline-flex items-center gap-2 font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Clear Data Modal */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Clear All Data"
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium mb-2">Warning!</p>
            <p className="text-sm text-red-700">
              This action cannot be undone. All your data will be permanently deleted including:
            </p>
            <ul className="list-disc list-inside text-sm text-red-700 mt-2">
              <li>Your profile</li>
              <li>All help requests</li>
              <li>All offers</li>
              <li>All messages</li>
              <li>Group memberships</li>
            </ul>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleClearStorage}
              className="btn-secondary border-red-300 text-red-600 hover:bg-red-50 flex-1"
            >
              Yes, Clear Everything
            </button>
            <button
              onClick={() => setShowClearModal(false)}
              className="btn-primary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
