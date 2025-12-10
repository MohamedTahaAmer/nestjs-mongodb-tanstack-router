import { UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { JwtService } from "@nestjs/jwt"
import { Test, TestingModule } from "@nestjs/testing"
import * as bcryptjs from "bcryptjs"
import { Response } from "express"
import { Types } from "mongoose"
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest"
import { UsersService } from "../users/users.service"
import { AuthService } from "./auth.service"

vi.mock("bcryptjs", () => ({
	hash: vi.fn(),
	compare: vi.fn(),
}))

describe("AuthService", () => {
	let service: AuthService
	let usersService: UsersService
	let jwtService: JwtService

	const mockUser = {
		_id: new Types.ObjectId(),
		name: "Test User",
		email: "test@example.com",
		password: "hashedPassword",
		refreshToken: "hashedRefreshToken",
	}

	const mockUsersService = {
		getUser: vi.fn(),
		updateUser: vi.fn(),
	}

	const mockConfigService = {
		getOrThrow: vi.fn((key: string) => {
			const config: Record<string, string> = {
				JWT_ACCESS_TOKEN_EXPIRATION: "3600",
				JWT_REFRESH_TOKEN_EXPIRATION: "604800",
				JWT_ACCESS_TOKEN_SECRET: "access-secret",
				JWT_REFRESH_TOKEN_SECRET: "refresh-secret",
				NODE_ENV: "development",
				AUTH_UI_REDIRECT: "http://localhost:3000",
			}
			return config[key]
		}),
		get: vi.fn(() => "development"),
	}

	const mockJwtService = {
		sign: vi.fn((payload: unknown, options: { secret: string }) => {
			if (options.secret.includes("access")) return "access-token"
			return "refresh-token"
		}),
	}

	const mockResponse = {
		cookie: vi.fn(),
		redirect: vi.fn(),
	} as unknown as Response

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				AuthService,
				{ provide: UsersService, useValue: mockUsersService },
				{ provide: ConfigService, useValue: mockConfigService },
				{ provide: JwtService, useValue: mockJwtService },
			],
		}).compile()

		service = module.get<AuthService>(AuthService)
		usersService = module.get<UsersService>(UsersService)
		jwtService = module.get<JwtService>(JwtService)
		vi.clearAllMocks()
	})

	it("should be defined", () => {
		expect(service).toBeDefined()
	})

	describe("login", () => {
		it("should generate tokens and set cookies", async () => {
			;(bcryptjs.hash as Mock).mockResolvedValue("hashedRefreshToken")
			mockUsersService.updateUser.mockResolvedValue(mockUser)

			await service.login(mockUser, mockResponse, false)

			const signSpy = jwtService.sign as Mock
			expect(signSpy.mock.calls.length).toBe(2)
			const updateSpy = usersService.updateUser as Mock
			expect(updateSpy).toHaveBeenCalledWith({ _id: mockUser._id }, { $set: { refreshToken: "hashedRefreshToken" } })
			const mockCookie = mockResponse.cookie as Mock
			expect(mockCookie.mock.calls.length).toBe(2)
			expect(mockCookie).toHaveBeenCalledWith("Authentication", "access-token", expect.any(Object))
			expect(mockCookie).toHaveBeenCalledWith("Refresh", "refresh-token", expect.any(Object))
		})

		it("should redirect when redirect flag is true", async () => {
			;(bcryptjs.hash as Mock).mockResolvedValue("hashedRefreshToken")
			mockUsersService.updateUser.mockResolvedValue(mockUser)

			await service.login(mockUser, mockResponse, true)

			const redirectSpy = mockResponse.redirect as Mock
			expect(redirectSpy.mock.calls[0]?.[0]).toBe("http://localhost:3000")
		})

		it("should not redirect when redirect flag is false", async () => {
			;(bcryptjs.hash as Mock).mockResolvedValue("hashedRefreshToken")
			mockUsersService.updateUser.mockResolvedValue(mockUser)

			await service.login(mockUser, mockResponse, false)

			const mockRedirect = mockResponse.redirect as Mock
			expect(mockRedirect).not.toHaveBeenCalled()
		})
	})

	describe("verifyUser", () => {
		it("should return user when credentials are valid", async () => {
			mockUsersService.getUser.mockResolvedValue(mockUser)
			;(bcryptjs.compare as Mock).mockResolvedValue(true)

			const result = await service.verifyUser("test@example.com", "password")

			expect(result).toEqual(mockUser)
			const getUserSpy = usersService.getUser as Mock
			expect(getUserSpy.mock.calls[0]?.[0]).toEqual({
				email: "test@example.com",
			})
		})

		it("should throw UnauthorizedException when password is invalid", async () => {
			mockUsersService.getUser.mockResolvedValue(mockUser)
			;(bcryptjs.compare as Mock).mockResolvedValue(false)

			await expect(service.verifyUser("test@example.com", "wrongpassword")).rejects.toThrow(UnauthorizedException)
		})

		it("should throw UnauthorizedException when user is not found", async () => {
			mockUsersService.getUser.mockRejectedValue(new Error("Not found"))

			await expect(service.verifyUser("test@example.com", "password")).rejects.toThrow(UnauthorizedException)
		})
	})

	describe("veryifyUserRefreshToken", () => {
		it("should return user when refresh token is valid", async () => {
			const userWithRefreshToken = {
				...mockUser,
				refreshToken: "hashed-refresh-token",
			}
			mockUsersService.getUser.mockResolvedValue(userWithRefreshToken)
			;(bcryptjs.compare as Mock).mockResolvedValue(true)

			const result = await service.veryifyUserRefreshToken("refresh-token", mockUser._id.toHexString())

			expect(result).toEqual(userWithRefreshToken)
			const getUserSpy = usersService.getUser as Mock
			const callArg = getUserSpy.mock.calls[0]?.[0] as { _id: Types.ObjectId }
			expect(callArg._id).toBeInstanceOf(Types.ObjectId)
		})

		it("should throw UnauthorizedException when refresh token is invalid", async () => {
			mockUsersService.getUser.mockResolvedValue(mockUser)
			;(bcryptjs.compare as Mock).mockResolvedValue(false)

			await expect(service.veryifyUserRefreshToken("invalid-token", mockUser._id.toHexString())).rejects.toThrow(UnauthorizedException)
		})

		it("should throw UnauthorizedException when user has no refresh token", async () => {
			mockUsersService.getUser.mockResolvedValue({
				...mockUser,
				refreshToken: null,
			})

			await expect(service.veryifyUserRefreshToken("refresh-token", mockUser._id.toHexString())).rejects.toThrow(UnauthorizedException)
		})
	})
})
