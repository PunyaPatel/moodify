"use client";

import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      <div className={`${styles.hero} animate-fade-in`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '3rem' }}>
         <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            background: 'var(--bg)', 
            border: '1px solid #A2B9E6', 
            borderRadius: '20px', 
            padding: '0.4rem 1rem', 
            color: '#4070D0',
            fontSize: '0.875rem',
            marginBottom: '1.5rem',
            fontWeight: '500'
         }}>
            <span style={{ fontSize: '0.8rem' }}>●</span> Built for university students
         </div>
         <h1 className={styles.heroTitle} style={{ color: '#1A3A7C', fontWeight: '800', lineHeight: '1.1', marginBottom: '1rem', letterSpacing: '-0.5px' }}>
          Your practical files,<br/>
          <span style={{ color: '#4070D0' }}>done in seconds.</span>
        </h1>
        <p className={styles.heroSubtitle} style={{ color: '#4A6B9C', fontSize: '1.1rem' }}>
          Generate formatted practical PDFs instantly.
        </p>
      </div>

      <div className={styles.grid}>
        {/* Create Mode Card */}
        <div className={`glass-container ${styles.card} animate-fade-in delay-1`}>
          <div className={styles.iconWrapper} style={{ background: 'rgba(64, 112, 208, 0.15)' }}>
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="url(#paint0_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="paint0_linear" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#4070D0"/>
                  <stop offset="1" stopColor="#8AA8DF"/>
                </linearGradient>
              </defs>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="12" y1="18" x2="12" y2="12"></line>
              <line x1="9" y1="15" x2="15" y2="15"></line>
            </svg>
          </div>
          <h2>Create a Document</h2>
          <p>Start from scratch. Enter your Aim, Code, Output, and generation parameters to build a pristine PDF tailored to your university standards.</p>
          <Link href="/create" className={`btn btn-primary ${styles.actionBtn}`}>
            Start Creating ⚡
          </Link>
        </div>

        {/* Modify Mode Card */}
        <div className={`glass-container ${styles.card} animate-fade-in delay-2`}>
           <div className={styles.iconWrapper} style={{ background: 'rgba(26, 58, 124, 0.1)' }}>
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="url(#paint1_linear)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
               <defs>
                 <linearGradient id="paint1_linear" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
                   <stop stopColor="#1A3A7C"/>
                   <stop offset="1" stopColor="#4070D0"/>
                 </linearGradient>
               </defs>
               <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
               <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
             </svg>
          </div>
          <h2>Modify a Document</h2>
          <p>Have an existing file? Upload your PDF/Word document, extract its contents automatically, modify the details, and generate a freshly formatted copy.</p>
          <Link href="/modify" className={`btn btn-primary ${styles.actionBtn}`} style={{ background: 'linear-gradient(135deg, #1A3A7C, #4070D0)' }}>
            Start Modifying 🪄
          </Link>
        </div>
      </div>
    </div>
  );
}
