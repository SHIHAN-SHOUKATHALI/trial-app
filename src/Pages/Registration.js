import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Registration() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();

    // TEMP registration
    if (email && password) {
      alert("Registered successfully!");
      navigate("/login");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-[#36393f]">
      <form
        onSubmit={handleRegister}
        className="bg-[#2b2d31] w-[420px] p-8 rounded-md shadow-lg"
      >
        <h1 className="text-2xl font-bold text-center mb-6 text-white">
          Create an account
        </h1>

        <label className="text-xs font-semibold text-gray-400">
          EMAIL
        </label>
        <input
          className="w-full bg-[#1e1f22] p-3 mt-1 mb-4 rounded text-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label className="text-xs font-semibold text-gray-400">
          PASSWORD
        </label>
        <input
          type="password"
          className="w-full bg-[#1e1f22] p-3 mt-1 mb-6 rounded text-white"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="w-full bg-[#5865f2] py-3 rounded font-semibold hover:bg-[#4752c4]">
          Continue
        </button>

        <p className="text-sm text-gray-400 mt-4">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-[#00a8fc] cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
}
