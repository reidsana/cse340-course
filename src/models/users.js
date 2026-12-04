
import pool from "./db.js";
import bcrypt from "bcrypt";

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


// Find a user by email
const findUserByEmail = async (email) => {
    const query = `
    SELECT
        u.user_id,
        u.name,
        u.email,
        u.password_hash,
        r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    WHERE u.email = $1
`;

    const result = await pool.query(query, [email]);

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows[0];
};

// Verify the submitted password
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

// Authenticate a user
export const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        return null;
    }

    const passwordMatches = await verifyPassword(
        password,
        user.password_hash
    );

    if (!passwordMatches) {
        return null;
    }

    const { password_hash, ...authenticatedUser } = user;

    return authenticatedUser;
};

// Get all registered users and their roles
export async function getAllUsers() {
    const sql = `
        SELECT
            u.user_id,
            u.name,
            u.email,
            r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.user_id;
    `;

    const result = await pool.query(sql);
    return result.rows;
}