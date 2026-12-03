import bcrypt from "bcrypt";
import { createUser } from "../models/users.js";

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
