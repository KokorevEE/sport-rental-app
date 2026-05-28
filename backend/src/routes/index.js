const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const itemController = require('../controllers/itemController');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const paymentController = require('../controllers/paymentController');
const bookingController = require('../controllers/bookingController');
const reviewController = require('../controllers/reviewController');
const notificationController = require('../controllers/notificationController');

router.get('/ping', (req, res) => res.json({ message: 'pong' }));
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/user', authMiddleware, authController.getMe);
router.get('/items', itemController.getItems);
router.get('/items/:id', itemController.getItem);
router.get('/items/:id/unavailable-dates', itemController.getUnavailableDates);
router.get('/sports', (req, res) => {
    pool.query('SELECT * FROM sport_types ORDER BY name', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result.rows);
    });
});
router.get('/brands', (req, res) => {
    pool.query('SELECT * FROM brands ORDER BY name', (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result.rows);
    });
});

router.post('/payments/:booking_id', authMiddleware, paymentController.processPayment);

router.post('/bookings', authMiddleware, bookingController.createBooking);
router.get('/bookings', authMiddleware, bookingController.getMyBookings);
router.get('/bookings/:id', authMiddleware, bookingController.getBookingById);
router.delete('/bookings/:id', authMiddleware, bookingController.cancelBooking);

router.get('/items/:itemId/reviews', reviewController.getReviews);
router.post('/items/:itemId/reviews', authMiddleware, reviewController.createReview);
router.get('/items/:itemId/can-review', authMiddleware, reviewController.canReview);

router.get('/items/:itemId/reviews', reviewController.getReviews);
router.post('/items/:itemId/reviews', authMiddleware, reviewController.createReview);
router.get('/items/:itemId/can-review', authMiddleware, reviewController.canReview);

router.get('/notifications', authMiddleware, notificationController.getNotifications);
router.patch('/notifications/:id/read', authMiddleware, notificationController.markAsRead);
router.post('/notifications/check', authMiddleware, notificationController.checkAndUpdate);

module.exports = router;