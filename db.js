import pg from "pg";
const Client = pg.Client;

export const db = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'world',
    password: 'iloveket',
    port:'5432'
});

db.connect();

if (!db){
    console.log("failed to connect to database");
} else {
    console.log("connected to database at port 5432");
}