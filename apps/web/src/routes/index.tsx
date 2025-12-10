import { Link, createFileRoute } from "@tanstack/react-router"
import { useAuth } from "@/components/auth-provider"
import { env } from "@/env"

export const Route = createFileRoute("/")({
	component: App,
})

function App() {
	const { session } = useAuth()

	return (
		<div
			className="flex items-center justify-center min-h-screen p-4"
			style={{
				background: "linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFFFFF 100%)",
			}}
		>
			<div className="w-full max-w-md p-8 rounded-xl bg-white shadow-2xl border-4 border-orange-500">
				<h1 className="text-3xl font-bold text-orange-600 mb-8 text-center">Welcome {session?.user?.name || ""}!</h1>

				<div className="space-y-4">
					{!session && (
						<>
							<Link
								to="/login"
								className="w-full block text-center bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
							>
								Login
							</Link>

							<Link
								to="/signup"
								className="w-full block text-center bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
							>
								Sign Up
							</Link>
						</>
					)}

					<Link
						to={env.VITE_API_URL + "/api"}
						target="_blank"
						className="w-full block text-center bg-orange-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
					>
						API Documentation (Swagger)
					</Link>

					<Link
						to="/profile"
						className="w-full block text-center bg-orange-400 hover:bg-orange-500 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
					>
						Profile (Protected)
					</Link>

					<Link
						to="/public"
						className="w-full block text-center bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
					>
						Public Endpoint
					</Link>
				</div>
			</div>
		</div>
	)
}
