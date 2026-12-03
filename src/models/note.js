const { Schema, model } = require('mongoose');

const noteSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    attachments: [{ path: String, name: String, size: Number }]
  },
  { timestamps: true }
);

module.exports = model('Note', noteSchema);
