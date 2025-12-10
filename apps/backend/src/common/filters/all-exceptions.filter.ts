import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common"
import { Request, Response } from "express"

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
	private readonly logger = new Logger(AllExceptionsFilter.name)

	catch(exception: unknown, host: ArgumentsHost) {
		const ctx = host.switchToHttp()
		const response = ctx.getResponse<Response>()
		const request = ctx.getRequest<Request>()

		let status = HttpStatus.INTERNAL_SERVER_ERROR
		let message: string | object = "Internal server error"

		if (exception instanceof HttpException) {
			status = exception.getStatus()
			const exceptionResponse = exception.getResponse()
			message = typeof exceptionResponse === "string" ? exceptionResponse : exceptionResponse
		} else if (exception instanceof Error) {
			message = exception.message
		}

		const errorResponse = {
			statusCode: status,
			timestamp: new Date().toISOString(),
			path: request.url,
			method: request.method,
			message,
		}

		// Only log errors that are not 401 Unauthorized (too verbose)
		if (status !== HttpStatus.UNAUTHORIZED) {
			const errorLog = {
				method: request.method,
				path: request.url,
				statusCode: status,
				message: typeof message === "string" ? message : JSON.stringify(message),
				userAgent: request.get("user-agent"),
			}

			const internalServerError = 500
			// eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
			if (status >= internalServerError) {
				// Log full stack trace for server errors
				this.logger.error(`Server Error: ${JSON.stringify(errorLog)}`, exception instanceof Error ? exception.stack : "")
			} else {
				// Log only essential info for client errors
				this.logger.warn(`Client Error: ${JSON.stringify(errorLog)}`)
			}
		}

		response.status(status).json(errorResponse)
	}
}
