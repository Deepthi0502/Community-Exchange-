import { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HelpCircle, Heart, Users, MessageSquare, MapPin, Clock, TrendingUp, IndianRupee, CheckCircle, Star } from 'lucide-react';
import { getCurrentUser, getUsers } from '../lib/storage';
import { ProgressRing } from '../components/ProgressRing';
import { StatusChip } from '../components/StatusChip';
import { Modal } from '../components/Modal';
import { useRequests } from '../contexts/RequestsContext';
import { useToast } from '../contexts/ToastContext';

// Dynamically import MapView to avoid SSR issues
const MapView = lazy(() => import('../components/MapView').then(module => ({ default: module.MapView })));

export const Dashboard = () => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const users = getUsers();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);
  const { requests, helpOffers, escrow, getMyRequestOffers, acceptOffer, payDeposit, markCompleted, confirmCompletion, submitRating, loadData } = useRequests();
  const { showToast } = useToast();

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const userRequests = requests.filter(r => r.userId === user?.id && !r.solved && r.status !== 'completed');
  const myPendingOffers = getMyRequestOffers(user?.id);
  const myAcceptedRequests = requests.filter(r => 
    r.userId === user?.id && (r.status === 'in_progress' || r.status === 'pending_deposit')
  );
  const helperTasks = requests.filter(r => 
    r.acceptedHelperId === user?.id && (r.status === 'in_progress' || r.status === 'pending_deposit')
  );
  const trustScore = user?.trustScore || 50;
  
  // Calculate deposits in escrow
  const myEscrow = escrow.filter(e => 
    e.requesterId === user?.id && (e.status === 'held' || e.status === 'paid')
  );
  const depositsInEscrow = myEscrow.reduce((sum, e) => sum + e.amount, 0);

  useEffect(() => {
    loadData();
  }, []);

  const handleAcceptOffer = (offer) => {
    setSelectedOffer(offer);
    const request = requests.find(r => r.id === offer.requestId);
    setSelectedRequest(request);
    if (request?.depositRequired > 0) {
      setShowDepositModal(true);
    } else {
      setShowAcceptModal(true);
    }
  };

  const confirmAcceptOffer = () => {
    if (!selectedOffer || !selectedRequest) return;
    
    acceptOffer(selectedOffer.id, selectedRequest.depositRequired || 0);
    showToast('Offer accepted! Request is now in progress.', 'success');
    setShowAcceptModal(false);
    setShowDepositModal(false);
    setSelectedOffer(null);
    setSelectedRequest(null);
    loadData();
  };

  const handlePayDeposit = () => {
    if (!selectedRequest) return;
    
    payDeposit(selectedRequest.id);
    showToast('Deposit paid successfully! Request is now in progress.', 'success');
    setShowDepositModal(false);
    setSelectedOffer(null);
    setSelectedRequest(null);
    loadData();
  };

  const handleMarkComplete = (requestId) => {
    markCompleted(requestId, user?.id);
    const request = requests.find(r => r.id === requestId);
    if (request && request.completedBy?.length >= 1) {
      // Check if both parties completed
      const isRequester = request.userId === user?.id;
      const otherUser = isRequester ? request.acceptedHelperId : request.userId;
      const otherCompleted = request.completedBy?.includes(otherUser);
      
      if (request.completedBy?.length >= 2 || otherCompleted) {
        setSelectedRequest(request);
        setShowCompletionModal(true);
      } else {
        showToast('Marked as completed! Waiting for the other party...', 'info');
      }
    } else {
      showToast('Marked as completed! Waiting for the other party...', 'info');
    }
    loadData();
  };

  const handleConfirmCompletion = () => {
    if (!selectedRequest) return;
    
    confirmCompletion(selectedRequest.id);
    showToast('Task completed! Deposit released and trust scores updated.', 'success');
    setShowCompletionModal(false);
    setSelectedRequest(null);
    
    // Show rating modal after a brief delay
    setTimeout(() => {
      setShowRatingModal(true);
      setSelectedRequest(selectedRequest);
    }, 500);
    loadData();
  };

  const handleSubmitRating = () => {
    if (!selectedRequest) return;
    
    submitRating(selectedRequest.id, user?.id, rating, reviewText);
    showToast('Thank you for your rating!', 'success');
    setShowRatingModal(false);
    setSelectedRequest(null);
    setRating(5);
    setReviewText('');
    loadData();
  };

  const recentActivity = [
    { type: 'request', text: 'Created a new help request', time: '2 hours ago' },
    { type: 'offer', text: 'Someone responded to your offer', time: '5 hours ago' },
    { type: 'message', text: 'New message from a neighbor', time: '1 day ago' },
    { type: 'trust', text: 'Your trust score increased!', time: '2 days ago' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Card */}
      <div className="card bg-gradient-to-br from-sage/10 to-mint/10">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div>
            <ProgressRing score={trustScore} size={100} />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold mb-2">Hi {user?.name || 'there'}!</h1>
            <p className="text-taupe mb-4">
              Welcome back to Community Help Exchange. Ready to make a difference today?
            </p>
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              <button
                onClick={() => navigate('/requests')}
                className="btn-primary inline-flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4" />
                Ask for Help
              </button>
              <button
                onClick={() => navigate('/offers')}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Heart className="w-4 h-4" />
                Offer Help
              </button>
              <Link
                to="/groups"
                className="btn-secondary inline-flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                Join Group
              </Link>
              <button
                onClick={() => navigate('/messages')}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Start Chat
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-taupe">Active Requests</h3>
            <HelpCircle className="w-5 h-5 text-sage" />
          </div>
          <p className="text-3xl font-bold text-charcoal">{userRequests.length}</p>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-taupe">Pending Offers</h3>
            <Heart className="w-5 h-5 text-mint" />
          </div>
          <p className="text-3xl font-bold text-charcoal">{myPendingOffers.length}</p>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-taupe">Trust Score</h3>
            <TrendingUp className="w-5 h-5 text-sage" />
          </div>
          <p className="text-3xl font-bold text-charcoal">{trustScore}%</p>
        </div>
        <div className="card hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-taupe">In Escrow</h3>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-3xl font-bold text-charcoal">₹{depositsInEscrow}</p>
        </div>
      </div>

      {/* Pending Requests Section */}
      {myPendingOffers.length > 0 && (
        <div className="card bg-blue-50 border border-blue-200">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-blue-600" />
            Pending Offers ({myPendingOffers.length})
          </h2>
          <div className="space-y-3">
            {myPendingOffers.map((offer) => {
              const request = requests.find(r => r.id === offer.requestId);
              const helper = users.find(u => u.id === offer.helperId);
              if (!request) return null;
              
              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-4 rounded-lg border border-blue-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{request.title}</h3>
                        <StatusChip status={request.status || 'active'} />
                      </div>
                      <p className="text-sm text-taupe mb-2">Offered by <strong>{helper?.name || 'Helper'}</strong></p>
                      {request.depositRequired > 0 && (
                        <p className="text-sm text-blue-600 mb-2 flex items-center gap-1">
                          <IndianRupee className="w-4 h-4" />
                          {request.depositRequired} deposit required
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleAcceptOffer(offer)}
                      className="btn-primary ml-4"
                    >
                      Accept Helper
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Requests & Helper Tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* My Active Requests */}
        {myAcceptedRequests.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">My Active Requests</h2>
            <div className="space-y-3">
              {myAcceptedRequests.map((request) => {
                const helper = users.find(u => u.id === request.acceptedHelperId);
                return (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-offwhite p-4 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{request.title}</h3>
                        <div className="flex items-center gap-2 mb-2">
                          <StatusChip status={request.status} />
                          {helper && (
                            <span className="text-sm text-taupe">Helper: {helper.name}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {request.status === 'in_progress' && (
                      <button
                        onClick={() => handleMarkComplete(request.id)}
                        className="btn-secondary text-sm w-full mt-2 inline-flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark as Completed
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Helper Tasks */}
        {helperTasks.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Tasks I'm Helping With</h2>
            <div className="space-y-3">
              {helperTasks.map((request) => {
                const requester = users.find(u => u.id === request.userId);
                return (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-mint/20 p-4 rounded-lg"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{request.title}</h3>
                        <div className="flex items-center gap-2 mb-2">
                          <StatusChip status={request.status} />
                          {requester && (
                            <span className="text-sm text-taupe">For: {requester.name}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    {request.status === 'in_progress' && (
                      <button
                        onClick={() => handleMarkComplete(request.id)}
                        className="btn-secondary text-sm w-full mt-2 inline-flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Mark as Completed
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Map Area */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sage" />
            Nearby Requests (5-6km radius)
          </h2>
          <div className="bg-offwhite rounded-lg overflow-hidden" style={{ height: '400px' }}>
            <Suspense fallback={<div className="flex items-center justify-center h-full text-taupe">Loading map...</div>}>
              <MapView currentUser={user} users={users} requests={requests.filter(r => !r.solved && r.status !== 'completed')} />
            </Suspense>
          </div>
          <div className="flex gap-4 mt-3 text-xs text-taupe justify-center">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Urgent</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Normal</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Users</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-sage" />
            Recent Activity
          </h2>
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 bg-offwhite rounded-lg hover:bg-midgray/10 transition-colors"
              >
                <div className="w-8 h-8 bg-sage rounded-full flex items-center justify-center flex-shrink-0">
                  {activity.type === 'request' && <HelpCircle className="w-4 h-4 text-white" />}
                  {activity.type === 'offer' && <Heart className="w-4 h-4 text-white" />}
                  {activity.type === 'message' && <MessageSquare className="w-4 h-4 text-white" />}
                  {activity.type === 'trust' && <TrendingUp className="w-4 h-4 text-white" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.text}</p>
                  <p className="text-xs text-taupe">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Accept Offer Modal */}
      <Modal
        isOpen={showAcceptModal}
        onClose={() => {
          setShowAcceptModal(false);
          setSelectedOffer(null);
          setSelectedRequest(null);
        }}
        title="Accept Helper Offer"
      >
        {selectedOffer && selectedRequest && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-semibold mb-2">{selectedRequest.title}</h3>
              <p className="text-sm text-taupe mb-2">{selectedRequest.description}</p>
              <p className="text-sm">
                Helper: <strong>{users.find(u => u.id === selectedOffer.helperId)?.name || 'Helper'}</strong>
              </p>
            </div>
            <p className="text-sm text-taupe">Are you sure you want to accept this offer?</p>
            <div className="flex gap-4">
              <button onClick={confirmAcceptOffer} className="btn-primary flex-1">
                Yes, Accept
              </button>
              <button
                onClick={() => {
                  setShowAcceptModal(false);
                  setSelectedOffer(null);
                  setSelectedRequest(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </Modal>

      {/* Deposit Payment Modal */}
      <Modal
        isOpen={showDepositModal}
        onClose={() => {
          setShowDepositModal(false);
          setSelectedOffer(null);
          setSelectedRequest(null);
        }}
        title="Security Deposit Required"
      >
        {selectedRequest && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-lg font-semibold text-yellow-800 mb-2">
                A deposit of ₹{selectedRequest.depositRequired} is required to confirm this request.
              </p>
              <p className="text-sm text-yellow-700">
                This deposit ensures commitment from both parties and will be released upon successful completion.
              </p>
            </div>
            <div className="bg-offwhite rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-taupe">Request:</span>
                <span className="font-medium">{selectedRequest.title}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-taupe">Helper:</span>
                <span className="font-medium">
                  {users.find(u => u.id === selectedOffer?.helperId)?.name || 'Helper'}
                </span>
              </div>
              <div className="flex items-center justify-between border-t pt-2 mt-2">
                <span className="font-semibold">Deposit Amount:</span>
                <span className="font-bold text-lg text-blue-600 flex items-center gap-1">
                  <IndianRupee className="w-5 h-5" />
                  {selectedRequest.depositRequired}
                </span>
              </div>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  confirmAcceptOffer();
                  setTimeout(() => handlePayDeposit(), 300);
                }}
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
              >
                <IndianRupee className="w-4 h-4" />
                Pay Deposit
              </button>
              <button
                onClick={() => {
                  setShowDepositModal(false);
                  setSelectedOffer(null);
                  setSelectedRequest(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </Modal>

      {/* Completion Confirmation Modal */}
      <Modal
        isOpen={showCompletionModal}
        onClose={() => {
          setShowCompletionModal(false);
          setSelectedRequest(null);
        }}
        title="Confirm Completion"
      >
        {selectedRequest && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 mb-2">
                Both parties have marked this task as completed!
              </p>
              <p className="text-sm text-green-700">
                Confirm to release the deposit and update trust scores.
              </p>
            </div>
            <div className="bg-offwhite rounded-lg p-4">
              <h3 className="font-semibold mb-2">{selectedRequest.title}</h3>
              {selectedRequest.depositRequired > 0 && (
                <p className="text-sm text-taupe">
                  Deposit of ₹{selectedRequest.depositRequired} will be released.
                </p>
              )}
              <p className="text-sm text-taupe mt-2">
                Both users' trust scores will increase by +5.
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleConfirmCompletion}
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                Confirm Completion
              </button>
              <button
                onClick={() => {
                  setShowCompletionModal(false);
                  setSelectedRequest(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </Modal>

      {/* Rating Modal */}
      <Modal
        isOpen={showRatingModal}
        onClose={() => {
          setShowRatingModal(false);
          setSelectedRequest(null);
          setRating(5);
          setReviewText('');
        }}
        title="Rate Your Experience"
      >
        {selectedRequest && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h3 className="font-semibold mb-2">{selectedRequest.title}</h3>
              <p className="text-sm text-taupe">How was your experience?</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Rating (1-5 stars)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-2 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-midgray'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Review (optional)</label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="input-field"
                rows="4"
                placeholder="Share your experience..."
              />
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleSubmitRating}
                className="btn-primary flex-1"
              >
                Submit Rating
              </button>
              <button
                onClick={() => {
                  setShowRatingModal(false);
                  setSelectedRequest(null);
                  setRating(5);
                  setReviewText('');
                }}
                className="btn-secondary flex-1"
              >
                Skip
              </button>
            </div>
          </motion.div>
        )}
      </Modal>
    </div>
  );
};
