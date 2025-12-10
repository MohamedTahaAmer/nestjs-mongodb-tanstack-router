/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { PassportStrategy } from "@nestjs/passport"
import { Request } from "express"
import { Types } from "mongoose"
import { ExtractJwt, Strategy } from "passport-jwt"
import { User } from "../../users/schema/user.schema"
import { UsersService } from "../../users/users.service"
import { TokenPayload } from "../token-payload.interface"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		configService: ConfigService,
		private readonly usersService: UsersService,
	) {
		super({
			jwtFromRequest: ExtractJwt.fromExtractors([(request: Request) => request.cookies?.Authentication]),
			secretOrKey: configService.getOrThrow("JWT_ACCESS_TOKEN_SECRET"),
		})
	}

	async validate(payload: TokenPayload): Promise<User> {
		const user = await this.usersService.getUser({
			_id: new Types.ObjectId(payload.userId),
		})

		return user
	}
}
