import { User, Candidate, Election, Vote } from '../types';

const STORAGE_KEYS = {
  USERS: 'gojan_users',
  CANDIDATES: 'gojan_candidates',
  ELECTIONS: 'gojan_elections',
  VOTES: 'gojan_votes',
  CURRENT_USER: 'gojan_current_user',
};

export const storage = {
  getUsers: (): User[] => {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  setUsers: (users: User[]) => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  getCandidates: (): Candidate[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CANDIDATES);
    return data ? JSON.parse(data) : [];
  },

  setCandidates: (candidates: Candidate[]) => {
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  },

  getElections: (): Election[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ELECTIONS);
    return data ? JSON.parse(data) : [];
  },

  setElections: (elections: Election[]) => {
    localStorage.setItem(STORAGE_KEYS.ELECTIONS, JSON.stringify(elections));
  },

  getVotes: (): Vote[] => {
    const data = localStorage.getItem(STORAGE_KEYS.VOTES);
    return data ? JSON.parse(data) : [];
  },

  setVotes: (votes: Vote[]) => {
    localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(votes));
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  initializeData: () => {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      const adminUser: User = {
        id: 'admin-1',
        email: 'admin@gojan.edu',
        name: 'Admin',
        studentId: 'ADMIN001',
        role: 'admin',
      };
      storage.setUsers([adminUser]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.ELECTIONS)) {
      const defaultElection: Election = {
        id: 'election-1',
        title: 'Student Council Elections 2024',
        description: 'Vote for your student council representatives',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'active',
      };
      storage.setElections([defaultElection]);
    }

    if (!localStorage.getItem(STORAGE_KEYS.CANDIDATES)) {
      const defaultCandidates: Candidate[] = [
        {
          id: 'candidate-1',
          name: 'Rajesh Kumar',
          position: 'President',
          department: 'Computer Science',
          year: 'Final Year',
          imageUrl: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400',
          manifesto: 'Committed to improving campus facilities and student welfare',
          votes: 0,
        },
        {
          id: 'candidate-2',
          name: 'Priya Sharma',
          position: 'Vice President',
          department: 'Electronics',
          year: 'Third Year',
          imageUrl: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
          manifesto: 'Focusing on academic excellence and extracurricular activities',
          votes: 0,
        },
        {
          id: 'candidate-3',
          name: 'Arjun Patel',
          position: 'Secretary',
          department: 'Mechanical',
          year: 'Third Year',
          imageUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400',
          manifesto: 'Dedicated to transparent governance and student representation',
          votes: 0,
        },
      ];
      storage.setCandidates(defaultCandidates);
    }

    if (!localStorage.getItem(STORAGE_KEYS.VOTES)) {
      storage.setVotes([]);
    }
  },
};
