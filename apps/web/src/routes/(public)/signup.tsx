import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"
import { z } from "zod"

import { useAuth } from "@/components/auth-provider"
import { useAppForm } from "@/hooks/demo.form"
import { useLogin, useSignup } from "@/lib/auth-api"

export const Route = createFileRoute("/(public)/signup")({
	component: SignupForm,
})

const schema = z.object({
	name: z.string().min(3, "Name must be at least 3 characters"),
	email: z.string().email("Invalid email address"),
	password: z
		.string()
		.min(8, "Password must be at least 8 characters")
		.regex(/[a-zA-Z]/, "Password must contain at least one letter")
		.regex(/[0-9]/, "Password must contain at least one number")
		.regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character"),
})

function SignupForm() {
	const navigate = useNavigate()
	const signupMutation = useSignup()
	const loginMutation = useLogin()
	const { session } = useAuth()

	// Redirect if already logged in
	if (session) {
		navigate({ to: "/" })
		return null
	}

	const form = useAppForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
		},
		validators: {
			onChange: schema,
		},
		onSubmit: async ({ value }) => {
			try {
				await signupMutation.mutateAsync({
					name: value.name,
					email: value.email,
					password: value.password,
				})

				// Auto sign-in after successful signup
				try {
					const signinResult = await loginMutation.mutateAsync({
						email: value.email,
						password: value.password,
					})

					toast.success(`Welcome, ${signinResult.user.name}!`)
					navigate({ to: "/" })
				} catch {
					toast.success("Account created! Please sign in.")
					navigate({ to: "/login" })
				}
			} catch (error: any) {
				toast.error(error.message || "Signup failed. Please try again.")
				console.error("Signup failed:", error)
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
				<h1 className="text-3xl font-bold mb-6 text-center text-orange-600">Sign Up</h1>
				<form
					onSubmit={(e) => {
						e.preventDefault()
						e.stopPropagation()
						form.handleSubmit()
					}}
					className="space-y-6"
				>
					<form.AppField name="name">{(field) => <field.TextField label="Name" placeholder="John Doe" />}</form.AppField>

					<form.AppField name="email">{(field) => <field.TextField label="Email" placeholder="you@example.com" />}</form.AppField>

					<form.AppField name="password">{(field) => <field.TextField label="Password" placeholder="••••••••" />}</form.AppField>

					<div className="text-xs text-gray-600 -mt-2">
						<p>Password must contain:</p>
						<ul className="list-disc list-inside space-y-1">
							<li>At least 8 characters</li>
							<li>At least one letter</li>
							<li>At least one number</li>
							<li>At least one special character</li>
						</ul>
					</div>

					<div className="flex flex-col gap-4">
						<form.AppForm>
							<form.SubscribeButton label="Sign Up" />
						</form.AppForm>
						<p className="text-center text-sm text-gray-700">
							Already have an account?{" "}
							<a href="/login" className="text-orange-600 hover:underline font-semibold">
								Login
							</a>
						</p>
					</div>
				</form>
			</div>
		</div>
	)
}
