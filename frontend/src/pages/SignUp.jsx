import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import signupBg from '../assets/SignupSigninBackground.png';
import blueBlob from '../assets/BlueBlob.png';
import logoWhite from '../assets/TasteBuddyLogoWhite.png';

const SignUp = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    const { success, error: errMsg } = await signup(email, password);
    if (success) {
      navigate('/');
    } else {
      setError(errMsg || "Failed to create account");
    }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden font-sans">
      
      {/* BACKGROUND IMAGE - Full screen layer */}
      <img 
        src={signupBg}
        alt="Dinner Table Background" 
        className="absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* OVERLAY - Official Blue Blob Overlay covering the left */}
      <img 
        src={blueBlob}
        alt="Overlay" 
        className="absolute top-0 left-0 h-full w-[150%] md:w-[85%] lg:w-[65%] object-cover object-[center_right] mix-blend-multiply opacity-95 z-10"
      />

      {/* Top Left Window Logo */}
      <div className="absolute top-8 left-8 md:top-12 md:left-12 z-30">
        <Link to="/">
          <img src={logoWhite} alt="TasteBuddy" className="h-[28px] w-auto drop-shadow-md hover:scale-105 transition" />
        </Link>
      </div>

      {/* Floating UI Container Area on the left */}
      <div className="w-full lg:w-[48%] h-full min-h-screen flex items-center justify-center relative z-20 px-6 pt-24 pb-12 lg:pl-4">
        
        <div className="bg-white w-full max-w-[480px] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] p-8 md:p-12 relative flex flex-col my-auto">
          
          <h1 className="text-center font-black text-[46px] md:text-[54px] text-[#1B212D] tracking-tight leading-none mb-6 mt-4">
            SIGN UP
          </h1>
          
          {/* Subtitle Tags & Logo Cluster */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-8">
            <span className="text-[10px] font-bold text-gray-500 tracking-wide whitespace-nowrap">Thai • Western • Asian</span>

            <div className="px-5 py-1.5 border-[1.5px] border-[#2A3F36] rounded-full flex items-center justify-center shadow-sm shrink-0">
               <span className="font-extrabold text-[#F05A4A] tracking-tight text-base font-sans leading-none pr-[1px]">Taste</span>
               <span className="font-extrabold text-[#529471] tracking-tight text-base font-sans leading-none">Buddy</span>
            </div>

            <span className="text-[10px] font-bold text-gray-500 tracking-wide whitespace-nowrap">Vegan • Healthy • Quick</span>
          </div>

          {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl border border-red-100 text-xs font-bold mb-4 text-center">{error}</div>}



          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] text-[#1B212D] mb-1 font-bold">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-[#F05A4A] outline-none shadow-sm transition placeholder-gray-400 font-medium"
              />
            </div>
            
            <div>
              <label className="block text-[11px] text-[#1B212D] mb-1 font-bold">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-[#F05A4A] outline-none shadow-sm transition placeholder-gray-400 font-medium pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#1B212D] mb-1 font-bold">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm Password"
                  required
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:border-[#F05A4A] outline-none shadow-sm transition placeholder-gray-400 font-medium pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 mt-4 cursor-pointer group">
               <input type="checkbox" required className="w-3.5 h-3.5 rounded border-gray-300 text-[#F05A4A] focus:ring-[#F05A4A] cursor-pointer" />
               <span className="text-[10px] text-gray-500 font-semibold group-hover:text-gray-800 transition">I agree to the Terms and Conditions</span>
            </label>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#EF6A59] hover:bg-[#E05040] text-white font-extrabold text-xs tracking-wider rounded-lg mt-8 transition shadow-[0_4px_15px_rgba(239,106,89,0.3)]"
            >
              Create Account
            </button>
            <div className="text-center mt-2.5">
               <p className="text-[8px] text-gray-500 font-semibold tracking-wide">No credit card required - We never share your data</p>
            </div>
          </form>

          <div className="text-center mt-10 mb-4">
            <Link to="/login" className="text-[11px] font-semibold text-[#1A1A1A] hover:text-[#F05A4A] transition">
              Already have an account? <span className="underline underline-offset-2">Login now</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SignUp;
