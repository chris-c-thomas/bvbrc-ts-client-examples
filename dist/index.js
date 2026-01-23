// src/types/generated.ts
var DATA_TYPES = [
  "antibiotics",
  "bioset",
  "bioset_result",
  "enzyme_class_ref",
  "epitope",
  "epitope_assay",
  "experiment",
  "feature_sequence",
  "gene_ontology_ref",
  "genome",
  "genome_amr",
  "genome_feature",
  "genome_sequence",
  "genome_typing",
  "id_ref",
  "misc_niaid_sgc",
  "pathway",
  "pathway_ref",
  "ppi",
  "protein_family_ref",
  "protein_feature",
  "protein_structure",
  "sequence_feature",
  "sequence_feature_vt",
  "serology",
  "sp_gene",
  "sp_gene_evidence",
  "sp_gene_ref",
  "spike_lineage",
  "spike_variant",
  "strain",
  "structured_assertion",
  "subsystem",
  "subsystem_ref",
  "surveillance",
  "taxonomy",
  "transcriptomics_experiment",
  "transcriptomics_gene",
  "transcriptomics_sample"
];

// src/query-result.ts
var QueryResult = class {
  constructor(items, meta = {}) {
    this.items = items;
    this.start = meta.start ?? 0;
    this.end = meta.end ?? items.length - 1;
    this.total = meta.total ?? items.length;
  }
  /**
   * Number of items in this result set
   */
  get length() {
    return this.items.length;
  }
  /**
   * Whether there are more results available
   */
  get hasMore() {
    return this.end < this.total - 1;
  }
  /**
   * Parse Content-Range header to extract pagination metadata
   * Format: "items 0-24/100" or "items 0-24/*"
   */
  static parseContentRange(header) {
    if (!header) return null;
    const match = header.match(/^items\s+(\d+)-(\d+)\/(\d+|\*)$/);
    if (!match) return null;
    const start = parseInt(match[1], 10);
    const end = parseInt(match[2], 10);
    const totalStr = match[3];
    const total = totalStr === "*" ? -1 : parseInt(totalStr, 10);
    return { start, end, total };
  }
};

// src/rql-builder.ts
var RqlBuilder = class {
  constructor(collection) {
    this.parts = [];
    this.collection = collection;
  }
  /**
   * Get the collection name
   */
  getCollection() {
    return this.collection;
  }
  /**
   * Equality comparison: field == value
   */
  eq(field, value) {
    this.parts.push(`eq(${field},${this.encodeValue(value)})`);
    return this;
  }
  /**
   * Not equal: field != value
   */
  ne(field, value) {
    this.parts.push(`ne(${field},${this.encodeValue(value)})`);
    return this;
  }
  /**
   * Greater than: field > value
   */
  gt(field, value) {
    this.parts.push(`gt(${field},${value})`);
    return this;
  }
  /**
   * Greater than or equal: field >= value
   */
  ge(field, value) {
    this.parts.push(`ge(${field},${value})`);
    return this;
  }
  /**
   * Less than: field < value
   */
  lt(field, value) {
    this.parts.push(`lt(${field},${value})`);
    return this;
  }
  /**
   * Less than or equal: field <= value
   */
  le(field, value) {
    this.parts.push(`le(${field},${value})`);
    return this;
  }
  /**
   * Field value in array of values
   */
  in(field, values) {
    const encoded = values.map((v) => this.encodeValue(v)).join(",");
    this.parts.push(`in(${field},(${encoded}))`);
    return this;
  }
  /**
   * Full-text keyword search
   */
  keyword(text) {
    this.parts.push(`keyword(${this.encodeValue(text)})`);
    return this;
  }
  /**
   * Pattern matching with wildcards
   */
  like(field, pattern) {
    this.parts.push(`like(${field},${this.encodeValue(pattern)})`);
    return this;
  }
  /**
   * Logical AND of multiple conditions
   */
  and(...conditions) {
    if (conditions.length > 0) {
      this.parts.push(`and(${conditions.join(",")})`);
    }
    return this;
  }
  /**
   * Logical OR of multiple conditions
   */
  or(...conditions) {
    if (conditions.length > 0) {
      this.parts.push(`or(${conditions.join(",")})`);
    }
    return this;
  }
  /**
   * Select specific fields to return
   */
  select(fields) {
    this.parts.push(`select(${fields.join(",")})`);
    return this;
  }
  /**
   * Sort results by field(s)
   * Prefix with + for ascending (default) or - for descending
   */
  sort(fields) {
    this.parts.push(`sort(${fields.join(",")})`);
    return this;
  }
  /**
   * Limit number of results
   */
  limit(count, offset = 0) {
    if (offset > 0) {
      this.parts.push(`limit(${count},${offset})`);
    } else {
      this.parts.push(`limit(${count})`);
    }
    return this;
  }
  /**
   * Facet on a field
   */
  facet(fields, options) {
    let facetStr = `facet((${fields.join(",")})`;
    if (options?.mincount !== void 0) {
      facetStr += `,(mincount,${options.mincount})`;
    }
    if (options?.limit !== void 0) {
      facetStr += `,(limit,${options.limit})`;
    }
    facetStr += ")";
    this.parts.push(facetStr);
    return this;
  }
  /**
   * Add a raw RQL expression
   */
  raw(expression) {
    this.parts.push(expression);
    return this;
  }
  /**
   * Reference a GenomeGroup by workspace path
   */
  genomeGroup(path) {
    this.parts.push(`GenomeGroup(${this.encodeValue(path)})`);
    return this;
  }
  /**
   * Reference a FeatureGroup by workspace path
   */
  featureGroup(path) {
    this.parts.push(`FeatureGroup(${this.encodeValue(path)})`);
    return this;
  }
  /**
   * Convert the query to an RQL string
   */
  toString() {
    return this.parts.join("&");
  }
  /**
   * Encode a value for RQL (handle special characters)
   */
  encodeValue(value) {
    if (typeof value === "string") {
      if (/[(),&|=<>!*]/.test(value) || value.includes(" ")) {
        return encodeURIComponent(value);
      }
      return value;
    }
    return String(value);
  }
};
function rql(collection) {
  return new RqlBuilder(collection);
}

