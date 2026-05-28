const pool = require('../config/db');

exports.processPayment = (req, res) => {
    const bookingId = req.params.booking_id;
    const insurance = req.body.insurance === true; 
    const userId = req.userId; 

    pool.query('SELECT * FROM bookings WHERE id = $1 AND user_id = $2 AND status = $3', 
        [bookingId, userId, 'pending_payment'], 
        (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Бронирование не найдено или уже оплачено' });
            }
            const booking = result.rows[0];

            const insuranceAmount = insurance ? booking.total_amount * 0.1 : 0;
            const totalPaid = booking.total_amount + insuranceAmount;

            pool.query(
                `INSERT INTO payments (booking_id, amount, insurance_amount, status, transaction_id) 
                 VALUES ($1, $2, $3, 'paid', $4)`,
                [bookingId, booking.total_amount, insuranceAmount, 'DEMO_' + Date.now()],
                (err2) => {
                    if (err2) return res.status(500).json({ error: err2.message });

                    pool.query('UPDATE bookings SET status = $1, total_amount = $2 WHERE id = $3',
                        ['paid', totalPaid, bookingId],
                        (err3) => {
                            if (err3) return res.status(500).json({ error: err3.message });
                            res.json({ success: true, message: 'Оплата прошла успешно' });
                        }
                    );
                }
            );
        });
};