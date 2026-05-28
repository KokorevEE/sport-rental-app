import React, { useState, useEffect } from 'react';
import api from '../services/api';

function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        load();
    }, []);

    const load = () => {
        api.get('/notifications').then(res => setNotifications(res.data));
    };

    const markRead = async (id) => {
        await api.patch(`/notifications/${id}/read`);
        load();
    };

    return (
        <div className="container">
            <h2>Уведомления</h2>
            {notifications.length === 0 && <p>Нет уведомлений</p>}
            {notifications.map(n => (
                <div key={n.id} style={{ background: n.is_read ? '#f0f0f0' : '#fff9c4', padding: '10px', margin: '10px 0', borderRadius: '5px' }}>
                    <b>{n.title}</b> <small>{new Date(n.created_at).toLocaleString()}</small>
                    <p>{n.message}</p>
                    {!n.is_read && <button className="btn" onClick={() => markRead(n.id)}>Прочитано</button>}
                </div>
            ))}
        </div>
    );
}

export default NotificationsPage;