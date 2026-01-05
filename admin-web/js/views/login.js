// filepath: d:\nagarik-web\Nagarik\admin-web\js\views\login.js
import { auth } from "../services/firebase.js";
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
    try {
      await signInWithEmailAndPassword(auth, email, password);
      onLoginSuccess();
    } catch (err) {
      errorDiv.textContent = "Invalid credentials.";
    }
  };
}