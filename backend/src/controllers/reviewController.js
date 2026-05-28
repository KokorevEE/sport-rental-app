const pool = require('../config/db');

exports.getReviews = (req, res) => {
    const itemId = req.params.itemId;
    pool.query(`
        SELECT r.*, u.name as user_name 
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.item_id = $1
        ORDER BY r.created_at DESC
    `, [itemId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        pool.query('SELECT AVG(rating) as avg FROM reviews WHERE item_id = $1', [itemId], (err2, avgResult) => {
            if (err2) return res.status(500).json({ error: err2.message });
            const avg = avgResult.rows[0].avg || 0;
            res.json({ reviews: result.rows, average_rating: parseFloat(avg).toFixed(1) });
        });
    });
};

exports.createReview = (req, res) => {
    const itemId = req.params.itemId;
    const { rating, comment } = req.body;
    const userId = req.userId;
    if (!rating || !comment) return res.status(400).json({ error: 'Заполните рейтинг и комментарий' });
    pool.query('SELECT id FROM bookings WHERE user_id = $1 AND item_id = $2 AND status = $3',
        [userId, itemId, 'completed'],
        (err, check) => {
            if (err) return res.status(500).json({ error: err.message });
            if (check.rows.length === 0) return res.status(403).json({ error: 'Отзыв можно оставить только после завершения аренды' });
            pool.query('INSERT INTO reviews (item_id, user_id, rating, comment) VALUES ($1,$2,$3,$4) RETURNING *',
                [itemId, userId, rating, comment],
                (err2, result) => {
                    if (err2) return res.status(500).json({ error: err2.message });
                    res.status(201).json(result.rows[0]);
                });
        });
};

exports.canReview = (req, res) => {
    const itemId = req.params.itemId;
    const userId = req.userId;
    pool.query('SELECT id FROM bookings WHERE user_id = $1 AND item_id = $2 AND status = $3',
        [userId, itemId, 'completed'],
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ can: result.rows.length > 0 });
        });
};