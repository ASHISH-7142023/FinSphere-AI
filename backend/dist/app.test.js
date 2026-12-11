import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { InMemoryStore } from "./store-inmemory.js";
async function login() {
    const store = new InMemoryStore();
    const app = createApp(store);
    const response = await request(app).post("/api/auth/login").send({ email: "demo@finsphere.ai", password: "Demo@12345" });
    return { app, token: response.body.token };
}
describe("auth", () => {
    it("logs in demo user", async () => {
        const { app } = await login();
        const response = await request(app).post("/api/auth/login").send({ email: "demo@finsphere.ai", password: "Demo@12345" });
        expect(response.status).toBe(200);
        expect(response.body.token).toBeTruthy();
    });
    it("rejects protected routes without token", async () => {
        const store = new InMemoryStore();
        const app = createApp(store);
        const response = await request(app).get("/api/dashboard/summary");
        expect(response.status).toBe(401);
    });
});
describe("finance modules", () => {
    it("creates and lists an expense", async () => {
        const { app, token } = await login();
        const created = await request(app)
            .post("/api/expenses")
            .set("Authorization", `Bearer ${token}`)
            .send({ amount: 999, category: "Food", description: "Coffee subscription", date: "2026-06-24" });
        expect(created.status).toBe(201);
        const listed = await request(app).get("/api/expenses").set("Authorization", `Bearer ${token}`);
        expect(listed.body.expenses.some((expense) => expense.description === "Coffee subscription")).toBe(true);
    });
    it("returns dashboard summary", async () => {
        const { app, token } = await login();
        const response = await request(app).get("/api/dashboard/summary").set("Authorization", `Bearer ${token}`);
        expect(response.status).toBe(200);
        expect(response.body.financialHealthScore).toBeGreaterThan(0);
    });
    it("rejects advisor chat route without token", async () => {
        const store = new InMemoryStore();
        const app = createApp(store);
        const response = await request(app).post("/api/advisor/chat").send({ messages: [{ sender: "user", text: "hello" }] });
        expect(response.status).toBe(401);
    });
    it("returns advisor response with local rule fallback", async () => {
        const { app, token } = await login();
        const response = await request(app)
            .post("/api/advisor/chat")
            .set("Authorization", `Bearer ${token}`)
            .send({ messages: [{ sender: "user", text: "Analyze my portfolio risk" }] });
        expect(response.status).toBe(200);
        expect(response.body.message).toBeTruthy();
        expect(response.body.message.text).toContain("portfolio");
        expect(response.body.message.action.type).toBe("MUTUAL_FUND_REBALANCE");
    });
    it("supports oauth login for existing demo user and new users", async () => {
        const store = new InMemoryStore();
        const app = createApp(store);
        const existingRes = await request(app).post("/api/auth/oauth").send({ name: "Demo User", email: "demo@finsphere.ai" });
        expect(existingRes.status).toBe(200);
        expect(existingRes.body.token).toBeTruthy();
        const newRes = await request(app).post("/api/auth/oauth").send({ name: "Alex Sterling", email: "alex.sterling@gmail.com" });
        expect(newRes.status).toBe(200);
        expect(newRes.body.user.email).toBe("alex.sterling@gmail.com");
    });
    it("gets and simulates credit profile and upserts budgets", async () => {
        const { app, token } = await login();
        const getRes = await request(app).get("/api/credit-profile").set("Authorization", `Bearer ${token}`);
        expect(getRes.status).toBe(200);
        expect(getRes.body.estimatedScore).toBeGreaterThan(300);
        await request(app).post("/api/budgets").set("Authorization", `Bearer ${token}`).send({ category: "Food", limitAmount: 10000, month: "2026-12" });
        await request(app).post("/api/budgets").set("Authorization", `Bearer ${token}`).send({ category: "Food", limitAmount: 8000, month: "2026-12" });
        const budgetsRes = await request(app).get("/api/budgets").set("Authorization", `Bearer ${token}`);
        expect(budgetsRes.body.budgets.filter((b) => b.category === "Food" && b.month === "2026-12")).toHaveLength(1);
        expect(budgetsRes.body.budgets.find((b) => b.category === "Food" && b.month === "2026-12").limitAmount).toBe(8000);
    });
});
