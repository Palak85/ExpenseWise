/**
 * CONCEPT EXPLANATION: REGISTER PAGE COMPONENT
 * 
 * 1. React Context Hook: Consumes registration utility logic exported by the global AuthProvider layer.
 * 2. User Payload Capture: Form variables collect `name`, `email`, and `password` values.
 * 3. Programmatic Navigation: Upon registration success, triggers a 2-second timeout warning banner and routes
 *    the browser to the Login URL path.
 * 4. CSS Micro-interactions: Inputs and buttons transition styles based on parent focus triggers.
 */
import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Register() {
  // Grab registration action from auth provider and router history redirect hook
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  // Local state controls for form variables
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submits form registration payload
  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent standard page reloads
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    // Call registration controller. Validates duplication constraints
    const result = await register(name, email, password);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMsg('Registration successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login'); // Redirect to login path after 2 seconds
      }, 2000);
    } else {
      setErrorMsg(result.message); // Set server failure alert message
    }
  };

  return (
    <main className="w-full h-screen flex overflow-hidden bg-background text-on-surface animate-fade-in">
      {/* Left Side: Fintech Illustration */}
      <section className="hidden lg:flex w-1/2 relative bg-surface-container-low items-center justify-center overflow-hidden p-12 xl:p-16 border-r border-outline-variant/10">
        {/* Decorative Background Elements */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl opacity-60"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-tertiary/5 blur-3xl opacity-60"></div>

        <div className="relative z-10 w-full max-w-md flex flex-col h-full justify-between ">
          {/* Header Text */}
          <div className="space-y-4">
            <h1 className="text-[36px] xl:text-[40px] font-extrabold text-primary leading-tight tracking-tight">
              Master your capital <br />
              with <span className="text-on-surface">intelligence.</span>
            </h1>
            {/* <p className="text-[16px] xl:text-[18px] text-on-surface-variant max-w-sm leading-relaxed">
              Experience the next generation of financial tracking. Pure, minimal, and powerful expense management.
            </p> */}
          </div>

          {/* Main Illustration Container with Border Radius & Shadows */}
          <div className="w-full h-[320px] relative my-auto flex items-center justify-center">
            <div className="w-full h-full rounded-2xl overflow-hidden border border-outline-variant/30 shadow-sunset-glow animate-bounce" style={{ animationDuration: '6s' }}>
              <img
                className="w-full h-full object-cover"
                alt="A premium fintech illustration showing credit cards and abstract charts."
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAa8m424MU5UxcBkw9viZdLEW6mkOLZ5P5wrf4-yG0IQ4csR44PVCpsaz5qgeBds3Mb8iLyH_0Qgafrjj1NgIeLj5NnsDR2AA2Knoqw1p9XFEMgbgtle_lKFfwGJJgsSZ_TzA6rG9yxM8NrVHJYGgSFKMw61WdYt9L64BkO7f2W9DBs8W34Z_B9CIfgskw3au2Wk3S1j45EB_J5sXpFCmVU6sWuKfDYfpgUrFBqjQZf8oMb1UpqukD8Mcad03tIHFjOOWHmJDzRUXDZ"
              />
            </div>
            {/* Small Floating Card Accents */}
            <div
              className="absolute -top-6 -right-4 w-32 h-20 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-outline-variant/30 p-4 flex flex-col justify-between animate-bounce"
              style={{ animationDelay: '1s', animationDuration: '5s' }}
            >
              <div className="w-8 h-2 bg-primary/20 rounded-full"></div>
              <div className="w-16 h-3 bg-primary/40 rounded-full"></div>
            </div>
            <div
              className="absolute -bottom-6 -left-4 w-40 h-24 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-outline-variant/30 p-4 flex flex-col justify-between animate-bounce"
              style={{ animationDelay: '2s', animationDuration: '5s' }}
            >
              <div className="w-10 h-2 bg-tertiary/20 rounded-full"></div>
              <div className="w-24 h-4 bg-primary/60 rounded-full"></div>
            </div>
          </div>

          {/* Stats Footer Row */}
          <div className="flex justify-between items-center pt-6 border-t border-outline-variant/30 w-full gap-4">
            <div className="flex flex-col">
              <span className="text-[18px] xl:text-[20px] font-bold text-primary">12k+</span>
              <span className="text-[11px] text-outline font-semibold uppercase tracking-wider">Active Users</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[18px] xl:text-[20px] font-bold text-primary">4.9/5</span>
              <span className="text-[11px] text-outline font-semibold uppercase tracking-wider">User Rating</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[18px] xl:text-[20px] font-bold text-primary">99.9%</span>
              <span className="text-[11px] text-outline font-semibold uppercase tracking-wider">Data Uptime</span>
            </div>
          </div>
        </div>
      </section>

      {/* Right Side: Register Form */}
      <section className="w-full lg:w-1/2 flex flex-col items-center justify-center bg-surface p-8 md:p-12 relative">
        {/* Back to Home Button */}
        <Link
          to="/"
          className="absolute top-6 right-6 flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant/40 hover:bg-surface-container-low/40 hover:text-primary transition-all text-[13px] font-semibold active-scale cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          Back to Home
        </Link>
        <div className="w-full max-w-md flex flex-col h-full justify-between">
          <div className="my-auto py-6">
            {/* Brand Header */}
            <div className="mb-8 flex flex-col items-start">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                  <span className="material-symbols-outlined text-white text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                    account_balance_wallet
                  </span>
                </div>
                <span className="text-[24px] font-extrabold text-primary tracking-tight">ExpenseWise</span>
              </div>
              <p className="text-[14px] text-on-surface-variant font-medium">
                Create Account. Build your professional financial dashboard today.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-4 rounded-xl bg-error-container text-on-error-container text-[14px] font-medium border border-error/10">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-4 rounded-xl bg-primary-fixed text-on-primary-fixed text-[14px] font-semibold border border-primary/10 animate-pulse">
                {successMsg}
              </div>
            )}

            {/* Form Section */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name Field */}
              <div className="space-y-2">
                <label className="text-[14px] font-bold text-on-surface" htmlFor="name">
                  Full Name
                </label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                    person
                  </span>
                  <input
                    className="w-full h-12 pl-12 pr-4 bg-background border border-outline-variant/60 rounded-xl text-[14px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    id="name"
                    placeholder="Alex Johnson"
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-[14px] font-bold text-on-surface" htmlFor="email">
                  Email Address
                </label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                    mail
                  </span>
                  <input
                    className="w-full h-12 pl-12 pr-4 bg-background border border-outline-variant/60 rounded-xl text-[14px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    id="email"
                    placeholder="alex@example.com"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label className="text-[14px] font-bold text-on-surface" htmlFor="password">
                  Password
                </label>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">
                    lock
                  </span>
                  <input
                    className="w-full h-12 pl-12 pr-12 bg-background border border-outline-variant/60 rounded-xl text-[14px] focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                    id="password"
                    placeholder="Minimum 6 characters"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface-variant transition-colors cursor-pointer"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="pt-2">
                <button
                  className="w-full h-14 bg-primary hover:bg-primary/95 text-white font-bold text-[14px] rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating Account...' : 'Register'}
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </button>
              </div>

              {/* Footer Link */}
              <div className="text-center pt-2">
                <p className="text-[14px] text-on-surface-variant">
                  Already have an account?{' '}
                  <Link className="text-primary font-bold hover:underline" to="/login">
                    Sign in instead
                  </Link>
                </p>
              </div>
            </form>
          </div>

          {/* Legal Footer */}
          <footer className="mt-auto pt-6 flex gap-6 border-t border-outline-variant/10">
            <span className="text-[12px] font-semibold text-outline">© 2026 ExpenseWise</span>
            <a className="text-[12px] font-semibold text-outline hover:text-on-surface-variant transition-colors" href="#">
              Privacy
            </a>
            <a className="text-[12px] font-semibold text-outline hover:text-on-surface-variant transition-colors" href="#">
              Terms
            </a>
          </footer>
        </div>
      </section>
    </main>
  );
}

export default Register;
