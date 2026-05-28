import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

function CatalogPage() {
    const [items, setItems] = useState([]);
    const [filters, setFilters] = useState({
        sport_type_id: '',
        brand_id: '',
        condition: '',
        price_min: '',
        price_max: '',
    });
    const [sports, setSports] = useState([]);
    const [brands, setBrands] = useState([]);

    useEffect(() => {
        const params = new URLSearchParams(filters).toString();
        api.get(`/items?${params}`).then(res => setItems(res.data));
        api.get('/sports').then(res => setSports(res.data));
        api.get('/brands').then(res => setBrands(res.data));
    }, [filters]);

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const getImageUrl = (id) => `/images/${id}.jpg`; 

    return (
        <div className="container">
            <h1>Спортивный инвентарь</h1>
            <div className="filters">
                <div className="filter-group">
                    <label>Вид спорта</label>
                    <select name="sport_type_id" value={filters.sport_type_id} onChange={handleFilterChange}>
                        <option value="">Все</option>
                        {sports.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                </div>
                <div className="filter-group">
                    <label>Бренд</label>
                    <select name="brand_id" value={filters.brand_id} onChange={handleFilterChange}>
                        <option value="">Все</option>
                        {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                </div>
                <div className="filter-group">
                    <label>Состояние</label>
                    <select name="condition" value={filters.condition} onChange={handleFilterChange}>
                        <option value="">Любое</option>
                        <option value="new">Новый</option>
                        <option value="good">Хорошее</option>
                        <option value="average">Среднее</option>
                    </select>
                </div>
                <div className="filter-group">
                    <label>Цена от</label>
                    <input name="price_min" type="number" value={filters.price_min} onChange={handleFilterChange} />
                </div>
                <div className="filter-group">
                    <label>Цена до</label>
                    <input name="price_max" type="number" value={filters.price_max} onChange={handleFilterChange} />
                </div>
            </div>
            <div className="catalog-grid">
                {items.map(item => (
                    <div className="card" key={item.id}>
                        <img src={`/images/${item.id}.jpg`} alt={item.name} />
                        <div className="card-body">
                            <div className="card-title">{item.name}</div>
                            <div className="card-price">{item.price_per_day} ₽/день</div>
                            <Link to={`/item/${item.id}`} className="btn btn-block">Подробнее</Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default CatalogPage;