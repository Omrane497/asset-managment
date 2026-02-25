const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Create uploads folder if missing
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Multer config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, 'asset-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        /jpeg|jpg|png|gif|webp/.test(file.mimetype) ? cb(null, true) : cb(new Error('Images only!'));
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Error:', err));

// ---- SCHEMAS ----

const assetSchema = new mongoose.Schema({
    name:            { type: String, required: true },
    assetId:         { type: String, required: true, unique: true },
    category:        { type: String, required: true },
    status:          { type: String, enum: ['active','maintenance','retired'], default: 'active' },
    warrantyStatus:  { type: String, enum: ['valid','expired','expiring-soon','not-applicable'], default: 'not-applicable' },
    warrantyExpiry:  Date,
    location:        { type: String, required: true },
    purchaseDate:    Date,
    specifications:  String,
    imageUrl:        String,
    attachedDevices: [{ name: String, model: String, specs: String }]
}, { timestamps: true });

const categorySchema = new mongoose.Schema({
    id:          { type: String, required: true, unique: true },
    name:        { type: String, required: true },
    color:       { type: String, required: true },
    hasAttached: { type: Boolean, default: false }
}, { timestamps: true });

const Asset    = mongoose.model('Asset', assetSchema);
const Category = mongoose.model('Category', categorySchema);

// ---- ROUTES ----

// Health
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', db: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected' });
});

// Categories
app.get('/api/categories', async (req, res) => {
    try { res.json(await Category.find().sort({ createdAt: 1 })); }
    catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/categories', async (req, res) => {
    try { res.status(201).json(await new Category(req.body).save()); }
    catch (e) { res.status(400).json({ error: e.code === 11000 ? 'Category ID exists' : e.message }); }
});

app.delete('/api/categories/:id', async (req, res) => {
    try {
        const c = await Category.findOneAndDelete({ id: req.params.id });
        c ? res.json({ message: 'Deleted' }) : res.status(404).json({ error: 'Not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Assets
app.get('/api/assets', async (req, res) => {
    try {
        const q = {};
        if (req.query.category) q.category = req.query.category;
        if (req.query.status)   q.status = req.query.status;
        if (req.query.search)   q.$or = [
            { name: new RegExp(req.query.search, 'i') },
            { assetId: new RegExp(req.query.search, 'i') },
            { location: new RegExp(req.query.search, 'i') }
        ];
        res.json(await Asset.find(q).sort({ createdAt: -1 }));
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/assets/:id', async (req, res) => {
    try {
        const a = await Asset.findById(req.params.id);
        a ? res.json(a) : res.status(404).json({ error: 'Not found' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/assets', async (req, res) => {
    try { res.status(201).json(await new Asset(req.body).save()); }
    catch (e) { res.status(400).json({ error: e.code === 11000 ? 'Asset ID exists' : e.message }); }
});

app.put('/api/assets/:id', async (req, res) => {
    try {
        const a = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        a ? res.json(a) : res.status(404).json({ error: 'Not found' });
    } catch (e) { res.status(400).json({ error: e.message }); }
});

app.delete('/api/assets/:id', async (req, res) => {
    try {
        const a = await Asset.findByIdAndDelete(req.params.id);
        if (!a) return res.status(404).json({ error: 'Not found' });
        if (a.imageUrl && a.imageUrl.startsWith('/uploads/')) {
            const p = path.join(__dirname, a.imageUrl);
            if (fs.existsSync(p)) fs.unlinkSync(p);
        }
        res.json({ message: 'Deleted' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Image upload
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file' });
    res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

// Stats
app.get('/api/stats', async (req, res) => {
    try {
        const cats = await Category.find();
        const stats = { total: await Asset.countDocuments() };
        for (const c of cats) stats[c.id] = await Asset.countDocuments({ category: c.id });
        res.json(stats);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Serve frontend for all non-API routes
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => {
    console.log(`\n🌙 Asset Management System running!`);
    console.log(`🌐 Open: http://localhost:${PORT}`);
    console.log(`🔐 Login: profitmart / Profit@123\n`);
});
