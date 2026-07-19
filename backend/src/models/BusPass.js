import mongoose from 'mongoose';

const busPassSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    passId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    passType: {
      type: String,
      enum: ['student', 'general', 'senior'],
      required: [true, 'Please specify pass type'],
    },
    route: {
      type: String,
      required: [true, 'Please specify route coverage (e.g., All Routes, Route 101, etc.)'],
    },
    duration: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      required: [true, 'Please specify pass duration'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'expired'],
      default: 'pending',
    },
    price: {
      type: Number,
      required: true,
    },
    qrCodeUrl: {
      type: String,
      default: '',
    },
    pdfUrl: {
      type: String,
      default: '',
    },
    validFrom: {
      type: Date,
    },
    validTo: {
      type: Date,
    },
    renewalCount: {
      type: Number,
      default: 0,
    },
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const BusPass = mongoose.model('BusPass', busPassSchema);
export default BusPass;
