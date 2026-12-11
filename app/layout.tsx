import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import "./globals.css";
import theme from "@/theme";
import { Toaster } from 'react-hot-toast'

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "IntliTracker",
    description: "Smart Workforce Attendance, Reporting & Productivity Intelligence",
    icons: {
        icon: "/images/logo.png",
        shortcut: "/images/logo.png",
        apple: "/images/logo.png",
    },
};

export default function RootLayout({ children, }: Readonly<{ children: React.ReactNode; }>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${geistSans.variable} ${geistMono.variable}`}>
                <AppRouterCacheProvider options={{ key: 'css', enableCssLayer: true }}  >
                    <ThemeProvider theme={theme}>
                        {children}
                        <Toaster
                            position="top-center"
                            reverseOrder={false}
                            gutter={8}
                            containerClassName="react-toaster-container"
                            toastOptions={{
                                className: '',
                                duration: 5000,
                                removeDelay: 1000,
                            }}
                        />
                    </ThemeProvider>
                </AppRouterCacheProvider>
            </body>
        </html >
    );
}
