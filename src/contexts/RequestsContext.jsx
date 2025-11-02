import { createContext, useContext, useState, useEffect } from 'react';
import { 
  getRequests, 
  getUsers, 
  getCurrentUser, 
  setStorage, 
  getStorage,
  STORAGE_KEYS,
  updateRequest,
  addRequest as addRequestToStorage,
} from '../lib/storage';

const RequestsContext = createContext();

export const RequestsProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [helpOffers, setHelpOffers] = useState([]);
  const [escrow, setEscrow] = useState([]); // Store deposits: { requestId, amount, helperId, requesterId, status: 'held' | 'paid' | 'released' }

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setRequests(getRequests());
    const offersData = getStorage(STORAGE_KEYS.HELP_OFFERS) || [];
    setHelpOffers(offersData);
    const escrowData = localStorage.getItem('che_escrow');
    if (escrowData) {
      setEscrow(JSON.parse(escrowData));
    }
  };

  const saveEscrow = (escrowData) => {
    setEscrow(escrowData);
    localStorage.setItem('che_escrow', JSON.stringify(escrowData));
  };

  // Create request
  const createRequest = (requestData) => {
    const newRequest = addRequestToStorage(requestData);
    loadData();
    return newRequest;
  };

  // Offer help
  const offerHelp = (requestId, helperId, message = '') => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return null;

    const offers = getStorage(STORAGE_KEYS.HELP_OFFERS) || [];
    const newOffer = {
      id: `help-offer-${Date.now()}`,
      requestId,
      helperId,
      requesterId: request.userId,
      message,
      status: 'pending',
      date: new Date().toISOString(),
    };
    offers.push(newOffer);
    setStorage(STORAGE_KEYS.HELP_OFFERS, offers);
    loadData();
    return newOffer;
  };

  // Accept helper offer
  const acceptOffer = (offerId, depositAmount = 0) => {
    const currentOffers = getStorage(STORAGE_KEYS.HELP_OFFERS) || [];
    const offer = currentOffers.find(o => o.id === offerId);
    if (!offer) return null;

    // Update offer status
    const offerIndex = currentOffers.findIndex(o => o.id === offerId);
    currentOffers[offerIndex].status = 'accepted';
    setStorage(STORAGE_KEYS.HELP_OFFERS, currentOffers);

    // Update request status
    const request = requests.find(r => r.id === offer.requestId);
    if (request) {
      const updatedRequests = requests.map(r => 
        r.id === offer.requestId
          ? {
              ...r,
              status: depositAmount > 0 ? 'pending_deposit' : 'in_progress',
              acceptedHelperId: offer.helperId,
            }
          : r
      );
      setStorage(STORAGE_KEYS.REQUESTS, updatedRequests);
      
      // Create escrow entry if deposit required
      if (depositAmount > 0) {
        const escrowData = getEscrowData();
        escrowData.push({
          id: `escrow-${Date.now()}`,
          requestId: offer.requestId,
          amount: depositAmount,
          helperId: offer.helperId,
          requesterId: offer.requesterId,
          status: 'held',
          date: new Date().toISOString(),
        });
        saveEscrow(escrowData);
      }
    }

    loadData();
    return offer;
  };

  // Pay deposit
  const payDeposit = (requestId) => {
    const escrowData = getEscrowData();
    const escrowIndex = escrowData.findIndex(e => e.requestId === requestId && e.status === 'held');
    
    if (escrowIndex !== -1) {
      escrowData[escrowIndex].status = 'paid';
      
      // Update request status to in_progress
      const updatedRequests = requests.map(r => 
        r.id === requestId 
          ? { ...r, status: 'in_progress' }
          : r
      );
      setStorage(STORAGE_KEYS.REQUESTS, updatedRequests);
      saveEscrow(escrowData);
      loadData();
      return true;
    }
    return false;
  };

  // Mark task as completed
  const markCompleted = (requestId, userId) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return false;

    const updatedRequests = requests.map(r => {
      if (r.id === requestId) {
        const completedBy = r.completedBy || [];
        if (!completedBy.includes(userId)) {
          completedBy.push(userId);
        }
        
        // If both parties completed, mark as fully completed
        const isRequester = r.userId === userId;
        const isHelper = r.acceptedHelperId === userId;
        
        if (isRequester || isHelper) {
          return {
            ...r,
            completedBy,
            status: completedBy.length >= 2 ? 'completed' : r.status,
          };
        }
      }
      return r;
    });

    setStorage(STORAGE_KEYS.REQUESTS, updatedRequests);
    loadData();
    return true;
  };

  // Confirm completion and release deposit
  const confirmCompletion = (requestId) => {
    const request = requests.find(r => r.id === requestId);
    if (!request || request.status !== 'completed') return false;

    // Release deposit
    const escrowData = getEscrowData();
    const escrowIndex = escrowData.findIndex(e => e.requestId === requestId);
    
    if (escrowIndex !== -1 && escrowData[escrowIndex].status === 'paid') {
      escrowData[escrowIndex].status = 'released';
      saveEscrow(escrowData);
    }

    // Update trust scores
    const users = getUsers();
    const updatedUsers = users.map(user => {
      if (user.id === request.userId || user.id === request.acceptedHelperId) {
        return {
          ...user,
          trustScore: Math.min(100, (user.trustScore || 50) + 5),
        };
      }
      return user;
    });
    setStorage(STORAGE_KEYS.USERS, updatedUsers);

    loadData();
    return true;
  };

  // Submit rating
  const submitRating = (requestId, userId, rating, review = '') => {
    const requests = getRequests();
    const requestIndex = requests.findIndex(r => r.id === requestId);
    
    if (requestIndex !== -1) {
      const updatedRequests = [...requests];
      const ratings = updatedRequests[requestIndex].ratings || [];
      ratings.push({
        userId,
        rating,
        review,
        date: new Date().toISOString(),
      });
      updatedRequests[requestIndex].ratings = ratings;
      setStorage(STORAGE_KEYS.REQUESTS, updatedRequests);
      loadData();
      return true;
    }
    return false;
  };

  const getEscrowData = () => {
    const data = localStorage.getItem('che_escrow');
    return data ? JSON.parse(data) : [];
  };

  // Get pending offers for a request
  const getPendingOffers = (requestId) => {
    return helpOffers.filter(o => o.requestId === requestId && o.status === 'pending');
  };

  // Get offers for current user's requests
  const getMyRequestOffers = (userId) => {
    const userRequests = requests.filter(r => r.userId === userId);
    return helpOffers.filter(o => 
      userRequests.some(r => r.id === o.requestId) && o.status === 'pending'
    );
  };

  const value = {
    requests,
    helpOffers,
    escrow,
    createRequest,
    offerHelp,
    acceptOffer,
    payDeposit,
    markCompleted,
    confirmCompletion,
    submitRating,
    getPendingOffers,
    getMyRequestOffers,
    loadData,
  };

  return (
    <RequestsContext.Provider value={value}>
      {children}
    </RequestsContext.Provider>
  );
};

export const useRequests = () => {
  const context = useContext(RequestsContext);
  if (!context) {
    throw new Error('useRequests must be used within RequestsProvider');
  }
  return context;
};

