import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"
import { z } from "zod"

import { useAuth } from "@/components/auth-provider"
import { useAppForm } from "@/hooks/demo.form"
import { useLogin } from "@/lib/auth-api"

export const Route = createFileRoute("/(public)/login")({
	component: LoginForm,
})

const schema = z.object({
	email: z.email("Invalid email address"),
	password: z.string().min(1, "Password is required"),
})

function LoginForm() {
	const navigate = useNavigate()
	const loginMutation = useLogin()
	const { session } = useAuth()

	// Redirect if already logged in
	if (session) {
		navigate({ to: "/" })
		return null
	}

	const form = useAppForm({
		defaultValues: {
			email: "",
			password: "",
		},
		validators: {
			onChange: schema,
		},
		onSubmit: async ({ value }) => {
			try {
				const result = await loginMutation.mutateAsync({
					email: value.email,
					password: value.password,
				})

				toast.success(`Welcome back, ${result.user.name || "User"}!`)
				navigate({ to: "/" })
			} catch (error: any) {
				toast.error(error.message || "Login failed. Please check your credentials.")
				console.error("Login failed:", error)
			}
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
				<h1 className="text-3xl font-bold mb-6 text-center text-orange-600">Sign In</h1>
				<form
					onSubmit={(e) => {
						e.preventDefault()
						e.stopPropagation()
						form.handleSubmit()
					}}
					className="space-y-6"
				>
					<form.AppField name="email">{(field) => <field.TextField label="Email" placeholder="you@example.com" />}</form.AppField>

					<form.AppField name="password">{(field) => <field.TextField label="Password" placeholder="••••••••" />}</form.AppField>

					<div className="flex flex-col gap-4">
						<form.AppForm>
							<form.SubscribeButton label="Sign In" />
						</form.AppForm>
						<p className="text-center text-sm text-gray-700">
							Don't have an account?{" "}
							<a href="/signup" className="text-orange-600 hover:underline font-semibold">
								Sign up
							</a>
						</p>
					</div>
				</form>
			</div>
		</div>
	)
}
