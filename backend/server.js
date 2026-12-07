// Load settings (MONGODB_URI, PORT) from the .env file
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5000;

// Let the React app (on port 3000) talk to this server
app.use(cors());
// Read JSON sent by the React app
app.use(express.json());

// ===== Database model =====
// One document holds both counts. The 3rd argument keeps your old
// collection name, so votes you already saved are still there.
const pollSchema = new mongoose.Schema({
    title: String,
    favour: { type: Number, default: 0 },
    against: { type: Number, default: 0 }
});
const Poll = mongoose.model('Poll', pollSchema, 'pollCollection');

// ===== Routes =====

// GET: current counts
app.get('/api/votes', async (req, res) => {
    try {
        const poll = await Poll.findOne({ title: 'delimitation' });
        res.json({
            favour: poll ? poll.favour : 0,
            against: poll ? poll.against : 0
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not read votes' });
    }
});

// POST: add one vote. Body looks like { "option": "favour" } or { "option": "against" }
app.post('/api/vote', async (req, res) => {
    const option = req.body.option;
    if (option !== 'favour' && option !== 'against') {
        return res.status(400).json({ error: 'Invalid option' });
    }

    try {
        // Add 1 to the chosen side (creates the document the first time)
        const poll = await Poll.findOneAndUpdate(
            { title: 'delimitation' },
            { $inc: { [option]: 1 } },
            { upsert: true, new: true }
        );
        console.log(`Vote for ${option}. Now: favour=${poll.favour}, against=${poll.against}`);
        res.json({ favour: poll.favour, against: poll.against });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not save vote' });
    }
});

// ===== Start =====
// Connect to MongoDB first, then start the server (only ONE app.listen now)
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB Connected');
        app.listen(port, () => {
            console.log(`Server is running on port: ${port}`);
        });
    })
    .catch(err => console.log('MongoDB connection error:', err.message));
