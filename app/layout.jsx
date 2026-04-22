import './globals.css';

export const metadata = {
  title: 'Tradezilla Dashboard',
  description: 'Local trading journal & analytics dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
