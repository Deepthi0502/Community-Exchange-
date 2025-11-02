import { useState, useEffect } from 'react';
import { Plus, Phone, MessageSquare, Eye } from 'lucide-react';
import { getOffers, addOffer, getUsers, getCurrentUser, addChatMessage, getChats, setStorage, STORAGE_KEYS } from '../lib/storage';
import { Modal } from '../components/Modal';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useToast } from '../contexts/ToastContext';

export const OfferHelp = () => {
  const [offers, setOffers] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showChatModal, setShowChatModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  const [chatThread, setChatThread] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Tech Help',
    availability: [],
    contactPreference: 'In-app chat',
  });
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const users = getUsers();
  const currentUser = getCurrentUser();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = () => {
    setOffers(getOffers());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.availability.length === 0) newErrors.availability = 'Select at least one availability option';
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      addOffer({
        userId: user?.id,
        ...formData,
      });
      showToast('Offer created successfully!', 'success');
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        category: 'Tech Help',
        availability: [],
        contactPreference: 'In-app chat',
      });
      loadOffers();
    }
  };

  const handleAvailabilityToggle = (option) => {
    setFormData({
      ...formData,
      availability: formData.availability.includes(option)
        ? formData.availability.filter((a) => a !== option)
        : [...formData.availability, option],
    });
  };

  const handleContact = (offer) => {
    setSelectedOffer(offer);
    if (offer.contactPreference === 'Phone') {
      const offerUser = users.find(u => u.id === offer.userId);
      showToast(`Phone: ${offerUser?.phone || 'N/A'}`, 'info');
      // Option to start chat anyway
      setTimeout(() => {
        if (window.confirm('Would you like to start an in-app chat instead?')) {
          setShowChatModal(true);
          // Load or create chat thread
          const chats = getChats();
          const existingThread = chats.find(
            chat => chat.participants.includes(user?.id) && chat.participants.includes(offer.userId)
          );
          if (existingThread) {
            setChatThread(existingThread);
          } else {
            // Create new thread with both participants
            const newThreadId = `thread-${Date.now()}`;
            const newMessage = {
              senderId: user?.id,
              text: `Hi! I'm interested in your offer: ${offer.title}`,
              anonymous: false,
            };
            addChatMessage(newThreadId, newMessage);
            // Ensure both participants are in the thread
            const updatedChats = getChats();
            const newThread = updatedChats.find(chat => chat.threadId === newThreadId);
            if (newThread && !newThread.participants.includes(offer.userId)) {
              newThread.participants.push(offer.userId);
              setStorage(STORAGE_KEYS.CHATS, updatedChats);
            }
            setChatThread(newThread || { threadId: newThreadId, participants: [user?.id, offer.userId], messages: [newMessage] });
          }
        }
      }, 100);
    } else {
        setShowChatModal(true);
        // Load or create chat thread
        const chats = getChats();
        const existingThread = chats.find(
          chat => chat.participants.includes(user?.id) && chat.participants.includes(offer.userId)
        );
        if (existingThread) {
          setChatThread(existingThread);
        } else {
          // Create new thread with both participants
          const newThreadId = `thread-${Date.now()}`;
          const newMessage = {
            senderId: user?.id,
            text: `Hi! I'm interested in your offer: ${offer.title}`,
            anonymous: false,
          };
          addChatMessage(newThreadId, newMessage);
          // Ensure both participants are in the thread
          const updatedChats = getChats();
          const newThread = updatedChats.find(chat => chat.threadId === newThreadId);
          if (newThread && !newThread.participants.includes(offer.userId)) {
            newThread.participants.push(offer.userId);
            setStorage(STORAGE_KEYS.CHATS, updatedChats);
          }
          setChatThread(newThread || { threadId: newThreadId, participants: [user?.id, offer.userId], messages: [newMessage] });
        }
      }
  };

  const handleSendChatMessage = () => {
    if (!chatMessage.trim() || !selectedOffer || !chatThread) return;

    addChatMessage(chatThread.threadId, {
      senderId: user?.id,
      text: chatMessage,
      anonymous: false,
    });

    setChatMessage('');
    // Reload chat thread
    const chats = getChats();
    const updatedThread = chats.find(chat => chat.threadId === chatThread.threadId);
    setChatThread(updatedThread);
    showToast('Message sent!', 'success');
  };

  const categories = [
    'Tech Help',
    'Tutoring',
    'Pet Care',
    'Emotional Support',
    'Home Repair',
    'Errand',
    'Other',
  ];
  const availabilityOptions = ['Weekdays', 'Weekends', 'Anytime'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold">Offer Help</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Offer
        </button>
      </div>

      {/* Available Offers */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {offers.map((offer) => {
          const offerUser = users.find((u) => u.id === offer.userId);
          return (
            <div key={offer.id} className="card hover:shadow-md transition-shadow">
              <h3 className="font-semibold text-lg mb-2">{offer.title}</h3>
              <p className="text-sm text-taupe mb-3 line-clamp-3">{offer.description}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="bg-mint/30 text-charcoal px-2 py-1 rounded text-xs">
                  {offer.category}
                </span>
                {offer.availability.map((avail) => (
                  <span
                    key={avail}
                    className="bg-sage/20 text-charcoal px-2 py-1 rounded text-xs"
                  >
                    {avail}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-sage rounded-full flex items-center justify-center text-white text-xs">
                    {offerUser?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-medium">{offerUser?.name || 'Anonymous'}</span>
                  {offerUser?.verified && <VerifiedBadge />}
                </div>
              </div>
              <button
                onClick={() => handleContact(offer)}
                className="btn-primary w-full mt-4 inline-flex items-center justify-center gap-2"
              >
                {offer.contactPreference === 'Phone' ? (
                  <>
                    <Phone className="w-4 h-4" />
                    Contact
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4" />
                    Chat
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {offers.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-taupe">No offers available</p>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Offer"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Service Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`input-field ${errors.title ? 'border-red-500' : ''}`}
              placeholder="What service are you offering?"
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={`input-field ${errors.description ? 'border-red-500' : ''}`}
              rows="4"
              placeholder="Describe your service..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="input-field"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Availability *</label>
            <div className="space-y-2">
              {availabilityOptions.map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.availability.includes(option)}
                    onChange={() => handleAvailabilityToggle(option)}
                    className="rounded"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {errors.availability && (
              <p className="mt-1 text-sm text-red-600">{errors.availability}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contact Preference</label>
            <select
              value={formData.contactPreference}
              onChange={(e) => setFormData({ ...formData, contactPreference: e.target.value })}
              className="input-field"
            >
              <option value="In-app chat">In-app chat</option>
              <option value="Phone">Phone</option>
              <option value="Anonymous chat">Anonymous chat</option>
            </select>
          </div>

          <div className="flex gap-4">
            <button type="submit" className="btn-primary flex-1">
              Create Offer
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Chat Modal */}
      <Modal
        isOpen={showChatModal}
        onClose={() => {
          setShowChatModal(false);
          setChatMessage('');
          setChatThread(null);
        }}
        title={`Chat with ${users.find(u => u.id === selectedOffer?.userId)?.name || 'User'}`}
        size="md"
      >
        {selectedOffer && (
          <div className="space-y-4">
            <div className="bg-offwhite rounded-lg p-4">
              <p className="text-sm text-taupe">Conversation about:</p>
              <p className="font-medium mt-2">{selectedOffer.title}</p>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto min-h-[200px]">
              {chatThread && chatThread.messages.length > 0 ? (
                chatThread.messages.map((msg, idx) => {
                  const sender = users.find(u => u.id === msg.senderId);
                  const isMe = msg.senderId === user?.id;
                  return (
                    <div
                      key={idx}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 ${
                          isMe
                            ? 'bg-sage text-white'
                            : 'bg-mint/30 text-charcoal'
                        }`}
                      >
                        {!isMe && (
                          <p className="text-xs font-medium mb-1 opacity-70">
                            {msg.anonymous ? 'Anonymous' : sender?.name || 'User'}
                          </p>
                        )}
                        <p className="text-sm">{msg.text}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(msg.date).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex justify-end">
                  <div className="bg-sage text-white rounded-lg px-4 py-2 max-w-[80%]">
                    <p className="text-sm">Hi! I'm interested in your offer.</p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendChatMessage()}
                placeholder="Type a message..."
                className="input-field flex-1"
              />
              <button
                onClick={handleSendChatMessage}
                className="btn-primary"
                disabled={!chatMessage.trim()}
              >
                Send
              </button>
            </div>
            {selectedOffer.contactPreference === 'Phone' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <p><strong>Note:</strong> This user prefers phone contact: {users.find(u => u.id === selectedOffer.userId)?.phone || 'N/A'}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
