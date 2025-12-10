import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsString, Matches, MinLength } from "class-validator"

export class CreateUserRequest {
	@ApiProperty({
		description: "User full name",
		example: "John Doe",
		minLength: 3,
	})
	@IsString()
	@MinLength(3, { message: "Name must be at least 3 characters" })
	name: string

	@ApiProperty({
		description: "User email address",
		example: "john@example.com",
	})
	@IsEmail({}, { message: "Invalid email address" })
	email: string

	@ApiProperty({
		description: "User password (min 8 chars, must contain letter, number, and special character)",
		example: "Password123!",
		minLength: 8,
	})
	@IsString()
	@MinLength(8, { message: "Password must be at least 8 characters" })
	@Matches(/[a-zA-Z]/, {
		message: "Password must contain at least one letter",
	})
	@Matches(/[0-9]/, { message: "Password must contain at least one number" })
	@Matches(/[^a-zA-Z0-9]/, {
		message: "Password must contain at least one special character",
	})
	password: string
}
