export const MESSAGE_MAX_LENGTH = 500;

export const PLACEHOLDERS = [
    "monitor.name",
    "monitor.url",
    "status",
    "statusCode",
    "error",
    "responseTimeMs",
    "checkedAt",
    "failures"
] as const;

const KNOWN = new Set<string>(PLACEHOLDERS);
const PLACEHOLDER_RE = /\{\{([\w.]+)\}\}/g;

export const DEFAULT_DOWN_TEMPLATE = `🔴 {{monitor.name}} is {{status}}\n{{monitor.url}}\nReason: {{error}}\nStatus code: {{statusCode}}\nFailed checks in a row: {{failures}}`;
export const DEFAULT_UP_TEMPLATE = `🟢 {{monitor.name}} is {{status}}\n{{monitor.url}}\nResponse time: {{responseTimeMs}}ms`;

export const toToken = (name: string) => `{{${name}}}`;

export function normalizeMessage(raw: string): string | null {
    const text = raw.trim();
    return text === "" ? null : text;
}

export function getTemplateWarnings(message: string): string[] {
    const text = message.trim();
    if (!text) return [];

    const unknown = new Set<string>();
    for (const match of text.matchAll(PLACEHOLDER_RE)) {
        if (!KNOWN.has(match[1])) unknown.add(match[1]);
    }

    const warnings = [...unknown].map((name) => `Unknown placeholder ${toToken(name)}`);
    if (!text.includes(toToken("status"))) {
        warnings.push("Template has no {{status}}: UP and DOWN alerts will look identical");
    }

    return warnings;
}

export function renderTemplate(template: string, values: Record<string, string>): string {
    return template.replace(PLACEHOLDER_RE, (whole, key: string) =>
        Object.hasOwn(values, key) ? values[key] : whole
    );
}

export function buildSampleValues(
    monitor: { name: string; url: string },
    status: "DOWN" | "UP"
): Record<string, string> {
    const isDown = status === "DOWN";

    return {
        "monitor.name": monitor.name,
        "monitor.url": monitor.url,
        status,
        statusCode: isDown ? "503" : "200",
        error: isDown ? "HTTP Status 503" : "n/a",
        responseTimeMs: isDown ? "5000" : "245",
        checkedAt: new Date().toISOString(),
        failures: isDown ? "3" : "0"
    };
}
