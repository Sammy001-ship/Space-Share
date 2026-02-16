
export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Message {
  id: string;
  senderId: 'me' | 'them';
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  role: 'seeker' | 'host'; // Whether 'me' is the person looking or the owner
  participantName: string;
  participantAvatar: string;
  listingTitle: string;
  lastMessage: string;
  lastTimestamp: string;
  unread: boolean;
  messages: Message[];
}

export interface Listing {
  id: string;
  title: string;
  location: string;
  distance: string;
  price: number;
  rating: number | 'New';
  reviewsCount?: number;
  reviews?: Review[];
  size: string;
  type: string;
  features: string[];
  imageUrl: string;
  host: {
    name: string;
    avatar: string;
    joinedDate: string;
    responseRate: string;
    verified: boolean;
  };
  description: string;
  accessType: string;
  level: string;
}

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImageUrl: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: 'active' | 'pending' | 'past';
  pricePerMonth: number;
}
