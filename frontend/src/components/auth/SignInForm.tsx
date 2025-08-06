import { useState } from "react";
import { Link, useNavigate } from "react-router"; // Import Link and useNavigate from react-router
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import http from "../../utils/http"; // Import the http instance
import useAuth from "../../hooks/useAuth"; // Import the useAuth hook

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState(""); // State for email
  const [password, setPassword] = useState(""); // State for password
  const [loading, setLoading] = useState(false); // State for loading
  const [error, setError] = useState(""); // State for error messages
  const [disableLogin, setDisableLogin] = useState(false);
  const [countdown, setCountdown] = useState(10); // Countdown for 10 seconds

  const navigate = useNavigate(); // To redirect after successful login
  const { storeUser, setToken } = useAuth(); // Get auth functions

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (!email || !password) {
      setError("Email and password are required!"); // Set error if fields are empty
      setLoading(false);
      return;
    }

    setError("");

    try {
      const response = await http.post("/user/login", { email, password }); // Make the POST request
      // Store token using auth hook with rememberMe flag
      setToken(response.data.data.token, isChecked);
      // Store user data (excluding token) using auth hook with rememberMe flag
      const {  ...userData } = response.data.data;
      storeUser(userData, isChecked);
      navigate("/");  
    } catch (error) {
      if (error instanceof Error) {
        setError("Incorrect credentials."); // Set error message from response
        
      } else {
        setError("Something went wrong!");
      }

      setDisableLogin(true);
      setCountdown(10); // Start from 10 seconds

      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev === 1) {
            clearInterval(interval);
            setDisableLogin(false);
            return 10; // Reset countdown back for future errors
          }
          return prev - 1;
        });
      }, 1000); // decrease every 1 second
    }
    finally {
      setLoading(false); // Stop loading
    }
  };

  return (
    <div className="flex flex-col flex-1">

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign In
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email and password to sign in!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-6">
                <div>
                  <Label>
                    Email <span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    placeholder="info@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)} // Handle email change
                  />
                </div>
                <div>
                  <Label>
                    Password <span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)} // Handle password change
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Checkbox checked={isChecked} onChange={setIsChecked} />
                    <span className="block font-normal text-gray-700 text-theme-sm dark:text-gray-400" title="Stay logged in for 30 days instead of 24 hours">
                      Keep me logged in
                    </span>
                  </div>
                  <Link
                    to="/reset-password"
                    className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div>
                  <Button className="w-full" size="sm" disabled={loading || disableLogin}>
                    {loading ? "Signing in..." : disableLogin ? `Try again in ${countdown}s` : "Sign in"}
                  </Button>
                </div>
                {error && <div className="text-red-500 text-sm mt-2">{error}</div>} {/* Display error */}
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
