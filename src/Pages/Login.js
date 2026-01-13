import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Login({ setIsLoggedIn }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (email && password) {
      localStorage.setItem("isLoggedIn", "true");
      setIsLoggedIn(true);
      navigate("/discord");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#36393f]">
      <form
        onSubmit={handleLogin}
        className="bg-[#2b2d31] w-[420px] p-8 rounded-md shadow-lg"
      >
        <h1 className="text-2xl font-bold text-center mb-2 text-white">
          Welcome back!
        </h1>
        <p className="text-gray-400 text-center mb-6">
          We're so excited to see you again!
        </p>

        {/* Email */}
        <label className="text-xs font-semibold text-gray-400">
          EMAIL OR USERNAME
        </label>
        <input
          className="w-full bg-[#1e1f22] p-3 mt-1 mb-4 rounded text-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {/* Password */}
        <label className="text-xs font-semibold text-gray-400">
          PASSWORD
        </label>
        <input
          type="password"
          className="w-full bg-[#1e1f22] p-3 mt-1 mb-2 rounded text-white"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* Forgot password */}
        <p className="text-sm text-[#00a8fc] mb-4 cursor-pointer">
          Forgot your password?
        </p>

        {/* Login button */}
        <button className="w-full bg-[#5865f2] py-3 rounded font-semibold hover:bg-[#4752c4]">
          Log In
        </button>

        {/* Register link */}
        <p className="text-sm text-gray-400 mt-4">
          Need an account?{" "}
          <Link
            to="/registration"
            className="text-[#00a8fc] hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
