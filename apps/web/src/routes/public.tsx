import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { env } from "@/env"

export const Route = createFileRoute("/public")({
	component: PublicPage,
})

function PublicPage() {
	const { data, isLoading, error, refetch } = useQuery({
		queryKey: ["public-endpoint"],
		queryFn: async () => {
			const response = await fetch(`${env.VITE_API_URL}/auth/public`)
			if (!response.ok) {
				throw new Error("Failed to fetch public endpoint")
			}
			return response.json()
		},
	})

	return (
		<div
			className="flex items-center justify-center min-h-screen p-4"
			style={{
				background: "linear-gradient(135deg, #FF6B35 0%, #F7931E 50%, #FFFFFF 100%)",
			}}
		>
			<div className="w-full max-w-md p-8 rounded-xl bg-white shadow-2xl border-4 border-orange-500">
				<h1 className="text-3xl font-bold text-orange-600 mb-6 text-center">Public Endpoint</h1>

				<div className="space-y-4">
					{isLoading && <div className="text-center text-gray-600">Loading...</div>}

					{error && <div className="text-center text-red-600">Error: {error.message}</div>}

					{data && (
						<div className="bg-orange-50 p-6 rounded-lg border-2 border-orange-200">
							<div className="space-y-3">
								<div>
									<p className="text-sm text-gray-600 mb-1">Message:</p>
									<p className="text-lg font-semibold text-gray-800">{data.message}</p>
								</div>
								<div>
									<p className="text-sm text-gray-600 mb-1">Server Timestamp:</p>
									<p className="text-lg font-semibold text-gray-800">{new Date(data.serverTimestamp).toLocaleString()}</p>
								</div>
								<div>
									<p className="text-sm text-gray-600 mb-1">Client Timestamp:</p>
									<p className="text-lg font-semibold text-gray-800">{new Date().toLocaleString()}</p>
								</div>
							</div>
						</div>
					)}

					<button
						onClick={() => refetch()}
						className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
						disabled={isLoading}
					>
						Refresh
					</button>

					<a href="/" className="w-full block text-center bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200">
						Back to Home
					</a>
				</div>
			</div>
		</div>
	)
}
