import { DataTypeName, DataTypeRegistry, Genome, GenomeFeature, GenomeSequence, FeatureSequence, GeneOntologyRef, SpGene, Antibiotics, GenomeAmr, IdRef, MiscNiaidSgc, Pathway, PathwayRef, Ppi, ProteinFamilyRef, SpGeneEvidence, SpGeneRef, Subsystem, SubsystemRef, Taxonomy, TranscriptomicsExperiment, TranscriptomicsGene, TranscriptomicsSample, Epitope, EpitopeAssay, Surveillance, Serology, ProteinStructure, Strain } from './types/index.js';
export { Bioset, BiosetResult, DATA_TYPES, EnzymeClassRef, Experiment, GenomeTyping, ProteinFeature, SequenceFeature, SequenceFeatureVt, SpikeLineage, SpikeVariant, StructuredAssertion } from './types/index.js';

/**
 * Pagination metadata from Content-Range header
 */
interface PaginationMeta {
    /** Starting index of this result set */
    start: number;
    /** Ending index of this result set */
    end: number;
    /** Total number of items matching the query */
    total: number;
}
/**
 * Wrapper class for query results with pagination metadata
 */
declare class QueryResult<T> {
    /** Array of items returned by the query */
    readonly items: T[];
    /** Starting index of this result set (0-based) */
    readonly start: number;
    /** Ending index of this result set */
    readonly end: number;
    /** Total number of items matching the query */
    readonly total: number;
    constructor(items: T[], meta?: Partial<PaginationMeta>);
    /**
     * Number of items in this result set
     */
    get length(): number;
    /**
     * Whether there are more results available
     */
    get hasMore(): boolean;
    /**
     * Parse Content-Range header to extract pagination metadata
     * Format: "items 0-24/100" or "items 0-24/*"
     */
    static parseContentRange(header: string | null): PaginationMeta | null;
}

/**
 * Primitive value types that can be used in RQL queries
 */
type RqlValue = string | number | boolean;
/**
 * RQL Query Builder for constructing type-safe RQL queries
 *
 * @example
 * ```ts
 * const query = rql('genome')
 *   .eq('host_name', 'Human')
 *   .gt('genome_length', 1000000)
 *   .select(['genome_id', 'genome_name'])
 *   .limit(100)
 *   .toString();
 * // => "eq(host_name,Human)&gt(genome_length,1000000)&select(genome_id,genome_name)&limit(100)"
 * ```
 */
declare class RqlBuilder<K extends DataTypeName> {
    private readonly collection;
    private readonly parts;
    constructor(collection: K);
    /**
     * Get the collection name
     */
    getCollection(): K;
    /**
     * Equality comparison: field == value
     */
    eq<F extends keyof DataTypeRegistry[K] & string>(field: F, value: RqlValue): this;
    /**
     * Not equal: field != value
     */
    ne<F extends keyof DataTypeRegistry[K] & string>(field: F, value: RqlValue): this;
    /**
     * Greater than: field > value
     */
    gt<F extends keyof DataTypeRegistry[K] & string>(field: F, value: number): this;
    /**
     * Greater than or equal: field >= value
     */
    ge<F extends keyof DataTypeRegistry[K] & string>(field: F, value: number): this;
    /**
     * Less than: field < value
     */
    lt<F extends keyof DataTypeRegistry[K] & string>(field: F, value: number): this;
    /**
     * Less than or equal: field <= value
     */
    le<F extends keyof DataTypeRegistry[K] & string>(field: F, value: number): this;
    /**
     * Field value in array of values
     */
    in<F extends keyof DataTypeRegistry[K] & string>(field: F, values: RqlValue[]): this;
    /**
     * Full-text keyword search
     */
    keyword(text: string): this;
    /**
     * Pattern matching with wildcards
     */
    like<F extends keyof DataTypeRegistry[K] & string>(field: F, pattern: string): this;
    /**
     * Logical AND of multiple conditions
     */
    and(...conditions: string[]): this;
    /**
     * Logical OR of multiple conditions
     */
    or(...conditions: string[]): this;
    /**
     * Select specific fields to return
     */
    select<F extends keyof DataTypeRegistry[K] & string>(fields: F[]): this;
    /**
     * Sort results by field(s)
     * Prefix with + for ascending (default) or - for descending
     */
    sort(fields: string[]): this;
    /**
     * Limit number of results
     */
    limit(count: number, offset?: number): this;
    /**
     * Facet on a field
     */
    facet<F extends keyof DataTypeRegistry[K] & string>(fields: F[], options?: {
        mincount?: number;
        limit?: number;
    }): this;
    /**
     * Add a raw RQL expression
     */
    raw(expression: string): this;
    /**
     * Reference a GenomeGroup by workspace path
     */
    genomeGroup(path: string): this;
    /**
     * Reference a FeatureGroup by workspace path
     */
    featureGroup(path: string): this;
    /**
     * Convert the query to an RQL string
     */
    toString(): string;
    /**
     * Encode a value for RQL (handle special characters)
     */
    private encodeValue;
}
/**
 * Create a new RQL query builder for a specific collection
 */
