import { useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Landing() {
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (window.innerWidth / 2 - e.pageX) / 100;
      const y = (window.innerHeight / 2 - e.pageY) / 100;

      const heroIllustration = document.querySelector('.hero-gradient img');
      if (heroIllustration) {
        heroIllustration.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div className="bg-background text-on-surface font-body-md overflow-x-hidden min-h-screen">
      {/* TopNavBar */}
      <nav className="sticky top-0 z-50 flex justify-between items-center w-full px-16 max-w-[1280px] mx-auto h-20 bg-background/80 backdrop-blur-md">
        <Link to="/" className="text-[28px] font-bold text-primary tracking-tighter">ExpenseWise</Link>
        <div className="hidden md:flex space-x-8 items-center">
          <a className="text-primary font-bold border-b-2 border-primary text-[16px]" href="#">Home</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors duration-200 text-[16px]" href="#">Feature</a>
          <a className="text-on-surface-variant hover:text-primary transition-colors duration-200 text-[16px]" href="#">About</a>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link to="/dashboard" className="px-6 py-2 rounded-full bg-primary text-on-primary text-[14px] font-semibold active-scale transition-all hover:brightness-110 cursor-pointer">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-on-surface-variant hover:text-primary transition-colors text-[14px] font-semibold">
                Login
              </Link>
              <Link to="/register" className="px-6 py-2 rounded-full bg-primary text-on-primary text-[14px] font-semibold active-scale transition-all hover:brightness-110 cursor-pointer">
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <main>
        {/* Hero Section */}
        <section className="hero-gradient pt-24 pb-16 px-4 md:px-16 text-center overflow-hidden">
          <div className="max-w-4xl mx-auto">
            {/* <span className="inline-block px-4 py-1 mb-6 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[12px] uppercase tracking-wider font-bold">New: AI Insights 2.0</span> */}
            <h1 className="text-[40px] md:text-[64px] font-extrabold text-on-surface mb-6 leading-tight">Take Control of Your <br className="hidden md:block" /> Financial Future</h1>
            <p className="text-[18px] text-on-surface-variant mb-10 max-w-2xl mx-auto">
              The premium fintech companion that turns complex expense tracking into a serene, high-end digital experience. Smart budgets, real-time insights.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link to={user ? "/dashboard" : "/register"} className="w-full sm:w-auto px-10 py-4 bg-primary text-on-primary rounded-full text-[14px] font-semibold text-center sunset-glow hover-lift transition-all active-scale cursor-pointer">
                {user ? "Go to Dashboard" : "Get Started Free"}
              </Link>
              <a href="#features" className="w-full sm:w-auto px-10 py-4 border-2 border-primary text-primary rounded-full text-[14px] font-semibold text-center hover:bg-surface-container-lowest transition-all active-scale cursor-pointer">
                Learn More
              </a>
            </div>
          </div>
          {/* Dashboard Preview Illustration */}
          <div className="relative max-w-5xl mx-auto mt-8">
            <div className="relative bg-surface-container-lowest rounded-xl overflow-hidden sunset-glow border border-outline-variant/30 transform rotate-[-1deg] hover:rotate-0 transition-transform duration-700">
              <img className="w-full h-auto" alt="A clean, minimalist SaaS dashboard UI for a financial application." src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMuS8NwlPuG4VefzdknLC3-V5l696JeZmuykmcQm9wKATQz2C0C9uZvklxrZ1_ZuSiJgEt5uA7duuCi-eNvtwdttgQXb4iqKe_zu_yWzorKWuZmoWvXIYjRbVeh183mR1o94clP0rjX5RUpppHHOddD0XoFOBz2EDJKwQ3MbSyYe_G3cvSCYT8XNeeipeHSMtOvzNHZBUjUSk4Yflwd-bEFzWBGWxeE9UvI-ucsgnAtBPZc6ZUumIl4l80cvCKDHRTMM4bJ0wvGU35" />
            </div>
            {/* Floating Card Accents */}
            <div className="absolute -top-12 -right-8 bg-surface-container-lowest p-6 rounded-xl hidden lg:block animate-bounce sunset-glow" style={{ animationDuration: '4s' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary font-bold">trending_up</span>
                </div>
                <div className="text-left">
                  <p className="text-[12px] font-medium text-on-surface-variant">Savings increased</p>
                  <p className="text-[24px] font-bold text-primary">+12.4%</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trusted Companies */}
        <section className="py-16 bg-surface-container-lowest">
          <div className="max-w-[1280px] mx-auto px-16 text-center">
            <p className="text-[14px] font-semibold text-outline uppercase tracking-[0.2em] mb-12">Trusted by global leaders</p>
            <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale">
              <span className="text-[28px] font-extrabold tracking-tighter">Stripe</span>
              <span className="text-[28px] font-extrabold tracking-tighter">Goldman</span>
              <span className="text-[28px] font-extrabold tracking-tighter">Visa</span>
              <span className="text-[28px] font-extrabold tracking-tighter">Monzo</span>
              <span className="text-[28px] font-extrabold tracking-tighter">Apple</span>
            </div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section id="features" className="py-32 px-4 md:px-16 max-w-[1280px] mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-[32px] font-bold mb-4 text-on-surface">Precision tools for modern wealth</h2>
            <p className="text-[16px] text-on-surface-variant max-w-xl mx-auto">Experience a new standard in financial management where every detail is engineered for clarity.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Feature 1: Real-time Tracking */}
            <div className="md:col-span-8 bg-surface-container-lowest p-8 rounded-xl flex flex-col md:flex-row gap-8 items-center overflow-hidden sunset-glow transition-all hover:translate-y-[-8px]">
              <div className="flex-1">
                <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-primary">bolt</span>
                </div>
                <h3 className="text-[28px] font-bold mb-4">Real-time Tracking</h3>
                <p className="text-on-surface-variant text-[16px]">Watch your wealth evolve. Transactions are categorized and visualized the second they happen, across all your accounts.</p>
              </div>
              <div className="flex-1 relative w-full h-48 md:h-64 bg-surface-container-low rounded-xl">
                <img className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-80" alt="Smartphone interface transaction list" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCfjKQPINsQOZrZPLxQzC7brHLJIN9t0wOdDt_Sagk0KZTBgyJH1apsobJ5r9DAu5hI6AE7zw8ZOIFdKbkm8xPdFGl_b8UpERpthRC1vQw7rwnB8U5I2_tyIOUE7LZ-XZl5lRRsmfOiPorKgmyfAw4-ilydRDPrH1AeUa4-ZST7-nmawVdJKtmaqJZbvL4BHNYpFEMLRA3mxdGFGoANf5Dm9Ak92xI3nMs55G43O1wI4PLeIUA-V6x5Ui4vjCXSLFIiZtUEunamqBzo" />
              </div>
            </div>
            {/* Feature 2: Smart Budgets */}
            <div className="md:col-span-4 bg-surface-container-lowest p-8 rounded-xl sunset-glow transition-all hover:translate-y-[-8px]">
              <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-secondary">account_balance_wallet</span>
              </div>
              <h3 className="text-[28px] font-bold mb-4">Smart Budgets</h3>
              <p className="text-on-surface-variant text-[16px] mb-8">Set limits that actually work. Our AI learns your habits and proactively suggests ways to save.</p>
              <div className="h-2 w-full bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-primary w-2/3"></div>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-[12px] text-on-surface-variant">Spent: $800</span>
                <span className="text-[12px] text-primary font-bold">Limit: $1200</span>
              </div>
            </div>
            {/* Feature 3: Advanced Analytics */}
            <div className="md:col-span-4 bg-surface-container-lowest p-8 rounded-xl sunset-glow transition-all hover:translate-y-[-8px]">
              <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-tertiary">leaderboard</span>
              </div>
              <h3 className="text-[28px] font-bold mb-4">Advanced Analytics</h3>
              <p className="text-on-surface-variant text-[16px]">Go beyond the basics. Deep dive into your net worth trends and investment performance.</p>
            </div>
            {/* Feature 4: High Performance */}
            <div className="md:col-span-8 bg-surface-container-lowest p-8 rounded-xl flex flex-col md:flex-row-reverse gap-8 items-center overflow-hidden sunset-glow transition-all hover:translate-y-[-8px]">
              <div className="flex-1">
                <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center mb-6">
                  <span className="material-symbols-outlined text-primary">security</span>
                </div>
                <h3 className="text-[28px] font-bold mb-4">Enterprise Security</h3>
                <p className="text-on-surface-variant text-[16px]">Bank-grade 256-bit encryption. Your data is your business, and we keep it that way with zero-knowledge architecture.</p>
              </div>
              <div className="flex-1 w-full h-48 md:h-64 bg-surface-container-low rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-primary opacity-20 scale-[4]">lock</span>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics Section */}
        <section className="py-24 bg-primary text-on-primary">
          <div className="max-w-[1280px] mx-auto px-16 grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
            <div>
              <p className="text-[32px] md:text-[64px] font-extrabold mb-2">10k+</p>
              <p className="text-[14px] font-semibold opacity-80 uppercase tracking-widest">Active Users</p>
            </div>
            <div>
              <p className="text-[32px] md:text-[64px] font-extrabold mb-2">$50M+</p>
              <p className="text-[14px] font-semibold opacity-80 uppercase tracking-widest">Capital Managed</p>
            </div>
            <div>
              <p className="text-[32px] md:text-[64px] font-extrabold mb-2">99.9%</p>
              <p className="text-[14px] font-semibold opacity-80 uppercase tracking-widest">Uptime Record</p>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-32 px-4 md:px-16 max-w-[1280px] mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-[32px] font-bold mb-4">Don't just take our word for it</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-surface-container-lowest p-8 rounded-xl sunset-glow border border-outline-variant/10">
              <div className="flex text-primary mb-6">
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
              </div>
              <p className="italic text-on-surface-variant text-[16px] mb-8">"ExpenseWise has completely changed how I look at my business finances. The UI is just... breathable."</p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center font-bold text-on-secondary-fixed text-[14px]">SJ</div>
                <div>
                  <p className="text-[14px] font-semibold">Sarah Jenkins</p>
                  <p className="text-[12px] text-outline">Founder, Bloom Agency</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-surface-container-lowest p-8 rounded-xl sunset-glow border border-outline-variant/10">
              <div className="flex text-primary mb-6">
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
              </div>
              <p className="italic text-on-surface-variant text-[16px] mb-8">"Implementing ExpenseWise has allowed our engineering team to stay fully aligned with monthly budgets. We spotted $12k in recurring leaks in month one."</p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center font-bold text-on-primary-fixed text-[14px]">MV</div>
                <div>
                  <p className="text-[14px] font-semibold">Marcus Vance</p>
                  <p className="text-[12px] text-outline">CTO, CoreTech Systems</p>
                </div>
              </div>
            </div>

            {/* Testimonial 3 */}
            <div className="bg-surface-container-lowest p-8 rounded-xl sunset-glow border border-outline-variant/10">
              <div className="flex text-primary mb-6">
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
                <span className="material-symbols-outlined text-[18px]">star</span>
              </div>
              <p className="italic text-on-surface-variant text-[16px] mb-8">"The dashboard charts are incredible. Being able to track where every dollar goes in real-time with such beautiful HSL colors is unmatched."</p>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center font-bold text-on-tertiary-fixed text-[14px]">ER</div>
                <div>
                  <p className="text-[14px] font-semibold">Elena Rostova</p>
                  <p className="text-[12px] text-outline">Financial Consultant</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-32 bg-surface-container-low px-4 md:px-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-[32px] font-bold mb-12 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              <details className="group bg-surface-container-lowest rounded-xl overflow-hidden sunset-glow" open={true}>
                <summary className="flex justify-between items-center p-6 cursor-pointer text-[24px] font-bold list-none">
                  Is my data safe with ExpenseWise?
                  <span className="material-symbols-outlined group-open:rotate-180 transition-transform">expand_more</span>
                </summary>
                <div className="px-6 pb-6 text-on-surface-variant text-[16px]">
                  Yes. We use end-to-end encryption and bank-level security protocols. Your personal financial data is never sold to third parties and is stored using hardware-level security modules.
                </div>
              </details>
              <details className="group bg-surface-container-lowest rounded-xl overflow-hidden sunset-glow">
                <summary className="flex justify-between items-center p-6 cursor-pointer text-[24px] font-bold list-none">
                  How many banks can I connect?
                  <span className="material-symbols-outlined group-open:rotate-180 transition-transform">expand_more</span>
                </summary>
                <div className="px-6 pb-6 text-on-surface-variant text-[16px]">
                  On our Premium plan, you can connect an unlimited number of accounts including credit cards, savings, and investment platforms globally.
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 text-center px-4">
          <div className="max-w-4xl mx-auto bg-surface-container-lowest p-16 rounded-[40px] sunset-glow border border-primary/10">
            <h2 className="text-[40px] md:text-[32px] font-bold mb-6">Ready to master your money?</h2>
            <p className="text-[18px] text-on-surface-variant mb-10 max-w-xl mx-auto">Join 10,000+ users who are scaling their wealth with intelligence and clarity.</p>
            <Link to={user ? "/dashboard" : "/register"} className="px-12 py-5 inline-block bg-primary text-on-primary rounded-full text-[14px] font-semibold text-center sunset-glow hover-lift transition-all active-scale cursor-pointer">
              {user ? "Go to Dashboard" : "Get Started Free"}
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 px-16 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-[1280px] mx-auto border-t border-outline-variant">
        <div className="flex flex-col gap-4">
          <div className="text-[24px] font-bold text-primary tracking-tighter">ExpenseWise</div>
          <p className="text-on-surface-variant text-[14px]">The world's most sophisticated expense management platform.</p>
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[14px] font-semibold text-on-surface">Product</p>
          <ul className="flex flex-col gap-2">
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Features</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Pricing</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Security</a></li>
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[14px] font-semibold text-on-surface">Company</p>
          <ul className="flex flex-col gap-2">
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">About</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Careers</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Blog</a></li>
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <p className="text-[14px] font-semibold text-on-surface">Legal</p>
          <ul className="flex flex-col gap-2">
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Privacy</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Terms</a></li>
            <li><a className="text-on-surface-variant hover:text-primary transition-colors text-[14px]" href="#">Cookies</a></li>
          </ul>
        </div>
        <div className="md:col-span-4 pt-12 flex flex-col md:flex-row justify-between items-center border-t border-outline-variant/30">
          <p className="text-[14px] text-on-surface-variant">© 2024 ExpenseWise Fintech SaaS. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <span className="material-symbols-outlined text-outline hover:text-primary cursor-pointer transition-colors">language</span>
            <span className="material-symbols-outlined text-outline hover:text-primary cursor-pointer transition-colors">public</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
