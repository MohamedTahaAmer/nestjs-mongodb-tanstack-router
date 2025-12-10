"use client"

import { createContext, useContext } from "react"
import { useSession } from "../lib/auth-api"
import type { ReactNode } from "react"

interface AuthContextType {
	session: { user?: { _id: string; email: string; name: string } } | null
	isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
	const { data: session, isPending: isLoading } = useSession()

	return <AuthContext.Provider value={{ session: session || null, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
	const context = useContext(AuthContext)
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider")
	}
	return context
}