declare function rql<K extends DataTypeName>(collection: K): RqlBuilder<K>;

/**
 * Permission levels for genome access control
 */
declare enum Permission {
    READ = "read",
    WRITE = "write",
    UNCHANGED = "unchanged"
}
/**
 * Human-readable permission labels (from legacy client)
 */
type PermissionLabel = 'Can view' | 'Can edit' | 'Varies' | 'r' | 'w';
/**
 * Permission object for setting permissions
 */
interface PermissionInput {
    user: string;
    permission: Permission | PermissionLabel;
}
/**
 * Permission object returned from API
 */
interface PermissionOutput {
    user: string;
    perm: 'Can view' | 'Can edit';
}
/**
 * Map human-readable permission labels to API values
 */
declare function mapPermission(perm: Permission | PermissionLabel): Permission;
/**
 * Convert Solr permission fields to human-readable permission objects
 */
declare function solrPermsToObjects(selection: Array<{
    user_read?: string[];
    user_write?: string[];
}>): PermissionOutput[];

/**
 * Query language options
 */
type QueryLanguage = 'rql' | 'solr';
/**
 * Response format options
 */
type AcceptFormat = 'application/json' | 'application/solr+json' | 'text/csv' | 'text/tsv' | 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' | 'application/dna+fasta' | 'application/protein+fasta' | 'application/gff';
/**
 * Query options for the query method
 */
interface QueryOptions {
    /** Query language: 'rql' (default) or 'solr' */
    queryLang?: QueryLanguage;
    /** Maximum number of results to return */
    limit?: number;
    /** Starting offset for pagination */
    start?: number;
    /** Fields to select/return */
    select?: string[];
    /** Response format (defaults to 'application/json') */
    accept?: AcceptFormat;
    /** Set to true to bypass the 25000 row limit */
    download?: boolean;
}
/**
 * Configuration for BVBRCClient
 */
interface BVBRCClientConfig {
    /** Base URL of the BV-BRC API (default: https://www.bv-brc.org/api) */
    baseUrl?: string;
    /** Authorization token for authenticated requests */
    token?: string;
}
/**
 * BV-BRC Data API Client
 *
 * A modern, strictly-typed TypeScript SDK for the BV-BRC Data API.
 * Supports both RQL and Solr query syntaxes with full type inference.
 *
 * @example
 * ```ts
 * import { BVBRCClient } from 'bvbrc-ts-client';
 *
 * const client = new BVBRCClient();
 *
 * // Query genomes
 * const result = await client.query('genome', 'eq(host_name,Human)', { limit: 10 });
 * console.log(result.items);
 *
 * // Get a specific genome
 * const genome = await client.get('genome', '83332.12');
 * console.log(genome.genome_name);
 * ```
 */
