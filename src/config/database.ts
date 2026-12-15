// Gemensam koppling till databasen. Adressen kommer från .env.
import 'dotenv/config'
import pg from 'pg';

export const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
});