import './globals.css';

export const metadata = {
  title: 'PrepYatra — Your Journey. Your Preparation. Your Dream Company.',
  description:
    'PrepYatra brings DSA sheets, Core CS, SQL, patterns, System Design and interview preparation into one calm, focused workspace.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('prepyatra-theme');
                if (t === 'light' || t === 'dark') {
                  document.documentElement.setAttribute('data-theme', t);
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--ink)] antialiased">
        {children}
      </body>
    </html>
  );
}
