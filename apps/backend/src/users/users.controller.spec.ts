import { Test, TestingModule } from "@nestjs/testing"
import { beforeEach, describe, expect, it, vi, type Mock } from "vitest"
import { CreateUserRequest } from "./dto/create-user.request"
import { UsersController } from "./users.controller"
import { UsersService } from "./users.service"

describe("UsersController", () => {
	let controller: UsersController
	let usersService: UsersService

	const mockUsersService = {
		create: vi.fn(),
	}

	const createUserDto: CreateUserRequest = {
		name: "Test User",
		email: "test@example.com",
		password: "Password123!",
	}

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [UsersController],
			providers: [
				{
					provide: UsersService,
					useValue: mockUsersService,
				},
			],
		}).compile()

		controller = module.get<UsersController>(UsersController)
		usersService = module.get<UsersService>(UsersService)
		vi.clearAllMocks()
	})

	it("should be defined", () => {
		expect(controller).toBeDefined()
	})

	describe("createUser", () => {
		it("should create a new user", async () => {
			mockUsersService.create.mockResolvedValue(undefined)

			await controller.createUser(createUserDto)

			const createSpy = usersService.create as Mock
			expect(createSpy).toHaveBeenCalledWith(createUserDto)
			expect(createSpy.mock.calls.length).toBe(1)
		})

		it("should call usersService.create with correct parameters", async () => {
			await controller.createUser(createUserDto)

			const createSpy = usersService.create as Mock
			expect(createSpy).toHaveBeenCalledWith({
				name: createUserDto.name,
				email: createUserDto.email,
				password: createUserDto.password,
			})
		})
	})
})
