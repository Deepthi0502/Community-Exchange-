// Seed mock data if localStorage is empty

import { STORAGE_KEYS, setStorage, getStorage } from './storage.js';

export const seedMockData = () => {
  // Check if data already exists
  if (getStorage(STORAGE_KEYS.USERS)?.length > 0) {
    return; // Data already seeded
  }

  const mockUsers = [
    {
      id: '1',
      name: 'Sarah Chen',
      email: 'sarah@example.com',
      password: 'password123',
      phone: '555-0101',
      city: 'Downtown',
      role: 'Both',
      about: 'Community organizer passionate about helping neighbors.',
      skills: ['Tech Help', 'Tutoring', 'Pet Care'],
      verified: true,
      trustScore: 95,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7128, lng: -74.0060 } // NYC Downtown area
    },
    {
      id: '2',
      name: 'Mike Johnson',
      email: 'mike@example.com',
      password: 'password123',
      phone: '555-0102',
      city: 'Riverside',
      role: 'Helper',
      about: 'Retired engineer offering tech support and home repairs.',
      skills: ['Tech Help', 'Home Repair'],
      verified: true,
      trustScore: 88,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7580, lng: -73.9855 } // ~5.5km from downtown
    },
    {
      id: '3',
      name: 'Emma Williams',
      email: 'emma@example.com',
      password: 'password123',
      phone: '555-0103',
      city: 'Park District',
      role: 'Seeker',
      about: 'Single mom looking for occasional help with errands.',
      skills: [],
      verified: false,
      trustScore: 72,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7850, lng: -73.9740 } // ~5.8km from downtown
    },
    {
      id: '4',
      name: 'David Kumar',
      email: 'david@example.com',
      password: 'password123',
      phone: '555-0104',
      city: 'Midtown',
      role: 'Both',
      about: 'Student and part-time tutor.',
      skills: ['Tutoring', 'Emotional Support'],
      verified: true,
      trustScore: 81,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7589, lng: -73.9851 } // ~5.2km from downtown
    },
    {
      id: '5',
      name: 'Lisa Martinez',
      email: 'lisa@example.com',
      password: 'password123',
      phone: '555-0105',
      city: 'Downtown',
      role: 'Helper',
      about: 'Nurse offering health advice and emotional support.',
      skills: ['Emotional Support', 'Health Advice'],
      verified: true,
      trustScore: 92,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7140, lng: -74.0055 } // ~0.1km from downtown center
    },
    {
      id: '6',
      name: 'Tom Anderson',
      email: 'tom@example.com',
      password: 'password123',
      phone: '555-0106',
      city: 'Westside',
      role: 'Seeker',
      about: 'Looking for help with pet care and tech issues.',
      skills: [],
      verified: false,
      trustScore: 65,
      avatar: null,
      groups: [],
      coordinates: { lat: 40.7710, lng: -74.0000 } // ~6.5km from downtown (outside radius)
    }
  ];

  const mockRequests = [
    {
      id: 'r1',
      userId: '3',
      title: 'Need help moving a couch',
      description: 'Moving a couch from second floor to ground floor. Need 2-3 people for about an hour.',
      category: 'Errand',
      urgency: 'Normal',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Park District, 123 Oak St',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 0,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7850, lng: -73.9740 } // Same as user 3
    },
    {
      id: 'r2',
      userId: '3',
      title: 'Laptop won\'t start - need tech help',
      description: 'My laptop suddenly won\'t turn on. Any tech-savvy neighbor available?',
      category: 'Tech Help',
      urgency: 'Urgent',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Park District',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 500,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7860, lng: -73.9730 } // Near user 3
    },
    {
      id: 'r3',
      userId: '6',
      title: 'Dog walking needed this weekend',
      description: 'Going out of town, need someone to walk my dog Saturday and Sunday morning.',
      category: 'Pet Care',
      urgency: 'Normal',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Westside',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 0,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7710, lng: -74.0000 } // Same as user 6 (outside radius)
    },
    {
      id: 'r4',
      userId: '1',
      title: 'Borrow: Power drill for weekend project',
      description: 'Need a power drill for a home improvement project. Will return Monday.',
      category: 'Borrowing',
      urgency: 'Normal',
      date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      location: 'Downtown',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 1000,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7128, lng: -74.0060 } // Same as user 1
    },
    {
      id: 'r5',
      userId: '6',
      title: 'Feeling overwhelmed - need someone to talk',
      description: 'Going through a tough time. Would appreciate someone to chat with.',
      category: 'Emotional Support',
      urgency: 'Normal',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Westside',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 0,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7710, lng: -74.0000 } // Same as user 6 (outside radius)
    },
    {
      id: 'r6',
      userId: '4',
      title: 'Math tutoring help for 8th grader',
      description: 'My child needs help with algebra homework. Available weekday evenings.',
      category: 'Tutoring',
      urgency: 'Normal',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      location: 'Midtown',
      photoPreview: null,
      solved: false,
      status: 'active',
      depositRequired: 300,
      acceptedHelperId: null,
      completedBy: [],
      ratings: [],
      coordinates: { lat: 40.7589, lng: -73.9851 } // Same as user 4
    }
  ];

  const mockOffers = [
    {
      id: 'o1',
      userId: '2',
      title: 'Free Tech Support Sessions',
      description: 'Offering free tech help for seniors. Can assist with phones, computers, and internet setup.',
      category: 'Tech Help',
      availability: ['Weekdays', 'Weekends'],
      contactPreference: 'In-app chat',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'o2',
      userId: '4',
      title: 'Math and Science Tutoring',
      description: 'College student offering tutoring in math, physics, and chemistry for middle and high school students.',
      category: 'Tutoring',
      availability: ['Weekdays'],
      contactPreference: 'Phone',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'o3',
      userId: '5',
      title: 'Emotional Support and Counseling',
      description: 'Licensed nurse available for emotional support and mental health conversations.',
      category: 'Emotional Support',
      availability: ['Anytime'],
      contactPreference: 'Anonymous chat',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'o4',
      userId: '1',
      title: 'Pet Sitting and Dog Walking',
      description: 'Love animals! Available for pet sitting and dog walking services.',
      category: 'Pet Care',
      availability: ['Weekends', 'Anytime'],
      contactPreference: 'In-app chat',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'o5',
      userId: '2',
      title: 'Home Repair Assistance',
      description: 'Handyman services for small repairs, furniture assembly, and installation help.',
      category: 'Home Repair',
      availability: ['Weekends'],
      contactPreference: 'Phone',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const mockGroups = [
    {
      id: 'g1',
      title: 'Downtown Neighbors',
      description: 'A friendly community group for Downtown residents to connect and help each other.',
      image: null,
      members: ['1', '2', '4'],
      membersCount: 3,
      posts: [
        {
          id: 'p1',
          userId: '1',
          text: 'Welcome to Downtown Neighbors! Let\'s make our community stronger together.',
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'p2',
          userId: '2',
          text: 'Anyone know a good plumber? My sink is leaking.',
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'g2',
      title: 'Tech Help Community',
      description: 'For tech enthusiasts and those needing tech assistance.',
      image: null,
      members: ['1', '2'],
      membersCount: 2,
      posts: [
        {
          id: 'p3',
          userId: '2',
          text: 'Happy to help with any tech questions!',
          date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    {
      id: 'g3',
      title: 'Parents Support Group',
      description: 'A safe space for parents to share experiences and support each other.',
      image: null,
      members: ['3', '4'],
      membersCount: 2,
      posts: [
        {
          id: 'p4',
          userId: '3',
          text: 'Looking for recommendations for summer camps.',
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    }
  ];

  const mockChats = [
    {
      threadId: 't1',
      participants: ['3', '2'],
      messages: [
        {
          senderId: '3',
          text: 'Hi, I saw your tech support offer. Can you help me?',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        },
        {
          senderId: '2',
          text: 'Sure! What\'s the issue?',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        },
        {
          senderId: '3',
          text: 'My laptop won\'t turn on.',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        }
      ]
    },
    {
      threadId: 't2',
      participants: ['6', '1'],
      messages: [
        {
          senderId: '6',
          text: 'Hello! Are you available for dog walking this weekend?',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        },
        {
          senderId: '1',
          text: 'Yes, I am! What time works for you?',
          date: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        }
      ]
    },
    {
      threadId: 't3',
      participants: ['4', '5'],
      messages: [
        {
          senderId: '4',
          text: 'Thank you for your emotional support offer. Can we chat?',
          date: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        },
        {
          senderId: '5',
          text: 'Of course! I\'m here to listen.',
          date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          anonymous: false
        }
      ]
    }
  ];

  setStorage(STORAGE_KEYS.USERS, mockUsers);
  setStorage(STORAGE_KEYS.REQUESTS, mockRequests);
  setStorage(STORAGE_KEYS.OFFERS, mockOffers);
  setStorage(STORAGE_KEYS.GROUPS, mockGroups);
  setStorage(STORAGE_KEYS.CHATS, mockChats);
};
