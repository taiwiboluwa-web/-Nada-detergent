"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Menu, X, MessageCircle, Sparkles, Droplets, Instagram, Facebook, Music2, ExternalLink } from "lucide-react";

const familyImage = "https://pbs.twimg.com/media/GhzLTZcWUAANcW3.jpg";
const marketImage = "https://pbs.twimg.com/media/GjlKhJ3XoAAlVTJ.jpg";
const productImage = "https://membershipservices.gs1ng.org/Resources/Images/ProductImages/brand_24012556/6156000425221_frontimg_4-25-2025_15-23-06-6656114.jpeg";
const mascotImage = "/nada-social-preview.webp";
const links = [["Products", "#products"], ["The Nada feeling", "#story"], ["Our world", "#gallery"], ["Find Nada", "#contact"]];
const stories = [
  { title: "The everyday deserves better.", copy: "From the laundry pile to the kitchen sink, Nada is here for the little jobs that make a big difference at home." },
  { title: "More clean in every moment.", copy: "Discover the Nada cleaning range and find the product that fits the job you have in front of you." },
  { title: "A little joy goes a long way.", copy: "Because getting things clean can feel good too. Bring a little more colour, care and confidence into your everyday." }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [story, setStory] = useState(0);
  return <main id="top">
    <div className="topline"><span className="live-dot" /> CLEAN MORE. SPEND LESS. <span className="topline-right">A LITTLE MORE NADA IN YOUR EVERYDAY</span></div>
    <header className="site-header">
      <a className="brand-lockup" href="#" aria-label="Nada home"><span className="brand-word">Nada</span><span className="brand-tagline">Clean More Spend Less</span></a>
      <nav className="desktop-nav">{links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
      <a className="header-cta" href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">Talk to Nada <ArrowUpRight size={16}/></a>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    <AnimatePresence>{menuOpen && <motion.nav className="mobile-menu" initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}}>{links.map(([label,href])=><a key={label} href={href} onClick={()=>setMenuOpen(false)}>{label}</a>)}</motion.nav>}</AnimatePresence>

    <section className="hero-v2">
      <div className="hero-v2-copy">
        <span className="pill-kicker"><span/> MEET YOUR NEW CLEANING SIDEKICK</span>
        <h1>Clean more.<br/><em>Live brighter.</em></h1>
        <p>From the laundry basket to the kitchen sink, bring a little more Nada into the everyday. Big clean energy. Smart everyday value.</p>
        <div className="hero-buttons"><a className="btn-red" href="#products">Explore the Nada range <ArrowUpRight size={17}/></a><a className="btn-link" href="#story">Get to know us <ArrowDownRight size={17}/></a></div>
        <div className="hero-proof"><div className="mascot-mini"><Image width={1200} height={900} unoptimized src={mascotImage} alt="Nada detergent mascot"/></div><div><strong>Your everyday cleaning buddy.</strong><span>Clean More Spend Less</span></div></div>
      </div>
      <div className="hero-photo-wrap">
        <Image width={1200} height={900} unoptimized className="hero-photo" src={familyImage} alt="Nada multipurpose cleaning soap in a bright family kitchen advertisement"/>
        <div className="photo-label"><span>THE NADA WAY</span><strong>Cleaning<br/>is fun.</strong><small>WITH NADA <Sparkles size={13}/></small></div>
        <div className="hero-sticker"><Image width={1200} height={900} unoptimized src={mascotImage} alt="Nada mascot badge"/></div>
        <span className="photo-index">NADA NIGERIA / EVERYDAY CARE</span>
      </div>
    </section>

    <section className="brand-ribbon"><div className="ribbon-track"><span>CLEAN MORE</span><b>✳</b><span>SPEND LESS</span><b>✳</b><span>LOVE YOUR HOME</span><b>✳</b><span>CLEAN MORE</span><b>✳</b><span>SPEND LESS</span><b>✳</b><span>LOVE YOUR HOME</span></div></section>

    <section className="intro-v2 section-pad" id="story">
      <div className="section-tag">01 / THE NADA FEELING</div>
      <div className="intro-v2-grid"><h2>Every home has<br/>a little <em>more</em><br/>to love.</h2><div className="intro-v2-copy"><p className="intro-lead">A clean space changes the feeling of a whole day.</p><p>Nada brings everyday cleaning into focus with products made for the jobs that keep homes moving. Explore the brand, meet the range and connect with the people behind Nada.</p><a className="underlined" href="#products">Meet the range <ArrowUpRight size={16}/></a></div></div>
      <div className="mascot-banner"><Image width={1200} height={900} unoptimized src={mascotImage} alt="Nada detergent mascot smiling and giving a thumbs up"/><div><span>HEY THERE, CLEAN MACHINE!</span><strong>Ready when<br/>real life gets messy.</strong></div><span className="banner-spark">✳</span></div>
    </section>

    <section className="products-v2 section-pad" id="products">
      <div className="products-heading"><div><div className="section-tag light-tag">02 / GET TO KNOW THE RANGE</div><h2>Meet your<br/><em>cleaning crew.</em></h2></div><p>Start with the registered 400g multipurpose cleaning soap. We are building out the full product range, so contact Nada for current availability and pack information.</p></div>
      <div className="product-feature">
        <div className="product-image-card"><Image width={1200} height={900} unoptimized src={productImage} alt="Official GS1 Nigeria registered Nada multipurpose soap 400 gram product pack"/><span className="image-chip">NADA IN REAL LIFE</span></div>
        <div className="product-copy-card"><span className="product-type"><Droplets size={16}/> MULTIPURPOSE CLEANING</span><h3>One little tub.<br/><em>So many jobs.</em></h3><p>Discover Nada multipurpose cleaning soap in its 400g pack. For current availability, pack sizes and directions, speak with the Nada team.</p><a className="btn-white" href="https://wa.me/2349133337770?text=Hello%20Nada%2C%20please%20tell%20me%20about%20your%20multipurpose%20cleaning%20soap." target="_blank" rel="noreferrer">Ask about this product <ArrowUpRight size={16}/></a><span className="product-footnote">400G · GTIN 6156000425221 · NAFDAC A2-104820L</span></div>
      </div>
      <div className="product-note"><span>PRODUCT CHECK</span><p>Product registry reference: GTIN 6156000425221 · 400g. Product information and directions should always be confirmed against the current pack. <a href="https://productregistry.gs1ng.org/products/product-detail/01/6156000425221" target="_blank" rel="noreferrer">View GS1 Nigeria registry <ArrowUpRight size={13}/></a></p></div>
    </section>

    <section className="story-v2 section-pad">
      <div className="section-tag">03 / A NADA POINT OF VIEW</div><div className="story-grid"><div><h2>For the mess.<br/><em>And the moments.</em></h2><p className="story-intro">The little things make a home. We’re here for all of them.</p><div className="story-tabs">{stories.map((item,i)=><button key={item.title} className={story===i?"active":""} onClick={()=>setStory(i)}><span>0{i+1}</span>{item.title}<ArrowUpRight size={16}/></button>)}</div></div><AnimatePresence mode="wait"><motion.div key={story} className="story-card" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-12}} transition={{duration:0.3}}><span className="story-number">0{story+1} / NADA NOTES</span><div className="story-mascot"><Image width={1200} height={900} unoptimized src={mascotImage} alt="Nada brand mascot"/></div><h3>{stories[story].title}</h3><p>{stories[story].copy}</p><span className="story-card-bottom">CLEAN MORE. SPEND LESS.</span></motion.div></AnimatePresence></div>
    </section>

    <section className="gallery-v2 section-pad" id="gallery"><div className="gallery-heading"><div><div className="section-tag">04 / AROUND THE HOME</div><h2>A brighter kind<br/>of <em>everyday.</em></h2></div><p>Good moments happen in the middle of the everyday. Bring Nada along for the ride.</p></div><div className="photo-grid"><a className="gallery-main" href="https://www.instagram.com/nada.nigeria/" target="_blank" rel="noreferrer"><Image width={1200} height={900} unoptimized src={familyImage} alt="Nada Nigeria official Cleaning is Fun campaign with mother and daughter"/><span className="gallery-caption">CLEANING IS FUN WITH NADA <ArrowUpRight size={16}/></span></a><div className="gallery-side"><div className="gallery-lifestyle"><Image width={1200} height={900} unoptimized src={marketImage} alt="Nada Nigeria branded market activation and product display"/><span>MEET NADA IN YOUR COMMUNITY</span></div><div className="gallery-message"><span>THE NADA PROMISE</span><strong>Clean more.<br/>Spend less.</strong><small>EVERYDAY STARTS HERE.</small></div></div></div></section>

    <section className="find-v2 section-pad" id="contact"><div className="find-copy"><div className="section-tag light-tag">05 / LET&apos;S CONNECT</div><h2>Need a little<br/><em>Nada?</em></h2><p>Want to know more about our products, find a stockist or talk business? We&apos;d love to hear from you.</p><a className="btn-white" href="https://wa.me/2349133337770?text=Hello%20Nada%20Nigeria%2C%20I%27d%20like%20to%20make%20an%20enquiry." target="_blank" rel="noreferrer"><MessageCircle size={18}/> Chat with Nada <ArrowUpRight size={16}/></a></div><div className="social-panel"><span>FOLLOW THE NADA WORLD</span><a href="https://www.instagram.com/nada.nigeria/" target="_blank" rel="noreferrer"><Instagram/> Instagram <ArrowUpRight/></a><a href="https://www.tiktok.com/@nada.nigeria" target="_blank" rel="noreferrer"><Music2/> TikTok <ArrowUpRight/></a><a href="https://www.facebook.com/nadanigeria.co" target="_blank" rel="noreferrer"><Facebook/> Facebook <ArrowUpRight/></a><a href="https://linktr.ee/nada.nigeria" target="_blank" rel="noreferrer"><ExternalLink/> All official links <ArrowUpRight/></a></div></section>
    <section className="footer-cta"><div className="footer-cta-mascot"><Image width={1200} height={900} unoptimized src={mascotImage} alt="Nada mascot"/></div><div><span>LET&apos;S MAKE EVERYDAY CLEANING A LITTLE BRIGHTER</span><h2>Have a question?<br/><em>We&apos;re right here.</em></h2></div><a href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">Chat with our team <ArrowUpRight size={18}/></a></section>
    <footer className="footer-v2"><div className="footer-main">
      <div className="footer-brand-col"><a className="footer-brand" href="#"><Image width={1200} height={900} unoptimized src="/nada-logo.svg" alt="Nada Nigeria"/></a><p>Everyday cleaning, made brighter. Discover the Nada range and connect with our team.</p><div className="footer-socials"><a aria-label="Instagram" href="https://www.instagram.com/nada.nigeria/" target="_blank" rel="noreferrer"><Instagram/></a><a aria-label="TikTok" href="https://www.tiktok.com/@nada.nigeria" target="_blank" rel="noreferrer"><Music2/></a><a aria-label="Facebook" href="https://www.facebook.com/nadanigeria.co" target="_blank" rel="noreferrer"><Facebook/></a></div></div>
      <div className="footer-col"><span>EXPLORE</span><a href="#story">The Nada story</a><a href="#products">Our products</a><a href="#gallery">Life with Nada</a><a href="#contact">Get in touch</a></div>
      <div className="footer-col"><span>PRODUCTS & SUPPORT</span><a href="#products">Multipurpose cleaning</a><a href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">Find a stockist</a><a href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">Become a distributor</a><a href="https://linktr.ee/nada.nigeria" target="_blank" rel="noreferrer">All official links</a></div>
      <div className="footer-col footer-contact"><span>CONTACT NADA</span><a href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">+234 913 333 7770</a><a href="https://www.instagram.com/nada.nigeria/" target="_blank" rel="noreferrer">@nada.nigeria</a><small>For product, retail and partnership enquiries, reach our team on WhatsApp.</small><a className="footer-contact-btn" href="https://wa.me/2349133337770" target="_blank" rel="noreferrer">Send an enquiry <ArrowUpRight size={15}/></a></div>
    </div><div className="footer-bottom"><span>© {new Date().getFullYear()} NADA NIGERIA. ALL RIGHTS RESERVED.</span><span>CLEAN MORE. SPEND LESS.</span><a href="#top">BACK TO TOP ↑</a></div></footer>
    <a className="floating-whatsapp" href="https://wa.me/2349133337770" target="_blank" rel="noreferrer" aria-label="Chat with Nada on WhatsApp"><MessageCircle size={21}/><span>Chat with Nada</span></a>
  </main>;
}
