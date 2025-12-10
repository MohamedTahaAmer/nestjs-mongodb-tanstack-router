import { WinstonModuleOptions } from "nest-winston"
import * as winston from "winston"

const { combine, timestamp, printf, colorize, errors } = winston.format

// Custom log format
const logFormat = printf(({ level, message, timestamp, stack, context }) => {
	const contextStr = context && typeof context === "string" ? `[${context}]` : context ? `[${JSON.stringify(context)}]` : ""
	const stackMsg = stack && typeof stack === "string" ? stack : message && typeof message === "string" ? message : JSON.stringify(message)
	return `${String(timestamp)} ${level}: ${contextStr} ${stackMsg}`
})

// Winston configuration
export const winstonConfig: WinstonModuleOptions = {
	transports: [
		// Console transport with colors for development
		new winston.transports.Console({
			format: combine(colorize({ all: true }), timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), errors({ stack: true }), logFormat),
		}),
		// File transport for errors
		new winston.transports.File({
			filename: "logs/error.log",
			level: "error",
			format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), errors({ stack: true }), winston.format.json()),
		}),
		// File transport for all logs
		new winston.transports.File({
			filename: "logs/combined.log",
			format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), errors({ stack: true }), winston.format.json()),
		}),
	],
	// Set default log level based on environment
	level: process.env.NODE_ENV === "production" ? "info" : "debug",
	// Exit on error
	exitOnError: false,
}
