const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    content: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Content',
      required: true
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    watched: {
      type: Boolean,
      default: false
    },
    progress: {
      type: Number, // percentage or time in seconds
      default: 0
    }
  }]
});

// Ensure one watchlist per user
watchlistSchema.index({ user: 1 }, { unique: true });

module.exports = mongoose.model('Watchlist', watchlistSchema);