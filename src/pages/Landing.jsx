import { Link } from 'react-router-dom';
import { ArrowRight, Shield, Users, Heart, MapPin } from 'lucide-react';

export const Landing = () => {
  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-white to-offwhite py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold text-charcoal mb-6">
                Building Trust, One Neighbour at a Time.
              </h1>
              <p className="text-xl text-taupe mb-8">
                A safe, verified way to ask for or offer help in your community.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/signup"
                  className="btn-primary inline-flex items-center justify-center gap-2 text-lg px-6 py-3"
                >
                  Join Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  to="/login"
                  className="btn-secondary inline-flex items-center justify-center gap-2 text-lg px-6 py-3"
                >
                  Login
                </Link>
                <button
                  onClick={scrollToFeatures}
                  className="text-charcoal hover:text-sage font-medium px-6 py-3"
                >
                  Learn More
                </button>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="bg-sage/20 rounded-2xl p-8">
                <svg viewBox="0 0 400 300" className="w-full h-auto">
                  <rect width="400" height="300" fill="#F7F7F7" rx="16" />
                  <circle cx="200" cy="150" r="80" fill="#B0C0BD" opacity="0.3" />
                  <circle cx="150" cy="120" r="40" fill="#C1ECCC" opacity="0.5" />
                  <circle cx="250" cy="180" r="50" fill="#79716F" opacity="0.4" />
                  <text x="200" y="155" textAnchor="middle" className="text-4xl font-bold fill-charcoal">
                    🤝
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Your Neighborhood</h2>
          <div className="bg-offwhite rounded-lg p-8 relative overflow-hidden">
            <svg viewBox="0 0 600 400" className="w-full h-auto">
              <rect width="600" height="400" fill="#E5E7EB" />
              <path
                d="M100,150 L150,120 L200,140 L250,110 L300,130 L350,100 L400,120 L450,140 L500,110"
                stroke="#B0C0BD"
                strokeWidth="3"
                fill="none"
              />
              <circle cx="150" cy="120" r="8" fill="#3E3A37" />
              <circle cx="250" cy="110" r="8" fill="#3E3A37" />
              <circle cx="350" cy="100" r="8" fill="#3E3A37" />
              <circle cx="200" cy="140" r="6" fill="#C1ECCC" />
              <circle cx="300" cy="130" r="6" fill="#C1ECCC" />
              <circle cx="400" cy="120" r="6" fill="#C1ECCC" />
              <text x="300" y="200" textAnchor="middle" className="text-taupe text-sm">
                Interactive map coming soon
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-offwhite">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-charcoal">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card text-center hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-sage rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Safe & Verified</h3>
              <p className="text-taupe">
                All users are verified and have trust scores based on their community interactions.
              </p>
            </div>
            <div className="card text-center hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-mint rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-charcoal" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Community Focused</h3>
              <p className="text-taupe">
                Connect with neighbors, join community groups, and build lasting relationships.
              </p>
            </div>
            <div className="card text-center hover:shadow-md transition-shadow">
              <div className="w-16 h-16 bg-sage rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Give & Receive</h3>
              <p className="text-taupe">
                Ask for help when you need it, or offer your skills to those in your community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-charcoal text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-lg mb-4">Community Help Exchange</h3>
              <p className="text-midgray text-sm">
                Building stronger communities through trust and mutual support.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Links</h4>
              <ul className="space-y-2 text-sm text-midgray">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-white transition-colors">
                    Join Now
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    Login
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-midgray">
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <div className="flex gap-4">
                <MapPin className="w-5 h-5 text-midgray" />
              </div>
            </div>
          </div>
          <div className="border-t border-taupe pt-8 text-center text-sm text-midgray">
            <p>&copy; 2024 Community Help Exchange. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
