import { Body, Controller, Post } from "@nestjs/common"
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"
import { CreateUserRequest } from "./dto/create-user.request"
import { UsersService } from "./users.service"

@ApiTags("users")
@Controller("users")
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post()
	@ApiOperation({ summary: "Create a new user" })
	@ApiBody({ type: CreateUserRequest })
	@ApiResponse({
		status: 201,
		description: "User has been successfully created.",
	})
	@ApiResponse({ status: 400, description: "Invalid input data" })
	@ApiResponse({ status: 409, description: "User with this email already exists" })
	async createUser(@Body() request: CreateUserRequest) {
		await this.usersService.create(request)
		return { message: "User created successfully" }
	}
}
