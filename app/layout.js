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
            <a href="/" className="logo">
              <img
                src="/logo.png"
                alt="Moodify"
                style={{ height: "64px", objectFit: "contain" }}
              />
            </a>
            <nav style={{ display: 'flex', gap: '1rem' }}>
              <a href="https://github.com/PunyaPatel" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                GitHub Profile
              </a>
              <a href="https://www.linkedin.com/in/punya-patel-9720253a4" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                LinkedIn Profile
              </a>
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
