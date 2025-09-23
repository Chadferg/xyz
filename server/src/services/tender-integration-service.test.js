import TenderIntegrationService from './tender-integration-service.js';

// Mock Supabase
jest.mock('../utils/supabase-server-client.js', () => ({
  getSupabase: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: null, error: null }),
          order: () => ({
            limit: () => Promise.resolve({ data: [], error: null })
          })
        }),
        order: () => ({
          limit: () => Promise.resolve({ data: [], error: null })
        })
      }),
      insert: () => Promise.resolve({ data: [], error: null }),
      update: () => ({
        eq: () => Promise.resolve({ data: null, error: null })
      }),
      delete: () => ({
        eq: () => Promise.resolve({ error: null })
      })
    })
  })
}));

describe('TenderIntegrationService', () => {
  let service;

  beforeEach(() => {
    service = new TenderIntegrationService();
    // Mock fetch globally
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('OCDS API Integration', () => {
    const mockOcdsResponse = {
      uri: 'https://ocds-api.etenders.gov.za/api/OCDSReleases?PageNumber=1&PageSize=100&dateFrom=2025-09-15&dateTo=2025-09-22',
      version: '1.1',
      publishedDate: '2025-09-22T16:13:31Z',
      publisher: {
        name: 'National Treasury (South Africa)',
        uri: 'https://data.etenders.gov.za/',
        scheme: null,
        uid: null
      },
      license: 'https://opendatacommons.org/licenses/pddl/1-0/111',
      publicationPolicy: 'https://data.etenders.gov.za//Home/LearnMore',
      releases: [
        {
          ocid: 'ocds-9t57fa-134527',
          id: 'ocds-9t57fa-134527-2025-09-22',
          date: '2025-09-22T00:00:00Z',
          tag: ['compiled'],
          initiationType: 'tender',
          tender: {
            id: '134527',
            title: 'WAREHOUSE ROOFING REPAIRS FOR AT THE SALDANHA MAINTENANCE DEPOT',
            status: 'active',
            mainProcurementCategory: 'works',
            additionalProcurementCategories: ['works'],
            description: 'Warehouse roofing repairs for maintenance depot',
            value: { amount: 250000, currency: 'ZAR' },
            documents: [
              {
                id: '33a5aaee-236b-4276-86e2-0282b2c23d35',
                documentType: 'basic',
                title: 'NEC BLV SLD Roofing TE-2025-09-0027-106347.pdf',
                description: 'NEC BLV SLD Roofing TE-2025-09-0027-106347.pdf',
                url: 'https://www.etenders.gov.za/home/Download?blobName=33a5aaee-236b-4276-86e2-0282b2c23d35.pdf',
                datePublished: '2025-09-19T13:04:24Z',
                dateModified: '2025-09-19T13:04:24Z',
                format: 'pdf',
                language: 'en'
              }
            ],
            tenderPeriod: {
              startDate: '2025-09-22T00:00:00Z',
              endDate: '2025-10-17T11:00:00Z'
            }
          },
          planning: { rationale: '', budget: { description: ' - ' }, documents: [] },
          parties: [
            {
              name: 'Transnet SOC Ltd',
              id: '667',
              identifier: { legalName: 'Transnet SOC Ltd' },
              address: { region: 'Western Cape' },
              roles: ['buyer'],
              details: {}
            }
          ],
          buyer: { id: '667', name: 'Transnet SOC Ltd' },
          language: 'en-za',
          awards: [],
          contracts: []
        }
      ],
      links: {
        next: 'https://ocds-api.etenders.gov.za/api/OCDSReleases?PageNumber=2&PageSize=100&dateFrom=2025-09-15&dateTo=2025-09-22'
      }
    };

    test('buildOcdsApiParameters should create correct query string', () => {
      const filters = {
        dateFrom: '2025-09-15T00:00:00Z',
        dateTo: '2025-09-22T00:00:00Z'
      };

      const result = service.buildOcdsApiParameters(filters);
      expect(result).toContain('dateFrom=2025-09-15');
      expect(result).toContain('dateTo=2025-09-22');
      expect(result).toContain('PageSize=100');
      expect(result).toContain('PageNumber=1');
    });

    test('transformOcdsReleases should transform OCDS data to internal format', () => {
      const tenders = service.transformOcdsReleases(mockOcdsResponse, 'etenders.gov.za');

      expect(tenders).toHaveLength(1);
      expect(tenders[0]).toHaveProperty('id', 'ocds-ocds-9t57fa-134527');
      expect(tenders[0]).toHaveProperty('tender_number', 'OCDS-344fa-134527');
      expect(tenders[0]).toHaveProperty('title', 'WAREHOUSE ROOFING REPAIRS FOR AT THE SALDANHA MAINTENANCE DEPOT');
      expect(tenders[0]).toHaveProperty('issuing_organization', 'Transnet SOC Ltd');
      expect(tenders[0]).toHaveProperty('estimated_value', 250000);
      expect(tenders[0]).toHaveProperty('currency', 'ZAR');
      expect(tenders[0]).toHaveProperty('documents');
      expect(tenders[0].documents).toHaveLength(1);
    });

    test('extractIssuingOrganization should get buyer from parties', () => {
      const parties = mockOcdsResponse.releases[0].parties;
      const result = service.extractIssuingOrganization(parties);

      expect(result).toEqual({
        name: 'Transnet SOC Ltd',
        region: 'Western Cape'
      });
    });

    test('extractTenderDocuments should transform OCDS documents', () => {
      const documents = mockOcdsResponse.releases[0].tender.documents;
      const result = service.extractTenderDocuments(documents, 'ocds-9t57fa-134527');

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('url', documents[0].url);
      expect(result[0]).toHaveProperty('type', 'main');
      expect(result[0]).toHaveProperty('name', documents[0].title);
      expect(result[0]).toHaveProperty('priority', 2);
    });

    test('matchesCategories should filter tenders by category keywords', () => {
      const selectedCategories = ['clinics', 'hospitals'];

      // Test matching tender (contains 'maintenance')
      const tender1 = {
        title: 'Hospital Maintenance Services',
        description: 'Repair work for district hospital',
        location: 'Western Cape'
      };

      // Test non-matching tender
      const tender2 = {
        title: 'Construction of School Building',
        description: 'New educational facility',
        location: 'Gauteng'
      };

      expect(service.matchesCategories(tender1, selectedCategories)).toBe(true);
      expect(service.matchesCategories(tender2, selectedCategories)).toBe(false);
    });

    test('matchesCategories should work with multiple keyword matches', () => {
      const hospitalTender = {
        title: 'Medical Supplies and Equipment',
        description: 'Healthcare procurement for provincial clinics',
        issuing_organization: 'Department of Health',
        tender_type: 'medical supplies'
      };

      expect(service.matchesCategories(hospitalTender, ['clinics'])).toBe(true);
      expect(service.matchesCategories(hospitalTender, ['hospitals'])).toBe(true);
      expect(service.matchesCategories(hospitalTender, ['medical supplies'])).toBe(true);
    });
  });

  describe('Comprehensive Search Functionality', () => {
    test('matchesFilters should handle complex filter combinations correctly', () => {
      const tender1 = {
        title: 'School Computer Supplies',
        description: 'Educational IT equipment for primary schools',
        issuing_organization: 'Department of Education',
        location: 'Johannesburg',
        tender_type: 'goods',
        procurement_method: 'open',
        estimated_value: 50000,
        currency: 'ZAR',
        unspsc_code: '60000000'
      };

      const tender2 = {
        title: 'Hospital Maintenance Services',
        description: 'Technical maintenance for provincial hospitals',
        issuing_organization: 'Department of Health',
        location: 'Western Cape',
        tender_type: 'services',
        procurement_method: 'restricted',
        estimated_value: 200000,
        currency: 'ZAR',
        unspsc_code: '60000000'
      };

      const filters = {
        categories: ['schools', 'education supplies'],
        provinces: ['Gauteng'],
        organizations: ['Department of Education'],
        description: 'computer',
        valueRange: 'R50001-R100000'
      };

      // Tender1 should match: schools + education supplies categories + Johannesburg + Education Department + computer description + value range
      expect(service.matchesFilters(tender1, filters)).toBe(true);

      // Tender2 should NOT match: different categories, different province, different organization
      expect(service.matchesFilters(tender2, filters)).toBe(false);
    });

    test('matchesFilters should handle all filter types simultaneously', () => {
      const targetTender = {
        title: 'Healthcare Equipment Supply to Clinics',
        description: 'Medical equipment and supplies delivery service',
        issuing_organization: 'Department of Health',
        location: 'Gauteng',
        tender_type: 'goods',
        procurement_method: 'open',
        estimated_value: 75000,
        currency: 'ZAR',
        unspsc_code: '42141501'
      };

      const filters = {
        categories: ['clinics', 'medical supplies'],
        provinces: ['Gauteng', 'Limpopo', 'North West'],
        organizations: ['Department of Health', 'Provincial Department of Health'],
        description: 'medical equipment',
        procurementMethods: ['open'],
        valueRange: 'R50000-R100000'
      };

      expect(service.matchesFilters(targetTender, filters)).toBe(true);

      // Test non-matching scenarios
      const wrongProvince = { ...targetTender, location: 'Western Cape' };
      expect(service.matchesFilters(wrongProvince, filters)).toBe(false);

      const wrongValue = { ...targetTender, estimated_value: 200000 };
      expect(service.matchesFilters(wrongValue, filters)).toBe(false);

      const wrongDescription = { ...targetTender, description: 'construction work' };
      expect(service.matchesFilters(wrongDescription, filters)).toBe(false);
    });

    test('parseValueRange should handle different range formats', () => {
      expect(service.parseValueRange('R0-R50000')).toEqual([0, 50000]);
      expect(service.parseValueRange('R50001-R100000')).toEqual([50001, 100000]);
      expect(service.parseValueRange('R100000+')).toEqual([100000, null]);
      expect(service.parseValueRange('')).toEqual([0, null]);
    });

    test('matchesCategories should filter tenders by category keywords', () => {
      const selectedCategories = ['clinics', 'hospitals'];

      // Test matching tender (contains 'maintenance')
      const tender1 = {
        title: 'Hospital Maintenance Services',
        description: 'Repair work for district hospital',
        location: 'Western Cape'
      };

      // Test non-matching tender
      const tender2 = {
        title: 'Construction of School Building',
        description: 'New educational facility',
        location: 'Gauteng'
      };

      expect(service.matchesCategories(tender1, selectedCategories)).toBe(true);
      expect(service.matchesCategories(tender2, selectedCategories)).toBe(false);
    });

    test('matchesCategories should work with multiple keyword matches', () => {
      const hospitalTender = {
        title: 'Medical Supplies and Equipment',
        description: 'Healthcare procurement for provincial clinics',
        issuing_organization: 'Department of Health',
        tender_type: 'medical supplies'
      };

      expect(service.matchesCategories(hospitalTender, ['clinics'])).toBe(true);
      expect(service.matchesCategories(hospitalTender, ['hospitals'])).toBe(true);
      expect(service.matchesCategories(hospitalTender, ['medical supplies'])).toBe(true);
    });
  });

  describe('Advanced Search and Filtering', () => {
    test('getCategoryKeywords should return correct keywords for each category', () => {
      expect(service.getCategoryKeywords('clinics')).toEqual([
        'clinic', 'health centre', 'medical centre', 'primary healthcare', 'community health'
      ]);

      expect(service.getCategoryKeywords('hospitals')).toEqual([
        'hospital', 'medical center', 'provincial hospital', 'regional hospital', 'district hospital'
      ]);

      expect(service.getCategoryKeywords('timber')).toEqual([
        'timber', 'wood', 'lumber', 'sawmill', 'forestry', 'wood processing'
      ]);

      expect(service.getCategoryKeywords('feminine hygiene')).toEqual([
        'sanitary', 'pad', 'tampon', 'menstrual', 'feminine hygiene', 'hygiene product'
      ]);

      expect(service.getCategoryKeywords('construction materials')).toEqual([
        'construction', 'building material', 'cement', 'steel', 'aggregate', 'concrete'
      ]);

      expect(service.getCategoryKeywords('education supplies')).toEqual([
        'education supply', 'school supply', 'textbook', 'stationery', 'educational material'
      ]);
    });

    test('matchesCategories should handle empty categories', () => {
      const tender = { title: 'Test Tender' };

      expect(service.matchesCategories(tender, [])).toBe(true);
      expect(service.matchesCategories(tender, null)).toBe(true);
      expect(service.matchesCategories(tender, undefined)).toBe(true);
    });

    test('matchesCategories should search across multiple tender fields', () => {
      const tender = {
        title: 'School Furniture Supply',
        description: 'Educational supplies for primary school',
        issuing_organization: 'Department of Education',
        location: 'Johannesburg',
        gov_category: 'education'
      };

      expect(service.matchesCategories(tender, ['schools'])).toBe(true);
      expect(service.matchesCategories(tender, ['education supplies'])).toBe(true);
    });

    test('matchesFilters should handle partial filters correctly', () => {
      const tender = {
        title: 'Feminine Hygiene Product Supply',
        description: 'Sanitary napkins and pads for community health centers',
        issuing_organization: 'Department of Health',
        location: 'KwaZulu-Natal',
        procurement_method: 'open',
        estimated_value: 15000
      };

      // Test with only category filtering
      expect(service.matchesFilters(tender, { categories: ['feminine hygiene'] })).toBe(true);
      expect(service.matchesFilters(tender, { categories: ['clinics'] })).toBe(true);

      // Test with only organization filtering
      expect(service.matchesFilters(tender, { organizations: ['Department of Health'] })).toBe(true);
      expect(service.matchesFilters(tender, { organizations: ['Department of Education'] })).toBe(false);

      // Test with only province filtering
      expect(service.matchesFilters(tender, { provinces: ['KwaZulu-Natal'] })).toBe(true);
      expect(service.matchesFilters(tender, { provinces: ['Western Cape'] })).toBe(false);

      // Test with only description filtering
      expect(service.matchesFilters(tender, { description: 'sanitary' })).toBe(true);
      expect(service.matchesFilters(tender, { description: 'construction' })).toBe(false);

      // Test with only value range filtering
      expect(service.matchesFilters(tender, { valueRange: 'R10000-R20000' })).toBe(true);
      expect(service.matchesFilters(tender, { valueRange: 'R50000-R100000' })).toBe(false);
    });

    test('value range filtering should work with different formats', () => {
      const cheapTender = { estimated_value: 15000 };
      const mediumTender = { estimated_value: 75000 };
      const expensiveTender = { estimated_value: 250000 };

      // Small value range
      expect(service.matchesFilters(cheapTender, { valueRange: 'R0-R50000' })).toBe(true);
      expect(service.matchesFilters(mediumTender, { valueRange: 'R0-R50000' })).toBe(false);

      // Medium value range
      expect(service.matchesFilters(mediumTender, { valueRange: 'R50001-R100000' })).toBe(true);
      expect(service.matchesFilters(expensiveTender, { valueRange: 'R50001-R100000' })).toBe(false);

      // Large value range
      expect(service.matchesFilters(expensiveTender, { valueRange: 'R100000+' })).toBe(true);
      expect(service.matchesFilters(mediumTender, { valueRange: 'R100000+' })).toBe(false);
    });

    test('description search should be case-insensitive and keyword-based', () => {
      const tender = {
        title: 'SUPPLY OF MEDICAL EQUIPMENT',
        description: 'Healthcare Supplies for Provincial Hospitals',
        issuing_organization: 'Department of Health'
      };

      expect(service.matchesFilters(tender, { description: 'medical' })).toBe(true);
      expect(service.matchesFilters(tender, { description: 'MEDICAL' })).toBe(true);
      expect(service.matchesFilters(tender, { description: 'supplies' })).toBe(true);
      expect(service.matchesFilters(tender, { description: 'provincial' })).toBe(true);
      expect(service.matchesFilters(tender, { description: 'nonexistent' })).toBe(false);
      expect(service.matchesFilters(tender, { description: 'education' })).toBe(false);
    });

    test('organization filtering should match partial names', () => {
      const tender = {
        title: 'Construction Services',
        description: 'Road maintenance work',
        issuing_organization: 'Provincial Department of Education',
        location: 'Gauteng'
      };

      expect(service.matchesFilters(tender, { organizations: ['Department of Education'] })).toBe(true);
      expect(service.matchesFilters(tender, { organizations: ['Provincial Department'] })).toBe(true);
      expect(service.matchesFilters(tender, { organizations: ['Education'] })).toBe(true);
      expect(service.matchesFilters(tender, { organizations: ['Department of Health'] })).toBe(false);
    });

    test('procurement method filtering should work correctly', () => {
      const openTender = { procurement_method: 'open' };
      const restrictedTender = { procurement_method: 'restricted' };
      const competitiveTender = { procurement_method: 'competitive' };

      expect(service.matchesFilters(openTender, { procurementMethods: ['open'] })).toBe(true);
      expect(service.matchesFilters(openTender, { procurementMethods: ['open', 'restricted'] })).toBe(true);
      expect(service.matchesFilters(openTender, { procurementMethods: ['restricted'] })).toBe(false);

      expect(service.matchesFilters(restrictedTender, { procurementMethods: ['restricted'] })).toBe(true);
      expect(service.matchesFilters(competitiveTender, { procurementMethods: ['competitive'] })).toBe(true);
    });
  });

  describe('Error Handling', () => {
    test('transformSingleOcdsRelease should return null for invalid data', () => {
      const invalidRelease = { ocid: 'test-123' }; // Missing tender data
      const result = service.transformSingleOcdsRelease(invalidRelease, 'test-source');

      expect(result).toBeNull();
    });

    test('callOcdsApi should handle network failures', async () => {
      global.fetch.mockRejectedValue(new Error('Network Error'));

      await expect(service.callOcdsApi('etenders.gov.za', {}))
        .rejects
        .toThrow('Network Error');
    });

    test('callOcdsApi should handle API errors', async () => {
      global.fetch.mockResolvedValue({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      });

      await expect(service.callOcdsApi('etenders.gov.za', {}))
        .rejects
        .toThrow('OCDS API request failed: 500 Internal Server Error');
    });

    test('extractIssuingOrganization should handle empty parties', () => {
      expect(service.extractIssuingOrganization(null)).toBeNull();
      expect(service.extractIssuingOrganization([])).toBeNull();
      expect(service.extractIssuingOrganization([{}])).toEqual({
        name: 'Unknown',
        region: 'Unknown'
      });
    });
  });

  describe('Data Mapping', () => {
    test('mapProcurementMethod should handle different procurement methods', () => {
      expect(service.mapProcurementMethod('open')).toBe('open');
      expect(service.mapProcurementMethod('Open Tender')).toBe('open');
      expect(service.mapProcurementMethod('restricted')).toBe('restricted');
      expect(service.mapProcurementMethod('Competitive')).toBe('competitive');
      expect(service.mapProcurementMethod('other method')).toBe('other');
      expect(service.mapProcurementMethod(null)).toBe('open');
    });

    test('mapTenderType should map OCDS categories correctly', () => {
      expect(service.mapTenderType('goods')).toBe('goods');
      expect(service.mapTenderType('works')).toBe('works');
      expect(service.mapTenderType('services')).toBe('services');
      expect(service.mapTenderType('Goods and Services')).toBe('services');
      expect(service.mapTenderType('unknown')).toBe('services');
    });

    test('extractTenderDeadline should handle different date formats', () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString(); // Tomorrow
      expect(service.extractTenderDeadline(futureDate)).toBe(futureDate);

      // Invalid date should return default (30 days from now)
      const result = service.extractTenderDeadline('invalid-date');
      expect(result).toBeDefined();
      expect(new Date(result) > new Date()).toBe(true);
    });

    test('mapDocumentType should classify document types correctly', () => {
      expect(service.mapDocumentType('tenderNotice')).toBe('main');
      expect(service.mapDocumentType('technicalSpecifications')).toBe('specification');
      expect(service.mapDocumentType('evaluationCriteria')).toBe('evaluation');
      expect(service.mapDocumentType('contract')).toBe('award');
      expect(service.mapDocumentType('unknown')).toBe('main');
      expect(service.mapDocumentType(null)).toBe('main');
    });
  });
});
