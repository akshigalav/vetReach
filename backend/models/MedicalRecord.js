const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  petId: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
  vetId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { 
    type: String, 
    enum: ['Vaccination', 'Surgery', 'Checkup', 'Treatment', 'Other'], 
    default: 'Other' 
  },
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, required: true },
  attachments: { type: [String] } // Array of URLs
}, { timestamps: true });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
