"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(null);
  
  const router = useRouter();
  const { status } = useSession();

  // If the user is already authenticated, redirect them away from the login page
  if (status === 'authenticated') {
    router.push('/admin');
    return null;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError(null);
    
    // Call the NextAuth signIn function
    const result = await signIn('credentials', {
      redirect: false, // Prevent NextAuth from doing a full page redirect
      username,
      password,
    });

    if (result.error) {
      setLoginError("Invalid username or password.");
    } else {
      // Login successful, redirect to admin page
      router.push('/admin');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f4f4f4' }}>
      <form 
        onSubmit={handleLogin} 
        style={{ padding: 30, background: 'white', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', minWidth: 350 }}
      >
        <h2>Admin Login</h2>
        
        {loginError && <p style={{ color: 'red', marginBottom: 15 }}>{loginError}</p>}

        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: '4px' }}
          />
        </div>
        
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: 10, border: '1px solid #ccc', borderRadius: '4px' }}
          />
        </div>
        
        <button 
          type="submit"
          style={{ width: '100%', padding: 10, background: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Sign In
        </button>
      </form>
    </div>
  );
}