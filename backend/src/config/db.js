const { Pool } = require('pg');

const pool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'sport_rental',
    user: 'postgres',
    password: '123',   
});

module.exports = pool;