/* =========================================
   NextOra Dev — JavaScript v2
   Advanced Scroll Effects + Dynamic Background
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  // 1. HEADER SCROLL EFFECT
  // ============================================
  const header = document.querySelector('.header');
  let lastScroll = 0;

  const handleHeaderScroll = () => {
    const scrollY = window.scrollY;
    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  };
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ============================================
  // 2. MOBILE MENU
  // ============================================
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      nav.classList.toggle('active');
      document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        nav.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ============================================
  // 3. SMOOTH SCROLL
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    });
  });

  // ============================================
  // 4. ADVANCED SCROLL REVEAL ANIMATIONS
  // ============================================
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-rotate');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ============================================
  // 5. PARALLAX ON SCROLL (Multi-layer)
  // ============================================
  const parallaxElements = document.querySelectorAll('[data-parallax]');
  const floatingOrbs = document.querySelectorAll('.bg-orb');
  const heroSection = document.querySelector('.hero');
  const heroContent = document.querySelector('.hero-content');
  const heroImageWrapper = document.querySelector('.hero-image-wrapper');

  let ticking = false;

  const updateParallax = () => {
    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;

    // Parallax for data-parallax elements
    parallaxElements.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2 - windowHeight / 2;
      el.style.transform = `translateY(${centerY * speed * -1}px)`;
    });

    // Floating orbs react to scroll
    floatingOrbs.forEach((orb, i) => {
      const speed = (i + 1) * 0.02;
      const offsetY = Math.sin(scrollY * speed + i) * 30;
      const offsetX = Math.cos(scrollY * speed * 0.7 + i) * 20;
      orb.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });

    // Hero parallax fade on scroll
    if (heroContent && scrollY < windowHeight) {
      const progress = scrollY / windowHeight;
      heroContent.style.transform = `translateY(${scrollY * 0.3}px)`;
      heroContent.style.opacity = 1 - progress * 1.2;
    }
    if (heroImageWrapper && scrollY < windowHeight) {
      const progress = scrollY / windowHeight;
      heroImageWrapper.style.transform = `translateY(${scrollY * 0.15}px) scale(${1 - progress * 0.1})`;
      heroImageWrapper.style.opacity = 1 - progress * 1.5;
    }

    // Section progress bars
    document.querySelectorAll('.section-progress-line').forEach(line => {
      const section = line.closest('.section') || line.closest('section');
      if (section) {
        const rect = section.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, 1 - rect.bottom / (windowHeight + rect.height)));
        line.style.transform = `scaleX(${progress})`;
      }
    });

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  // ============================================
  // 6. MOUSE PARALLAX ON HERO
  // ============================================
  if (window.innerWidth > 768) {
    const heroPhotoContainer = document.querySelector('.hero-photo-container');
    const floatingCards = document.querySelectorAll('.floating-card');

    document.addEventListener('mousemove', (e) => {
      const { clientX, clientY } = e;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const x = (clientX - centerX) / centerX;
      const y = (clientY - centerY) / centerY;

      if (heroPhotoContainer) {
        heroPhotoContainer.style.transform = `rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
      }

      floatingCards.forEach((card, i) => {
        const speed = (i + 1) * 4;
        card.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });

      // Move background orbs with mouse
      floatingOrbs.forEach((orb, i) => {
        const speed = (i + 1) * 8;
        const currentTransform = orb.style.transform || '';
        orb.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });
    }, { passive: true });
  }

  // ============================================
  // 7. CANVAS PARTICLE NETWORK BACKGROUND
  // ============================================
  const canvas = document.getElementById('particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animFrame;
    const PARTICLE_COUNT = 60;
    const CONNECTION_DISTANCE = 150;
    let mouseX = -1000;
    let mouseY = -1000;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track mouse for interactive particles
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    }, { passive: true });

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
        // Random color between cyan and purple
        const hue = Math.random() > 0.5 ? 190 : 270;
        this.color = `hsla(${hue}, 80%, 60%, ${this.opacity})`;
      }

      update() {
        // Mouse attraction
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          this.vx += dx * 0.00005;
          this.vy += dy * 0.00005;
        }

        this.x += this.vx;
        this.y += this.vy;

        // Damping
        this.vx *= 0.999;
        this.vy *= 0.999;

        // Wrap edges
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    // Initialize particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(new Particle());
    }

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DISTANCE) {
            const opacity = (1 - dist / CONNECTION_DISTANCE) * 0.15;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 212, 255, ${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        // Mouse connections
        const dxM = particles[i].x - mouseX;
        const dyM = particles[i].y - mouseY;
        const distM = Math.sqrt(dxM * dxM + dyM * dyM);
        if (distM < 180) {
          const opacity = (1 - distM / 180) * 0.3;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(124, 58, 237, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouseX, mouseY);
          ctx.stroke();
        }
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      drawConnections();
      animFrame = requestAnimationFrame(animateParticles);
    };

    animateParticles();
  }

  // ============================================
  // 8. FAQ ACCORDION
  // ============================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      faqItems.forEach(other => {
        other.classList.remove('active');
        other.querySelector('.faq-answer').style.maxHeight = '0';
      });

      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  // ============================================
  // 9. SCROLL PROGRESS BAR (top of page)
  // ============================================
  const scrollProgress = document.querySelector('.scroll-progress-bar');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (scrollTop / docHeight) * 100;
      scrollProgress.style.width = progress + '%';
    }, { passive: true });
  }

  // ============================================
  // 10. TEXT SPLIT ANIMATION (staggered reveal)
  // ============================================
  const splitTextElements = document.querySelectorAll('.split-animate');
  splitTextElements.forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    el.style.visibility = 'visible';
    
    const words = text.split(' ');
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.classList.add('word');
      span.style.animationDelay = `${i * 0.05}s`;
      span.textContent = word + ' ';
      el.appendChild(span);
    });
  });

  const splitObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        splitObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  splitTextElements.forEach(el => splitObserver.observe(el));

  // ============================================
  // 11. MAGNETIC BUTTONS
  // ============================================
  const magneticBtns = document.querySelectorAll('.btn-primary, .btn-cta-large, .header-cta');
  if (window.innerWidth > 768) {
    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ============================================
  // 12. TILT ON CARDS
  // ============================================
  const tiltCards = document.querySelectorAll('.service-card, .problem-card, .for-who-item');
  if (window.innerWidth > 768) {
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;

        // Dynamic glow on card
        const glowX = ((e.clientX - rect.left) / rect.width) * 100;
        const glowY = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.background = `radial-gradient(circle at ${glowX}% ${glowY}%, rgba(0, 212, 255, 0.08), var(--bg-card))`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.background = '';
      });
    });
  }

  // ============================================
  // 13. ACTIVE NAV ON SCROLL
  // ============================================
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');

  const updateActiveNav = () => {
    const scrollY = window.scrollY + 100;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ============================================
  // 14. NUMBER COUNTER ANIMATION
  // ============================================
  const counters = document.querySelectorAll('.counter-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 2000;
        const start = performance.now();

        const animate = (now) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(target * eased) + suffix;
          if (progress < 1) requestAnimationFrame(animate);
        };

        requestAnimationFrame(animate);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));

  console.log('🚀 NextOra Dev — Landing Page v2 loaded with advanced effects');
});
