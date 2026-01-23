import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("RQL Builder Demo");

	const client = new BVBRCClient();

	// Basic equality
	printSubheader("Equality: eq()");

	const eqQuery = rql("genome").eq("host_name", "Human").limit(5);

	console.log("\nQuery:", eqQuery.toString());

	const eqResult = await client.queryGenomes(eqQuery, {
		select: ["genome_id", "genome_name", "host_name"],
	});

	console.log(`\nResults (${formatNumber(eqResult.total)} total):\n`);
	printTable(eqResult.items, ["genome_id", "genome_name", "host_name"]);

	// Not equal
	printSubheader("Not Equal: ne()");

	const neQuery = rql("genome").ne("genome_status", "WGS").limit(5);

	console.log("\nQuery:", neQuery.toString());

	const neResult = await client.queryGenomes(neQuery, {
		select: ["genome_id", "genome_name", "genome_status"],
	});

	console.log(`\nResults (${formatNumber(neResult.total)} total):\n`);
	printTable(neResult.items, ["genome_id", "genome_name", "genome_status"]);

	// Numeric comparisons
	printSubheader("Numeric Comparisons: gt(), lt(), ge(), le()");

	const numQuery = rql("genome")
		.gt("genome_length", 5000000)
		.lt("contigs", 10)
		.limit(5);

	console.log("\nQuery:", numQuery.toString());

	const numResult = await client.queryGenomes(numQuery, {
		select: ["genome_id", "genome_name", "genome_length", "contigs"],
	});

	console.log(
		`\nGenomes > 5Mbp with < 10 contigs (${formatNumber(numResult.total)} total):\n`,
	);
	printTable(numResult.items, [
		"genome_id",
		"genome_name",
		"genome_length",
		"contigs",
	]);

	// In array
	printSubheader("In Array: in()");

	const inQuery = rql("genome").in("taxon_id", [1763, 1773, 77643]).limit(5);

	console.log("\nQuery:", inQuery.toString());

	const inResult = await client.queryGenomes(inQuery, {
		select: ["genome_id", "genome_name", "taxon_id"],
	});

	console.log(
		`\nGenomes in specified taxon IDs (${formatNumber(inResult.total)} total):\n`,
	);
	printTable(inResult.items, ["genome_id", "genome_name", "taxon_id"]);

	// Keyword search
	printSubheader("Keyword Search: keyword()");

	const keywordQuery = rql("genome")
		.keyword("tuberculosis antibiotic resistance")
		.limit(5);

	console.log("\nQuery:", keywordQuery.toString());

	const keywordResult = await client.queryGenomes(keywordQuery, {
		select: ["genome_id", "genome_name"],
	});

	console.log(
		`\nGenomes matching keywords (${formatNumber(keywordResult.total)} total):\n`,
	);
	printTable(keywordResult.items, ["genome_id", "genome_name"]);

	// Select specific fields
	printSubheader("Select Fields: select()");

	const selectQuery = rql("genome")
		.eq("taxon_id", 1773)
		.select(["genome_id", "genome_name", "genome_length", "gc_content"])
		.limit(5);

	console.log("\nQuery:", selectQuery.toString());

	const selectResult = await client.queryGenomes(selectQuery);

	console.log(
		`\nResults with selected fields (${formatNumber(selectResult.total)} total):\n`,
	);
	printTable(selectResult.items, [
		"genome_id",
		"genome_name",
		"genome_length",
		"gc_content",
	]);

	// Sorting
	printSubheader("Sorting: sort()");

	const sortQuery = rql("genome")
		.eq("taxon_id", 1773)
		.sort(["-genome_length", "+genome_name"])
		.limit(5);

	console.log("\nQuery:", sortQuery.toString());
	console.log("(- for descending, + for ascending)");

	const sortResult = await client.queryGenomes(sortQuery, {
		select: ["genome_id", "genome_name", "genome_length"],
	});

	console.log(
		`\nSorted by genome_length DESC (${formatNumber(sortResult.total)} total):\n`,
	);
	printTable(sortResult.items, ["genome_id", "genome_name", "genome_length"]);

	// Pagination
	printSubheader("Pagination: limit()");

	const page1Query = rql("genome").eq("taxon_id", 1773).limit(3, 0);

	const page2Query = rql("genome").eq("taxon_id", 1773).limit(3, 3);

	console.log("\nPage 1 query:", page1Query.toString());
	console.log("Page 2 query:", page2Query.toString());

	const page1 = await client.queryGenomes(page1Query, {
		select: ["genome_id", "genome_name"],
	});

	const page2 = await client.queryGenomes(page2Query, {
		select: ["genome_id", "genome_name"],
	});

	console.log(`\nPage 1 (items 0-2 of ${formatNumber(page1.total)}):\n`);
	printTable(page1.items, ["genome_id", "genome_name"]);

	console.log(`\nPage 2 (items 3-5 of ${formatNumber(page2.total)}):\n`);
	printTable(page2.items, ["genome_id", "genome_name"]);

	// Complex query
	printSubheader("Complex Query");

	const complexQuery = rql("genome")
		.eq("host_name", "Human")
		.eq("genome_status", "Complete")
		.gt("genome_length", 4000000)
		.lt("contigs", 5)
		.select(["genome_id", "genome_name", "genome_length", "contigs"])
		.sort(["-genome_length"])
		.limit(5);

	console.log("\nComplex query combining multiple operators:");
	console.log(complexQuery.toString());

	const complexResult = await client.queryGenomes(complexQuery);

	console.log(`\nResults (${formatNumber(complexResult.total)} total):\n`);
	printTable(complexResult.items, [
		"genome_id",
		"genome_name",
		"genome_length",
		"contigs",
	]);

	// Raw RQL
	printSubheader("Raw RQL: raw()");

	const rawQuery = rql("genome")
		.eq("taxon_id", 1773)
		.raw("between(collection_year,2020,2024)")
		.limit(5);

	console.log("\nQuery with raw RQL:", rawQuery.toString());

	const rawResult = await client.queryGenomes(rawQuery, {
		select: ["genome_id", "genome_name", "collection_year"],
	});

	console.log(`\nResults (${formatNumber(rawResult.total)} total):\n`);
	printTable(rawResult.items, ["genome_id", "genome_name", "collection_year"]);

	// RQL with different data types
	printSubheader("RQL with Other Data Types");

	const featureQuery = rql("genome_feature")
		.eq("genome_id", "83332.12")
		.eq("feature_type", "CDS")
		.gt("aa_length", 500)
		.select(["patric_id", "gene", "product", "aa_length"])
		.sort(["-aa_length"])
		.limit(5);

	console.log("\nFeature query:", featureQuery.toString());

	const featureResult = await client.queryGenomeFeatures(featureQuery);

	console.log(
		`\nLarge proteins (${formatNumber(featureResult.total)} > 500 aa):\n`,
	);
	printTable(featureResult.items, ["patric_id", "gene", "aa_length"]);

	printHeader("RQL Builder Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
