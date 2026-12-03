
import pool from "./db.js";

// Create a new user
export async function createUser(name, email, passwordHash) {
    const sql = `
    INSERT INTO users (
      name,
      email,
      password_hash,
      role_id
    )
    VALUES ($1, $2, $3, (
      SELECT role_id FROM roles WHERE role_name = 'user'
    ))
    RETURNING user_id, name, email, role_id;
  `;

    const result = await pool.query(sql, [
        name,
        email,
        passwordHash,
    ]);

    return result.rows[0];
}
