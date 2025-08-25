const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

const app = express();
const port = 5000;

// Middleware
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/hospitalReports', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Create Report Schema
const ReportSchema = new mongoose.Schema({
    patientName: String,
    patientId: String,
    testName: String,
    testDate: { type: Date, default: Date.now },
    result: String,
    status: { type: String, default: 'Pending' },  // Pending, Completed, etc.
});

const Report = mongoose.model('Report', ReportSchema);

// API Routes

// Get all reports
app.get('/api/reports', async (req, res) => {
    try {
        const reports = await Report.find();
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get a report by ID
app.get('/api/reports/:id', async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).send('Report not found');
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new report
app.post('/api/reports', async (req, res) => {
    const { patientName, patientId, testName, result } = req.body;

    const newReport = new Report({
        patientName,
        patientId,
        testName,
        result,
    });

    try {
        await newReport.save();
        res.status(201).json(newReport);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update report status
app.put('/api/reports/:id', async (req, res) => {
    try {
        const updatedReport = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedReport);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});