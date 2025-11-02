import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

export const EmergencyAlert = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-50 w-14 h-14 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        aria-label="Emergency Alert"
      >
        <AlertTriangle className="w-6 h-6" />
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Emergency Alert" size="md">
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-800 mb-2">Emergency Services</h3>
            <p className="text-sm text-red-700 mb-4">
              If this is a life-threatening emergency, call <strong>911</strong> immediately.
            </p>
            <div className="space-y-2 text-sm">
              <p><strong>Police:</strong> 911</p>
              <p><strong>Fire Department:</strong> 911</p>
              <p><strong>Medical Emergency:</strong> 911</p>
              <p><strong>Crisis Hotline:</strong> 988</p>
            </div>
          </div>
          <div className="bg-offwhite rounded-lg p-4">
            <h3 className="font-semibold mb-2">Community Safety</h3>
            <ul className="text-sm text-taupe space-y-1 list-disc list-inside">
              <li>Report safety concerns through the app</li>
              <li>Reach out to verified community members</li>
              <li>Use the emergency contact feature in Settings</li>
            </ul>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="btn-primary w-full"
          >
            Understood
          </button>
        </div>
      </Modal>
    </>
  );
};
