import mysql from "mysql2/promise"
import type { Pool, PoolConnection, ResultSetHeader } from "mysql2/promise"

const globalForDb = globalThis as unknown as { mysqlPool?: Pool }

function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set")
  }

  if (!globalForDb.mysqlPool) {
    globalForDb.mysqlPool = mysql.createPool(process.env.DATABASE_URL)
  }

  return globalForDb.mysqlPool
}

export const pool = getPool()

export async function query<T>(sql: string, params: Array<string | number | boolean | Date | null> = []) {
  const [rows] = await pool.query(sql, params)
  return rows as T
}

export async function execute(sql: string, params: Array<string | number | boolean | Date | null> = []) {
  const [result] = await pool.execute(sql, params)
  return result as ResultSetHeader
}

export async function withTransaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const result = await fn(conn)
    await conn.commit()
    return result
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
}

