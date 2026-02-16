
import { Listing, Booking } from './types';

export const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Spacious 2-Car Garage',
    location: 'Downtown Area',
    distance: '1.2 mi',
    price: 135000,
    rating: 4.9,
    reviewsCount: 2,
    reviews: [
      {
        id: 'r1',
        userName: 'David O.',
        rating: 5,
        comment: 'Great space! Very dry and the host was super helpful during move-in.',
        date: '2023-11-15'
      },
      {
        id: 'r2',
        userName: 'Blessing E.',
        rating: 4,
        comment: 'Secure and easy to access. A bit dusty but perfect for my boxes.',
        date: '2023-12-01'
      }
    ],
    size: '10x20 ft',
    type: 'Garage',
    features: ['5x10 ft', 'CCTV', '24/7 Access'],
    imageUrl: 'https://images.unsplash.com/photo-1616432043562-3671ea2e5242?auto=format&fit=crop&q=80&w=800',
    description: 'Dry, secure garage perfect for storing furniture or boxes during a move. Easy driveway access for loading and unloading trucks. The space is monitored 24/7.',
    accessType: 'Keypad Entry',
    level: 'Ground Floor',
    host: {
      name: 'Sarah M.',
      avatar: 'https://picsum.photos/id/64/100/100',
      joinedDate: '2021',
      responseRate: '100%',
      verified: true
    }
  },
  {
    id: '2',
    title: 'Climate Controlled Room',
    location: 'Westside',
    distance: '3.5 mi',
    price: 190000,
    rating: 4.5,
    reviewsCount: 1,
    reviews: [
      {
        id: 'r3',
        userName: 'Samuel T.',
        rating: 4,
        comment: 'Temperature stays consistent. Perfect for my vintage gear.',
        date: '2024-01-10'
      }
    ],
    size: '10x10 ft',
    type: 'Indoor',
    features: ['10x10 ft', 'Indoor', 'Climate Control'],
    imageUrl: 'https://images.unsplash.com/photo-1549416878-b9ca35c2d47b?auto=format&fit=crop&q=80&w=800',
    description: 'Fully insulated and climate-controlled indoor unit. Perfect for electronics, antiques, or documents that require specific temperature settings.',
    accessType: 'Keypad Entry',
    level: '2nd Floor (Elevator)',
    host: {
      name: 'Michael R.',
      avatar: 'https://picsum.photos/id/65/100/100',
      joinedDate: '2022',
      responseRate: '95%',
      verified: true
    }
  },
  {
    id: '3',
    title: 'Small Basement Storage',
    location: 'North Hills',
    distance: '0.8 mi',
    price: 65000,
    rating: 'New',
    reviewsCount: 0,
    reviews: [],
    size: '5x5 ft',
    type: 'Basement',
    features: ['5x5 ft', 'Secure'],
    imageUrl: 'https://images.unsplash.com/photo-1513161455079-7dc1de15ef3e?auto=format&fit=crop&q=80&w=800',
    description: 'Convenient and dry basement storage. Ideal for seasonal items, holiday decorations, or sports equipment.',
    accessType: 'Owner Presence',
    level: 'Basement',
    host: {
      name: 'Jessica L.',
      avatar: 'https://picsum.photos/id/66/100/100',
      joinedDate: '2023',
      responseRate: '100%',
      verified: false
    }
  }
];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    listingId: '1',
    listingTitle: 'Secure Basement Storage',
    listingImageUrl: 'https://images.unsplash.com/photo-1513161455079-7dc1de15ef3e?auto=format&fit=crop&q=80&w=800',
    startDate: '2023-10-12',
    endDate: '2023-11-12',
    totalPrice: 225000,
    status: 'active',
    pricePerMonth: 75000
  },
  {
    id: 'b2',
    listingId: '2',
    listingTitle: 'Downtown Loft Storage',
    listingImageUrl: 'https://images.unsplash.com/photo-1549416878-b9ca35c2d47b?auto=format&fit=crop&q=80&w=800',
    startDate: '2024-02-01',
    endDate: '2024-05-01',
    totalPrice: 570000,
    status: 'active',
    pricePerMonth: 190000
  }
];
