import { Test, TestingModule } from "@nestjs/testing"
import { Response } from "express"
import { Types } from "mongoose"
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest"
import { User } from "../users/schema/user.schema"
import { AuthController } from "./auth.controller"
import { AuthService } from "./auth.service"

describe("AuthController", () => {
	let controller: AuthController
	let authService: AuthService

	const mockAuthService = {
		login: vi.fn(),
	}

	const mockUser: User = {
		_id: new Types.ObjectId(),
		name: "Test User",
		email: "test@example.com",
		password: "hashedPassword",
	}

	const mockResponse = {
		cookie: vi.fn(),
		redirect: vi.fn(),
	} as unknown as Response

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [AuthController],
			providers: [
				{
					provide: AuthService,
					useValue: mockAuthService,
				},
			],
		}).compile()

		controller = module.get<AuthController>(AuthController)
		authService = module.get<AuthService>(AuthService)
		vi.clearAllMocks()
	})

	it("should be defined", () => {
		expect(controller).toBeDefined()
	})

	describe("login", () => {
		it("should call authService.login with correct parameters", async () => {
			mockAuthService.login.mockResolvedValue({
				accessToken: "access-token",
				refreshToken: "refresh-token",
			})

			await controller.login(mockUser, mockResponse)

			const loginSpy = authService.login as Mock
			expect(loginSpy).toHaveBeenCalledWith(mockUser, mockResponse)
			expect(loginSpy.mock.calls.length).toBe(1)
		})

		it("should handle login for valid user", async () => {
			mockAuthService.login.mockResolvedValue({
				accessToken: "access-token",
				refreshToken: "refresh-token",
			})

			const result = await controller.login(mockUser, mockResponse)

			expect(result).toEqual({
				user: {
					_id: mockUser._id.toHexString(),
					name: mockUser.name,
					email: mockUser.email,
				},
				access_token: "access-token",
			})
		})
	})

	describe("refreshToken", () => {
		it("should call authService.login with correct parameters", async () => {
			await controller.refreshToken(mockUser, mockResponse)

			const loginSpy = authService.login as Mock
			expect(loginSpy).toHaveBeenCalledWith(mockUser, mockResponse)
			expect(loginSpy.mock.calls.length).toBe(1)
		})

		it("should refresh tokens for valid user", async () => {
			mockAuthService.login.mockResolvedValue(undefined)

			await expect(controller.refreshToken(mockUser, mockResponse)).resolves.toBeUndefined()
		})
	})

	describe("getSession", () => {
		it("should return user object", () => {
			const result = controller.getSession(mockUser)

			expect(result).toEqual({
				user: {
					_id: mockUser._id.toHexString(),
					name: mockUser.name,
					email: mockUser.email,
				},
			})
		})

		it("should return correct user data structure", () => {
			const result = controller.getSession(mockUser)

			expect(result.user).toHaveProperty("_id")
			expect(result.user).toHaveProperty("name")
			expect(result.user).toHaveProperty("email")
			expect(result.user).not.toHaveProperty("password")
		})
	})
})
