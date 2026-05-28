const pool = require('../config/db');

exports.getItems = (req, res) => {
    let sql = `
        SELECT i.*, u.name as owner_name, s.name as sport_name, b.name as brand_name,
        (SELECT AVG(rating)::numeric(10,1) FROM reviews WHERE item_id = i.id) as average_rating
        FROM items i
        JOIN users u ON i.owner_id = u.id
        LEFT JOIN sport_types s ON i.sport_type_id = s.id
        LEFT JOIN brands b ON i.brand_id = b.id
        WHERE i.is_available = true
    `;
    
    const values = [];
    let conditions = [];
    
    // по виду спорта
    if (req.query.sport_type_id) {
        conditions.push(`i.sport_type_id = $${values.length + 1}`);
        values.push(req.query.sport_type_id);
    }
    
    // по бренду
    if (req.query.brand_id) {
        conditions.push(`i.brand_id = $${values.length + 1}`);
        values.push(req.query.brand_id);
    }
    
    // по состоянию
    if (req.query.condition) {
        conditions.push(`i.condition = $${values.length + 1}`);
        values.push(req.query.condition);
    }
    
    // по минимальной цене
    if (req.query.price_min) {
        conditions.push(`i.price_per_day >= $${values.length + 1}`);
        values.push(req.query.price_min);
    }
    
    // по максимальной цене
    if (req.query.price_max) {
        conditions.push(`i.price_per_day <= $${values.length + 1}`);
        values.push(req.query.price_max);
    }
    
    if (conditions.length > 0) {
        sql += ' AND ' + conditions.join(' AND ');
    }
    
    sql += ' ORDER BY i.created_at DESC';
    
    pool.query(sql, values, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Ошибка базы данных' });
        }
        res.json(result.rows);
    });
};

// Получить по ID
exports.getItem = (req, res) => {
    const itemId = req.params.id;
    const sql = `
        SELECT i.*, u.name as owner_name, u.id as owner_id,
        s.name as sport_name, b.name as brand_name
        FROM items i
        JOIN users u ON i.owner_id = u.id
        LEFT JOIN sport_types s ON i.sport_type_id = s.id
        LEFT JOIN brands b ON i.brand_id = b.id
        WHERE i.id = $1
    `;
    pool.query(sql, [itemId], (err, result) => {
        if (err) return res.status(500).json({ error: 'Ошибка базы данных' });
        if (result.rows.length === 0) return res.status(404).json({ error: 'Товар не найден' });
        res.json(result.rows[0]);
    });
};

// Получить недоступные даты для товара 
exports.getUnavailableDates = (req, res) => {
    const itemId = req.params.id;
    const sql = `
        SELECT start_date, end_date FROM bookings
        WHERE item_id = $1 AND status IN ('pending_payment', 'paid', 'active')
    `;
    pool.query(sql, [itemId], (err, result) => {
        if (err) return res.status(500).json({ error: 'Ошибка базы данных' });
        res.json(result.rows);
    });
};