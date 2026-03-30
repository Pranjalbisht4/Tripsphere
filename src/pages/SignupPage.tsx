import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useState } from 'react';
import { useAppStore } from '@/store';
import { Compass, Eye, EyeOff, ArrowLeft, Check } from 'lucide-react';

export function SignupPage() {
  const formRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(imgRef.current, { x: -50, opacity: 0, duration: 1, ease: 'power3.out' });
      gsap.from(formRef.current?.children || [], {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.2
      });
    });
    return () => ctx.revert();
  }, []);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const signup = useAppStore((state: { signup: (name: string, email: string, password: string) => Promise<{success: boolean; error?: string}> }) => state.signup);
  const signInWithGoogle = useAppStore((state: { signInWithGoogle: () => Promise<{success: boolean; error?: string}> }) => state.signInWithGoogle);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    if (!agreedToTerms) {
      setError('Please agree to the terms and conditions');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const result = await signup(name, email, password);
      if (result.success) {
        setCurrentPage('dashboard');
      } else {
        setError(result.error || 'Something went wrong. Please try again.');
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'An unexpected error occurred');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsLoading(true);
    try {
      const result = await signInWithGoogle();
      if (!result.success) {
        setError(result.error || 'Failed to sign in with Google');
      }
    } catch (err: unknown) {
       setError('An unexpected error occurred with Google Sign-In');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Image */}
      <div ref={imgRef} className="hidden lg:flex lg:w-1/2 relative">
        <img 
          src="/trip_beach.jpg" 
          alt="Travel" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12">
          <h2 className="text-white text-3xl font-bold mb-4">
            Start your journey today
          </h2>
          <p className="text-white/80 text-lg">
            Join thousands of travelers planning unforgettable trips together.
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-12 lg:px-16 bg-[#F4F6FA] dark:bg-[#0f172a]">
        <div ref={formRef} className="max-w-md w-full mx-auto">
          {/* Back Button */}
          <button 
            onClick={() => setCurrentPage('landing')}
            className="flex items-center gap-2 text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors mb-8"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to home
          </button>

          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-[#4C8BFF] rounded-xl flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A1D2B] dark:text-gray-100">TripSphere</span>
          </div>

          <h1 className="text-3xl font-bold text-[#1A1D2B] dark:text-gray-100 mb-2">
            Create your account
          </h1>
          <p className="text-[#6B7280] dark:text-gray-400 mb-8">
            Start planning trips with friends in minutes
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] dark:text-gray-100 mb-2">Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#1A1D2B]/10 bg-white dark:bg-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] focus:border-transparent transition-all"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] dark:text-gray-100 mb-2">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#1A1D2B]/10 bg-white dark:bg-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] focus:border-transparent transition-all"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] dark:text-gray-100 mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#1A1D2B]/10 bg-white dark:bg-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] focus:border-transparent transition-all"
                  placeholder="Create a password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-gray-400 hover:text-[#1A1D2B] dark:text-gray-100 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-1">
                Must be at least 6 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] dark:text-gray-100 mb-2">Confirm password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-[#1A1D2B]/10 bg-white dark:bg-[#1e293b] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] focus:border-transparent transition-all"
                placeholder="Confirm your password"
                required
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
              <div className="relative flex items-center">
                <input 
                  type="checkbox" 
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 rounded border-2 border-[#1A1D2B]/20 peer-checked:bg-[#4C8BFF] peer-checked:border-[#4C8BFF] transition-all flex items-center justify-center">
                  <Check className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100" />
                </div>
              </div>
              <span className="text-sm text-[#6B7280] dark:text-gray-400">
                I agree to the{' '}
                <button type="button" className="text-[#4C8BFF] hover:underline">Terms of Service</button>
                {' '}and{' '}
                <button type="button" className="text-[#4C8BFF] hover:underline">Privacy Policy</button>
              </span>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#4C8BFF] text-white py-3.5 rounded-xl font-semibold hover:bg-[#3A7AEE] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#1A1D2B]/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-[#F4F6FA] text-[#6B7280] dark:text-gray-400">Or continue with</span>
            </div>
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-white dark:bg-[#1e293b] border border-[#1A1D2B]/10 text-[#1A1D2B] dark:text-gray-100 py-3.5 rounded-xl font-semibold hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Google
          </button>

          <p className="text-center mt-8 text-[#6B7280] dark:text-gray-400">
            Already have an account?{' '}
            <button 
              onClick={() => setCurrentPage('login')}
              className="text-[#4C8BFF] font-semibold hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
