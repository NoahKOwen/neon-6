import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const handleRegister = async () => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, referralCode }),
      });

      const data = await res.json();
      if (data.token) {
        localStorage.setItem("token", data.token);
        navigate("/dashboard");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (err) {
      alert("Server error");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-purple-800 to-black text-white">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-80 text-black">
        <h2 className="text-2xl font-bold text-center mb-6">
          Create XNRT Account
        </h2>
        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-4 rounded border"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 mb-4 rounded border"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="text"
          placeholder="Referral Code (optional)"
          className="w-full p-2 mb-4 rounded border"
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value)}
        />
        <button
          className="bg-purple-700 text-white w-full py-2 rounded hover:bg-purple-800"
          onClick={handleRegister}
        >
          Register
        </button>
        <p className="text-sm text-center mt-4">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/")}
            className="text-purple-600 cursor-pointer underline"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
