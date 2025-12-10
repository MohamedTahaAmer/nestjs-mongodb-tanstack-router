import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router"
import { env } from "@/env"
import { useLogout, useSession } from "@/lib/auth-api"

export const Route = createFileRoute("/profile")({
	beforeLoad: async () => {
		try {
			const response = await fetch(env.VITE_API_URL + "/auth/session", {
				credentials: "include",
			})
			if (!response.ok) {
				throw redirect({ to: "/login" })
			}
		} catch {
			throw redirect({ to: "/login" })
		}
	},
	component: ApplicationPage,
})

function ApplicationPage() {
	const navigate = useNavigate()
	const { data: session, isPending, isError } = useSession()
	const logoutMutation = useLogout()

	const handleLogout = async () => {
		try {
			await logoutMutation.mutateAsync()
			navigate({ to: "/login" })
		} catch (error) {
			console.error("Logout failed:", error)
		}
	}

	if (isPending) {
		return (
			<div
				className="flex items-center justify-center min-h-screen"
				style={{
					background: "linear-gradient(135deg, #FFEDD5 0%, #FFFFFF 100%)",
				}}
			>
				<div className="text-2xl text-orange-600 font-semibold">Loading...</div>
			</div>
		)
	}

	if (isError) {
		return null
	}

	return (
		<div
			className="flex items-center justify-center min-h-screen p-4"
			style={{
				background: "linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFFFFF 100%)",
			}}
		>
			<div className="w-full max-w-2xl p-8 rounded-xl bg-white shadow-2xl border-4 border-orange-500">
				<h1 className="text-4xl font-bold text-orange-600 mb-8">Welcome to the application</h1>

				<div className="bg-orange-50 p-6 rounded-lg border-2 border-orange-200">
					<h2 className="text-2xl font-semibold mb-4 text-orange-800">User Information</h2>
					<div className="space-y-3 text-gray-700">
						<p className="text-lg">
							<strong className="text-orange-700">Name:</strong> {session.user.name || "N/A"}
						</p>
						<p className="text-lg">
							<strong className="text-orange-700">Email:</strong> {session.user.email || "N/A"}
						</p>
						<p className="text-sm text-gray-500">
							<strong className="text-orange-700">User ID:</strong> {session.user._id}
						</p>
					</div>
				</div>

				<div className="mt-6">
					<button onClick={handleLogout} className="w-full px-6 py-3 bg-orange-600 text-white font-semibold rounded-lg hover:bg-orange-700 transition-colors">
						Logout
					</button>
				</div>
				<div className="mt-6">
					<a href="/" className="w-full block text-center bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200">
						Back to Home
					</a>
				</div>
			</div>
		</div>
	)
}
