const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

// Создание необходимых директорий, если они не существуют
const dbDir = './database';
const uploadsDir = './uploads';

if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Настройка базы данных
const db = new sqlite3.Database('./database/electronics.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err);
    } else {
        console.log('Подключено к SQLite базе данных');
        initDatabase();
    }
});

// Инициализация базы данных
function initDatabase() {
    // Таблица пользователей
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Таблица категорий
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        image TEXT
    )`);

    // Таблица товаров
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        old_price REAL,
        category_id INTEGER,
        brand TEXT,
        stock INTEGER DEFAULT 0,
        rating REAL DEFAULT 0,
        image TEXT,
        specifications TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id)
    )`);

    // Таблица заказов
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        shipping_address TEXT,
        payment_method TEXT,
        phone TEXT,
        email TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Таблица элементов заказа
    db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (product_id) REFERENCES products(id)
    )`);

    // Таблица отзывов
    db.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER,
        user_id INTEGER,
        rating INTEGER NOT NULL,
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);

    // Добавляем тестовые данные
    addTestData();
}

function addTestData() {
    // Обновляем изображения товаров на URL из интернета
    const imageUpdates = [
        ['iPhone 15 Pro', 'https://avatars.mds.yandex.net/get-mpic/1926093/2a00000195fbc9b5ba439962d634b8ead6b2/orig'],
        ['Samsung Galaxy S24', 'https://ir.ozone.ru/s3/multimedia-1-r/6969367611.jpg'],
        ['Xiaomi 14', 'https://avatars.mds.yandex.net/i?id=a2655a41703925e7999c4834338cf02e_l-5233147-images-thumbs&n=13'],
        ['iPad Air', 'https://avatars.mds.yandex.net/i?id=3d476e78cae029caf2b8ffe1568f7742_l-5391278-images-thumbs&n=13'],
        ['Samsung Tab S9', 'https://avatars.mds.yandex.net/get-mpic/5261272/2a000001919aa5553c8180839c65b50b4661/orig'],
        ['AirPods Pro', 'https://static.baza.farpost.ru/v/1748402129169_bulletin'],
        ['Sony WH-1000XM5', 'https://avatars.mds.yandex.net/get-mpic/4794619/2a00000193da0236a6c657c9986a2a83966c/orig'],
        ['MacBook Air M2', 'https://avatars.mds.yandex.net/get-mpic/5234569/2a000001918f1a2d8b7f3312e69bc7b683b7/orig'],
        ['Apple Watch Series 9', 'https://avatars.mds.yandex.net/get-mpic/5232049/2a000001932f0aad6cd1c742de1279f1a744/orig'],
        ['JBL Charge 5', 'https://avatars.mds.yandex.net/get-mpic/1808939/2a0000018a2cc9045f20c1e8b48d9875b090/orig']
    ];
    
    imageUpdates.forEach(([name, imageUrl]) => {
        db.run("UPDATE products SET image = ? WHERE name = ?", [imageUrl, name]);
    });

    // Проверяем, есть ли уже данные
    db.get("SELECT COUNT(*) as count FROM categories", (err, row) => {
        if (row.count === 0) {
            // Добавляем категории с изображениями
            const categories = [
                ['Смартфоны', 'smartphones', 'Современные смартфоны', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&h=200&fit=crop'],
                ['Планшеты', 'tablets', 'Планшеты и графические планшеты', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=200&h=200&fit=crop'],
                ['Наушники', 'headphones', 'Беспроводные и проводные наушники', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop'],
                ['Ноутбуки', 'laptops', 'Портативные компьютеры', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=200&h=200&fit=crop'],
                ['Умные часы', 'smartwatches', 'Смарт-часы и фитнес-браслеты', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop'],
                ['Портативные колонки', 'speakers', 'Bluetooth колонки', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=200&fit=crop'],
                ['Аксессуары', 'accessories', 'Чехлы, зарядные устройства и др.', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=200&fit=crop']
            ];

            categories.forEach(cat => {
                db.run("INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)", cat);
            });


            const products = [
                ['iPhone 15 Pro', 'iphone-15-pro', 'Флагманский смартфон Apple', 99999, 104999, 1, 'Apple', 50, '4.8', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop', '{"display":"6.1", "memory":"256GB", "color":"Black Titanium"}'],
                ['Samsung Galaxy S24', 'samsung-galaxy-s24', 'Флагман Samsung с AI', 89999, 94999, 1, 'Samsung', 30, '4.7', 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500&h=500&fit=crop', '{"display":"6.2", "memory":"256GB", "color":"Violet"}'],
                ['Xiaomi 14', 'xiaomi-14', 'Мощный смартфон по доступной цене', 59999, 64999, 1, 'Xiaomi', 100, '4.5', 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=500&h=500&fit=crop', '{"display":"6.36", "memory":"256GB", "color":"Black"}'],
                ['iPad Air', 'ipad-air', 'Мощный планшет от Apple', 69999, 74999, 2, 'Apple', 25, '4.6', 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop', '{"display":"10.9", "memory":"256GB", "color":"Space Gray"}'],
                ['Samsung Tab S9', 'samsung-tab-s9', 'Флагманский планшет Samsung', 79999, 84999, 2, 'Samsung', 20, '4.4', 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=500&h=500&fit=crop', '{"display":"11", "memory":"256GB", "color":"Graphite"}'],
                ['AirPods Pro', 'airpods-pro', 'Беспроводные наушники с шумоподавлением', 24999, 29999, 3, 'Apple', 150, '4.8', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&h=500&fit=crop', '{"type":"True Wireless", "battery":"6h", "color":"White"}'],
                ['Sony WH-1000XM5', 'sony-wh1000xm5', 'Наушники с лучшим шумоподавлением', 34999, 39999, 3, 'Sony', 40, '4.9', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop', '{"type":"Over-Ear", "battery":"30h", "color":"Black"}'],
                ['MacBook Air M2', 'macbook-air-m2', 'Ультрабук от Apple', 119999, 129999, 4, 'Apple', 15, '4.8', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop', '{"display":"13.6", "memory":"256GB", "processor":"M2"}'],
                ['Apple Watch Series 9', 'apple-watch-9', 'Смарт-часы от Apple', 39999, 44999, 5, 'Apple', 80, '4.7', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop', '{"display":"45mm", "battery":"18h", "color":"Midnight"}'],
                ['JBL Charge 5', 'jbl-charge-5', 'Портативная Bluetooth колонка', 12999, 14999, 6, 'JBL', 200, '4.6', 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop', '{"power":"40W", "battery":"20h", "waterproof":"IP67"}']
            ];

            products.forEach(product => {
                db.run(`INSERT INTO products (name, slug, description, price, old_price, category_id, brand, stock, rating, image, specifications) 
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, product);
            });

            // Создаем тестового администратора
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            db.run("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)",
                ['admin@shop.ru', hashedPassword, 'Администратор', 'admin']);
            
            // Создаем тестового пользователя
            const userPassword = bcrypt.hashSync('user123', 10);
            db.run("INSERT INTO users (email, password, name) VALUES (?, ?, ?)",
                ['user@test.ru', userPassword, 'Тестовый Пользователь']);

            console.log('Тестовые данные добавлены');
        }
    });
}

