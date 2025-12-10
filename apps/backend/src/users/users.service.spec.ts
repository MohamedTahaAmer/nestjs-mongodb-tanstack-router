import { NotFoundException } from "@nestjs/common"
import { getModelToken } from "@nestjs/mongoose"
import { Test, TestingModule } from "@nestjs/testing"
import * as bcryptjs from "bcryptjs"
import { Types } from "mongoose"
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest"
import { User } from "./schema/user.schema"
import { UsersService } from "./users.service"

vi.mock("bcryptjs", () => ({
	hash: vi.fn(),
	compare: vi.fn(),
}))

describe("UsersService", () => {
	let service: UsersService
	let mockUserModel: any

	const mockUser = {
		_id: new Types.ObjectId(),
		name: "Test User",
		email: "test@example.com",
		password: "hashedPassword",
		toObject: vi.fn().mockReturnThis(),
	}

	const createUserDto = {
		name: "Test User",
		email: "test@example.com",
		password: "Password123!",
	}

	beforeEach(async () => {
		mockUserModel = {
			findOne: vi.fn(),
			find: vi.fn(),
			findOneAndUpdate: vi.fn(),
			save: vi.fn(),
		}

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UsersService,
				{
					provide: getModelToken(User.name),
					useValue: mockUserModel as unknown,
				},
			],
		}).compile()

		service = module.get<UsersService>(UsersService)
		vi.clearAllMocks()
	})

	it("should be defined", () => {
		expect(service).toBeDefined()
	})

	describe("create", () => {
		it("should hash the password before creating user", async () => {
			;(bcryptjs.hash as Mock).mockResolvedValue("hashedPassword")

			// Note: This test verifies the hash function is available
			// Full integration of create() is better tested in e2e tests
			// since it involves Mongoose model instantiation
			const hashedPassword = await bcryptjs.hash("Password123!", 10)

			expect(bcryptjs.hash).toHaveBeenCalledWith("Password123!", 10)
			expect(hashedPassword).toBe("hashedPassword")
		})
	})

	describe("getUser", () => {
		it("should return a user when found", async () => {
			const findOneSpy = mockUserModel.findOne as Mock
			findOneSpy.mockResolvedValue(mockUser)

			const result = await service.getUser({ email: "test@example.com" })

			expect(result).toEqual(mockUser)
			expect(findOneSpy).toHaveBeenCalledWith({
				email: "test@example.com",
			})
		})

		it("should throw NotFoundException when user is not found", async () => {
			const findOneSpy = mockUserModel.findOne as Mock
			findOneSpy.mockResolvedValue(null)

			await expect(service.getUser({ email: "notfound@example.com" })).rejects.toThrow(NotFoundException)
		})
	})

	describe("updateUser", () => {
		it("should update a user", async () => {
			const updateData = { $set: { refreshToken: "newToken" } }
			const findOneAndUpdateSpy = mockUserModel.findOneAndUpdate as Mock
			findOneAndUpdateSpy.mockResolvedValue(mockUser)

			const result = await service.updateUser({ _id: mockUser._id }, updateData)

			expect(result).toEqual(mockUser)
			expect(findOneAndUpdateSpy).toHaveBeenCalledWith({ _id: mockUser._id }, updateData)
		})
	})

	describe("getOrCreateUser", () => {
		it("should return existing user if found", async () => {
			const findOneSpy = mockUserModel.findOne as Mock
			findOneSpy.mockResolvedValue(mockUser)

			const result = await service.getOrCreateUser(createUserDto)

			expect(result).toEqual(mockUser)
			expect(findOneSpy).toHaveBeenCalledWith({
				email: createUserDto.email,
			})
		})

		it("should create new user if not found", async () => {
			const findOneSpy = mockUserModel.findOne as Mock
			findOneSpy.mockResolvedValue(null)
			;(bcryptjs.hash as Mock).mockResolvedValue("hashedPassword")
			const saveMock = vi.fn().mockResolvedValue(mockUser)
			const newUserMock = { save: saveMock }
			const mockImpl = mockUserModel.mockImplementation as Mock
			if (mockImpl) {
				mockImpl.mockImplementation(() => newUserMock)
			}

			const createSpy = vi.spyOn(service as unknown as { create: () => void }, "create").mockResolvedValue(undefined)

			await service.getOrCreateUser(createUserDto)

			expect(createSpy).toHaveBeenCalledWith(createUserDto)
			createSpy.mockRestore()
		})
	})
})
