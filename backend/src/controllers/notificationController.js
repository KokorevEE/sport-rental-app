const pool = require('../config/db');

exports.getNotifications = (req, res) => {
    const userId = req.userId;
    pool.query('SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC', [userId], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result.rows);
    });
};

exports.markAsRead = (req, res) => {
    const id = req.params.id;
    const userId = req.userId;
    pool.query('UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2', [id, userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
};

exports.checkAndUpdate = (req, res) => {
    const userId = req.userId;
    const today = new Date().toISOString().slice(0,10);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0,10);

    pool.query(`
        SELECT b.id, b.user_id, i.name as item_name
        FROM bookings b
        JOIN items i ON b.item_id = i.id
        WHERE b.user_id = $1 
          AND b.status = 'paid' 
          AND b.start_date = $2 
          AND b.start_notified = false
    `, [userId, today], (err, starting) => {
        if (err) return;
        for (let b of starting.rows) {
            pool.query(`
                INSERT INTO notifications (user_id, title, message, type)
                VALUES ($1, $2, $3, 'start')
            `, [b.user_id, 'Аренда началась', `Вы взяли "${b.item_name}". Приятного использования!`]);
            pool.query(`UPDATE bookings SET status = 'active', start_notified = true WHERE id = $1`, [b.id]);
        }
    });

    pool.query(`
        SELECT b.id, b.user_id, i.name as item_name
        FROM bookings b
        JOIN items i ON b.item_id = i.id
        WHERE b.user_id = $1 
          AND b.status = 'active' 
          AND b.end_date = $2 
          AND b.end_notified = false
    `, [userId, tomorrow], (err, ending) => {
        if (err) return;
        for (let b of ending.rows) {
            pool.query(`
                INSERT INTO notifications (user_id, title, message, type)
                VALUES ($1, $2, $3, 'end')
            `, [b.user_id, 'Аренда заканчивается', `Завтра верните "${b.item_name}".`]);
            pool.query(`UPDATE bookings SET end_notified = true WHERE id = $1`, [b.id]);
        }
    });

    pool.query(`
        UPDATE bookings SET status = 'completed'
        WHERE user_id = $1 AND status = 'active' AND end_date < $2
    `, [userId, today], (err) => {
        if (err) console.error(err);
    });

    res.json({ message: 'Проверка выполнена' });
};