import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function ItemPage() {
    const { id } = useParams();
    const [item, setItem] = useState(null);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [pickup, setPickup] = useState('');
    const navigate = useNavigate();
    const { user } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [avgRating, setAvgRating] = useState(0);
    const [userRating, setUserRating] = useState(5);
    const [userComment, setUserComment] = useState('');
    const [canReviewFlag, setCanReviewFlag] = useState(false);

    useEffect(() => {
        api.get(`/items/${id}`).then(res => setItem(res.data));
        loadReviews();
        if (user) {
            api.get(`/items/${id}/can-review`).then(res => setCanReviewFlag(res.data.can)).catch(() => setCanReviewFlag(false));
        }
    }, [id, user]);

    const loadReviews = () => {
        api.get(`/items/${id}/reviews`).then(res => {
            setReviews(res.data.reviews || []);
            setAvgRating(res.data.average_rating || 0);
        }).catch(() => { setReviews([]); setAvgRating(0); });
    };

    const submitReview = async () => {
        if (!user) return alert('Войдите');
        if (!userComment) return alert('Напишите комментарий');
        try {
            await api.post(`/items/${id}/reviews`, { rating: userRating, comment: userComment });
            alert('Спасибо за отзыв!');
            setUserComment('');
            setUserRating(5);
            loadReviews();
            setCanReviewFlag(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка');
        }
    };

    const handleBooking = async () => {
        if (!user) return alert('Войдите');
        if (!startDate || !endDate || !pickup) return alert('Заполните поля');
        try {
            const res = await api.post('/bookings', { item_id: id, start_date: startDate, end_date: endDate, pickup_point: pickup });
            navigate(`/payment/${res.data.id}`);
        } catch (err) {
            alert(err.response?.data?.error || 'Ошибка бронирования');
        }
    };

    if (!item) return <div className="container">Загрузка...</div>;
    const conditionText = item.condition === 'new' ? 'Новый' : item.condition === 'good' ? 'Хорошее' : 'Среднее';

    return (
        <div className="container">
            <div className="item-detail">
                <div className="item-image">
                    <img src={`/images/${id}.jpg`} alt={item.name} onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/500x400?text=Нет+фото'; }} />
                </div>
                <div className="item-info">
                    <h2>{item.name}</h2>
                    <p>{item.description}</p>
                    <p><strong>Цена:</strong> {item.price_per_day} ₽/день</p>
                    <p><strong>Состояние:</strong> {conditionText}</p>
                    <p><strong>Адрес выдачи:</strong> {item.pickup_address}</p>
                    <div className="booking-form">
                        <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} placeholder="Дата начала" />
                        <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} placeholder="Дата окончания" />
                        <input type="text" value={pickup} onChange={e => setPickup(e.target.value)} placeholder="Пункт выдачи" />
                        <button className="btn btn-success btn-block" onClick={handleBooking}>Забронировать</button>
                    </div>
                </div>
            </div>
            <div style={{ marginTop: '40px', background: 'white', padding: '20px', borderRadius: '10px' }}>
                <h3>Отзывы о товаре</h3>
                {avgRating > 0 && <p><strong>Средний рейтинг: {avgRating} / 5</strong></p>}
                {reviews.length === 0 && <p>Пока нет отзывов.</p>}
                {reviews.map(r => (
                    <div key={r.id} style={{ borderBottom: '1px solid #eee', padding: '10px 0' }}>
                        <strong>{r.user_name}</strong> — {'⭐'.repeat(r.rating)}<br />
                        {r.comment}<br />
                        <small>{new Date(r.created_at).toLocaleDateString()}</small>
                    </div>
                ))}
            </div>
            {canReviewFlag && user && (
                <div style={{ marginTop: '20px', background: '#f9f9f9', padding: '20px', borderRadius: '10px' }}>
                    <h4>Оставить отзыв</h4>
                    <select value={userRating} onChange={e => setUserRating(parseInt(e.target.value))}>
                        <option value="5">5 звезд</option>
                        <option value="4">4 звезды</option>
                        <option value="3">3 звезды</option>
                        <option value="2">2 звезды</option>
                        <option value="1">1 звезда</option>
                    </select><br /><br />
                    <textarea rows="3" value={userComment} onChange={e => setUserComment(e.target.value)} placeholder="Ваш комментарий" style={{ width: '100%', marginBottom: '10px' }} />
                    <button className="btn" onClick={submitReview}>Отправить отзыв</button>
                </div>
            )}
        </div>
    );
}

export default ItemPage;