import "./globals.css";

export const metadata = {
  title: "Moodify | Premium Practical File Generator",
  description: "Create and modify practical files easily with a stunning user interface.",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="main-layout">
          <header className="header">
            <a href="/" className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
              <div style={{ background: '#355fbc', borderRadius: '10px', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                   <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                   <polyline points="14 2 14 8 20 8"></polyline>
                   <line x1="8" y1="13" x2="16" y2="13"></line>
                   <line x1="8" y1="17" x2="16" y2="17"></line>
                   <line x1="8" y1="9" x2="11" y2="9"></line>
                 </svg>
              </div>
              <span style={{ color: '#1A3A7C', fontSize: '1.6rem', fontWeight: '800', letterSpacing: '-0.5px', marginTop: '2px' }}>Moodify.</span>
            </a>
            <nav style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ 
                 background: 'var(--bg)', 
                 border: '1px solid #A2B9E6',
                 borderRadius: '20px',
                 padding: '0.4rem 1rem',
                 color: '#4070D0',
                 fontSize: '0.875rem',
                 fontWeight: '500',
                 display: 'flex',
                 alignItems: 'center',
                 gap: '0.4rem'
              }}>
                <span style={{ fontSize: '1.1rem', lineHeight: '1' }}>✦</span> Practical File Generator
              </div>
            </nav>
          </header>
          
          <main className="content-wrapper">
            {children}
          </main>
          
          <footer className="footer">
            <p>© {new Date().getFullYear()} Moodify. Crafted for University Students.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
