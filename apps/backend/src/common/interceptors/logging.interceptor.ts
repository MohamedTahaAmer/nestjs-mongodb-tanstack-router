import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from "@nestjs/common"
import { Request, Response } from "express"
import { Observable } from "rxjs"
import { tap } from "rxjs/operators"

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
	private readonly logger = new Logger(LoggingInterceptor.name)

	intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
		const request = context.switchToHttp().getRequest<Request>()
		const { method, url } = request
		const body: unknown = (request as Request & { body?: unknown }).body
		const userAgent = request.get("user-agent") || ""
		const ip = request.ip

		const now = Date.now()

		this.logger.log(`Incoming Request: ${method} ${url} - User-Agent: ${userAgent} - IP: ${ip}`)

		if (body && typeof body === "object" && Object.keys(body).length > 0) {
			const sanitizedBody = { ...body } as Record<string, unknown>
			if ("password" in sanitizedBody) {
				sanitizedBody.password = "***REDACTED***"
			}
			this.logger.debug(`Request Body: ${JSON.stringify(sanitizedBody)}`)
		}

		return next.handle().pipe(
			tap({
				next: () => {
					const response = context.switchToHttp().getResponse<Response>()
					const { statusCode } = response
					const duration = Date.now() - now

					this.logger.log(`Outgoing Response: ${method} ${url} ${statusCode} - ${duration}ms`)
				},
				error: (error: Error) => {
					const duration = Date.now() - now
					const errorStack = error instanceof Error && error.stack ? error.stack : String(error)
					this.logger.error(`Request Failed: ${method} ${url} - ${duration}ms`, errorStack)
				},
			}),
		)
	}
}
