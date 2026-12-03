import bcrypt from "bcrypt";
import { createUser, authenticateUser } from "../models/users.js";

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

            return res.redirect("/");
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
