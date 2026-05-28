import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

function PaymentPage() {
    const { bookingId } = useParams();
    const [booking, setBooking] = useState(null);
    const [insurance, setInsurance] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        api.get(`/bookings/${bookingId}`).then(res => setBooking(res.data));
    }, [bookingId]);

    const handlePay = async () => {
        try {
            await api.post(`/payments/${bookingId}`, { insurance });
            alert('Оплата прошла успешно');
            navigate('/profile');
        } catch (err) {
            alert('Ошибка оплаты');
        }
    };

    if (!booking) return <div className="container">Загрузка...</div>;

    const total = insurance ? booking.total_amount * 1.1 : booking.total_amount;

    return (
        <div className="payment-card">
            <h3>Оплата бронирования #{booking.id}</h3>
            <p><strong>Сумма без страховки:</strong> {booking.total_amount} ₽</p>
            <div className="checkbox">
                <label>
                    <input type="checkbox" checked={insurance} onChange={e => setInsurance(e.target.checked)} />
                    Добавить страховку (+10%)
                </label>
            </div>
            <h4>Итого к оплате: {total} ₽</h4>
            <button className="btn btn-success btn-block" onClick={handlePay}>Оплатить</button>
        </div>
    );
}

export default PaymentPage;