// Middleware для проверки JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Токен отсутствует' });

    jwt.verify(token, 'your-secret-key', (err, user) => {
        if (err) return res.status(403).json({ error: 'Неверный токен' });
        req.user = user;
        next();
    });
};

// Настройка Multer для загрузки изображений
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// Маршруты для аутентификации
app.post('/api/register', (req, res) => {
    const { email, password, name } = req.body;
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (user) return res.status(400).json({ error: 'Пользователь уже существует' });

        const hashedPassword = bcrypt.hashSync(password, 10);
        
        db.run('INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
            [email, hashedPassword, name],
            function(err) {
                if (err) return res.status(500).json({ error: err.message });
                
                const token = jwt.sign({ id: this.lastID, email, name }, 'your-secret-key');
                res.json({ token, user: { id: this.lastID, email, name } });
            }
        );
    });
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(400).json({ error: 'Пользователь не найден' });

        if (!bcrypt.compareSync(password, user.password)) {
            return res.status(400).json({ error: 'Неверный пароль' });
        }

        const token = jwt.sign({ 
            id: user.id, 
            email: user.email, 
            name: user.name,
            role: user.role 
        }, 'your-secret-key');
        
        res.json({ 
            token, 
            user: { 
                id: user.id, 
                email: user.email, 
                name: user.name,
                role: user.role 
            } 
        });
    });
});

