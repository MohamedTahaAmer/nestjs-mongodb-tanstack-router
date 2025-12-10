import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"
import { env } from "@/env"

export const Route = createFileRoute("/(public)")({
	beforeLoad: async () => {
		try {
			const response = await fetch(env.VITE_API_URL + "/auth/session", {
				credentials: "include",
			})
			if (response.ok) {
				throw redirect({ to: "/profile" })
			}
		} catch (error) {
			// Not authenticated, continue to public route
		}
	},
	component: RouteComponent,
})

function RouteComponent() {
	return <Outlet />
}
