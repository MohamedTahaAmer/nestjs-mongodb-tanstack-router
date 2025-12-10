import { INestApplication } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"
import type { Server } from "http"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { AppModule } from "./../src/app.module"

describe("AppController (e2e)", () => {
	let app: INestApplication

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile()

		app = moduleFixture.createNestApplication()
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	describe("Authentication", () => {
		const testUser = {
			name: "Test User",
			email: `test-${Date.now()}@example.com`,
			password: "Password123!",
		}

		let accessToken: string
		let refreshCookie: string

		it("/users (POST) - should create a new user", () => {
			return request(app.getHttpServer() as Server)
				.post("/users")
				.send(testUser)
				.expect(201)
				.expect((res) => {
					expect(res.body).toHaveProperty("message", "User created successfully")
				})
		})

		it("/auth/login (POST) - should login successfully", () => {
			return request(app.getHttpServer() as Server)
				.post("/auth/login")
				.send({
					email: testUser.email,
					password: testUser.password,
				})
				.expect(200)
				.expect((res) => {
					expect(res.body).toHaveProperty("access_token")
					expect(res.body).toHaveProperty("user")
					// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
					expect(res.body.user).toHaveProperty("email", testUser.email)
					// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
					expect(res.body.user).toHaveProperty("name", testUser.name)
					// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
					accessToken = res.body.access_token
					const cookies = res.headers["set-cookie"]
					if (Array.isArray(cookies)) {
						// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
						const refreshTokenCookie = cookies.find((cookie: string) => cookie.startsWith("Refresh="))
						if (refreshTokenCookie && typeof refreshTokenCookie === "string") {
							refreshCookie = refreshTokenCookie.split(";")[0]
						}
					}
				})
		})

		it("/auth/login (POST) - should fail with invalid credentials", () => {
			return request(app.getHttpServer() as Server)
				.post("/auth/login")
				.send({
					email: testUser.email,
					password: "wrongpassword",
				})
				.expect(401)
		})

		it("/users (GET) - should get all users when authenticated", () => {
			return request(app.getHttpServer() as Server)
				.get("/users")
				.set("Cookie", [`Authentication=${accessToken}`])
				.expect(200)
				.expect((res) => {
					expect(Array.isArray(res.body)).toBe(true)
					// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
					expect(res.body.length).toBeGreaterThan(0)
				})
		})

		it("/users (GET) - should fail without authentication", () => {
			return request(app.getHttpServer() as Server)
				.get("/users")
				.expect(401)
		})

		it("/auth/refresh (POST) - should refresh access token", () => {
			return request(app.getHttpServer() as Server)
				.post("/auth/refresh")
				.set("Cookie", [refreshCookie])
				.expect(200)
				.expect((res) => {
					expect(res.body).toHaveProperty("access_token")
				})
		})

		it("/auth/logout (POST) - should logout successfully", () => {
			return request(app.getHttpServer() as Server)
				.post("/auth/logout")
				.set("Cookie", [`Authentication=${accessToken}`])
				.expect(200)
				.expect((res) => {
					expect(res.body).toHaveProperty("message", "Logged out successfully")
				})
		})
	})
})
