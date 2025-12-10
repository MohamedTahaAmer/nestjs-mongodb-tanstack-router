import { Controller, Get, Post, Res, UseGuards } from "@nestjs/common"
import { ApiBody, ApiCookieAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"
import type { Response } from "express"
import { User } from "../users/schema/user.schema"
import { AuthService } from "./auth.service"
import { CurrentUser } from "./current-user.decorator"
import { JwtAuthGuard } from "./guards/jwt-auth.guard"
import { JwtRefreshAuthGuard } from "./guards/jwt-refresh-auth.guard"
import { LocalAuthGuard } from "./guards/local-auth.guard"

@ApiTags("auth")
@Controller("auth")
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Post("login")
	@UseGuards(LocalAuthGuard)
	@ApiOperation({ summary: "Login with email and password" })
	@ApiBody({
		schema: {
			type: "object",
			properties: {
				email: { type: "string", example: "john@example.com" },
				password: { type: "string", example: "Password123!" },
			},
		},
	})
	@ApiResponse({
		status: 200,
		description: "Successfully logged in. Authentication cookies set.",
	})
	@ApiResponse({ status: 401, description: "Invalid credentials" })
	async login(@CurrentUser() user: User, @Res({ passthrough: true }) response: Response) {
		const tokens = await this.authService.login(user, response)
		return {
			user: {
				_id: user._id.toHexString(),
				name: user.name,
				email: user.email,
			},
			access_token: tokens.accessToken,
		}
	}

	@Post("refresh")
	@UseGuards(JwtRefreshAuthGuard)
	@ApiCookieAuth("Refresh")
	@ApiOperation({ summary: "Refresh access token using refresh token" })
	@ApiResponse({
		status: 200,
		description: "Successfully refreshed token. New authentication cookies set.",
	})
	@ApiResponse({ status: 401, description: "Invalid or expired refresh token" })
	async refreshToken(@CurrentUser() user: User, @Res({ passthrough: true }) response: Response) {
		await this.authService.login(user, response)
	}

	@Get("session")
	@UseGuards(JwtAuthGuard)
	@ApiCookieAuth("Authentication")
	@ApiOperation({ summary: "Get current user session" })
	@ApiResponse({
		status: 200,
		description: "Returns current user information",
		schema: {
			type: "object",
			properties: {
				user: {
					type: "object",
					properties: {
						_id: { type: "string" },
						name: { type: "string" },
						email: { type: "string" },
					},
				},
			},
		},
	})
	@ApiResponse({ status: 401, description: "Unauthorized - Not authenticated" })
	getSession(@CurrentUser() user: User) {
		return {
			user: {
				_id: user._id.toHexString(),
				name: user.name,
				email: user.email,
			},
		}
	}

	@Post("logout")
	@UseGuards(JwtAuthGuard)
	@ApiCookieAuth("Authentication")
	@ApiOperation({ summary: "Logout and clear authentication cookies" })
	@ApiResponse({
		status: 200,
		description: "Successfully logged out. Authentication cookies cleared.",
	})
	@ApiResponse({ status: 401, description: "Unauthorized - Not authenticated" })
	logout(@Res({ passthrough: true }) response: Response) {
		response.clearCookie("Authentication")
		response.clearCookie("Refresh")
		return { message: "Logged out successfully" }
	}

	@Get("public")
	@ApiOperation({ summary: "Public endpoint - no authentication required" })
	@ApiResponse({
		status: 200,
		description: "Returns public message with server timestamp",
		schema: {
			type: "object",
			properties: {
				message: { type: "string" },
				serverTimestamp: { type: "string" },
			},
		},
	})
	publicEndpoint() {
		return {
			message: "This is a public backend endpoint",
			serverTimestamp: new Date().toISOString(),
		}
	}
}
