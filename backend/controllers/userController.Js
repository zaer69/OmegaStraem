const User = require('../models/User');
const Watchlist = require('../models/Watchlist');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { username, preferences } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { 
        username,
        'profile.preferences': preferences 
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    next(error);
  }
};

exports.getWatchlist = async (req, res, next) => {
  try {
    const watchlist = await Watchlist.findOne({ user: req.user._id })
      .populate('items.content');
    
    if (!watchlist) {
      return res.json({ items: [] });
    }

    res.json(watchlist);
  } catch (error) {
    next(error);
  }
};

exports.addToWatchlist = async (req, res, next) => {
  try {
    const { contentId } = req.body;
    
    let watchlist = await Watchlist.findOne({ user: req.user._id });
    
    if (!watchlist) {
      watchlist = new Watchlist({
        user: req.user._id,
        items: [{ content: contentId }]
      });
    } else {
      // Check if content already in watchlist
      const existingItem = watchlist.items.find(
        item => item.content.toString() === contentId
      );
      
      if (existingItem) {
        return res.status(400).json({ message: 'Content already in watchlist' });
      }
      
      watchlist.items.push({ content: contentId });
    }
    
    await watchlist.save();
    await watchlist.populate('items.content');
    
    res.json(watchlist);
  } catch (error) {
    next(error);
  }
};

exports.removeFromWatchlist = async (req, res, next) => {
  try {
    const { contentId } = req.params;
    
    const watchlist = await Watchlist.findOne({ user: req.user._id });
    
    if (!watchlist) {
      return res.status(404).json({ message: 'Watchlist not found' });
    }
    
    watchlist.items = watchlist.items.filter(
      item => item.content.toString() !== contentId
    );
    
    await watchlist.save();
    res.json({ message: 'Content removed from watchlist' });
  } catch (error) {
    next(error);
  }
};