// filepath: d:\nagarik-web\Nagarik\admin-web\js\views\login.js
import { getFirebaseAuth } from "../services/firebase.js";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function renderLogin(container, onLoginSuccess) {
  container.innerHTML = `
    <div class="login-container">
      <h2>Admin Login</h2>
      <form id="login-form" class="login-form">
        <input type="email" id="login-email" placeholder="Email" required />
        <input type="password" id="login-password" placeholder="Password" required />
        <button type="submit">Login</button>
        <div id="login-error" class="login-error"></div>
      </form>
    </div>
  `;

  document.getElementById("login-form").onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const errorDiv = document.getElementById("login-error");
    errorDiv.textContent = "";
    
    const auth = getFirebaseAuth();
    if (!auth) {
      errorDiv.textContent = "Authentication not initialized.";
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLoginSuccess();
    } catch (err) {
      console.error('Login error:', err);
      errorDiv.textContent = "Invalid credentials.";
    }
  };
}