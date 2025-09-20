import mysql from 'mysql2/promise';

const getPool = () => {
  const host = process.env.MYSQL_HOST || 'mysql';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || 'password';
  const database = process.env.MYSQL_DATABASE || 'jedi';

  return mysql.createPool({ host, port, user, password, database, waitForConnections: true, connectionLimit: 10 });
};

export const pool = getPool();
export default pool;
