/* UJJWAL'S PORTFOLIO FRONTEND */

const $ = (selector) => document.querySelector(selector);

/* 1. CONTACT FORM + SERVER-ENFORCED FIVE-MINUTE IP TIMER */

const contactForm = $("#contact-form");
const formMessage = $("#form-message");
const cooldownTimer = $("#cooldown-timer");

let cooldownInterval = null;

function displayCooldown(seconds) {
    const submitButton = contactForm?.querySelector('button[type="submit"]');
    let remaining = Math.max(0, Number(seconds) || 0);

    if (!submitButton || !cooldownTimer) return;

    if (cooldownInterval) clearInterval(cooldownInterval);

    function updateTimer() {
        if (remaining <= 0) {
            clearInterval(cooldownInterval);
            cooldownInterval = null;
            submitButton.disabled = false;
            cooldownTimer.textContent = "";
            return;
        }

        submitButton.disabled = true;
        const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
        const secs = String(remaining % 60).padStart(2, "0");
        cooldownTimer.textContent = "You can send your next message in " + minutes + ":" + secs;
        remaining -= 1;
    }

    updateTimer();
    cooldownInterval = setInterval(updateTimer, 1000);
}

async function checkContactCooldown() {
    if (!contactForm || !cooldownTimer) return;

    try {
        const response = await fetch("/api/contact/cooldown", { cache: "no-store" });
        if (!response.ok) return;

        const data = await response.json();
        if (!data.allowed && data.remainingSeconds > 0) {
            if (formMessage) formMessage.textContent = "A message was recently sent from this network.";
            displayCooldown(data.remainingSeconds);
        }
    } catch (error) {
        console.warn("Could not check contact message timer:", error);
    }
}

if (contactForm && formMessage) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        formMessage.textContent = "Sending your message...";
        if (cooldownTimer) cooldownTimer.textContent = "";

        try {
            const values = Object.fromEntries(new FormData(contactForm).entries());

            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values)
            });

            const result = await response.json();

            if (response.status === 429) {
                submitButton.textContent = originalText;
                formMessage.textContent = result.error || "Please wait before sending another message.";
                displayCooldown(result.remainingSeconds || 300);
                return;
            }

            if (!response.ok) {
                throw new Error(result.error || "Your message could not be sent.");
            }

            contactForm.reset();
            submitButton.textContent = originalText;
            formMessage.textContent = "Your message has been received. Thank you for contacting me! 😊";
            displayCooldown(result.cooldownSeconds || 300);
        } catch (error) {
            console.error("Contact form error:", error);
            formMessage.textContent = error.message || "Something went wrong. Please try again.";
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });

    checkContactCooldown();
}

/* 2. MOBILE HAMBURGER MENU */

const menuToggle = $("#menu-toggle");
const navLinks = $("#nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("show");
        const isOpen = navLinks.classList.contains("show");
        menuToggle.textContent = isOpen ? "✕" : "☰";
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("show");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
        });
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            navLinks.classList.remove("show");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

/* 3. TYPING TEXT ANIMATION */

const typingElement = $("#typing-text");

if (typingElement) {
    const words = ["AIML Student", "Future Developer", "Python Learner", "AI Enthusiast"];
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeEffect() {
        const word = words[wordIndex];

        if (!deleting) {
            charIndex++;
            typingElement.textContent = word.substring(0, charIndex);

            if (charIndex === word.length) {
                deleting = true;
                setTimeout(typeEffect, 1200);
                return;
            }
        } else {
            charIndex--;
            typingElement.textContent = word.substring(0, charIndex);

            if (charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
            }
        }

        setTimeout(typeEffect, deleting ? 55 : 100);
    }

    typeEffect();
}

/* 4. BACK TO TOP */

const backToTop = $("#back-to-top");

if (backToTop) {
    window.addEventListener("scroll", () => {
        backToTop.classList.toggle("show", window.scrollY > 300);
    });

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

/* 5. SCROLL REVEAL */

const revealElements = document.querySelectorAll(
    ".section-title, .about-text, .info-card, .skill-card, .project-card, .contact-info, .contact-form"
);

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach((element) => {
        element.classList.add("reveal");
        revealObserver.observe(element);
    });
} else {
    revealElements.forEach((element) => element.classList.add("visible"));
}

/* 6. COPYRIGHT YEAR */

