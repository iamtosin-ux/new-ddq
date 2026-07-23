import type { Metadata } from "next"
import { Geist, Geist_Mono, Inter } from "next/font/google"
import { ThemeProvider } from "next-themes"
import { Toaster } from "@/components/vui/sonner"
import { Providers } from "./providers"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
})

export const metadata: Metadata = {
	title: "new-ddq",
	description: "Built with VUI",
}

export default function RootLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<html lang="en" className="overscroll-none overflow-x-hidden" suppressHydrationWarning>
			<body className={`${inter.variable} ${geistMono.variable} antialiased overflow-x-hidden`}>
				<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
					<Toaster position="bottom-center" />
					<Providers>{children}</Providers>
				</ThemeProvider>
			</body>
		</html>
	)
}
