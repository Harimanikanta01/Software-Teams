const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    password: { type: String, required: true },
    teamlead: { type: String, required: true },
    task: [
        {
            description: { type: String },
            file: { type: String },
            date: { type: Date },
            status: { type: String, default: 'pending' }, // Add status field
            progress: { type: Number, default: 0 }, // Add progress field
            updatedAt: { type: Date, default: Date.now } // Add updatedAt field
        }
    ],
    docs: [
        { type: String }
    ],
    status: { type: String, default: 'not completed' }
});

module.exports = mongoose.model('Employee', employeeSchema);