const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ['pdf', 'video', 'article'], default: 'pdf' },
    url: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    materials: [materialSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