// src/errors.ts
var NotFound = class _NotFound extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 404;
    this.name = "NotFound";
    Object.setPrototypeOf(this, _NotFound.prototype);
  }
};
var InvalidDataType = class _InvalidDataType extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
    this.name = "InvalidDataType";
    Object.setPrototypeOf(this, _InvalidDataType.prototype);
  }
};
var InvalidQueryLanguage = class _InvalidQueryLanguage extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
    this.name = "InvalidQueryLanguage";
    Object.setPrototypeOf(this, _InvalidQueryLanguage.prototype);
  }
};
var ClientNotInitialized = class _ClientNotInitialized extends Error {
  constructor(message = "Client has not been initialized. Call init() first or provide endpoint in constructor.") {
    super(message);
    this.statusCode = 400;
    this.name = "ClientNotInitialized";
    Object.setPrototypeOf(this, _ClientNotInitialized.prototype);
  }
};
var ApiError = class _ApiError extends Error {
  constructor(statusCode, statusText, message) {
    super(message ?? `${statusCode} ${statusText}`);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.statusText = statusText;
    Object.setPrototypeOf(this, _ApiError.prototype);
  }
};
var Unauthorized = class _Unauthorized extends Error {
  constructor(message = "Authorization required for this operation") {
    super(message);
    this.statusCode = 401;
    this.name = "Unauthorized";
    Object.setPrototypeOf(this, _Unauthorized.prototype);
  }
};

// src/permissions.ts
var Permission = /* @__PURE__ */ ((Permission2) => {
  Permission2["READ"] = "read";
  Permission2["WRITE"] = "write";
  Permission2["UNCHANGED"] = "unchanged";
  return Permission2;
})(Permission || {});
function mapPermission(perm) {
  const mapping = {
    "Can view": "read" /* READ */,
    "Can edit": "write" /* WRITE */,
    "Varies": "unchanged" /* UNCHANGED */,
    "r": "read" /* READ */,
    "w": "write" /* WRITE */
  };
  if (Object.values(Permission).includes(perm)) {
    return perm;
  }
  return mapping[perm] ?? "read" /* READ */;
}
function solrPermsToObjects(selection) {
  const permSets = [];
  for (const sel of selection) {
    const readList = sel.user_read ?? [];
    const writeList = sel.user_write ?? [];
    const writeObjs = writeList.map((user) => ({
      user,
      perm: "Can edit"
    }));
    const readObjs = readList.filter((user) => !writeList.includes(user)).map((user) => ({
      user,
      perm: "Can view"
    }));
    permSets.push([...readObjs, ...writeObjs]);
  }
  return permSets.flat();
}

