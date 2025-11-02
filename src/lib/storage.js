// localStorage utilities

export const STORAGE_KEYS = {
  CURRENT_USER: 'che_currentUser',
  USERS: 'che_users',
  REQUESTS: 'che_requests',
  OFFERS: 'che_offers',
  HELP_OFFERS: 'che_helpOffers', // Offers to help with requests
  CHATS: 'che_chats',
  GROUPS: 'che_groups',
};

export const getStorage = (key) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return null;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
    return false;
  }
};

export const getCurrentUser = () => {
  return getStorage(STORAGE_KEYS.CURRENT_USER);
};

export const setCurrentUser = (user) => {
  return setStorage(STORAGE_KEYS.CURRENT_USER, user);
};

export const clearCurrentUser = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const getUsers = () => {
  return getStorage(STORAGE_KEYS.USERS) || [];
};

export const addUser = (user) => {
  const users = getUsers();
  const newUser = { ...user, id: Date.now().toString() };
  users.push(newUser);
  setStorage(STORAGE_KEYS.USERS, users);
  return newUser;
};

export const getRequests = () => {
  return getStorage(STORAGE_KEYS.REQUESTS) || [];
};

export const addRequest = (request) => {
  const requests = getRequests();
  const users = getUsers();
  const requestUser = users.find(u => u.id === request.userId);
  
  // Use user's coordinates if available, otherwise assign based on location text
  let coordinates = requestUser?.coordinates || null;
  if (!coordinates && request.location) {
    // Assign coordinates based on location (mock)
    const locationCoords = {
      'Downtown': { lat: 40.7128, lng: -74.0060 },
      'Park District': { lat: 40.7850, lng: -73.9740 },
      'Midtown': { lat: 40.7589, lng: -73.9851 },
      'Riverside': { lat: 40.7580, lng: -73.9855 },
      'Westside': { lat: 40.7710, lng: -74.0000 },
    };
    const locationKey = Object.keys(locationCoords).find(loc => 
      request.location.toLowerCase().includes(loc.toLowerCase())
    );
    coordinates = locationKey ? locationCoords[locationKey] : { lat: 40.7128, lng: -74.0060 };
  }
  
  const newRequest = { 
    ...request, 
    id: Date.now().toString(), 
    date: new Date().toISOString(), 
    solved: false,
    status: request.status || 'active',
    depositRequired: request.depositRequired || 0,
    acceptedHelperId: null,
    completedBy: [],
    ratings: [],
    coordinates: coordinates || requestUser?.coordinates || { lat: 40.7128, lng: -74.0060 }
  };
  requests.push(newRequest);
  setStorage(STORAGE_KEYS.REQUESTS, requests);
  return newRequest;
};

export const updateRequest = (id, updates) => {
  const requests = getRequests();
  const index = requests.findIndex(r => r.id === id);
  if (index !== -1) {
    requests[index] = { ...requests[index], ...updates };
    setStorage(STORAGE_KEYS.REQUESTS, requests);
    return requests[index];
  }
  return null;
};

export const getOffers = () => {
  return getStorage(STORAGE_KEYS.OFFERS) || [];
};

export const addOffer = (offer) => {
  const offers = getOffers();
  const newOffer = { ...offer, id: Date.now().toString(), date: new Date().toISOString() };
  offers.push(newOffer);
  setStorage(STORAGE_KEYS.OFFERS, offers);
  return newOffer;
};

export const getChats = () => {
  return getStorage(STORAGE_KEYS.CHATS) || [];
};

export const addChatMessage = (threadId, message) => {
  const chats = getChats();
  let thread = chats.find(c => c.threadId === threadId);
  
  if (!thread) {
    thread = { threadId, participants: message.senderId ? [message.senderId] : [], messages: [] };
    chats.push(thread);
  }
  
  thread.messages.push({ ...message, date: new Date().toISOString() });
  if (message.senderId && !thread.participants.includes(message.senderId)) {
    thread.participants.push(message.senderId);
  }
  
  setStorage(STORAGE_KEYS.CHATS, chats);
  return thread;
};

export const getGroups = () => {
  return getStorage(STORAGE_KEYS.GROUPS) || [];
};

export const addGroupPost = (groupId, post) => {
  const groups = getGroups();
  const group = groups.find(g => g.id === groupId);
  if (group) {
    if (!group.posts) group.posts = [];
    group.posts.push({ ...post, id: Date.now().toString(), date: new Date().toISOString() });
    setStorage(STORAGE_KEYS.GROUPS, groups);
    return group;
  }
  return null;
};

export const joinGroup = (groupId, userId) => {
  const groups = getGroups();
  const group = groups.find(g => g.id === groupId);
  if (group) {
    if (!group.members) group.members = [];
    if (!group.members.includes(userId)) {
      group.members.push(userId);
      setStorage(STORAGE_KEYS.GROUPS, groups);
    }
  }
  
  const users = getUsers();
  const user = users.find(u => u.id === userId);
  if (user) {
    if (!user.groups) user.groups = [];
    if (!user.groups.includes(groupId)) {
      user.groups.push(groupId);
      setStorage(STORAGE_KEYS.USERS, users);
    }
  }
};
