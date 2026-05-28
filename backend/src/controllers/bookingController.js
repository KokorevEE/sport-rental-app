const pool = require('../config/db');

exports.createBooking = function(req, res) {
    var item_id = req.body.item_id;
    var start_date = req.body.start_date;
    var end_date = req.body.end_date;
    var pickup_point = req.body.pickup_point;
    var user_id = req.userId; 

    if (!item_id || !start_date || !end_date || !pickup_point) {
        return res.status(400).json({ error: 'Заполните все поля' });
    }

    var start = new Date(start_date);
    var end = new Date(end_date);
    if (end <= start) {
        return res.status(400).json({ error: 'Неверные даты' });
    }

    var sqlConflict = 'SELECT id FROM bookings WHERE item_id = ' + item_id +
        ' AND status IN (\'pending_payment\', \'paid\', \'active\')' +
        ' AND (start_date <= \'' + end_date + '\' AND end_date >= \'' + start_date + '\')';
    
    pool.query(sqlConflict, function(err, conflictResult) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (conflictResult.rows.length > 0) {
            return res.status(409).json({ error: 'Выбранные даты уже заняты' });
        }

        pool.query('SELECT price_per_day FROM items WHERE id = ' + item_id, function(err2, priceRes) {
            if (err2) {
                return res.status(500).json({ error: err2.message });
            }
            if (priceRes.rows.length === 0) {
                return res.status(404).json({ error: 'Товар не найден' });
            }

            var price = priceRes.rows[0].price_per_day;
            var oneDay = 24 * 60 * 60 * 1000; 
            var days = Math.round((end - start) / oneDay) + 1;
            var total = price * days;
            var insertSql = 'INSERT INTO bookings (user_id, item_id, start_date, end_date, pickup_point, total_amount, status)' +
                ' VALUES (' + user_id + ', ' + item_id + ', \'' + start_date + '\', \'' + end_date + '\', \'' + pickup_point + '\', ' + total + ', \'pending_payment\')' +
                ' RETURNING *';
            
            pool.query(insertSql, function(err3, result) {
                if (err3) {
                    return res.status(500).json({ error: err3.message });
                }
                res.status(201).json(result.rows[0]);
            });
        });
    });
};

exports.getBookingById = function(req, res) {
    var bookingId = req.params.id;
    var userId = req.userId;
    var sql = 'SELECT * FROM bookings WHERE id = ' + bookingId + ' AND user_id = ' + userId;
    pool.query(sql, function(err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Бронирование не найдено' });
        }
        res.json(result.rows[0]);
    });
};

exports.getMyBookings = function(req, res) {
    var userId = req.userId;
    pool.query('SELECT * FROM bookings WHERE user_id = ' + userId + ' ORDER BY created_at DESC', function(err, result) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(result.rows);
    });
};

exports.cancelBooking = function(req, res) {
    var bookingId = req.params.id;
    var userId = req.userId;
    
    var sql = 'SELECT status FROM bookings WHERE id = ' + bookingId + ' AND user_id = ' + userId;
    pool.query(sql, function(err, result) {
        if (err) return res.status(500).json({ error: err.message });
        if (result.rows.length === 0) return res.status(404).json({ error: 'Бронирование не найдено' });
        
        var status = result.rows[0].status;
        if (status !== 'pending_payment' && status !== 'paid') {
            return res.status(400).json({ error: 'Невозможно отменить бронирование' });
        }
        
        pool.query('UPDATE bookings SET status = $1 WHERE id = $2', ['cancelled', bookingId], function(err2) {
            if (err2) return res.status(500).json({ error: err2.message });
            res.json({ success: true, message: 'Бронирование отменено' });
        });
    });
};