// src/client.ts
var DEFAULT_BASE_URL = "https://www.bv-brc.org/api";
var MAX_GET_QUERY_LENGTH = 2e3;
var DEFAULT_API_LIMIT = 25e3;
var BVBRCClient = class {
  constructor(config = {}) {
    this.baseUrl = DEFAULT_BASE_URL;
    /**
     * Convert Solr permission fields to human-readable objects
     */
    this.solrPermsToObjects = solrPermsToObjects;
    this.initialized = false;
    if (config.baseUrl) {
      this.init(config.baseUrl, config.token);
    } else {
      this.token = config.token;
      this.initialized = true;
    }
  }
  /**
   * Initialize or reinitialize the client with a new endpoint
   */
  init(endpoint, token) {
    if (!endpoint) {
      throw new Error("Must provide endpoint to initialize client");
    }
    this.baseUrl = endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint;
    this.token = token;
    this.initialized = true;
  }
  /**
   * Set or update the authorization token
   */
  setToken(token) {
    this.token = token;
  }
  /**
   * Check if the client is initialized
   */
  checkInitialization() {
    if (!this.initialized) {
      throw new ClientNotInitialized();
    }
  }
  /**
   * Validate that a data type is valid
   */
  validateDataType(dataType) {
    if (!DATA_TYPES.includes(dataType)) {
      throw new InvalidDataType(`Invalid Data Type: ${dataType}`);
    }
  }
  /**
   * Build request headers
   */
  buildHeaders(options) {
    const headers = {
      "Accept": options.accept ?? "application/json"
    };
    if (this.token) {
      headers["Authorization"] = this.token;
    }
    if (options.contentType) {
      headers["Content-Type"] = options.contentType;
    }
    if (options.download) {
      headers["Download"] = "true";
    }
    return headers;
  }
  /**
   * Get a single record by ID
   * 
   * @param dataType - The collection to query
   * @param id - The unique identifier of the record
   * @returns The record if found
   * @throws {NotFound} If the record is not found
   * @throws {InvalidDataType} If the data type is invalid
   */
  async get(dataType, id) {
    this.checkInitialization();
    this.validateDataType(dataType);
    const response = await fetch(
      `${this.baseUrl}/${dataType}/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: this.buildHeaders({ accept: "application/json" })
      }
    );
    if (!response.ok) {
      if (response.status === 404) {
        throw new NotFound(`${dataType} ${id} not found`);
      }
      throw new ApiError(response.status, response.statusText);
    }
    return response.json();
  }
  /**
   * Query a collection with RQL or Solr syntax
   * 
   * @param dataType - The collection to query
   * @param query - The query string (RQL or Solr syntax)
   * @param options - Query options
   * @returns QueryResult containing items and pagination metadata
   */
  async query(dataType, query, options = {}) {
    this.checkInitialization();
    this.validateDataType(dataType);
    const queryLang = options.queryLang ?? "rql";
    if (!["rql", "solr"].includes(queryLang)) {
      throw new InvalidQueryLanguage(
        `${queryLang} is not a valid query language. Must be 'rql' or 'solr'`
      );
    }
    const queryString = typeof query === "string" ? query : query.toString();
    let body;
    let contentType;
    if (queryLang === "solr") {
      contentType = "application/solrquery+x-www-form-urlencoded";
      body = `q=${queryString}`;
      if (options.limit !== void 0) {
        body += `&rows=${options.limit}&start=${options.start ?? 0}`;
      }
      if (options.select?.length) {
        body += `&fl=${options.select.join(",")}`;
      }
    } else {
      contentType = "application/rqlquery+x-www-form-urlencoded";
      body = queryString;
      if (options.limit !== void 0) {
        body += `&limit(${options.limit},${options.start ?? 0})`;
      }
      if (options.select?.length) {
        body += `&select(${options.select.join(",")})`;
      }
    }
    const shouldDownload = options.download === true || options.limit !== void 0 && options.limit > DEFAULT_API_LIMIT;
    const url = `${this.baseUrl}/${dataType}/`;
    const accept = options.accept ?? "application/json";
    let response;
    if (body.length < MAX_GET_QUERY_LENGTH) {
      response = await fetch(`${url}?${body}`, {
        method: "GET",
        headers: this.buildHeaders({
          accept,
          contentType,
          download: shouldDownload
        })
      });
    } else {
      response = await fetch(url, {
        method: "POST",
        headers: this.buildHeaders({
          accept,
          contentType,
          download: shouldDownload
        }),
        body
      });
    }
    if (!response.ok) {
      throw new ApiError(response.status, response.statusText);
    }
    if (accept === "application/solr+json") {
      return response.json();
    }
    if (accept === "application/json") {
      const contentRange = response.headers.get("Content-Range");
      const meta = QueryResult.parseContentRange(contentRange);
      const items = await response.json();
      return new QueryResult(items, meta ?? void 0);
    }
    const text = await response.text();
    return new QueryResult([text], {
      total: 1
    });
  }
  /**
   * Get the Solr schema for a data type
   * 
   * @param dataType - The collection to get the schema for
   * @returns The Solr schema definition
   */
  async getSchema(dataType) {
    this.checkInitialization();
    this.validateDataType(dataType);
    const response = await fetch(`${this.baseUrl}/${dataType}/schema`, {
      method: "GET",
      headers: this.buildHeaders({ accept: "application/json" })
    });
    if (!response.ok) {
      throw new ApiError(response.status, response.statusText);
    }
    return response.json();
  }
  /**
   * Set permissions on genome(s)
   * 
   * @param ids - Genome ID(s) to set permissions on
   * @param permissions - Array of permission objects
   * @returns The API response
   */
  async setGenomePermissions(ids, permissions) {
    this.checkInitialization();
    if (!this.token) {
      throw new Unauthorized(
        "Missing token. Authorization required for setGenomePermissions"
      );
    }
    if (!ids || !permissions) {
      throw new Error("setGenomePermissions expects id and permissions");
    }
    const data = permissions.map((p) => ({
      user: p.user,
      permission: mapPermission(p.permission)
    }));
    const idArray = Array.isArray(ids) ? ids : [ids];
    const response = await fetch(
      `${this.baseUrl}/permissions/genome/${idArray.join(",")}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": this.token
        },
        body: JSON.stringify(data)
      }
    );
    if (!response.ok) {
      throw new ApiError(response.status, response.statusText);
    }
    return response.json();
  }
  // ============================================================
  // Convenience Methods for Common Data Types
  // ============================================================
  // --- Genome ---
  async getGenome(id) {
    return this.get("genome", id);
  }
  async queryGenomes(query, options) {
    return this.query("genome", query, options);
  }
  // --- Genome Feature ---
  async getGenomeFeature(id) {
    return this.get("genome_feature", id);
  }
  async queryGenomeFeatures(query, options) {
    return this.query("genome_feature", query, options);
  }
  /**
   * Get features for a genome or array of genomes
   */
  async getGenomeFeatures(genomeIds, options) {
    const ids = Array.isArray(genomeIds) ? genomeIds : [genomeIds];
    return this.queryGenomeFeatures(`in(genome_id,(${ids.join(",")}))`, options);
  }
  /**
   * Query genomes with a query, then get features for the matching genomes
   */
  async getGenomeFeaturesByQuery(genomeQuery, featureFilter = "", options = {}) {
    const { genomeLimit = 500, ...queryOptions } = options;
    if (queryOptions.queryLang && queryOptions.queryLang !== "rql") {
      throw new InvalidQueryLanguage(
        "getGenomeFeaturesByQuery currently only works with RQL queries"
      );
    }
    const genomeResult = await this.queryGenomes(genomeQuery, {
      select: ["genome_id"],
      limit: genomeLimit
    });
    const genomeIds = genomeResult.items.map((g) => g.genome_id).filter((id) => id !== void 0);
    let query = `in(genome_id,(${genomeIds.join(",")}))`;
    if (featureFilter) {
      query += `&${featureFilter}`;
    }
    return this.queryGenomeFeatures(query, queryOptions);
  }
  // --- Genome Sequence ---
  async getGenomeSequence(id) {
    return this.get("genome_sequence", id);
  }
  async queryGenomeSequences(query, options) {
    return this.query("genome_sequence", query, options);
  }
  async getGenomeSequences(genomeIds, options) {
    const ids = Array.isArray(genomeIds) ? genomeIds : [genomeIds];
    return this.queryGenomeSequences(`in(genome_id,(${ids.join(",")}))`, options);
  }
  // --- Feature Sequence ---
  async getFeatureSequence(id) {
    return this.get("feature_sequence", id);
  }
  async queryFeatureSequences(query, options) {
    return this.query("feature_sequence", query, options);
  }
  // --- Gene Ontology Ref ---
  async getGeneOntologyRef(id) {
    return this.get("gene_ontology_ref", id);
  }
  async queryGeneOntologyRefs(query, options) {
    return this.query("gene_ontology_ref", query, options);
  }
  // --- Specialty Gene ---
  async getSpecialtyGene(id) {
    return this.get("sp_gene", id);
  }
  async querySpecialtyGenes(query, options) {
    return this.query("sp_gene", query, options);
  }
  // --- Antibiotic ---
  async getAntibiotic(id) {
    return this.get("antibiotics", id);
  }
  async queryAntibiotics(query, options) {
    return this.query("antibiotics", query, options);
  }
  // --- Genome AMR ---
  async getGenomeAMR(id) {
    return this.get("genome_amr", id);
  }
  async queryGenomeAMRs(query, options) {
    return this.query("genome_amr", query, options);
  }
  // --- ID Ref ---
  async getIDRef(id) {
    return this.get("id_ref", id);
  }
  async queryIDRefs(query, options) {
    return this.query("id_ref", query, options);
  }
  // --- Misc NIAID SGC ---
  async getMiscNIAIDSGC(id) {
    return this.get("misc_niaid_sgc", id);
  }
  async queryMiscNIAIDSGCs(query, options) {
    return this.query("misc_niaid_sgc", query, options);
  }
  // --- Pathway ---
  async getPathway(id) {
    return this.get("pathway", id);
  }
  async queryPathways(query, options) {
    return this.query("pathway", query, options);
  }
  // --- Pathway Ref ---
  async getPathwayRef(id) {
    return this.get("pathway_ref", id);
  }
  async queryPathwayRefs(query, options) {
    return this.query("pathway_ref", query, options);
  }
  // --- PPI ---
  async getPPI(id) {
    return this.get("ppi", id);
  }
  async queryPPIs(query, options) {
    return this.query("ppi", query, options);
  }
  // --- Protein Family Ref ---
  async getProteinFamilyRef(id) {
    return this.get("protein_family_ref", id);
  }
  async queryProteinFamilyRefs(query, options) {
    return this.query("protein_family_ref", query, options);
  }
  // --- Specialty Gene Evidence ---
  async getSpecialtyGeneEvidence(id) {
    return this.get("sp_gene_evidence", id);
  }
  async querySpecialtyGeneEvidences(query, options) {
    return this.query("sp_gene_evidence", query, options);
  }
  // --- Specialty Gene Ref ---
  async getSpecialtyGeneRef(id) {
    return this.get("sp_gene_ref", id);
  }
  async querySpecialtyGeneRefs(query, options) {
    return this.query("sp_gene_ref", query, options);
  }
  // --- Subsystem ---
  async getSubsystem(id) {
    return this.get("subsystem", id);
  }
  async querySubsystems(query, options) {
    return this.query("subsystem", query, options);
  }
  // --- Subsystem Ref ---
  async getSubsystemRef(id) {
    return this.get("subsystem_ref", id);
  }
  async querySubsystemRefs(query, options) {
    return this.query("subsystem_ref", query, options);
  }
  // --- Taxonomy ---
  async getTaxonomy(id) {
    return this.get("taxonomy", id);
  }
  async queryTaxonomys(query, options) {
    return this.query("taxonomy", query, options);
  }
  // --- Transcriptomics Experiment ---
  async getTranscriptomicsExperiment(id) {
    return this.get("transcriptomics_experiment", id);
  }
  async queryTranscriptomicsExperiments(query, options) {
    return this.query("transcriptomics_experiment", query, options);
  }
  // --- Transcriptomics Gene ---
  async getTranscriptomicsGene(id) {
    return this.get("transcriptomics_gene", id);
  }
  async queryTranscriptomicsGenes(query, options) {
    return this.query("transcriptomics_gene", query, options);
  }
  // --- Transcriptomics Sample ---
  async getTranscriptomicsSample(id) {
    return this.get("transcriptomics_sample", id);
  }
  async queryTranscriptomicsSamples(query, options) {
    return this.query("transcriptomics_sample", query, options);
  }
  // --- Epitope ---
  async getEpitope(id) {
    return this.get("epitope", id);
  }
  async queryEpitopes(query, options) {
    return this.query("epitope", query, options);
  }
  // --- Epitope Assay ---
  async getEpitopeAssay(id) {
    return this.get("epitope_assay", id);
  }
  async queryEpitopeAssays(query, options) {
    return this.query("epitope_assay", query, options);
  }
  // --- Surveillance ---
  async getSurveillance(id) {
    return this.get("surveillance", id);
  }
  async querySurveillance(query, options) {
    return this.query("surveillance", query, options);
  }
  // --- Serology ---
  async getSerology(id) {
    return this.get("serology", id);
  }
  async querySerology(query, options) {
    return this.query("serology", query, options);
  }
  // --- Protein Structure ---
  async getProteinStructure(id) {
    return this.get("protein_structure", id);
  }
  async queryProteinStructures(query, options) {
    return this.query("protein_structure", query, options);
  }
  // --- Strain ---
  async getStrain(id) {
    return this.get("strain", id);
  }
  async queryStrains(query, options) {
    return this.query("strain", query, options);
  }
};

export { ApiError, BVBRCClient, ClientNotInitialized, DATA_TYPES, InvalidDataType, InvalidQueryLanguage, NotFound, Permission, QueryResult, RqlBuilder, Unauthorized, mapPermission, rql, solrPermsToObjects };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map