const pool = require('../config/db');
const jwt = require('jsonwebtoken'); 

exports.register = (req, res) => {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Заполните имя, email и пароль' });
    }

    pool.query('SELECT * FROM users WHERE email = $1', [email], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.rows.length > 0) {
            return res.status(400).json({ error: 'Email уже используется' });
        }

        pool.query(
            'INSERT INTO users (name, email, password, phone) VALUES ($1, $2, $3, $4) RETURNING id, name, email, phone',
            [name, email, password, phone],
            (err2, result2) => {
                if (err2) return res.status(500).json({ error: err2.message });
                const user = result2.rows[0];
                const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
                res.status(201).json({ user, token });
            }
        );
    });
};

exports.login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    pool.query('SELECT * FROM users WHERE email = $1', [email], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        const user = result.rows[0];
        if (user.password !== password) {
            return res.status(401).json({ error: 'Неверный email или пароль' });
        }
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        const { password: _, ...userData } = user;
        res.json({ user: userData, token });
    });
};

exports.getMe = (req, res) => {
    pool.query('SELECT id, name, email, phone, address, role FROM users WHERE id = $1', [req.userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.rows.length === 0) return res.status(404).json({ error: 'Пользователь не найден' });
        res.json(result.rows[0]);
    });
};