declare class BVBRCClient {
    private baseUrl;
    private token?;
    private initialized;
    constructor(config?: BVBRCClientConfig);
    /**
     * Initialize or reinitialize the client with a new endpoint
     */
    init(endpoint: string, token?: string): void;
    /**
     * Set or update the authorization token
     */
    setToken(token: string): void;
    /**
     * Check if the client is initialized
     */
    private checkInitialization;
    /**
     * Validate that a data type is valid
     */
    private validateDataType;
    /**
     * Build request headers
     */
    private buildHeaders;
    /**
     * Get a single record by ID
     *
     * @param dataType - The collection to query
     * @param id - The unique identifier of the record
     * @returns The record if found
     * @throws {NotFound} If the record is not found
     * @throws {InvalidDataType} If the data type is invalid
     */
    get<K extends DataTypeName>(dataType: K, id: string): Promise<DataTypeRegistry[K]>;
    /**
     * Query a collection with RQL or Solr syntax
     *
     * @param dataType - The collection to query
     * @param query - The query string (RQL or Solr syntax)
     * @param options - Query options
     * @returns QueryResult containing items and pagination metadata
     */
    query<K extends DataTypeName>(dataType: K, query: string | RqlBuilder<K>, options?: QueryOptions): Promise<QueryResult<DataTypeRegistry[K]>>;
    /**
     * Get the Solr schema for a data type
     *
     * @param dataType - The collection to get the schema for
     * @returns The Solr schema definition
     */
    getSchema<K extends DataTypeName>(dataType: K): Promise<unknown>;
    /**
     * Set permissions on genome(s)
     *
     * @param ids - Genome ID(s) to set permissions on
     * @param permissions - Array of permission objects
     * @returns The API response
     */
    setGenomePermissions(ids: string | string[], permissions: PermissionInput[]): Promise<unknown>;
    /**
     * Convert Solr permission fields to human-readable objects
     */
    solrPermsToObjects: typeof solrPermsToObjects;
    getGenome(id: string): Promise<Genome>;
    queryGenomes(query: string | RqlBuilder<'genome'>, options?: QueryOptions): Promise<QueryResult<Genome>>;
    getGenomeFeature(id: string): Promise<GenomeFeature>;
    queryGenomeFeatures(query: string | RqlBuilder<'genome_feature'>, options?: QueryOptions): Promise<QueryResult<GenomeFeature>>;
    /**
     * Get features for a genome or array of genomes
     */
    getGenomeFeatures(genomeIds: string | string[], options?: QueryOptions): Promise<QueryResult<GenomeFeature>>;
    /**
     * Query genomes with a query, then get features for the matching genomes
     */
    getGenomeFeaturesByQuery(genomeQuery: string, featureFilter?: string, options?: QueryOptions & {
        genomeLimit?: number;
    }): Promise<QueryResult<GenomeFeature>>;
    getGenomeSequence(id: string): Promise<GenomeSequence>;
    queryGenomeSequences(query: string | RqlBuilder<'genome_sequence'>, options?: QueryOptions): Promise<QueryResult<GenomeSequence>>;
    getGenomeSequences(genomeIds: string | string[], options?: QueryOptions): Promise<QueryResult<GenomeSequence>>;
    getFeatureSequence(id: string): Promise<FeatureSequence>;
    queryFeatureSequences(query: string | RqlBuilder<'feature_sequence'>, options?: QueryOptions): Promise<QueryResult<FeatureSequence>>;
    getGeneOntologyRef(id: string): Promise<GeneOntologyRef>;
    queryGeneOntologyRefs(query: string | RqlBuilder<'gene_ontology_ref'>, options?: QueryOptions): Promise<QueryResult<GeneOntologyRef>>;
    getSpecialtyGene(id: string): Promise<SpGene>;
    querySpecialtyGenes(query: string | RqlBuilder<'sp_gene'>, options?: QueryOptions): Promise<QueryResult<SpGene>>;
    getAntibiotic(id: string): Promise<Antibiotics>;
    queryAntibiotics(query: string | RqlBuilder<'antibiotics'>, options?: QueryOptions): Promise<QueryResult<Antibiotics>>;
    getGenomeAMR(id: string): Promise<GenomeAmr>;
    queryGenomeAMRs(query: string | RqlBuilder<'genome_amr'>, options?: QueryOptions): Promise<QueryResult<GenomeAmr>>;
    getIDRef(id: string): Promise<IdRef>;
    queryIDRefs(query: string | RqlBuilder<'id_ref'>, options?: QueryOptions): Promise<QueryResult<IdRef>>;
    getMiscNIAIDSGC(id: string): Promise<MiscNiaidSgc>;
    queryMiscNIAIDSGCs(query: string | RqlBuilder<'misc_niaid_sgc'>, options?: QueryOptions): Promise<QueryResult<MiscNiaidSgc>>;
    getPathway(id: string): Promise<Pathway>;
    queryPathways(query: string | RqlBuilder<'pathway'>, options?: QueryOptions): Promise<QueryResult<Pathway>>;
    getPathwayRef(id: string): Promise<PathwayRef>;
    queryPathwayRefs(query: string | RqlBuilder<'pathway_ref'>, options?: QueryOptions): Promise<QueryResult<PathwayRef>>;
    getPPI(id: string): Promise<Ppi>;
    queryPPIs(query: string | RqlBuilder<'ppi'>, options?: QueryOptions): Promise<QueryResult<Ppi>>;
    getProteinFamilyRef(id: string): Promise<ProteinFamilyRef>;
    queryProteinFamilyRefs(query: string | RqlBuilder<'protein_family_ref'>, options?: QueryOptions): Promise<QueryResult<ProteinFamilyRef>>;
    getSpecialtyGeneEvidence(id: string): Promise<SpGeneEvidence>;
    querySpecialtyGeneEvidences(query: string | RqlBuilder<'sp_gene_evidence'>, options?: QueryOptions): Promise<QueryResult<SpGeneEvidence>>;
    getSpecialtyGeneRef(id: string): Promise<SpGeneRef>;
    querySpecialtyGeneRefs(query: string | RqlBuilder<'sp_gene_ref'>, options?: QueryOptions): Promise<QueryResult<SpGeneRef>>;
    getSubsystem(id: string): Promise<Subsystem>;
    querySubsystems(query: string | RqlBuilder<'subsystem'>, options?: QueryOptions): Promise<QueryResult<Subsystem>>;
    getSubsystemRef(id: string): Promise<SubsystemRef>;
    querySubsystemRefs(query: string | RqlBuilder<'subsystem_ref'>, options?: QueryOptions): Promise<QueryResult<SubsystemRef>>;
    getTaxonomy(id: string): Promise<Taxonomy>;
    queryTaxonomys(query: string | RqlBuilder<'taxonomy'>, options?: QueryOptions): Promise<QueryResult<Taxonomy>>;
    getTranscriptomicsExperiment(id: string): Promise<TranscriptomicsExperiment>;
    queryTranscriptomicsExperiments(query: string | RqlBuilder<'transcriptomics_experiment'>, options?: QueryOptions): Promise<QueryResult<TranscriptomicsExperiment>>;
    getTranscriptomicsGene(id: string): Promise<TranscriptomicsGene>;
    queryTranscriptomicsGenes(query: string | RqlBuilder<'transcriptomics_gene'>, options?: QueryOptions): Promise<QueryResult<TranscriptomicsGene>>;
    getTranscriptomicsSample(id: string): Promise<TranscriptomicsSample>;
    queryTranscriptomicsSamples(query: string | RqlBuilder<'transcriptomics_sample'>, options?: QueryOptions): Promise<QueryResult<TranscriptomicsSample>>;
    getEpitope(id: string): Promise<Epitope>;
    queryEpitopes(query: string | RqlBuilder<'epitope'>, options?: QueryOptions): Promise<QueryResult<Epitope>>;
    getEpitopeAssay(id: string): Promise<EpitopeAssay>;
    queryEpitopeAssays(query: string | RqlBuilder<'epitope_assay'>, options?: QueryOptions): Promise<QueryResult<EpitopeAssay>>;
    getSurveillance(id: string): Promise<Surveillance>;
    querySurveillance(query: string | RqlBuilder<'surveillance'>, options?: QueryOptions): Promise<QueryResult<Surveillance>>;
    getSerology(id: string): Promise<Serology>;
    querySerology(query: string | RqlBuilder<'serology'>, options?: QueryOptions): Promise<QueryResult<Serology>>;
    getProteinStructure(id: string): Promise<ProteinStructure>;
    queryProteinStructures(query: string | RqlBuilder<'protein_structure'>, options?: QueryOptions): Promise<QueryResult<ProteinStructure>>;
    getStrain(id: string): Promise<Strain>;
    queryStrains(query: string | RqlBuilder<'strain'>, options?: QueryOptions): Promise<QueryResult<Strain>>;
}

