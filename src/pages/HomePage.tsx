import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getAssetUrl } from '../services/api';
import Swal from 'sweetalert2';

const slides = [
  {
    image: '/uploads/banner2.avif',
    title: 'Experience the Future of Smart Living',
    description: 'Cutting-edge IoT solutions for a safer, smarter, and energy-efficient home.',
    cta: 'Explore Services',
    ctaLink: '#services',
  },
  {
    image: '/uploads/banner3.avif',
    title: 'High-Quality Electronic Components',
    description: 'Engineered for reliability, long-lasting performance, and efficiency.',
  },
  {
    image: '/uploads/banner1.avif',
    title: 'Wide Range of Circuit Solutions',
    description: 'Custom IoT boards and automation circuits tailored for your smart space.',
  },
];

export const HomePage: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Swal.fire({
      icon: 'success',
      title: 'Message Sent!',
      text: `Thank you ${contactName}, we will get back to you shortly.`,
      confirmButtonColor: '#8cbf3a',
    });
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark text-brand-light">
      <Navbar />

      {/* Hero Slider */}
      <section className="relative w-full h-[56.25vw] max-h-[70vh] min-h-[350px] overflow-hidden bg-brand-dark">
        <div
          className="flex h-full transition-transform duration-1000 ease-in-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div key={idx} className="relative flex-shrink-0 w-full h-full">
              <img
                src={getAssetUrl(slide.image)}
                alt={slide.title}
                className="w-full h-full object-cover brightness-[0.65] contrast-[1.1]"
              />
              {/* Overlays */}
              <div className="absolute inset-0 bg-brand-green/10 mix-blend-overlay pointer-events-none" />
              <div className="absolute inset-0 bg-black/40 pointer-events-none" />

              {/* Title & Info */}
              <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 z-10">
                <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] max-w-4xl leading-tight">
                  {slide.title}
                </h1>
                {slide.description && (
                  <p className="mt-3 text-sm sm:text-lg md:text-xl text-brand-muted max-w-2xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    {slide.description}
                  </p>
                )}
                {slide.cta && (
                  <a
                    href={slide.ctaLink}
                    className="mt-6 inline-block bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold px-6 py-2.5 sm:px-8 sm:py-3 rounded-full transition-all transform hover:-translate-y-1 shadow-lg text-sm sm:text-base"
                  >
                    {slide.cta}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`w-3 h-3 rounded-full transition-all ${
                currentSlide === idx ? 'bg-brand-green scale-125' : 'bg-brand-muted/60 hover:bg-brand-muted'
              }`}
            />
          ))}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 px-6 max-w-5xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-brand-light mb-4">About Us</h2>
        <div className="w-16 h-1 bg-brand-green mx-auto mb-6 rounded-full" />
        <p className="text-lg text-brand-muted leading-relaxed max-w-3xl mx-auto">
          We specialize in providing top-notch IoT home automation solutions. From smart lighting to
          advanced security, our team brings innovation, efficiency, and intelligence right to your doorstep.
        </p>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 px-6 bg-brand-darker/60 border-y border-brand-border/40">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-brand-light mb-4">
            Our Smart Home Solutions
          </h2>
          <div className="w-16 h-1 bg-brand-green mx-auto mb-12 rounded-full" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 text-center shadow-xl hover:-translate-y-2 hover:shadow-[0_12px_24px_rgba(140,191,58,0.2)] transition-all">
              <img
                src={getAssetUrl('/images/lightingcontrolsystems.jpeg')}
                alt="Lighting Control"
                className="w-full h-44 object-cover rounded-xl mb-4 brightness-90"
              />
              <h3 className="text-xl font-bold text-brand-green mb-2">Lighting Control Systems</h3>
              <p className="text-brand-muted text-sm leading-relaxed">
                Manage and automate your home lighting with ease, custom scheduling, and optimum energy efficiency.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 text-center shadow-xl hover:-translate-y-2 hover:shadow-[0_12px_24px_rgba(140,191,58,0.2)] transition-all">
              <img
                src={getAssetUrl('/images/lightingcontrolsystems.jpeg')}
                alt="Voice Controlled Assistants"
                className="w-full h-44 object-cover rounded-xl mb-4 brightness-90"
              />
              <h3 className="text-xl font-bold text-brand-green mb-2">Voice-Controlled Assistants</h3>
              <p className="text-brand-muted text-sm leading-relaxed">
                Control your smart devices seamlessly through AI assistant voice commands anywhere in your home.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-brand-tertiary border border-brand-border rounded-2xl p-6 text-center shadow-xl hover:-translate-y-2 hover:shadow-[0_12px_24px_rgba(140,191,58,0.2)] transition-all">
              <img
                src={getAssetUrl('/images/lightingcontrolsystems.jpeg')}
                alt="Smart Locks"
                className="w-full h-44 object-cover rounded-xl mb-4 brightness-90"
              />
              <h3 className="text-xl font-bold text-brand-green mb-2">Smart Locks</h3>
              <p className="text-brand-muted text-sm leading-relaxed">
                Enhance your home security with state-of-the-art keyless locking systems and remote biometric access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-6 max-w-3xl mx-auto w-full">
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-brand-light mb-4">Contact Us</h2>
        <div className="w-16 h-1 bg-brand-green mx-auto mb-10 rounded-full" />

        <form onSubmit={handleContactSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              required
              className="w-full p-3.5 bg-brand-tertiary border border-brand-border rounded-xl text-brand-light placeholder-brand-muted focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
          <div>
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              required
              className="w-full p-3.5 bg-brand-tertiary border border-brand-border rounded-xl text-brand-light placeholder-brand-muted focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
          <div>
            <textarea
              name="message"
              rows={5}
              placeholder="Your Message"
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              required
              className="w-full p-3.5 bg-brand-tertiary border border-brand-border rounded-xl text-brand-light placeholder-brand-muted focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-3.5 rounded-xl transition-all shadow-lg transform hover:-translate-y-0.5"
          >
            Send Message
          </button>
        </form>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
