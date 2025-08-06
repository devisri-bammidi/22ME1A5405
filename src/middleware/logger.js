// src/middleware/logger.js

export async function Log(stack, level, pkg, message) {
  const validStacks = ['backend', 'frontend'];
  const validLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
  const backendPackages = ['cache', 'controller', 'cron_job', 'db', 'domain', 'handler', 'repository', 'route', 'service'];
  const frontendPackages = ['api', 'component', 'hook', 'page', 'state', 'style'];
  const sharedPackages = ['auth', 'config', 'middleware', 'utils'];

  // Optional: Validation of inputs for correctness
  if (!validStacks.includes(stack)) {
    console.error(`Invalid stack: ${stack}`);
    return;
  }
  if (!validLevels.includes(level)) {
    console.error(`Invalid level: ${level}`);
    return;
  }
  const allPackages = [...backendPackages, ...frontendPackages, ...sharedPackages];
  if (!allPackages.includes(pkg)) {
    console.error(`Invalid package: ${pkg}`);
    return;
  }

  const logBody = {
    stack,
    level,
    package: pkg,
    message
  };

  try {
    const response = await fetch("http://20.244.50.144/evaluation-service/logs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Add Authorization header here if your test requires (e.g. "Authorization": "Bearer <token>")
      },
      body: JSON.stringify(logBody),
    });

    if (response.ok) {
      const data = await response.json();
      console.info("Log sent successfully:", data);
      return data;
    } else {
      console.error("Failed to send log:", response.status, response.statusText);
    }
  } catch (error) {
    console.error("Logging error:", error);
  }
}