// Маршруты для товаров
app.get('/api/products', (req, res) => {
    const { category, brand, minPrice, maxPrice, search, sort = 'newest' } = req.query;
    
    let query = `SELECT p.*, c.name as category_name 
                 FROM products p 
                 LEFT JOIN categories c ON p.category_id = c.id 
                 WHERE 1=1`;
    let params = [];

    if (category) {
        query += ` AND c.slug = ?`;
        params.push(category);
    }
    if (brand) {
        query += ` AND p.brand = ?`;
        params.push(brand);
    }
    if (minPrice) {
        query += ` AND p.price >= ?`;
        params.push(minPrice);
    }
    if (maxPrice) {
        query += ` AND p.price <= ?`;
        params.push(maxPrice);
    }
    if (search) {
        query += ` AND (p.name LIKE ? OR p.description LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`);
    }

    switch(sort) {
        case 'price_asc': query += ` ORDER BY p.price ASC`; break;
        case 'price_desc': query += ` ORDER BY p.price DESC`; break;
        case 'rating': query += ` ORDER BY p.rating DESC`; break;
        default: query += ` ORDER BY p.created_at DESC`;
    }

    db.all(query, params, (err, products) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(products);
    });
});

app.get('/api/products/:id', (req, res) => {
    const { id } = req.params;
    
    db.get(`SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.id = ?`, [id], (err, product) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!product) return res.status(404).json({ error: 'Товар не найден' });
        
        // Получаем отзывы
        db.all(`SELECT r.*, u.name as user_name 
                FROM reviews r 
                LEFT JOIN users u ON r.user_id = u.id 
                WHERE r.product_id = ? 
                ORDER BY r.created_at DESC`, [id], (err, reviews) => {
            if (err) return res.status(500).json({ error: err.message });
            
            product.reviews = reviews;
            res.json(product);
        });
    });
});

// Маршруты для категорий
app.get('/api/categories', (req, res) => {
    db.all('SELECT * FROM categories ORDER BY name', (err, categories) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(categories);
    });
});

// Маршруты для заказов
app.post('/api/orders', authenticateToken, (req, res) => {
    const { items, shipping_address, payment_method, phone, email } = req.body;
    const user_id = req.user.id;
    
    // Рассчитываем общую сумму
    const total_amount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    db.run(`INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, phone, email) 
            VALUES (?, ?, ?, ?, ?, ?)`,
        [user_id, total_amount, shipping_address, payment_method, phone, email],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            
            const order_id = this.lastID;
            
            // Добавляем элементы заказа
            const stmt = db.prepare(`INSERT INTO order_items (order_id, product_id, quantity, price) 
                                     VALUES (?, ?, ?, ?)`);
            
            items.forEach(item => {
                stmt.run([order_id, item.product_id, item.quantity, item.price]);
            });
            
            stmt.finalize();
            res.json({ order_id, message: 'Заказ успешно создан' });
        }
    );
});

app.get('/api/orders', authenticateToken, (req, res) => {
    const user_id = req.user.id;
    
    db.all(`SELECT o.*, 
            (SELECT GROUP_CONCAT(p.name) 
             FROM order_items oi 
             LEFT JOIN products p ON oi.product_id = p.id 
             WHERE oi.order_id = o.id) as products
            FROM orders o 
            WHERE o.user_id = ? 
            ORDER BY o.created_at DESC`, [user_id], (err, orders) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(orders);
    });
});

// Маршруты для администратора
app.post('/api/admin/products', authenticateToken, upload.single('image'), (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещен' });
    }
    
    const { name, description, price, category_id, brand, stock } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;
    
    db.run(`INSERT INTO products (name, description, price, category_id, brand, stock, image) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, description, price, category_id, brand, stock, image],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: 'Товар добавлен' });
        }
    );
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});