const yearElement = $("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

console.log("Ujjwal's portfolio frontend ready.");


/* CINEMATIC HERO PARTICLES + POINTER DEPTH */
(() => {
    const canvas = document.getElementById("hero-particles");
    const hero = document.getElementById("home");
    const scene = document.querySelector(".hero-scene");
    if (!canvas || !hero) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrame = 0;

    function resizeCanvas() {
        const bounds = hero.getBoundingClientRect();
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const count = Math.min(85, Math.max(28, Math.floor(width / 15)));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.5 + 0.35,
            alpha: Math.random() * 0.45 + 0.12,
            vx: (Math.random() - 0.5) * 0.18,
            vy: (Math.random() - 0.5) * 0.18
        }));
    }

    function drawParticles() {
        context.clearRect(0, 0, width, height);
        particles.forEach((particle) => {
            if (!reducedMotion) {
                particle.x += particle.vx;
                particle.y += particle.vy;
            }
            if (particle.x < 0) particle.x = width;
            if (particle.x > width) particle.x = 0;
            if (particle.y < 0) particle.y = height;
            if (particle.y > height) particle.y = 0;

            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = "rgba(255, 105, 112, " + particle.alpha + ")";
            context.fill();
        });

        if (!reducedMotion) animationFrame = requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    drawParticles();

    window.addEventListener("resize", () => {
        cancelAnimationFrame(animationFrame);
        resizeCanvas();
        drawParticles();
    }, { passive: true });

    hero.addEventListener("pointermove", (event) => {
        if (reducedMotion || event.pointerType === "touch" || !scene) return;
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        scene.style.transform =
            "translate3d(" + (x * -18) + "px, calc(-50% + " + (y * -14) +
            "px), 0) rotateX(" + (y * 5) + "deg) rotateY(" + (x * -7) + "deg)";
    });

    hero.addEventListener("pointerleave", () => {
        if (scene && !reducedMotion) scene.style.transform = "";
    });
})();


/* UJ WEB & TECH 2.0 — safe portfolio terminal, active navigation and scroll progress */
(() => {
 const form=document.getElementById('uj-terminal-form');
 const input=document.getElementById('uj-terminal-input');
 const output=document.getElementById('uj-terminal-output');
 if(form&&input&&output){
  const commands={
   help:()=>['Available commands:','<span class="terminal-accent">about</span> — who I am','<span class="terminal-accent">skills</span> — technologies I am learning','<span class="terminal-accent">projects</span> — what I have built','<span class="terminal-accent">journey</span> — my learning path','<span class="terminal-accent">contact</span> — ways to connect','<span class="terminal-accent">github</span> — open my GitHub','<span class="terminal-accent">clear</span> — clear terminal'],
   about:()=>['<span class="terminal-success">Ujjwal Jadhao</span>','AIML engineering student at TGPCET, Nagpur.','Interested in AI, web development and building useful digital experiences.'],
   skills:()=>['C and C++ — fundamentals completed','Python — currently learning','HTML, CSS and JavaScript — used for web projects','Node.js and Express — portfolio backend'],
   projects:()=>['01 · Personal Portfolio — live and deployed','02 · Shruu❤️ — Gemini-powered portfolio assistant','Open the Projects section to explore the details.'],
   journey:()=>['My journey: programming foundations → AIML engineering → portfolio + Shruu AI → Python, web and AI exploration.'],
   contact:()=>['Jumping to the Contact section…'],
   github:()=>['Opening GitHub profile…'],
   clear:()=>[]
  };
  function run(raw){
   const command=raw.trim().toLowerCase();
   if(!command)return;
   const line=document.createElement('p');line.innerHTML='<span class="terminal-accent">ujjwal@uj:~$</span> '+command;output.appendChild(line);
   if(!Object.prototype.hasOwnProperty.call(commands,command)){
    const err=document.createElement('p');err.className='terminal-error';err.textContent='Command not found. Type "help" to see available commands.';output.appendChild(err);
   }else if(command==='clear'){output.replaceChildren();input.focus();return;}
   else{
    commands[command]().forEach((item)=>{const p=document.createElement('p');p.innerHTML=item;output.appendChild(p)});
    if(command==='contact')document.getElementById('contact')?.scrollIntoView({behavior:'smooth'});
    if(command==='github')window.open('https://github.com/ujjwaljadhao15','_blank','noopener,noreferrer');
    if(command==='journey')document.getElementById('journey')?.scrollIntoView({behavior:'smooth'});
    if(command==='projects')document.getElementById('projects')?.scrollIntoView({behavior:'smooth'});
   }
   output.scrollTop=output.scrollHeight;
  }
  form.addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value='';});
  document.querySelectorAll('[data-terminal-command]').forEach(button=>button.addEventListener('click',()=>run(button.dataset.terminalCommand)));
 }
 const progress=document.createElement('div');progress.id='uj-scroll-progress';progress.setAttribute('aria-hidden','true');document.body.appendChild(progress);
 let ticking=false;
 function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';ticking=false;}
 window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true;}},{passive:true});updateProgress();
 const navAnchors=[...document.querySelectorAll('#nav-links a[href^="#"]')];
 const sections=navAnchors.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 if('IntersectionObserver'in window&&sections.length){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));}}),{rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(section=>observer.observe(section));
 }
})();
