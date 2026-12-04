import bcrypt from "bcrypt";
import { createUser, authenticateUser } from "../models/users.js";
import { getAllUsers } from "../models/users.js";

// Display the registration form
export function showUserRegistrationForm(req, res) {
    res.render("register", {
        title: "Register"
    });
}

// Process user registration
export async function processUserRegistrationForm(req, res) {
    const { name, email, password } = req.body;

    try {
        // Hash the password before saving
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Create the new user
        const newUser = await createUser(
            name,
            email,
            passwordHash
        );

        req.flash(
            "notice",
            `${newUser.name}, your account has been created successfully!`
        );

        return res.redirect("/");

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === "23505") {
            req.flash(
                "notice",
                "This email address is already registered. Please use another email."
            );
        } else {
            req.flash(
                "notice",
                "Sorry, registration failed. Please try again."
            );
        }

        return res.redirect("/register");
    }
}


export function showLoginForm(req, res) {
    res.render("login", {
        title: "Login"
    });
}

export async function processLoginForm(req, res) {
    const { email, password } = req.body;

    try {
        const user = await authenticateUser(email, password);

        if (user) {
            req.session.user = user;

            req.flash("success", "Login successful!");

            if (res.locals.NODE_ENV === "development") {
                console.log("User logged in:", user);
            }

            return res.redirect("/dashboard");
        }

        req.flash("error", "Invalid email or password.");
        return res.redirect("/login");

    } catch (error) {
        console.error("Error during login:", error);

        req.flash(
            "error",
            "An error occurred during login. Please try again."
        );

        return res.redirect("/login");
    }
}

export async function processLogout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error("Error destroying session:", error);
            return res.redirect("/");
        }

        res.redirect("/login");
    });
}


export function requireLogin(req, res, next) {
    if (!req.session || !req.session.user) {
        req.flash(
            "error",
            "You must be logged in to access that page."
        );

        return res.redirect("/login");
    }

    next();
}


export function showDashboard(req, res) {
    const user = req.session.user;

    res.render("dashboard", {
        title: "Dashboard",
        name: user.name,
        email: user.email
    });
}

/**
 * Middleware factory to require a specific role
 */
export const requireRole = (role) => {
    return (req, res, next) => {
        // Check if the user is logged in
        if (!req.session || !req.session.user) {
            req.flash(
                "error",
                "You must be logged in to access this page."
            );
            return res.redirect("/login");
        }

        // Check if the user has the required role
        if (req.session.user.role_name !== role) {
            req.flash(
                "error",
                "You do not have permission to access this page."
            );
            return res.redirect("/");
        }

        next();
    };
};

// Display all registered users (ADMIN ONLY)
export async function showUsers(req, res, next) {
    try {
        const users = await getAllUsers();

        res.render("users", {
            title: "Registered Users",
            users
        });
    } catch (error) {
        next(error);
    }
}