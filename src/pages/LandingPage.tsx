import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  MapPin, 
  Wallet, 
  CheckSquare, 
  Vote, 
  User,
  Compass,
  ArrowRight,
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useState } from 'react';
import { useTheme } from 'next-themes';

gsap.registerPlugin(ScrollTrigger);

export function LandingPage() {
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  
  // Refs for GSAP animations
  const heroRef = useRef<HTMLDivElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance animation (auto-play on load)
      const heroTl = gsap.timeline();
      heroTl
        .fromTo(heroCardRef.current, 
          { opacity: 0, y: '6vh', scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' }
        )
        .fromTo(heroTextRef.current?.children || [],
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' },
          '-=0.4'
        );

      // Hero exit animation on scroll
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(heroCardRef.current, {
              y: -exitProgress * 18 + 'vh',
              scale: 1 - exitProgress * 0.04,
              opacity: 1 - exitProgress * 0.65,
            });
          }
        },
      });

      // Section animations
      sectionsRef.current.forEach((section, index) => {
        if (!section) return;
        
        const photoCard = section.querySelector('.photo-card');
        const textCard = section.querySelector('.text-card');
        const textContent = section.querySelectorAll('.text-content > *');
        
        const isLeftPhoto = index % 2 === 0;
        
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => {
            const progress = self.progress;
            
            // Entrance (0-30%)
            if (progress <= 0.3) {
              const entranceProgress = progress / 0.3;
              gsap.set(photoCard, {
                x: (isLeftPhoto ? -1 : 1) * (1 - entranceProgress) * 60 + 'vw',
                opacity: entranceProgress,
                scale: 0.96 + entranceProgress * 0.04,
              });
              gsap.set(textCard, {
                x: (isLeftPhoto ? 1 : -1) * (1 - entranceProgress) * 60 + 'vw',
                opacity: entranceProgress,
                scale: 0.98 + entranceProgress * 0.02,
              });
              gsap.set(textContent, {
                y: (1 - entranceProgress) * 24,
                opacity: entranceProgress,
              });
            }
            // Settle (30-70%)
            else if (progress <= 0.7) {
              gsap.set(photoCard, { x: 0, opacity: 1, scale: 1 });
              gsap.set(textCard, { x: 0, opacity: 1, scale: 1 });
              gsap.set(textContent, { y: 0, opacity: 1 });
            }
            // Exit (70-100%)
            else {
              const exitProgress = (progress - 0.7) / 0.3;
              gsap.set(photoCard, {
                x: (isLeftPhoto ? -1 : 1) * exitProgress * 18 + 'vw',
                opacity: 1 - exitProgress * 0.75,
              });
              gsap.set(textCard, {
                x: (isLeftPhoto ? 1 : -1) * exitProgress * 18 + 'vw',
                opacity: 1 - exitProgress * 0.75,
              });
              gsap.set(textContent, {
                y: -exitProgress * 12,
                opacity: 1 - exitProgress * 0.8,
              });
            }
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: MapPin,
      title: 'Group Trip Planning',
      description: 'Create trips, set destinations, and coordinate with friends effortlessly.',
    },
    {
      icon: Wallet,
      title: 'Expense Splitting',
      description: 'Track shared costs and split bills fairly with automatic calculations.',
    },
    {
      icon: CheckSquare,
      title: 'Shared Checklist',
      description: 'Keep everyone accountable with collaborative packing and task lists.',
    },
    {
      icon: Vote,
      title: 'Voting System',
      description: 'Make decisions together with polls for destinations, hotels, and more.',
    },
    {
      icon: User,
      title: 'Solo Traveler Mode',
      description: 'Find travel buddies and join trips created by other solo adventurers.',
    },
  ];

  const steps = [
    {
      number: '01',
      title: 'Create or Join',
      description: 'Start a new trip or join an existing one with a simple invite link.',
    },
    {
      number: '02',
      title: 'Plan Together',
      description: 'Collaborate on itineraries, expenses, and decisions in real-time.',
    },
    {
      number: '03',
      title: 'Travel Stress-Free',
      description: 'Enjoy your trip knowing everything is organized and transparent.',
    },
  ];

  return (
    <div className="relative">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setCurrentPage('landing')}
          >
            <div className="w-10 h-10 bg-[#4C8BFF] rounded-xl flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A1D2B] dark:text-gray-100">TripSphere</span>
          </div>
          
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#1A1D2B] dark:text-gray-100 hover:text-[#4C8BFF] transition-colors">
              Features
            </button>
            <button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#1A1D2B] dark:text-gray-100 hover:text-[#4C8BFF] transition-colors">
              How it works
            </button>
            <button onClick={() => document.getElementById('solo-traveler')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#1A1D2B] dark:text-gray-100 hover:text-[#4C8BFF] transition-colors">
              Solo Travelers
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="text-[#1A1D2B] dark:text-gray-100 hover:text-[#4C8BFF] transition-colors flex items-center gap-2 p-2 rounded-full"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setCurrentPage('login')}
              className="text-[#1A1D2B] dark:text-gray-100 hover:text-[#4C8BFF] transition-colors"
            >
              Login
            </button>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="bg-[#4C8BFF] text-white px-5 py-2.5 rounded-full font-medium hover:bg-[#3A7AEE] transition-colors"
            >
              Start a trip
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6 dark:text-white" /> : <Menu className="w-6 h-6 dark:text-white" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white dark:bg-[#1e293b] shadow-lg rounded-b-2xl p-6">
            <div className="flex flex-col gap-4">
              <button onClick={() => { document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }} className="text-left text-[#1A1D2B] dark:text-gray-100">
                Features
              </button>
              <button onClick={() => { document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }} className="text-left text-[#1A1D2B] dark:text-gray-100">
                How it works
              </button>
              <button onClick={() => { document.getElementById('solo-traveler')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false); }} className="text-left text-[#1A1D2B] dark:text-gray-100">
                Solo Travelers
              </button>
              <button onClick={() => { setCurrentPage('login'); setMobileMenuOpen(false); }} className="text-left text-[#1A1D2B] dark:text-gray-100">
                Login
              </button>
              <button 
                onClick={() => { setCurrentPage('signup'); setMobileMenuOpen(false); }}
                className="bg-[#4C8BFF] text-white px-5 py-2.5 rounded-full font-medium"
              >
                Start a trip
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Section 1: Hero */}
      <section ref={heroRef} className="relative h-screen w-full overflow-hidden z-10">
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        
        <div 
          ref={heroCardRef}
          className="absolute left-[6vw] top-[10vh] w-[88vw] h-[80vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)]"
        >
          <img 
            src="/hero_friends_map.jpg" 
            alt="Friends planning trip"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/30 to-transparent" />
          
          <div ref={heroTextRef} className="absolute inset-0 flex flex-col justify-center px-[6%]">
            <div className="flex items-center gap-2 mb-6">
              <Compass className="w-5 h-5 text-white/80" />
              <span className="text-white/80 font-medium">TripSphere</span>
            </div>
            <h1 className="text-white text-[clamp(36px,5vw,72px)] font-extrabold leading-[1.05] max-w-[52%] mb-6">
              Plan Together.<br />Travel Better.
            </h1>
            <p className="text-white/90 text-[clamp(16px,1.5vw,20px)] max-w-[44%] mb-8 leading-relaxed">
              Create trips, invite friends, and decide everything—from dates to digs—without the back-and-forth.
            </p>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setCurrentPage('signup')}
                className="bg-[#4C8BFF] text-white px-8 py-3.5 rounded-full font-semibold text-lg hover:bg-[#3A7AEE] transition-all hover:scale-105"
              >
                Start a trip
              </button>
              <button 
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-white font-medium flex items-center gap-2 hover:gap-3 transition-all"
              >
                See how it works <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center text-[#1A1D2B] dark:text-gray-100/60">
          <span className="text-sm mb-2">Scroll</span>
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </div>
      </section>

      {/* Section 2: Create a Trip */}
      <div 
        ref={(el) => { sectionsRef.current[0] = el; }}
        className="relative h-screen w-full overflow-hidden z-20"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/create_trip_coffee_passport.jpg" alt="Create trip" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[56vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 1
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Create a trip in seconds
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Add dates, destinations, and a vibe. TripSphere builds a shared space so you're not juggling spreadsheets.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Create your first trip <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Invite & Collaborate */}
      <div 
        ref={(el) => { sectionsRef.current[1] = el; }}
        className="relative h-screen w-full overflow-hidden z-30"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 2
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Invite your people
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Share one link. Everyone sees the plan, adds ideas, and stays in sync—no screenshots required.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Invite friends <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="absolute left-[48vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/invite_friends_laugh.jpg" alt="Invite friends" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Section 4: Itinerary */}
      <div 
        ref={(el) => { sectionsRef.current[2] = el; }}
        className="relative h-screen w-full overflow-hidden z-40"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/itinerary_car_road.jpg" alt="Itinerary" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[56vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 3
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Build an itinerary that breathes
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Map out days, add stops, and shuffle times. The group sees updates instantly—and you keep room for spontaneity.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Plan a day <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Section 5: Expenses */}
      <div 
        ref={(el) => { sectionsRef.current[3] = el; }}
        className="relative h-screen w-full overflow-hidden z-50"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 4
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Split bills without awkwardness
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Log expenses as you go. We'll calculate who owes what—equal or custom—so you can settle up in one tap.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              See how splitting works <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="absolute left-[48vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/expenses_beach_group.jpg" alt="Expenses" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Section 6: Checklist */}
      <div 
        ref={(el) => { sectionsRef.current[4] = el; }}
        className="relative h-screen w-full overflow-hidden z-[60]"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/checklist_packing_bed.jpg" alt="Checklist" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[56vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 5
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Pack smarter, together
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              A shared checklist keeps everyone accountable. Add items, assign owners, and check things off as you go.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Open the checklist <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Section 7: Voting */}
      <div 
        ref={(el) => { sectionsRef.current[5] = el; }}
        className="relative h-screen w-full overflow-hidden z-[70]"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Step 6
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Vote and move on
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Stuck on dates, stays, or transport? Run a quick poll, lock the winner, and update the plan automatically.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Try a poll <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="absolute left-[48vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/voting_friends_table.jpg" alt="Voting" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Section 8: Solo Traveler */}
      <div 
        ref={(el) => { sectionsRef.current[6] = el; }}
        className="relative h-screen w-full overflow-hidden z-[80]"
      >
        <div className="absolute inset-0 bg-[#F4F6FA] dark:bg-[#0f172a]" />
        <div className="absolute left-[6vw] top-[14vh] w-[46vw] h-[72vh] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] photo-card">
          <img src="/solo_rv_sunset.jpg" alt="Solo traveler" className="w-full h-full object-cover" />
        </div>
        <div className="absolute left-[56vw] top-[14vh] w-[38vw] h-[72vh] bg-white dark:bg-[#1e293b] rounded-[28px] shadow-[0_18px_40px_rgba(26,29,43,0.12)] p-[clamp(28px,3vw,52px)] flex flex-col justify-center text-card">
          <div className="text-content">
            <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
              Solo mode
            </span>
            <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
              Traveling solo? Find your crew.
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
              Discover trips headed your way. Request to join, meet travelers with similar plans, and split costs without the guesswork.
            </p>
            <button 
              onClick={() => setCurrentPage('signup')}
              className="text-[#4C8BFF] font-semibold flex items-center gap-2 hover:gap-3 transition-all"
            >
              Explore solo trips <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Section 9: Features Grid */}
      <section id="features" className="relative py-24 bg-[#F4F6FA] dark:bg-[#0f172a] z-[90]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[clamp(32px,3.2vw,48px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4">
              Everything you need to plan
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg max-w-2xl mx-auto">
              From group coordination to expense tracking, TripSphere has you covered.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-[#1e293b] rounded-[22px] p-8 shadow-[0_8px_24px_rgba(26,29,43,0.08)] hover:shadow-[0_12px_32px_rgba(26,29,43,0.12)] transition-shadow"
              >
                <div className="w-14 h-14 bg-[#4C8BFF]/10 rounded-2xl flex items-center justify-center mb-6">
                  <feature.icon className="w-7 h-7 text-[#4C8BFF]" />
                </div>
                <h3 className="text-xl font-bold text-[#1A1D2B] dark:text-gray-100 mb-3">{feature.title}</h3>
                <p className="text-[#6B7280] dark:text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 10: How It Works */}
      <section id="how-it-works" className="relative py-24 bg-[#E7EBF4] dark:bg-[#1e293b] z-[100]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-[clamp(32px,3.2vw,48px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4">
              How it works
            </h2>
            <p className="text-[#6B7280] dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Three simple steps to stress-free group travel planning.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-[clamp(60px,8vw,100px)] font-extrabold text-[#4C8BFF]/10 leading-none mb-4">
                  {step.number}
                </div>
                <h3 className="text-2xl font-bold text-[#1A1D2B] dark:text-gray-100 mb-3">{step.title}</h3>
                <p className="text-[#6B7280] dark:text-gray-400 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 11: Solo Traveler Highlight */}
      <section id="solo-traveler" className="relative py-24 bg-[#F4F6FA] dark:bg-[#0f172a] z-[110]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-white dark:bg-[#1e293b] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)]">
            <div className="grid lg:grid-cols-2">
              <div className="p-12 lg:p-16 flex flex-col justify-center">
                <span className="inline-block bg-[#4C8BFF]/10 text-[#4C8BFF] px-4 py-1.5 rounded-full text-sm font-semibold mb-6 w-fit">
                  Solo Traveler Mode
                </span>
                <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
                  Find travel buddies on your terms
                </h2>
                <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
                  Traveling alone doesn't mean traveling lonely. Connect with like-minded travelers, join existing trips, or create your own and let others request to join.
                </p>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
                      <CheckSquare className="w-4 h-4 text-[#4C8BFF]" />
                    </div>
                    <span className="text-[#1A1D2B] dark:text-gray-100">Filter by destination, dates, and budget</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
                      <CheckSquare className="w-4 h-4 text-[#4C8BFF]" />
                    </div>
                    <span className="text-[#1A1D2B] dark:text-gray-100">Send join requests to trip creators</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
                      <CheckSquare className="w-4 h-4 text-[#4C8BFF]" />
                    </div>
                    <span className="text-[#1A1D2B] dark:text-gray-100">Split costs transparently with new friends</span>
                  </li>
                </ul>
                <button 
                  onClick={() => setCurrentPage('signup')}
                  className="bg-[#4C8BFF] text-white px-8 py-3.5 rounded-full font-semibold text-lg hover:bg-[#3A7AEE] transition-all hover:scale-105 w-fit"
                >
                  Start exploring
                </button>
              </div>
              <div className="h-64 lg:h-auto">
                <img 
                  src="/solo_rv_sunset.jpg" 
                  alt="Solo traveler" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 12: CTA & Footer */}
      <section className="relative py-24 bg-[#F4F6FA] dark:bg-[#0f172a] z-[120]">
        <div className="max-w-6xl mx-auto px-6">
          {/* CTA Card */}
          <div className="bg-white dark:bg-[#1e293b] rounded-[28px] overflow-hidden shadow-[0_18px_40px_rgba(26,29,43,0.12)] mb-16">
            <div className="grid lg:grid-cols-2">
              <div className="p-12 lg:p-16 flex flex-col justify-center">
                <h2 className="text-[clamp(28px,2.5vw,40px)] font-bold text-[#1A1D2B] dark:text-gray-100 mb-4 leading-tight">
                  Ready to plan your next trip?
                </h2>
                <p className="text-[#6B7280] dark:text-gray-400 text-lg leading-relaxed mb-8">
                  Start free. No credit card needed.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button 
                    onClick={() => setCurrentPage('signup')}
                    className="bg-[#4C8BFF] text-white px-8 py-3.5 rounded-full font-semibold text-lg hover:bg-[#3A7AEE] transition-all hover:scale-105"
                  >
                    Start a trip
                  </button>
                  <button 
                    onClick={() => setCurrentPage('login')}
                    className="border-2 border-[#1A1D2B]/10 dark:border-white/10 text-[#1A1D2B] dark:text-gray-100 px-8 py-3.5 rounded-full font-semibold text-lg hover:border-[#4C8BFF] hover:text-[#4C8BFF] transition-all"
                  >
                    View pricing
                  </button>
                </div>
              </div>
              <div className="h-64 lg:h-auto">
                <img 
                  src="/cta_group_mountain.jpg" 
                  alt="Group travel" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="border-t border-[#1A1D2B]/10 dark:border-white/10 pt-12">
            <div className="grid md:grid-cols-4 gap-8 mb-12">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-[#4C8BFF] rounded-xl flex items-center justify-center">
                    <Compass className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-bold text-[#1A1D2B] dark:text-gray-100">TripSphere</span>
                </div>
                <p className="text-[#6B7280] dark:text-gray-400 text-sm leading-relaxed">
                  Plan Together. Travel Better. Explore Beyond.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-[#1A1D2B] dark:text-gray-100 mb-4">Product</h4>
                <ul className="space-y-2">
                  <li><button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Features</button></li>
                  <li><button onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })} className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">How it works</button></li>
                  <li><button onClick={() => setCurrentPage('signup')} className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Pricing</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-[#1A1D2B] dark:text-gray-100 mb-4">Company</h4>
                <ul className="space-y-2">
                  <li><button className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">About</button></li>
                  <li><button className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Blog</button></li>
                  <li><button className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Contact</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-[#1A1D2B] dark:text-gray-100 mb-4">Legal</h4>
                <ul className="space-y-2">
                  <li><button className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Privacy</button></li>
                  <li><button className="text-[#6B7280] dark:text-gray-400 hover:text-[#4C8BFF] transition-colors text-sm">Terms</button></li>
                </ul>
              </div>
            </div>
            <div className="text-center text-[#6B7280] dark:text-gray-400 text-sm pt-8 border-t border-[#1A1D2B]/10 dark:border-white/10">
              © 2024 TripSphere. All rights reserved.
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
