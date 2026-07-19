import mongoose from 'mongoose';

const scanLogSchema = new mongoose.Schema({
  pass: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BusPass',
    required: false, // Can be null if scan token is completely invalid/malformed
  },
  passId: {
    type: String,
    required: false,
  },
  scannedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['valid', 'expired', 'invalid', 'suspended'],
    required: true,
  },
  details: {
    type: String,
    required: true,
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

const ScanLog = mongoose.model('ScanLog', scanLogSchema);
export default ScanLog;
