import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/app/_components/shared/Navbar";
import ErrorBoundary from "@/app/_components/shared/ErrorBoundary";
import { AuthProvider } from "@/app/_context/AuthContext";
import { Footer } from "./_components/shared/Footer";
import ScrollProgressBar from "./_components/shared/ScrollProgressBar";
import BackToTop from "./_components/shared/BackToTop";
import ScrollToTopGlobal from "./_components/shared/ScrollToTopGlobal";
// import { ClerkProvider } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Investment | Weren Care Ecosystem",
  description: "Stake USDT and BTC to earn interest. Explore Agrotech and Real Estate investment opportunities with Weren Care.",
  // This tells the browser to start fetching the video immediately
  other: {
    rel: 'preload',
    as: 'video',
    href: '/VID-20251211-WA0026.mp4',
    type: 'video/mp4',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en" suppressHydrationWarning>      
      <body className="">
        {/* <ClerkProvider> */}
        <ErrorBoundary>
          <AuthProvider>
            <ScrollProgressBar />
            <Navbar/>
            <div className="bg-amber-500 h-7"></div>
              {/* <div className="min-h-screen bg-gray-50"> */}                  
                    <main>
                      {children}
                    </main>
              {/* </div> */}
              <BackToTop />
              <ScrollToTopGlobal/>
              <Footer/>
            </AuthProvider>
          </ErrorBoundary> 
          {/* </ClerkProvider>             */}
      </body>
    </html>
  );
}
