const Content = require('../models/Content');

exports.getAllContent = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type, genre, year, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Build filter object
    const filter = {};
    if (type) filter.type = type;
    if (genre) filter.genre = { $in: [genre] };
    if (year) filter.releaseYear = year;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const content = await Content.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Content.countDocuments(filter);

    res.json({
      content,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    next(error);
  }
};

exports.getContentById = async (req, res, next) => {
  try {
    const content = await Content.findById(req.params.id);
    if (!content) {
      return res.status(404).json({ message: 'Content not found' });
    }

    // Increment views
    content.views += 1;
    await content.save();

    res.json(content);
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedContent = async (req, res, next) => {
  try {
    const featuredContent = await Content.find({ isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(featuredContent);
  } catch (error) {
    next(error);
  }
};

exports.searchContent = async (req, res, next) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const content = await Content.find({
      $or: [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { director: { $regex: q, $options: 'i' } },
        { 'cast.name': { $regex: q, $options: 'i' } }
      ]
    }).limit(20);

    res.json(content);
  } catch (error) {
    next(error);
  }
};