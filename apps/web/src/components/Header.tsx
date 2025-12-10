import { Link } from "@tanstack/react-router"
import { useAuth } from "./auth-provider"
import { Button } from "./ui/button"
import { useLogout } from "@/lib/auth-api"

export default function Header() {
	const { session, isLoading } = useAuth()
	const logoutMutation = useLogout()

	const handleSignOut = async () => {
		try {
			await logoutMutation.mutateAsync()
			window.location.href = "/login"
		} catch (error) {
			console.error("Logout failed:", error)
		}
	}

	return (
		<header className="sticky top-0 z-10 bg-white shadow-md border-b border-gray-200">
			<nav className="flex items-center justify-between h-16 max-w-7xl mx-auto px-6">
				{/* Logo */}
				<Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
					<img src="/eg.svg" alt="Logo" className="h-12 w-auto object-contain" />
				</Link>

				{/* Sign In/Out Button */}
				<div>
					{isLoading ? (
						<div className="w-24 h-10 bg-gray-200 animate-pulse rounded"></div>
					) : session ? (
						<Button onClick={handleSignOut} variant="outline" className="border-orange-500 text-orange-600 hover:bg-orange-50">
							Sign Out
						</Button>
					) : (
						<Link to="/login">
							<Button variant="outline" className="border-orange-500 text-orange-600 hover:bg-orange-50">
								Sign In
							</Button>
						</Link>
					)}
				</div>
			</nav>
		</header>
	)
}
