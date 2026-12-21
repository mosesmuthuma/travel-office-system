import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'dns';
import Tour from './models/Tour.js';

// Force Node to use Google DNS for MongoDB Atlas SRV lookup
dns.setServers(['8.8.8.8', '8.8.4.4']);

dotenv.config();
const sampleTours = [
  {
    title: 'Maasai Mara National Reserve',
    description: 'Witness the iconic Great Migration, endless savanna grasslands, and majestic wildlife.',
    price: 45000,
    duration: 3,
    location: 'Maasai Mara National Reserve',
    image: 'https://plus.unsplash.com/premium_photo-1664302652203-238526cd24fe?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8bWFhc2FpJTIwbWFyYXxlbnwwfHwwfHx8MA%3D%3D'
  },
  {
    title: 'Diani Beach Getaway',
    description: 'Relax on powder-white sands, swim in warm turquoise waters, and enjoy camel rides.',
    price: 34000,
    duration: 4,
    location: 'Diani Beach, Ukunda',
    image: 'https://images.unsplash.com/photo-1667935837291-1dc178866251?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8ZGlhbmklMjBiZWFjaHxlbnwwfHwwfHx8MA%3D%3D'
  },
  {
    title: 'Mount Kenya Trekking Expedition',
    description: 'Challenge yourself on a guided multi-day trek through breathtaking alpine flora, glaciers, and peaks.',
    price: 32000,
    duration: 5,
    location: 'Mount Kenya National Park',
    image: 'https://media.istockphoto.com/id/172311128/photo/to-the-top.webp?a=1&b=1&s=612x612&w=0&k=20&c=_JOLa3QMlonl8q06HC4PMP-ARprKyfghvFf3s57A7XE='
  },
  {
    title: 'Amboseli Elephant & Kilimanjaro View',
    description: 'Capture unforgettable photos of free-roaming giant elephant herds with the majestic Mount Kilimanjaro backdrop.',
    price: 38000,
    duration: 2,
    location: 'Amboseli National Park',
    image: 'https://images.unsplash.com/photo-1740928507912-761151fc1a61?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YW1ib3NlbGklMjBuYXRpb25hbCUyMHBhcmt8ZW58MHx8MHx8fDA%3D'
  },
  {
    title: 'Samburu National Reserve Safari',
    description: 'Explore the rugged northern frontier and spot unique wildlife species native to the arid savannah.',
    price: 41000,
    duration: 3,
    location: 'Samburu County',
    image: 'https://media.istockphoto.com/id/2234003834/photo/african-elephant-making-river-crossing.webp?a=1&b=1&s=612x612&w=0&k=20&c=ShWCVRTIKlZPsPEQRsKcVUTQiwGsFCPIyY2ja8UVXHk='
  },
  {
    title: 'Tsavo East & West Adventure',
    description: 'Discover the vast red elephants, roaring lions, and the dramatic subterranean Mzima Springs.',
    price: 55400,
    duration: 4,
    location: 'Tsavo National Park',
    image: 'https://images.unsplash.com/photo-1732548314474-2aff3b4e8e55?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8dHNhdm98ZW58MHx8MHx8fDA%3D'
  },
  {
    title: 'Lake Nakuru Flamingo & Rhino Tour',
    description: 'Marvel at the breathtaking pink shores filled with flamingos and sanctuaries protecting endangered rhinos.',
    price: 27500,
    duration: 2,
    location: 'Lake Nakuru National Park',
    image: 'https://images.unsplash.com/photo-1623745494461-c5afa6f6e507?q=80&w=1176&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
  },
  {
    title: 'Watamu Marine Park Snorkeling',
    description: 'Dive into crystal-clear waters to explore vibrant coral reefs, tropical fish, and sea turtles.',
    price: 34000,
    duration: 3,
    location: 'Watamu, Kilifi',
    image: 'https://media.istockphoto.com/id/1082542346/photo/heron-island-great-barrier-reef-australia.webp?a=1&b=1&s=612x612&w=0&k=20&c=5mgLIlbU17Cm9XHh7fMAehIBTGCpUfioBQ00Qb4qhco='
  }
];
const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || process.env.DATABASE_URL);
    console.log('MongoDB Connected for Seeding...');

    await Tour.deleteMany();
    await Tour.insertMany(sampleTours);
    console.log('Database Seeded Successfully! 🌱');
    
    process.exit();
  } catch (err) {
    console.error('Tour seeding failed', err);
    process.exit(1);
  }
};

seedDB();