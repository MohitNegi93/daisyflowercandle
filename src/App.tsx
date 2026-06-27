import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import { ImageIcon, FilmIcon } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

import daisyCandleImg from './assets/images/d0355e14-65ff-4e48-bbf9-15261b7d3b90.png';
import FallingPetals from './components/FallingPetals';
import CustomCursor from './components/CustomCursor';

export default function App() {
  const container = useRef<HTMLDivElement>(null);

  // Initialize smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const ticker = gsap.ticker;
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    ticker.add(updateLenis);
    ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      ticker.remove(updateLenis);
    };
  }, []);

  useGSAP(
    () => {
      const isMobile = window.innerWidth < 768;
      
      // Main Bottle Timeline mapping exactly to the 3 scroll phases
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.scroll-sections',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        }
      });

      // Phase 1: Scroll to Section 2 -> Bottle moves to Mid Right
      tl.to('.the-bottle', {
        x: isMobile ? '0vw' : '25vw',
        y: '5vh',
        scale: 0.9,
        rotation: 12,
        ease: 'power1.inOut'
      })
      // Phase 2: Scroll to Section 3 -> Bottle moves to Left
      .to('.the-bottle', {
        x: isMobile ? '0vw' : '-25vw',
        y: '-5vh',
        scale: 0.9,
        rotation: -12,
        ease: 'power1.inOut'
      })
      // Phase 3: Scroll to Section 4 -> Bottle moves to Bottom Center
      .to('.the-bottle', {
        x: '0vw',
        y: '10vh',
        scale: 1.1,
        rotation: 0,
        ease: 'power1.inOut'
      })
      // Phase 4: Scroll out of story -> Bottle fades up and away
      .to('.the-bottle', {
        opacity: 0,
        y: '-20vh',
        scale: 0.8,
        ease: 'power1.in'
      });

      // Header Scroll Animation (hide on scroll down, show on scroll up)
      const showAnim = gsap.from('.main-header', { 
        yPercent: -100,
        paused: true,
        duration: 0.3,
        ease: 'power2.out'
      }).progress(1);

      ScrollTrigger.create({
        start: 'top top',
        end: 'max',
        onUpdate: (self) => {
          if (self.direction === -1 || self.progress === 0) {
            showAnim.play();
          } else if (self.direction === 1 && self.progress > 0) {
            showAnim.reverse();
          }
        }
      });

      // Gallery Parallax Animations
      const parallaxImgs = gsap.utils.toArray('.parallax-img');
      parallaxImgs.forEach((img: any) => {
        gsap.fromTo(img, 
          { yPercent: 15 },
          {
            yPercent: -15,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      gsap.fromTo('.video-parallax', 
        { yPercent: 15 },
        {
          yPercent: -15,
          ease: 'none',
          scrollTrigger: {
            trigger: '.video-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Text animations fading in/out based on their specific sections
      // Header Video Zoom, Reveal, and Fade-out on Scroll
      gsap.fromTo('.header-video-wrap', 
        {
          width: isMobile ? '85%' : '70%',
          height: isMobile ? '45vh' : '60vh',
          borderRadius: isMobile ? '16px' : '32px',
          opacity: 1,
        },
        {
          width: '100%',
          height: '100vh',
          borderRadius: '0px',
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          }
        }
      );

      // Inner video zoom-out effect for elegant parallax depth
      gsap.fromTo('.header-video-inner',
        { scale: 1.3 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          }
        }
      );

      // Dark overlay fade-in on scroll to maintain contrast
      gsap.fromTo('.header-video-overlay',
        { opacity: 0.15 },
        {
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          }
        }
      );

      // Transition the header text color to white/gold as video expands
      gsap.fromTo('.hero-title',
        { color: '#2A3B2E' },
        {
          color: '#FDFBF7',
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: '50% top',
            scrub: true,
          }
        }
      );

      gsap.fromTo('.hero-subtitle',
        { color: '#5C6B5F' },
        {
          color: '#EEDEB9',
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: '50% top',
            scrub: true,
          }
        }
      );

      // Navbar text transition from dark pine to clean cream on scroll
      gsap.fromTo('.main-header',
        { color: '#2A3B2E' },
        {
          color: '#FDFBF7',
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: '50% top',
            scrub: true,
          }
        }
      );

      // Transition hero text out
      gsap.fromTo('.section-1-text',
        { opacity: 1, y: 0 },
        {
          opacity: 0,
          y: -80,
          ease: 'power1.out',
          scrollTrigger: {
            trigger: '.hero-section',
            start: '30% top',
            end: 'bottom top',
            scrub: true,
          }
        }
      );

      gsap.from('.section-2-text', {
        opacity: 0,
        x: -50,
        scrollTrigger: {
          trigger: '.section-2-text',
          start: 'top 80%',
          end: 'top 40%',
          scrub: true,
        }
      });

      gsap.from('.section-3-text', {
        opacity: 0,
        x: 50,
        scrollTrigger: {
          trigger: '.section-3-text',
          start: 'top 80%',
          end: 'top 40%',
          scrub: true,
        }
      });

      gsap.from('.section-4-text', {
        opacity: 0,
        y: 50,
        scale: 0.9,
        scrollTrigger: {
          trigger: '.section-4-text',
          start: 'top 90%',
          end: 'top 50%',
          scrub: true,
        }
      });
    },
    { scope: container }
  );

  return (
    <div ref={container} className="font-sans bg-[#FDFBF7] text-[#2A3B2E] overflow-x-hidden relative selection:bg-[#2A3B2E] selection:text-[#FDFBF7]">
      {/* Custom premium cursor */}
      <CustomCursor />

      {/* Falling Flower Petals */}
      <FallingPetals />

      {/* Navbar */}
      <nav className="main-header fixed top-0 left-0 w-full z-50 flex justify-between items-center px-8 py-6 text-[#2A3B2E] transition-colors duration-300">
         <div className="font-sans text-xs tracking-[0.2em] uppercase font-medium">Atelier</div>
         <div className="font-serif text-2xl italic">Marguerite</div>
         <div className="font-sans text-xs tracking-[0.2em] uppercase cursor-pointer hover:opacity-70 transition-opacity">Shop</div>
      </nav>

      {/* Cinematic Background Video Wrap (GSAP zoom and border-radius reveal) */}
      <div className="header-video-wrap fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] md:w-[70%] h-[45vh] md:h-[60vh] rounded-2xl md:rounded-[32px] overflow-hidden z-20 pointer-events-none flex items-center justify-center">
        {/* Overlay to darken slightly and maintain rich contrast on text */}
      </div>

      {/* The Fixed Candle */}
      <div className="fixed inset-0 pointer-events-none z-30 flex items-center justify-center">
        {/* Using a minimalist candle on a white background, multiplied to be transparent */}
        <img 
          src={daisyCandleImg} 
          className="the-bottle h-[40vh] md:h-[60vh] object-contain mix-blend-multiply origin-center drop-shadow-2xl" 
          alt="Marguerite Daisy Candle"
        />
      </div>

      <div className="scroll-sections relative z-40 w-full">
        {/* Section 1: Top (Intro) */}
        <section className="hero-section h-screen w-full flex flex-col items-center justify-center px-4 relative">
          <div className="section-1-text text-center flex flex-col items-center z-50 pointer-events-none">
            <h1 className="hero-title text-6xl md:text-[9rem] font-serif font-medium tracking-tight mb-4 leading-none text-[#2A3B2E] transition-colors duration-300">
              MARGUERITE
            </h1>
            <p className="hero-subtitle font-sans tracking-[0.4em] uppercase text-xs md:text-sm text-[#5C6B5F] transition-colors duration-300">
              Botanical Soy Candle
            </p>
          </div>
        </section>

        {/* Section 2: Mid Right (Text Left) */}
        <section className="h-screen w-full flex items-center px-8 md:px-32 relative">
          <div className="w-full md:w-1/2 section-2-text">
            <p className="font-sans tracking-[0.3em] uppercase text-xs text-[#5C6B5F] mb-6">The Bloom</p>
            <h2 className="text-4xl md:text-6xl font-serif mb-8 italic leading-[1.1]">
              A sunlit meadow, captured in wax.
            </h2>
            <p className="max-w-md font-sans font-light leading-relaxed text-[#4A5A4F] text-lg">
              Infused with the pure essence of wild daisies and morning dew. Marguerite brings the gentle, grounding energy of nature directly into your home.
            </p>
          </div>
        </section>

        {/* Section 3: Left (Text Right) */}
        <section className="h-screen w-full flex items-center justify-end px-8 md:px-32 relative">
          <div className="w-full md:w-1/2 text-left md:text-right flex flex-col items-start md:items-end section-3-text">
            <p className="font-sans tracking-[0.3em] uppercase text-xs text-[#5C6B5F] mb-6">The Craft</p>
            <h2 className="text-4xl md:text-6xl font-serif mb-8 italic leading-[1.1]">
              Poured by hand, with intention.
            </h2>
            <p className="max-w-md font-sans font-light leading-relaxed text-[#4A5A4F] text-lg">
              Crafted using 100% natural soy wax and a lead-free cotton wick. Enjoy a clean, enduring burn that gently releases a delicate floral embrace.
            </p>
          </div>
        </section>

        {/* Section 4: Transition to Gallery */}
        <section className="h-screen w-full flex flex-col items-center justify-center px-4 relative">
          <div className="section-4-text text-center flex flex-col items-center z-50">
            <p className="font-sans tracking-[0.3em] uppercase text-xs text-[#5C6B5F] mb-6">Explore</p>
            <h2 className="text-5xl md:text-8xl font-serif mb-8 italic text-[#2A3B2E]">
              The Aesthetic
            </h2>
          </div>
        </section>
      </div>

      {/* Image Gallery Section */}
      <section className="py-32 px-4 md:px-12 max-w-7xl mx-auto relative z-40 bg-[#FDFBF7]">
         <div className="flex flex-col items-center justify-center mb-16 text-center">
             <ImageIcon className="w-8 h-8 text-[#5C6B5F] mb-4 stroke-[1.5]" />
             <h2 className="text-3xl md:text-5xl font-serif italic text-[#2A3B2E]">Image Gallery</h2>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div className="flex flex-col gap-6 md:gap-8 md:mt-24">
               <div className="overflow-hidden aspect-[3/4] rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1503652601-557d07733ddc?q=80&w=1200&auto=format&fit=crop" alt="Daisy close up" />
               </div>
               <div className="overflow-hidden aspect-square rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1567359781514-3b964e2b04d6?q=80&w=1200&auto=format&fit=crop" alt="Flower field" />
               </div>
            </div>
            <div className="flex flex-col gap-6 md:gap-8">
               <div className="overflow-hidden aspect-[4/5] rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1601412436009-d964bd02edbc?q=80&w=1200&auto=format&fit=crop" alt="Candle lifestyle" />
               </div>
               <div className="overflow-hidden aspect-[3/4] rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1200&auto=format&fit=crop" alt="Floral aesthetic" />
               </div>
            </div>
            <div className="flex flex-col gap-6 md:gap-8 md:mt-48">
               <div className="overflow-hidden aspect-square rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1496851473196-e26508c21494?q=80&w=1200&auto=format&fit=crop" alt="White flower detail" />
               </div>
               <div className="overflow-hidden aspect-[4/5] rounded-sm relative">
                 <img className="parallax-img w-full h-[130%] object-cover absolute top-[-15%] left-0" src="https://images.unsplash.com/photo-1528659551461-8b01ba0340c1?q=80&w=1200&auto=format&fit=crop" alt="Soft petals" />
               </div>
            </div>
         </div>
      </section>

      {/* Cinematic Video Gallery */}
      <section className="video-section py-32 w-full relative z-40 bg-[#1A261D] text-[#FDFBF7] overflow-hidden">
         <div className="max-w-7xl mx-auto px-4 md:px-12 mb-16 text-center relative z-10 flex flex-col items-center">
           <FilmIcon className="w-8 h-8 text-[#8BA390] mb-4 stroke-[1.5]" />
           <p className="font-sans tracking-[0.3em] uppercase text-xs text-[#8BA390] mb-6">The Process</p>
           <h2 className="text-4xl md:text-6xl font-serif italic text-[#FDFBF7]">Video Gallery</h2>
         </div>
         
         <div className="max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="w-full aspect-video overflow-hidden relative rounded-sm">
               <div className="absolute inset-0 bg-black/20 z-10 pointer-events-none" />
               <video 
                  autoPlay loop muted playsInline
                  poster="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=2000"
                  className="w-full h-full object-cover z-0"
               >
                  <source src="https://assets.mixkit.co/videos/preview/mixkit-white-daisy-flower-in-a-field-of-green-grass-43260-large.mp4" type="video/mp4" />
               </video>
            </div>
            <div className="w-full aspect-video overflow-hidden relative rounded-sm">
               <div className="absolute inset-0 bg-black/20 z-10 pointer-events-none" />
               <video 
                  autoPlay loop muted playsInline
                  poster="https://images.unsplash.com/photo-1601412436009-d964bd02edbc?q=80&w=2000"
                  className="w-full h-full object-cover z-0"
               >
                  <source src="https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-burning-candle-30948-large.mp4" type="video/mp4" />
               </video>
            </div>
            <div className="w-full aspect-video overflow-hidden relative rounded-sm md:col-span-2">
               <div className="absolute inset-0 bg-black/20 z-10 pointer-events-none" />
               <video 
                  autoPlay loop muted playsInline
                  poster="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2500"
                  className="video-parallax w-full h-[130%] object-cover absolute top-[-15%] left-0 z-0"
               >
                  <source src="https://assets.mixkit.co/videos/preview/mixkit-candles-and-flowers-in-a-spa-32215-large.mp4" type="video/mp4" />
               </video>
            </div>
         </div>
      </section>

      {/* Final CTA / Footer */}
      <footer className="relative z-40 bg-[#FDFBF7] py-32 flex flex-col items-center justify-center px-4 border-t border-[#2A3B2E]/10">
        <div className="text-center flex flex-col items-center">
          <h2 className="text-5xl md:text-8xl font-serif mb-8 italic text-[#2A3B2E]">
            Bring Light Home
          </h2>
          <button className="px-12 py-5 bg-[#2A3B2E] text-[#FDFBF7] uppercase tracking-[0.2em] text-xs hover:bg-[#1A261D] transition-colors cursor-pointer mt-4 shadow-xl shadow-black/10">
            Shop The Candle
          </button>
        </div>
        
        <div className="mt-32 w-full max-w-7xl px-4 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6 font-sans text-xs tracking-widest uppercase text-[#5C6B5F]">
           <p>© 2026 Atelier Marguerite</p>
           <div className="flex gap-8">
              <a href="#" className="hover:text-[#2A3B2E] transition-colors">Instagram</a>
              <a href="#" className="hover:text-[#2A3B2E] transition-colors">Journal</a>
              <a href="#" className="hover:text-[#2A3B2E] transition-colors">Contact</a>
           </div>
        </div>
      </footer>
    </div>
  );
}
