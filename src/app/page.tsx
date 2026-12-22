"use client";

import { useState } from "react";
import type { Variants } from "framer-motion";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Menu, X, MessageCircle, Sparkles, Droplets, ShieldCheck, MapPin, Instagram, Facebook, Music2, ExternalLink } from "lucide-react";

const links = [
  ["Products", "#products"],
  ["The Nada Experience", "#experience"],
  ["About", "#about"],
  ["Where to buy", "#where-to-buy"]
];

const reveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }
};

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStory, setActiveStory] = useState(0);
  const reduceMotion = useReducedMotion();
  const stories = [
    { number: "01", title: "Everyday clean.", copy: "A clean home is made in the everyday moments. Discover the Nada range and find the products that fit your routine." },
    { number: "02", title: "A smarter choice.", copy: "Good choices start with knowing what you need. Explore product information and connect with the Nada team when you need a hand." },
    { number: "03", title: "Made for real life.", copy: "From the laundry corner to the heart of the home, make room for a fresher everyday routine." }
  ];

  return (
    <main>
      <div className="announcement"><span className="announcement-dot" /> A fresh perspective on everyday cleaning <span className="announcement-right">NADA NIGERIA · EST. BRAND STORY</span></div>
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Nada Nigeria home"><span className="brand-word">Nada</span><span className="brand-tagline">Clean More Spend Less</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
        <a className="header-cta" href="#contact">Let’s talk <ArrowUpRight size={15} /></a>
        <button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>
      <AnimatePresence>
        {menuOpen && <motion.nav className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}><a href="#" onClick={() => setMenuOpen(false)}>Home</a>{links.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}<a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a></motion.nav>}
      </AnimatePresence>

      <section className="hero">
        <div className="hero-copy">
          <motion.div className="eyebrow" initial="hidden" animate="visible" variants={reveal}><span className="eyebrow-line" /> THE EVERYDAY CLEAN, REIMAGINED</motion.div>
          <motion.h1 initial="hidden" animate="visible" variants={reveal} transition={{ delay: 0.08 }}>A cleaner home.<br /><em>A smarter</em> choice<span className="red-dot">.</span></motion.h1>
          <motion.p className="hero-description" initial="hidden" animate="visible" variants={reveal} transition={{ delay: 0.18 }}>Make every clean count. Get to know Nada, explore the range and find a smarter way to care for the spaces that matter.</motion.p>
          <motion.div className="hero-actions" initial="hidden" animate="visible" variants={reveal} transition={{ delay: 0.28 }}><a className="button button-dark" href="#products">Explore the range <ArrowUpRight size={17} /></a><a className="text-link" href="#about">Get to know Nada <ArrowDownRight size={17} /></a></motion.div>
          <div className="hero-foot"><span>01 / THE NADA STORY</span><span>SCROLL TO DISCOVER <ArrowDownRight size={14} /></span></div>
        </div>
        <div className="hero-art" aria-label="Abstract red and blue brand artwork">
          <div className="art-topline"><span>THE NADA WAY</span><span>01 — 04</span></div>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <motion.div className="art-disc" animate={reduceMotion ? {} : { rotate: [0, 8, 0], scale: [1, 1.025, 1] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}><div className="disc-inner"><span className="disc-label">CLEAN MORE.</span><strong>N</strong><span className="disc-label">SPEND LESS.</span></div></motion.div>
          <div className="art-stamp"><Sparkles size={17} /><span>FRESH<br />THINKING</span></div>
          <div className="art-bottom"><span>EVERYDAY, MADE BETTER.</span><span>NG / 001</span></div>
        </div>
        <div className="hero-side-note">A LITTLE MORE CARE IN EVERY CORNER.</div>
      </section>

      <section className="ticker" aria-label="Brand message"><div className="ticker-track"><span>CLEAN MORE</span><b>✳</b><span>SPEND LESS</span><b>✳</b><span>LIVE FRESH</span><b>✳</b><span>CLEAN MORE</span><b>✳</b><span>SPEND LESS</span><b>✳</b><span>LIVE FRESH</span><b>✳</b></div></section>

      <section className="intro section-pad" id="about">
        <motion.div className="section-kicker" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><span>01</span> / GET TO KNOW NADA</motion.div>
        <div className="intro-layout"><motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}>It’s not just<br />about clean.<br /><em>It’s how you feel.</em></motion.h2><motion.div className="intro-aside" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={reveal}><p className="large-copy">The best kind of clean gives you one less thing to worry about.</p><p>We’re building a better way to discover Nada: the products, the people and the little everyday rituals that make a house feel like home.</p><a className="underlined-link" href="#experience">Discover the Nada experience <ArrowUpRight size={16} /></a></motion.div></div>
      </section>

      <section className="product-section section-pad" id="products">
        <div className="section-heading"><div><div className="section-kicker light"><span>02</span> / THE PRODUCT RANGE</div><h2>Find your<br /><em>everyday essential.</em></h2></div><p>Good cleaning starts with the right information. Explore the Nada range and learn what each product is designed to do.</p></div>
        <div className="product-stage">
          <div className="product-art product-art-one"><span className="product-art-caption">NADA / DISCOVER</span><div className="product-orb"><Droplets size={42} strokeWidth={1.1} /></div><span className="product-art-big">THE<br />RANGE</span><span className="product-art-index">01 — 04</span></div>
          <div className="product-info"><span className="product-index">A CLOSER LOOK AT NADA</span><h3>There’s a Nada<br />for your routine.</h3><p>Product names, formats and usage guidance will be published here as official packaging and product details are confirmed.</p><a className="button button-red" href="#contact">Ask about products <ArrowUpRight size={16} /></a><div className="product-progress"><span>PRODUCT DISCOVERY</span><span>COMING INTO FOCUS</span></div><div className="progress-line"><i /></div></div>
        </div>
      </section>

      <section className="experience section-pad" id="experience">
        <div className="section-kicker"><span>03</span> / THE NADA EXPERIENCE</div><div className="experience-layout"><div><h2>Small rituals.<br /><em>Big difference.</em></h2><p className="experience-lead">A fresh start is often a small one. Explore the ideas behind a cleaner, more considered everyday.</p><div className="story-tabs" role="tablist" aria-label="Nada story chapters">{stories.map((story, i) => <button key={story.number} role="tab" aria-selected={activeStory === i} className={activeStory === i ? "story-tab active" : "story-tab"} onClick={() => setActiveStory(i)}><span>{story.number}</span>{story.title}<ArrowUpRight size={16} /></button>)}</div></div><AnimatePresence mode="wait"><motion.div key={activeStory} className="story-panel" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}><span className="story-panel-number">{stories[activeStory].number}</span><div className="story-panel-mark">N<span>.</span></div><h3>{stories[activeStory].title}</h3><p>{stories[activeStory].copy}</p><span className="panel-foot">A NADA POINT OF VIEW</span></motion.div></AnimatePresence></div>
      </section>

      <section className="principles section-pad"><div className="section-kicker"><span>04</span> / WHAT MATTERS</div><div className="principle-grid"><article><span className="principle-icon"><Droplets /></span><h3>Made for the everyday</h3><p>Cleaning is part of real life. Discover products and guidance for your household routine.</p></article><article><span className="principle-icon"><ShieldCheck /></span><h3>Clarity you can trust</h3><p>Clear product information helps you make informed choices. Always follow the instructions on the pack.</p></article><article><span className="principle-icon"><MapPin /></span><h3>Closer to you</h3><p>Find out how to connect with Nada and ask about product availability in your area.</p></article></div></section>

      <section className="buy-section section-pad" id="where-to-buy"><div className="buy-copy"><div className="section-kicker light"><span>05</span> / FIND NADA</div><h2>Good things<br />are closer<br /><em>than you think.</em></h2><p>Looking for Nada products near you, or interested in stocking the range? Let’s point you in the right direction.</p><a className="button button-white" href="#contact">Find out where to buy <ArrowUpRight size={16} /></a></div><div className="buy-visual"><div className="buy-circle circle-a" /><div className="buy-circle circle-b" /><div className="buy-center">N<span>.</span></div><span className="buy-coordinate">YOUR NEXT CLEAN STARTS HERE.</span></div></section>

      <section className="contact-section section-pad" id="contact"><div><div className="section-kicker"><span>06</span> / START A CONVERSATION</div><h2>Have a question?<br /><em>We’re all ears.</em></h2></div><div className="contact-right"><p>Product questions, retail enquiries or partnership ideas — reach out and let’s make something happen.</p><a className="contact-link" href="https://wa.me/2349133337770?text=Hello%20Nada%20Nigeria%2C%20I%27d%20like%20to%20make%20an%20enquiry." target="_blank" rel="noreferrer"><MessageCircle size={19} /> Chat with Nada on WhatsApp <ArrowUpRight size={18} /></a><a className="contact-link" href="https://www.instagram.com/nada.nigeria/" target="_blank" rel="noreferrer"><Instagram size={19} /> Instagram <ArrowUpRight size={18} /></a><a className="contact-link" href="https://www.tiktok.com/@nada.nigeria" target="_blank" rel="noreferrer"><Music2 size={19} /> TikTok <ArrowUpRight size={18} /></a><a className="contact-link" href="https://www.facebook.com/nadanigeria.co" target="_blank" rel="noreferrer"><Facebook size={19} /> Facebook <ArrowUpRight size={18} /></a><a className="contact-link" href="https://linktr.ee/nada.nigeria" target="_blank" rel="noreferrer"><ExternalLink size={19} /> All Nada links <ArrowUpRight size={18} /></a></div></section>

      <footer className="footer"><a className="wordmark footer-mark" href="#"><span className="brand-word">Nada</span><span className="brand-tagline">Clean More Spend Less</span></a><span className="footer-line">A CLEANER HOME. A SMARTER CHOICE.</span><span className="footer-copy">© {new Date().getFullYear()} NADA NIGERIA. NADA NIGERIA. CLEAN MORE. SPEND LESS.</span></footer>
    </main>
  );
}