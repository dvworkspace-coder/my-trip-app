import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

// We'll use a simple, hardcoded check for the Admin login
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "supersecurepassword123"; // **CHANGE THIS TO A HASHED PASSWORD IN A REAL APP**

const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (
          credentials.username === ADMIN_USERNAME &&
          credentials.password === ADMIN_PASSWORD
        ) {
          // If the credentials are correct, return a user object
          return { id: 1, name: "Admin User", email: "admin@example.com" };
        }
        // Return null if user cannot be found/credentials are invalid
        return null;
      },
    }),
  ],
  // Optional: Add session management details
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: '/login', // Direct users to a custom login page
  }
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };