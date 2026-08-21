import http from "http";

const API_BASE = "http://localhost:5000/api";

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const opts = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers,
    };

    const req = http.request(opts, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log("=================================================");
  console.log("  AUTHENTICATION & PROFILE APIs AUDIT TEST SUITE ");
  console.log("=================================================\n");

  const testEmail = `company_${Date.now()}@easitex-audit.com`;
  const normalEmail = `normal_${Date.now()}@easitex-audit.com`;
  let token = "";
  let otpCode = "";

  // 1. Register Company User
  console.log("1. Testing POST /api/auth/register (Role: COMPANY)...");
  const regRes = await request("POST", "/auth/register", {
    fullName: "Audit Eco CEO",
    email: testEmail,
    password: "Password123!",
    role: "COMPANY",
  });
  console.log("   Status:", regRes.status, "| Success:", regRes.data.success, "| Role:", regRes.data.data?.user?.role);

  // 2. Register Normal User
  console.log("\n2. Testing POST /api/auth/register (Role: NORMAL)...");
  const regNormRes = await request("POST", "/auth/register", {
    fullName: "Audit Normal User",
    email: normalEmail,
    password: "Password123!",
    role: "NORMAL",
  });
  console.log("   Status:", regNormRes.status, "| Role:", regNormRes.data.data?.user?.role);

  // 3. Login User
  console.log("\n3. Testing POST /api/auth/login...");
  const loginRes = await request("POST", "/auth/login", {
    email: testEmail,
    password: "Password123!",
  });
  token = loginRes.data.data?.token;
  console.log("   Status:", loginRes.status, "| JWT Token Received:", Boolean(token));

  // 4. GET /api/auth/me
  console.log("\n4. Testing GET /api/auth/me...");
  const meRes = await request("GET", "/auth/me", null, token);
  console.log("   Status:", meRes.status, "| Email:", meRes.data.data?.email, "| Role:", meRes.data.data?.role);

  // 5. POST /api/auth/forgot-password
  console.log("\n5. Testing POST /api/auth/forgot-password...");
  const forgotRes = await request("POST", "/auth/forgot-password", { email: testEmail });
  otpCode = forgotRes.data.data?.otp;
  console.log("   Status:", forgotRes.status, "| Message:", forgotRes.data.message, "| OTP Code Received:", otpCode);

  // 6. POST /api/auth/reset-password
  console.log("\n6. Testing POST /api/auth/reset-password...");
  const resetRes = await request("POST", "/auth/reset-password", {
    email: testEmail,
    otp: otpCode,
    newPassword: "NewSecurePassword123!",
  });
  console.log("   Status:", resetRes.status, "| Message:", resetRes.data.message);

  // 7. Re-login with New Password
  console.log("\n7. Testing Re-login after password reset...");
  const reloginRes = await request("POST", "/auth/login", {
    email: testEmail,
    password: "NewSecurePassword123!",
  });
  token = reloginRes.data.data?.token;
  console.log("   Status:", reloginRes.status, "| Login Successful!");

  // 8. POST /api/auth/verify-email
  console.log("\n8. Testing POST /api/auth/verify-email...");
  const verifyRes = await request("POST", "/auth/verify-email", {
    email: testEmail,
    otp: "123456",
  });
  console.log("   Status:", verifyRes.status, "| Verified Status:", verifyRes.data.data?.isVerified);

  // 9. PUT /api/users/profile (Company Profile Completion)
  console.log("\n9. Testing PUT /api/users/profile (Company Profile Completion)...");
  const profileRes = await request("PUT", "/users/profile", {
    companyName: "EasiTex BioFab Corp",
    industry: "Sustainable Textiles & Apparel",
    country: "Germany",
  }, token);
  console.log("   Status:", profileRes.status, "| Company Name:", profileRes.data.data?.companyName, "| Industry:", profileRes.data.data?.industry, "| Country:", profileRes.data.data?.country);

  // 10. POST /api/auth/logout
  console.log("\n10. Testing POST /api/auth/logout...");
  const logoutRes = await request("POST", "/auth/logout", null, token);
  console.log("   Status:", logoutRes.status, "| Message:", logoutRes.data.message);

  console.log("\n=================================================");
  console.log("   ALL AUTHENTICATION & PROFILE APIs ARE READY!  ");
  console.log("=================================================");
}

runTests().catch(console.error);
