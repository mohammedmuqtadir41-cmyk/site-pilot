import "./globals.css";

export const metadata = {
  title: "SitePilot | Website SEO Audit",
  description: "Run a basic website metadata audit and get actionable SEO recommendations."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