/**
 * Custom error for when a resource is not found
 */
declare class NotFound extends Error {
    readonly statusCode = 404;
    constructor(message: string);
}
/**
 * Custom error for invalid data type
 */
declare class InvalidDataType extends Error {
    readonly statusCode = 400;
    constructor(message: string);
}
/**
 * Custom error for invalid query language
 */
declare class InvalidQueryLanguage extends Error {
    readonly statusCode = 400;
    constructor(message: string);
}
/**
 * Custom error for when client is not initialized
 */
declare class ClientNotInitialized extends Error {
    readonly statusCode = 400;
    constructor(message?: string);
}
/**
 * Custom error for API request failures
 */
declare class ApiError extends Error {
    readonly statusCode: number;
    readonly statusText: string;
    constructor(statusCode: number, statusText: string, message?: string);
}
/**
 * Custom error for unauthorized requests
 */
declare class Unauthorized extends Error {
    readonly statusCode = 401;
    constructor(message?: string);
}

export { type AcceptFormat, Antibiotics, ApiError, BVBRCClient, type BVBRCClientConfig, ClientNotInitialized, DataTypeName, DataTypeRegistry, Epitope, EpitopeAssay, FeatureSequence, GeneOntologyRef, Genome, GenomeAmr, GenomeFeature, GenomeSequence, IdRef, InvalidDataType, InvalidQueryLanguage, MiscNiaidSgc, NotFound, type PaginationMeta, Pathway, PathwayRef, Permission, type PermissionInput, type PermissionLabel, type PermissionOutput, Ppi, ProteinFamilyRef, ProteinStructure, type QueryLanguage, type QueryOptions, QueryResult, RqlBuilder, Serology, SpGene, SpGeneEvidence, SpGeneRef, Strain, Subsystem, SubsystemRef, Surveillance, Taxonomy, TranscriptomicsExperiment, TranscriptomicsGene, TranscriptomicsSample, Unauthorized, mapPermission, rql, solrPermsToObjects };
