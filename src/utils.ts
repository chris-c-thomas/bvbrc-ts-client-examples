// Print a section header
export function printHeader(title: string): void {
	console.log(`\n${"=".repeat(60)}`);
	console.log(`  ${title}`);
	console.log(`${"=".repeat(60)}\n`);
}

// Print a subsection header
export function printSubheader(title: string): void {
	console.log(`\n${"-".repeat(40)}`);
	console.log(`  ${title}`);
	console.log("-".repeat(40));
}

// Print a key-value pair
export function printKV(key: string, value: unknown): void {
	const displayValue =
		value === undefined || value === null ? "(not available)" : String(value);
	console.log(`  ${key}: ${displayValue}`);
}

// Print a table of objects
export function printTable(
	items: object[],
	columns: string[],
	maxRows = 10,
): void {
	if (items.length === 0) {
		console.log("  (no items)");
		return;
	}

	// Cast to indexed type for access
	const rows = items as Record<string, unknown>[];

	// Calculate column widths
	const widths: Record<string, number> = {};
	for (const col of columns) {
		widths[col] = String(col).length;
		for (const item of rows.slice(0, maxRows)) {
			const val = String(item[col] ?? "");
			widths[col] = Math.max(widths[col] ?? 0, val.length);
		}
		// Cap at 40 characters
		widths[col] = Math.min(widths[col] ?? 0, 40);
	}

	// Print header
	const header = columns
		.map((col) => String(col).padEnd(widths[col] ?? 0))
		.join(" | ");
	console.log(`  ${header}`);
	console.log(
		`  ${columns.map((col) => "-".repeat(widths[col] ?? 0)).join("-+-")}`,
	);

	// Print rows
	const displayItems = rows.slice(0, maxRows);
	for (const item of displayItems) {
		const row = columns
			.map((col) => {
				const val = String(item[col] ?? "").slice(0, 40);
				return val.padEnd(widths[col] ?? 0);
			})
			.join(" | ");
		console.log(`  ${row}`);
	}

	if (items.length > maxRows) {
		console.log(`  ... and ${items.length - maxRows} more`);
	}
}

// Format a number with commas
export function formatNumber(n: number | undefined): string {
	if (n === undefined) return "(not available)";
	return n.toLocaleString();
}

// Truncate a string to a maximum length
export function truncate(str: string | undefined, maxLen = 50): string {
	if (!str) return "(not available)";
	if (str.length <= maxLen) return str;
	return `${str.slice(0, maxLen - 3)}...`;
}
