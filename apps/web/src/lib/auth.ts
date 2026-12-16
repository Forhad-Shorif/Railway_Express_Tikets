import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import dns from "node:dns"

dns.setServers(["8.8.8.8", "8.8.4.4"])


// .env: MONGODB_CONNECTION_STRING = API-r sathe EKOI MongoDB connection string.
// DB name o API-r moto hote hobe, nahole ei instance API-r session khuje pabe na
// (Server-Side.tsx er ServerUser/Authoraization ei instance use kore).
const client = new MongoClient(`${process.env.MONGODB_CONNECTION_STRING}`)
const db = client.db("Raylway_Express")

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
    },

    user: {
        additionalFields: {
            // 📱 Phone — Figma sign-up e 11-digit BD mobile number nite hoi.
            // ei field NA thakle authClient.signUp.email({ phone }) TS error dey
            // ar Better Auth unknown field strip kore felle. Server config
            // (apps/api/src/config/auth.ts) er sathe SONGE-SONGE rakhte hobe.
            phone: {
                type: "string",
                required: false,
                input: true,
            },

            // 🎭 User Role Field
            role: {
                // DB te string hisebe save hobe; allowed value: "passengers" | "operators" | "admin"
                type: "string",
                defaultValue: "passengers",
                required: true,
                // input: false -> client theke role pathale ignore (API config er moto).
                // Public signup sob somoi "passengers"; admin role sudhu admin set korbe.
                input: false,
            },

            // 🖼️ Cover Image Field
            coverImage: {
                type: "string",
                required: false,
                input: true,
            },

            // 🚦 Account Status Field ("active" | "suspended")
            status: {
                type: "string",
                defaultValue: "active",
                required: false,
                input: false,
            },

            // 👑 Payment / Pro Status Field (true | false)
            payment: {
                type: "boolean",
                defaultValue: false,
                required: false,
                input: false,
            },
        },
    },

    database: mongodbAdapter(db, {
        client,
    }),
})
