console.log("MONGODB_URI =", process.env.MONGODB_URI);

const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/.env' });

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Error:', err));

const Asset = mongoose.model('Asset', new mongoose.Schema({
    name: String, assetId: { type: String, unique: true }, category: String,
    status: String, warrantyStatus: String, warrantyExpiry: Date,
    location: String, purchaseDate: Date, specifications: String,
    imageUrl: String, attachedDevices: Array
}, { timestamps: true }));

const Category = mongoose.model('Category', new mongoose.Schema({
    id: { type: String, unique: true }, name: String, color: String, hasAttached: Boolean
}, { timestamps: true }));

const categories = [
    { id: 'desktop',   name: 'Desktop',   color: '#669BBC', hasAttached: true  },
    { id: 'laptop',    name: 'Laptop',    color: '#10b981', hasAttached: false },
    { id: 'printer',   name: 'Printer',   color: '#db2777', hasAttached: false },
    { id: 'telephone', name: 'Telephone', color: '#7c3aed', hasAttached: false },
    { id: 'headphone', name: 'Headphone', color: '#f59e0b', hasAttached: false }
];

const assets = [
    {
        name: 'Dell Desktop Station 1', assetId: 'DSK-001', category: 'desktop',
        status: 'active', location: 'Floor 2, Desk 15',
        purchaseDate: new Date('2023-01-15'), specifications: 'Main desktop unit with full setup',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2026-01-15'),
        imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&h=300&fit=crop',
        attachedDevices: [
            { name: 'CPU',      model: 'Intel Core i7-12700K', specs: '12 cores, 3.6GHz, 25MB cache'    },
            { name: 'Monitor',  model: 'Dell U2720Q',          specs: '27" 4K IPS, USB-C, HDR400'       },
            { name: 'Mouse',    model: 'Logitech MX Master 3', specs: 'Wireless, Ergonomic, 4000 DPI'   },
            { name: 'Keyboard', model: 'Corsair K95 RGB',      specs: 'Mechanical, Cherry MX Brown, RGB' }
        ]
    },
    {
        name: 'HP Desktop Station 2', assetId: 'DSK-002', category: 'desktop',
        status: 'active', location: 'Floor 1, Reception',
        purchaseDate: new Date('2023-03-20'), specifications: 'Reception desk setup',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2026-03-20'),
        imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=300&fit=crop',
        attachedDevices: [
            { name: 'CPU',      model: 'Intel Core i5-11400', specs: '6 cores, 2.6GHz, 12MB cache' },
            { name: 'Monitor',  model: 'HP 24mh',             specs: '24" Full HD IPS'             },
            { name: 'Mouse',    model: 'HP USB Mouse',        specs: 'Wired, Optical'              },
            { name: 'Keyboard', model: 'HP USB Keyboard',     specs: 'Membrane, Standard Layout'   }
        ]
    },
    {
        name: 'MacBook Pro 16"', assetId: 'LAP-001', category: 'laptop',
        status: 'active', location: 'Floor 3, Conference Room',
        purchaseDate: new Date('2023-06-01'), specifications: 'Apple M2 Pro, 32GB RAM, 1TB SSD',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2026-06-01'),
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop'
    },
    {
        name: 'HP LaserJet Pro M404n', assetId: 'PRT-001', category: 'printer',
        status: 'active', location: 'Floor 2, Print Station',
        purchaseDate: new Date('2023-09-10'), specifications: 'Monochrome Laser, Network Ready, 38ppm, Duplex',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2026-09-10'),
        imageUrl: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400&h=300&fit=crop'
    },
    {
        name: 'Cisco IP Phone 8851', assetId: 'TEL-001', category: 'telephone',
        status: 'active', location: 'Floor 2, Desk 15',
        purchaseDate: new Date('2023-05-15'), specifications: '5-inch color display, Gigabit Ethernet, HD Voice',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2026-05-15'),
        imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=400&h=300&fit=crop'
    },
    {
        name: 'Sony WH-1000XM4', assetId: 'HDP-001', category: 'headphone',
        status: 'active', location: 'Floor 3, Meeting Room',
        purchaseDate: new Date('2023-07-20'), specifications: 'Wireless, Noise Cancelling, 30hr Battery, Bluetooth 5.0',
        warrantyStatus: 'valid', warrantyExpiry: new Date('2025-07-20'),
        imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop'
    }
];

async function seed() {
    await Category.deleteMany({});
    await Asset.deleteMany({});
    await Category.insertMany(categories);
    await Asset.insertMany(assets);
    console.log('✅ Database seeded! Categories: 5, Assets: 6');
    process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
