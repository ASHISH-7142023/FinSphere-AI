import { expect, test } from "@playwright/test";

test("renders landing page, demo page, and navigates to login", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  await expect(page.getByText("FinSphere AI").first()).toBeVisible();
  const loginBtn = page.getByRole("button", { name: "Log In" });
  await expect(loginBtn).toBeVisible();

  await page.getByRole("button", { name: "Watch Demo" }).click();
  await expect(page).toHaveURL(/\/watch-demo/);
  await expect(page.getByText("FinSphere AI: The Demo")).toBeVisible();

  await page.getByRole("button", { name: "Back to Home" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "Welcome Back" })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("logs in demo user and tests core workspace modules end-to-end", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/login");
  await page.getByLabel("Email Address").fill("demo@finsphere.ai");
  await page.getByLabel("Password").fill("Demo@12345");
  await page.getByRole("button", { name: /Log In/i }).click();

  await expect(page.getByRole("heading", { name: "Financial Overview" })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("Aggregated Balance")).toBeVisible();

  // Test Notifications & Wallet top bar buttons
  await page.getByTitle("Notifications").click();
  await expect(page.getByText("Notifications", { exact: true })).toBeVisible();

  // Test AI Advisor Chat
  await page.getByRole("button", { name: "AI Advisor Chat" }).first().click();
  await expect(page.getByRole("heading", { name: "FinSphere AI Strategist" })).toBeVisible();
  await page.getByRole("button", { name: "Analyze my portfolio risk" }).click();
  await expect(page.getByText("Approve & Execute Optimization").first()).toBeVisible({ timeout: 10000 });

  // Test Utilities Hub
  await page.getByRole("button", { name: "Utilities Hub" }).first().click();
  await expect(page.getByRole("heading", { name: "Payments & Utilities Hub" })).toBeVisible();

  // Test Credit Card Bills
  await page.getByRole("button", { name: "Credit Card Bills" }).first().click();
  await expect(page.getByRole("heading", { name: "Credit Card Bill Center" })).toBeVisible();

  // Test Expenses & Personal Ledger
  await page.getByRole("button", { name: "Expenses" }).first().click();
  await expect(page.getByRole("heading", { name: "Expense Analysis" })).toBeVisible();
  await page.getByRole("button", { name: "Personal Expense Ledger" }).click();
  await expect(page.getByText("Track your wealth flow.")).toBeVisible();

  // Test Budget Planner
  await page.getByRole("button", { name: "Budget Planner" }).first().click();
  await expect(page.getByRole("heading", { name: "Budget Planner" })).toBeVisible();

  // Test Goals
  await page.getByRole("button", { name: "Goals" }).first().click();
  await expect(page.getByRole("heading", { name: "Savings Goals" })).toBeVisible();

  // Test Investments & New Asset modal
  await page.getByRole("button", { name: "Investments" }).first().click();
  await expect(page.getByRole("heading", { name: "Investments" })).toBeVisible();
  await page.getByRole("button", { name: /New SIP \/ Asset/i }).click();
  await expect(page.getByRole("heading", { name: "Add Investment" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();

  // Test Mutual Funds & SIP Setup
  await page.getByRole("button", { name: "Mutual Funds" }).first().click();
  await expect(page.getByRole("heading", { name: "Mutual Fund Portfolio" })).toBeVisible();

  await page.getByRole("button", { name: "SIP Setup" }).first().click();
  await expect(page.getByRole("heading", { name: "AI wealth portfolio Builder" })).toBeVisible();

  // Test Credit Engine & Simulator
  await page.getByRole("button", { name: "Credit Engine" }).first().click();
  await expect(page.getByRole("heading", { name: "Wealth & Credit Engine" })).toBeVisible();

  await page.getByRole("button", { name: "Credit Simulator" }).first().click();
  await expect(page.getByRole("heading", { name: "Credit Score Simulator" })).toBeVisible();

  // Test Insurance Hub, Merchant Khata, Rewards, Reports, Settings
  await page.getByRole("button", { name: "Insurance Hub" }).first().click();
  await expect(page.getByRole("heading", { name: /Coverage & Insurance Hub/i })).toBeVisible();

  await page.getByRole("button", { name: "Merchant Khata" }).first().click();
  await expect(page.getByRole("heading", { name: "Merchant Khata Ledger" })).toBeVisible();

  await page.getByRole("button", { name: "Rewards & Offers" }).first().click();
  await expect(page.getByRole("heading", { name: /Rewards & Offers Hub/i })).toBeVisible();

  await page.getByRole("button", { name: "Reports" }).first().click();
  await expect(page.getByRole("heading", { name: "Investment Report" })).toBeVisible();

  await page.getByRole("button", { name: "Settings" }).first().click();
  await expect(page.getByText("Profile & Account")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
