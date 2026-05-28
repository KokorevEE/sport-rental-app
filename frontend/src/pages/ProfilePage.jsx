import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function ProfilePage() {
    const [bookings, setBookings] = useState([]);
    const { user, logout } = useAuth();

    useEffect(() => {
        loadBookings();
        api.post('/notifications/check').catch(e => console.log(e));
    }, []);

    const loadBookings = () => {
        api.get('/bookings').then(res => setBookings(res.data));
    };

    const cancelBooking = async (bookingId) => {
        if (!window.confirm('Отменить бронирование?')) return;
        try {
            await api.delete(`/bookings/${bookingId}`);
            alert('Бронирование отменено');
            loadBookings();
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending_payment': return <span className="badge badge-warning">Ожидает оплаты</span>;
            case 'paid': return <span className="badge badge-info">Оплачено</span>;
            case 'active': return <span className="badge badge-success">Активно</span>;
            case 'completed': return <span className="badge badge-secondary">Завершено</span>;
            case 'cancelled': return <span className="badge badge-secondary">Отменено</span>;
            default: return <span className="badge badge-secondary">{status}</span>;
        }
    };

    const canCancel = (status) => status === 'pending_payment' || status === 'paid';

    return (
        <div className="container">
            <h2>Мои бронирования</h2>
            <div className="booking-list">
                {bookings.length === 0 && <p>Нет бронирований.</p>}
                {bookings.map(b => (
                    <div key={b.id} className="booking-item">
                        <div><strong>{b.item_name || `Товар #${b.item_id}`}</strong></div>
                        <div>С {b.start_date} по {b.end_date}</div>
                        <div>{getStatusBadge(b.status)}</div>
                        <div><strong>Сумма:</strong> {b.total_amount} ₽</div>
                        {canCancel(b.status) && (
                            <button className="btn" style={{ background: '#dc3545', marginTop: '8px' }} onClick={() => cancelBooking(b.id)}>
                                Отменить
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ProfilePage;