import React from 'react';
import { ArrowRight, Zap, Users, MapPin, ShoppingBag, Star, ChevronDown } from 'lucide-react';

const LandingPage = ({ onStartClick, onCreateAccountClick }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white opacity-10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className="text-center space-y-8 max-w-5xl">
          {/* Logo & Title */}
          <div className="animate-bounce">
            <div className="text-9xl mb-6 drop-shadow-2xl">🛍️</div>
          </div>

          <div className="space-y-4">
            <h1 className="text-7xl md:text-8xl font-black text-white drop-shadow-2xl leading-tight">
              CONNECT 360
            </h1>
            <p className="text-2xl md:text-4xl text-white font-bold drop-shadow-lg">
              Ultimate Student Marketplace
            </p>
            <p className="text-lg md:text-2xl text-purple-100 font-semibold drop-shadow-md">
              Shop Local. Save More. Support Local Stores.
            </p>
          </div>

          {/* Features Preview */}
          <div className="grid md:grid-cols-3 gap-6 my-12 pt-8">
            {[
              {
                icon: '⚡',
                title: 'Super Fast',
                desc: 'Get orders delivered within 2 hours'
              },
              {
                icon: '💰',
                title: 'Best Deals',
                desc: 'Exclusive student discounts up to 70% OFF'
              },
              {
                icon: '🏪',
                title: 'Local Stores',
                desc: 'Support your college town shops'
              }
            ].map((feature, idx) => (
              <div
                key={idx}
                className="bg-white bg-opacity-20 backdrop-blur-md rounded-2xl p-6 border-2 border-white border-opacity-30 hover:bg-opacity-30 transition-all transform hover:scale-105 duration-300"
              >
                <div className="text-5xl mb-3">{feature.icon}</div>
                <h3 className="text-2xl font-black text-white mb-2">{feature.title}</h3>
                <p className="text-white font-semibold">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Project Overview */}
          <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-3xl p-8 border-2 border-white border-opacity-30 my-12">
            <h2 className="text-4xl font-black text-white mb-6">📋 Project Overview</h2>
            <div className="text-left space-y-4">
              <div className="flex items-start gap-4">
                <span className="text-3xl">1️⃣</span>
                <div>
                  <h3 className="text-xl font-black text-white">Login / Sign Up</h3>
                  <p className="text-white font-semibold">Create your student account securely</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-3xl">2️⃣</span>
                <div>
                  <h3 className="text-xl font-black text-white">Student Details</h3>
                  <p className="text-white font-semibold">Enter college, course, and academic details</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-3xl">3️⃣</span>
                <div>
                  <h3 className="text-xl font-black text-white">Select Location</h3>
                  <p className="text-white font-semibold">Choose State → City → College (10+ cities per state)</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-3xl">4️⃣</span>
                <div>
                  <h3 className="text-xl font-black text-white">Browse Products</h3>
                  <p className="text-white font-semibold">Shop from 2000+ products & local stores</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="text-3xl">5️⃣</span>
                <div>
                  <h3 className="text-xl font-black text-white">Shop Details</h3>
                  <p className="text-white font-semibold">View store location, hours, contact & maps</p>
                </div>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="my-12 w-full">
            <h2 className="text-4xl font-black text-white mb-8">🚀 How To Get Started</h2>
            <div className="grid md:grid-cols-5 gap-4">
              {[
                { step: '1', label: 'Click Start', icon: '▶️' },
                { step: '→', label: '', icon: '' },
                { step: '2', label: 'Fill Details', icon: '📝' },
                { step: '→', label: '', icon: '' },
                { step: '3', label: 'Select College', icon: '🎓' },
                { step: '→', label: '', icon: '' },
                { step: '4', label: 'Start Shopping', icon: '🛒' },
                { step: '→', label: '', icon: '' },
                { step: '5', label: 'Checkout', icon: '💳' }
              ].map((item, idx) => (
                item.step === '→' ? (
                  <div key={idx} className="flex items-center justify-center">
                    <ChevronDown size={32} className="text-white transform -rotate-90" />
                  </div>
                ) : (
                  <div
                    key={idx}
                    className="bg-white bg-opacity-20 backdrop-blur-md rounded-2xl p-4 border-2 border-white border-opacity-30 text-center hover:bg-opacity-30 transition-all"
                  >
                    <div className="text-4xl mb-2">{item.icon}</div>
                    <div className="text-lg font-black text-white">{item.label}</div>
                  </div>
                )
              ))}
            </div>
          </div>

          {/* Statistics */}
          <div className="grid md:grid-cols-4 gap-6 my-12 w-full">
            {[
              { number: '2000+', label: 'Products' },
              { number: '500+', label: 'Local Stores' },
              { number: '28', label: 'States' },
              { number: '4.8★', label: 'Rating' }
            ].map((stat, idx) => (
              <div
                key={idx}
                className="bg-white bg-opacity-20 backdrop-blur-md rounded-2xl p-6 border-2 border-white border-opacity-30"
              >
                <div className="text-5xl font-black text-white mb-2">{stat.number}</div>
                <p className="text-lg font-bold text-white">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col md:flex-row gap-6 justify-center items-center pt-8">
            <button
              onClick={onStartClick}
              className="group px-12 py-5 bg-white text-purple-600 rounded-2xl font-black text-2xl shadow-2xl hover:shadow-3xl transition-all transform hover:scale-110 flex items-center gap-3 hover:gap-5"
            >
              <Zap size={28} />
              START SHOPPING
              <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
            </button>

            <button
              onClick={onCreateAccountClick}
              className="group px-12 py-5 bg-transparent border-4 border-white text-white rounded-2xl font-black text-2xl hover:bg-white hover:text-purple-600 transition-all transform hover:scale-110 flex items-center gap-3"
            >
              <Users size={28} />
              CREATE ACCOUNT
            </button>
          </div>

          {/* Bottom Features */}
          <div className="mt-20 grid md:grid-cols-2 gap-4 w-full max-w-2xl mx-auto">
            {[
              { icon: '📍', text: 'Coimbatore Shop Focused' },
              { icon: '🔒', text: 'Secure & Safe' },
              { icon: '🚚', text: 'Free Delivery' },
              { icon: '💬', text: '24/7 Support' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 bg-white bg-opacity-10 backdrop-blur-md rounded-xl p-4 border border-white border-opacity-20">
                <span className="text-3xl">{item.icon}</span>
                <p className="text-white font-bold">{item.text}</p>
              </div>
            ))}
          </div>

          {/* Footer Text */}
          <div className="mt-12 text-white font-semibold text-center">
            <p className="text-lg drop-shadow-lg">Made with ❤️ for College Students</p>
            <p className="text-sm text-purple-100 mt-2">© 2025 CONNECT 360 - Ultimate Student Marketplace</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;