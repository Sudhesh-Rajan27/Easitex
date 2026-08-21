async function run() {
  console.log("Testing POST http://localhost:5000/api/auth/login...");
  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@easitex.com",
      password: "Admin@12345",
    }),
  });

  const data = await res.json();
  console.log("Response status:", res.status);
  console.log("Response data:", data);
}

run().catch(console.error);
