// backend/seed.js
const mongoose = require('mongoose');
const Content = require('./models/Content.js');
require('dotenv').config();

const sampleContent = [
  {
    title: "Interstellar",
    description: "Un groupe d'explorateurs voyage à travers un trou de ver dans l'espace pour sauver l'humanité.",
    type: "film",
    genre: ["Science-Fiction", "Aventure", "Drame"],
    releaseYear: 2014,
    duration: 169,
    rating: 8.6,
    cast: [
      { name: "Matthew McConaughey", role: "Cooper" },
      { name: "Anne Hathaway", role: "Brand" }
    ],
    director: "Christopher Nolan",
    thumbnail: "https://images.unsplash.com/photo-1489599102910-59206b8ca314?ixlib=rb-4.0.3",
    videoUrl: "/videos/interstellar.mp4",
    isFeatured: true,
    views: 1500000
  },
  {
    title: "Stranger Things",
    description: "Quand un jeune garçon disparaît, une petite ville découvre un mystère impliquant des expériences secrètes, des forces surnaturelles et une petite fille étrange.",
    type: "serie",
    genre: ["Horreur", "Science-Fiction", "Drame"],
    releaseYear: 2016,
    duration: 60,
    rating: 8.7,
    cast: [
      { name: "Millie Bobby Brown", role: "Eleven" },
      { name: "Finn Wolfhard", role: "Mike Wheeler" }
    ],
    director: "Les frères Duffer",
    thumbnail: "https://images.unsplash.com/photo-1609743522653-52354461eb27?ixlib=rb-4.0.3",
    videoUrl: "/videos/stranger-things.mp4",
    isFeatured: true,
    views: 2500000
  },
  // Ajoutez plus de contenus...
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Supprimer les anciennes données
    await Content.deleteMany({});
    console.log('Old data cleared');
    
    // Ajouter les nouvelles données
    await Content.insertMany(sampleContent);
    console.log('Sample data added successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();