import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { hash } from "bcryptjs"
import { Model } from "mongoose"
import { CreateUserRequest } from "./dto/create-user.request"
import { User } from "./schema/user.schema"

@Injectable()
export class UsersService {
	constructor(@InjectModel(User.name) private readonly userModel: Model<User>) {}

	async create(data: CreateUserRequest) {
		await new this.userModel({
			...data,
			password: await hash(data.password, 10),
		}).save()
	}

	async getUser(query: Partial<User>): Promise<User> {
		const user = await this.userModel.findOne(query)
		if (!user) {
			throw new NotFoundException("User not found")
		}
		return user
	}

	async updateUser(query: Partial<User>, data: any): Promise<User | null> {
		return this.userModel.findOneAndUpdate(query, data)
	}

	async getOrCreateUser(data: CreateUserRequest) {
		const user = await this.userModel.findOne({ email: data.email })
		if (user) {
			return user
		}
		return this.create(data)
	}
}
