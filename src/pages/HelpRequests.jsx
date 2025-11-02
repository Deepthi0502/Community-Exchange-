import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, X, AlertCircle, HelpCircle, MapPin, Clock, CheckCircle, IndianRupee } from 'lucide-react';
import { getUsers, getCurrentUser } from '../lib/storage';
import { Modal } from '../components/Modal';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { StatusChip } from '../components/StatusChip';
import { useToast } from '../contexts/ToastContext';
import { useRequests } from '../contexts/RequestsContext';

export const HelpRequests = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Borrowing',
    urgency: 'Normal',
    location: '',
    photoPreview: null,
    depositRequired: 0,
  });
  const [filters, setFilters] = useState({
    category: 'all',
    distance: 'all',
    sort: 'newest',
    search: searchParams.get('search') || '',
  });
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const { requests, createRequest, offerHelp, loadData } = useRequests();
  const users = getUsers();
  const currentUser = getCurrentUser();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [requests, filters]);

  const applyFilters = () => {
    let filtered = requests.filter(r => r.status !== 'completed' && !r.solved);

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(searchLower) ||
          r.description.toLowerCase().includes(searchLower)
      );
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter((r) => r.category === filters.category);
    }

    // Sort
    switch (filters.sort) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case 'urgent':
        filtered.sort((a, b) => {
          if (a.urgency === 'Urgent' && b.urgency !== 'Urgent') return -1;
          if (a.urgency !== 'Urgent' && b.urgency === 'Urgent') return 1;
          return new Date(b.date) - new Date(a.date);
        });
        break;
      case 'nearest':
        filtered.sort(() => Math.random() - 0.5); // Mock nearest
        break;
    }

    setFilteredRequests(filtered);
  };

  const handleOfferHelp = (request) => {
    setSelectedRequest(request);
    setShowOfferModal(true);
  };

  const confirmOffer = () => {
    if (!selectedRequest || !user) return;
    
    offerHelp(selectedRequest.id, user.id, 'I can help with this request!');
    showToast('Your offer has been submitted!', 'success');
    setShowOfferModal(false);
    setSelectedRequest(null);
    loadData();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.depositRequired < 0) newErrors.depositRequired = 'Deposit cannot be negative';
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      createRequest({
        userId: user?.id,
        ...formData,
        status: 'active',
      });
      showToast('Help request created successfully!', 'success');
      setShowCreateModal(false);
      setFormData({
        title: '',
        description: '',
        category: 'Borrowing',
        urgency: 'Normal',
        location: '',
        photoPreview: null,
        depositRequired: 0,
      });
      loadData();
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, photoPreview: URL.createObjectURL(file) });
    }
  };

  const handleMarkSolved = (id) => {
    updateRequest(id, { solved: true });
    showToast('Request marked as solved!', 'success');
    loadRequests();
  };

  const categories = ['Borrowing', 'Tech Help', 'Emotional Support', 'Errand', 'Tutoring', 'Pet Care', 'Other'];

  const getDistance = () => (Math.random() * 5 + 0.5).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold">Help Requests</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Request
        </button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-taupe" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search requests..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="input-field"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={filters.distance}
              onChange={(e) => setFilters({ ...filters, distance: e.target.value })}
              className="input-field"
            >
              <option value="all">Any Distance</option>
              <option value="2km">Within 2km</option>
              <option value="5km">Within 5km</option>
              <option value="10km">Within 10km</option>
            </select>
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="input-field"
            >
              <option value="newest">Newest First</option>
              <option value="urgent">Urgent First</option>
              <option value="nearest">Nearest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRequests.map((request) => {
          const requestUser = users.find((u) => u.id === request.userId);
          const distance = getDistance();
          return (
            <div
              key={request.id}
              className="card hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedRequest(request);
                setShowDetailsModal(true);
              }}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-lg flex-1">{request.title}</h3>
                {request.urgency === 'Urgent' && (
                  <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Urgent
                  </span>
                )}
              </div>
              <p className="text-sm text-taupe mb-3 line-clamp-2">{request.description}</p>
              <div className="flex items-center gap-2 mb-2">
                <StatusChip status={request.status || 'active'} />
                {request.depositRequired > 0 && (
                  <span className="text-xs text-blue-600 flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" />
                    {request.depositRequired}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-taupe mb-3">
                <span className="bg-sage/20 text-charcoal px-2 py-1 rounded">{request.category}</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {distance} km
                </span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-sage rounded-full flex items-center justify-center text-white text-xs">
                    {requestUser?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-medium">{requestUser?.name || 'Anonymous'}</span>
                  {requestUser?.verified && <VerifiedBadge />}
                </div>
                {request.userId !== user?.id && request.status === 'active' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOfferHelp(request);
                    }}
                    className="btn-primary text-xs px-3 py-1"
                  >
                    Offer Help
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredRequests.length === 0 && (
        <div className="card text-center py-12">
          <HelpCircle className="w-12 h-12 text-midgray mx-auto mb-4" />
          <p className="text-taupe">No help requests found</p>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Help Request"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Help Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className={`input-field ${errors.title ? 'border-red-500' : ''}`}
              placeholder="What do you need help with?"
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
              placeholder="Describe what you need..."
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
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
              <label className="block text-sm font-medium mb-2">Urgency</label>
              <select
                value={formData.urgency}
                onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                className="input-field"
              >
                <option value="Normal">Normal</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="input-field"
              placeholder="Your location"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Security Deposit (₹) - Optional</label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-taupe" />
              <input
                type="number"
                min="0"
                value={formData.depositRequired}
                onChange={(e) => setFormData({ ...formData, depositRequired: parseFloat(e.target.value) || 0 })}
                className={`input-field pl-10 ${errors.depositRequired ? 'border-red-500' : ''}`}
                placeholder="0"
              />
            </div>
            <p className="text-xs text-taupe mt-1">Set a deposit amount to ensure commitment</p>
            {errors.depositRequired && <p className="mt-1 text-sm text-red-600">{errors.depositRequired}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Photo (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="input-field"
            />
            {formData.photoPreview && (
              <img
                src={formData.photoPreview}
                alt="Preview"
                className="mt-2 w-32 h-32 object-cover rounded-lg"
              />
            )}
          </div>

          <div className="flex gap-4">
            <button type="submit" className="btn-primary flex-1">
              Submit Request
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

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title={selectedRequest?.title}
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div>
              <p className="text-taupe">{selectedRequest.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusChip status={selectedRequest.status || 'active'} />
              <span className="bg-sage/20 text-charcoal px-3 py-1 rounded-full text-sm">
                {selectedRequest.category}
              </span>
              {selectedRequest.urgency === 'Urgent' && (
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  Urgent
                </span>
              )}
              {selectedRequest.depositRequired > 0 && (
                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                  <IndianRupee className="w-4 h-4" />
                  {selectedRequest.depositRequired} Deposit
                </span>
              )}
            </div>
            {selectedRequest.location && (
              <div className="flex items-center gap-2 text-sm text-taupe">
                <MapPin className="w-4 h-4" />
                {selectedRequest.location}
              </div>
            )}
            {selectedRequest.userId !== user?.id && selectedRequest.status === 'active' && (
              <div className="pt-4 border-t">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    handleOfferHelp(selectedRequest);
                  }}
                  className="btn-primary w-full"
                >
                  Offer Help
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Offer Help Modal */}
      <Modal
        isOpen={showOfferModal}
        onClose={() => setShowOfferModal(false)}
        title="Offer Help"
      >
        {selectedRequest && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-semibold mb-2">{selectedRequest.title}</h3>
              <p className="text-sm text-taupe mb-3">{selectedRequest.description}</p>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-white px-2 py-1 rounded">{selectedRequest.category}</span>
                {selectedRequest.depositRequired > 0 && (
                  <span className="bg-white px-2 py-1 rounded flex items-center gap-1">
                    <IndianRupee className="w-3 h-3" />
                    {selectedRequest.depositRequired} deposit required
                  </span>
                )}
              </div>
            </div>
            {selectedRequest.depositRequired > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> A security deposit of ₹{selectedRequest.depositRequired} will be required if the requester accepts your offer.
                </p>
              </div>
            )}
            <div className="flex gap-4">
              <button
                onClick={confirmOffer}
                className="btn-primary flex-1"
              >
                Confirm Offer
              </button>
              <button
                onClick={() => setShowOfferModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </Modal>
    </div>
  );
};
