import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { ThemeProvider } from './ThemeProvider';

export const metadata: Metadata = {
  title: 'ResumeBuilder · Tạo CV chuyên nghiệp',
  description: 'Viết, tùy chỉnh và xuất CV tiếng Việt hoặc tiếng Anh trên khổ A4.',
  icons: { icon: '/mark.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
