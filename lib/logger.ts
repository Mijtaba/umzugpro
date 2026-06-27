export function logError(context: string, error: unknown, metadata?: Record<string, unknown>) {
  console.error(JSON.stringify({
    level: "error", context, message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined, metadata, timestamp: new Date().toISOString()
  }));
}
