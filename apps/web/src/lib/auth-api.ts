import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { env } from "@/env"

const API_URL = env.VITE_API_URL

export interface User {
	_id: string
	email: string
	name: string
}

export interface AuthResponse {
	user: User
	access_token: string
}

export interface SessionResponse {
	user: User
}

// API calls using fetch
async function login(email: string, password: string): Promise<AuthResponse> {
	const response = await fetch(`${API_URL}/auth/login`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		credentials: "include",
		body: JSON.stringify({ email, password }),
	})

	if (!response.ok) {
		const error = await response.json().catch(() => ({ message: "Login failed" }))
		throw new Error(error.message || "Login failed")
	}

	return response.json()
}

async function signup(name: string, email: string, password: string): Promise<AuthResponse> {
	const response = await fetch(`${API_URL}/users`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		credentials: "include",
		body: JSON.stringify({ name, email, password }),
	})

	if (!response.ok) {
		const error = await response.json().catch(() => ({ message: "Signup failed" }))
		throw new Error(error.message || "Signup failed")
	}

	return response.json()
}

async function logout(): Promise<void> {
	const response = await fetch(`${API_URL}/auth/logout`, {
		method: "POST",
		credentials: "include",
	})

	if (!response.ok) {
		throw new Error("Logout failed")
	}
}

async function getSession(): Promise<SessionResponse> {
	const response = await fetch(`${API_URL}/auth/session`, {
		method: "GET",
		credentials: "include",
	})

	if (!response.ok) {
		throw new Error("Not authenticated")
	}

	return response.json()
}

// React Query hooks
export function useLogin() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ email, password }: { email: string; password: string }) => login(email, password),
		onSuccess: (data) => {
			queryClient.setQueryData(["session"], { user: data.user })
		},
	})
}

export function useSignup() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) => signup(name, email, password),
		onSuccess: (data) => {
			queryClient.setQueryData(["session"], { user: data.user })
		},
	})
}

export function useLogout() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: logout,
		onSuccess: () => {
			queryClient.setQueryData(["session"], null)
			queryClient.invalidateQueries({ queryKey: ["session"] })
		},
	})
}

export function useSession() {
	return useQuery({
		queryKey: ["session"],
		queryFn: getSession,
		retry: false,
		staleTime: 5 * 60 * 1000, // 5 minutes
	})
}
