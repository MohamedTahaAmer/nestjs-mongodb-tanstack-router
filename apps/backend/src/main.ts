import { ValidationPipe } from "@nestjs/common"
import { NestFactory } from "@nestjs/core"
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger"
import cookieParser from "cookie-parser"
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston"
import { AppModule } from "./app.module"
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter"
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor"

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	// Use Winston logger
	app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER))

	// Enable CORS
	app.enableCors({
		origin: process.env.FRONTEND_URL || "http://localhost:3001",
		credentials: true,
	})

	// Use cookie parser
	app.use(cookieParser())

	// Enable validation with detailed error messages
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
			transformOptions: {
				enableImplicitConversion: true,
			},
		}),
	)

	// Global exception filter for error handling
	app.useGlobalFilters(new AllExceptionsFilter())

	// Global logging interceptor
	app.useGlobalInterceptors(new LoggingInterceptor())

	// Swagger configuration
	const config = new DocumentBuilder()
		.setTitle("Authentication API")
		.setDescription("API documentation for authentication and user management")
		.setVersion("1.0")
		.addCookieAuth("Authentication", {
			type: "apiKey",
			in: "cookie",
			name: "Authentication",
		})
		.addCookieAuth("Refresh", {
			type: "apiKey",
			in: "cookie",
			name: "Refresh",
		})
		.build()
	const document = SwaggerModule.createDocument(app, config)
	SwaggerModule.setup("api", app, document)

	const port = process.env.PORT ?? 3000
	await app.listen(port)

	interface WinstonLogger {
		log(message: string): void
	}
	const logger = app.get<WinstonLogger>(WINSTON_MODULE_NEST_PROVIDER)
	logger.log(`🚀 Application is running on: http://localhost:${port}`)
	logger.log(`📚 API Documentation: http://localhost:${port}/api`)
}
void bootstrap()
