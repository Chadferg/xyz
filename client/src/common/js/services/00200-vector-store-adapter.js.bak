// Vector store adapter to abstract different vector store implementations
export class VectorStoreAdapter {
    static STORES = {
        PINECONE: 'pinecone',
        SUPABASE: 'supabase'
    };

    // Maps generic field names to store-specific field names
    static FIELD_MAPPINGS = {
        [VectorStoreAdapter.STORES.PINECONE]: {
            id: 'id',
            vector: 'values',
            content: 'content',
            metadata: 'metadata'
        },
        [VectorStoreAdapter.STORES.SUPABASE]: {
            id: 'vector_id',
            vector: 'embedding',
            content: 'content',
            metadata: 'metadata',
            dataId: 'data_id',
            storageId: 'storage_id'
        }
    };

    constructor(storeType) {
        if (!Object.values(VectorStoreAdapter.STORES).includes(storeType)) {
            throw new Error(`Unsupported vector store type: ${storeType}`);
        }
        this.storeType = storeType;
        this.fieldMappings = VectorStoreAdapter.FIELD_MAPPINGS[storeType];
    }

    // Convert generic field name to store-specific field name
    mapFieldName(genericField) {
        return this.fieldMappings[genericField] || genericField;
    }

    // Format data according to the store's requirements
    formatData(data) {
        switch (this.storeType) {
            case VectorStoreAdapter.STORES.PINECONE:
                return this.formatPineconeData(data);
            case VectorStoreAdapter.STORES.SUPABASE:
                return this.formatSupabaseData(data);
            default:
                throw new Error(`Unsupported vector store type: ${this.storeType}`);
        }
    }

    formatPineconeData(data) {
        return {
            pineconeApiKey: data.apiKey,
            pineconeIndex: data.index,
            pineconeNamespace: data.namespace,
            text: data.content,
            metadata: data.metadata
        };
    }

    formatSupabaseData(data) {
        return {
            content: data.content,
            metadata: JSON.stringify(data.metadata),
            storage_id: data.metadata.sourceIdKey,
            // Note: embedding will be generated server-side
            // data_id will be auto-generated
        };
    }

    // Get configuration for the store
    getStoreConfig(settings) {
        switch (this.storeType) {
            case VectorStoreAdapter.STORES.PINECONE:
                return {
                    apiKey: settings.pineconeApiKey,
                    index: settings.pineconeIndex,
                    namespace: settings.pineconeNamespace
                };
            case VectorStoreAdapter.STORES.SUPABASE:
                return {
                    url: settings.supabaseUrl,
                    key: settings.supabaseKey,
                    vectorTable: 'a_2700_safety_vector',
                    dataTable: 'a_2700_safety_data'
                };
            default:
                throw new Error(`Unsupported vector store type: ${this.storeType}`);
        }
    }
}
