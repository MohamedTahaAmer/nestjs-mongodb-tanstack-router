import { Injectable, UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { JwtService } from "@nestjs/jwt"
import { compare, hash } from "bcryptjs"
import { Response } from "express"
import { Types } from "mongoose"
import { User } from "../users/schema/user.schema"
import { UsersService } from "../users/users.service"
import { TokenPayload } from "./token-payload.interface"

@Injectable()
export class AuthService {
	constructor(
		private readonly usersService: UsersService,
		private readonly configService: ConfigService,
		private readonly jwtService: JwtService,
	) {}

	async login(user: User, response: Response, redirect = false) {
		const expiresAccessToken = new Date()
		expiresAccessToken.setSeconds(expiresAccessToken.getSeconds() + parseInt(this.configService.getOrThrow<string>("JWT_ACCESS_TOKEN_EXPIRATION")))

		const expiresRefreshToken = new Date()
		expiresRefreshToken.setSeconds(expiresRefreshToken.getSeconds() + parseInt(this.configService.getOrThrow<string>("JWT_REFRESH_TOKEN_EXPIRATION")))

		const tokenPayload: TokenPayload = {
			userId: user._id.toHexString(),
		}
		const accessToken = this.jwtService.sign(tokenPayload, {
			secret: this.configService.getOrThrow("JWT_ACCESS_TOKEN_SECRET"),
			expiresIn: `${this.configService.getOrThrow("JWT_ACCESS_TOKEN_EXPIRATION")}s`,
		})
		const refreshToken = this.jwtService.sign(tokenPayload, {
			secret: this.configService.getOrThrow("JWT_REFRESH_TOKEN_SECRET"),
			expiresIn: `${this.configService.getOrThrow("JWT_REFRESH_TOKEN_EXPIRATION")}s`,
		})

		await this.usersService.updateUser({ _id: user._id }, { $set: { refreshToken: await hash(refreshToken, 10) } })

		response.cookie("Authentication", accessToken, {
			httpOnly: true,
			secure: this.configService.get("NODE_ENV") === "production",
			sameSite: "lax",
			expires: expiresAccessToken,
		})
		response.cookie("Refresh", refreshToken, {
			httpOnly: true,
			secure: this.configService.get("NODE_ENV") === "production",
			sameSite: "lax",
			expires: expiresRefreshToken,
		})

		if (redirect) {
			response.redirect(this.configService.getOrThrow("AUTH_UI_REDIRECT"))
		}

		return { accessToken, refreshToken }
	}

	async verifyUser(email: string, password: string) {
		try {
			const user = await this.usersService.getUser({
				email,
			})
			const authenticated = await compare(password, user.password)
			if (!authenticated) {
				throw new UnauthorizedException()
			}
			return user
		} catch {
			throw new UnauthorizedException("Credentials are not valid.")
		}
	}

	async veryifyUserRefreshToken(refreshToken: string, userId: string): Promise<User> {
		try {
			const user = await this.usersService.getUser({ _id: new Types.ObjectId(userId) })
			if (!user.refreshToken) {
				throw new UnauthorizedException()
			}
			const authenticated = await compare(refreshToken, user.refreshToken)
			if (!authenticated) {
				throw new UnauthorizedException()
			}
			return user
		} catch {
			throw new UnauthorizedException("Refresh token is not valid.")
		}
	}
}
