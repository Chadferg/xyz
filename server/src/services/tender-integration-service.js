import { getSupabase } from '../utils/supabase-server-client.js';
import puppeteer from 'puppeteer';

class TenderIntegrationService {
  constructor() {
    this.activeMonitors = new Map();
    this.notificationQueue = [];
    this.tenderCache = new Map();
    this.historicalSearchCache = new Map();
    this.multiSourceCache = new Map();
    this.browserInstance = null;
  }

  // ============================================================================
  // WEB-BASED TENDER SCRAPING METHODS (Fallback when APIs fail)
  // ============================================================================

  async scrapeEtendersWebsite(filters) {
    console.log('[Scraper] Initializing web-based tender scraping...');

    if (!this.browserInstance) {
      await this.initializeBrowser();
    }

    try {
      // Navigate to eTenders search page
      const searchUrl = 'https://www.etenders.gov.za/home/Search';
      console.log(`[Scraper] Navigating to: ${searchUrl}`);

      await this.browserInstance.page.goto(searchUrl, {
        waitUntil: 'networkidle2',
        timeout: 30000
      });

      // Wait for the page to load
      await this.browserInstance.page.waitForTimeout(3000);

      // Check if we're on a valid page
      const currentUrl = this.browserInstance.page.url();
      console.log(`[Scraper] Current URL: ${currentUrl}`);

      // Extract tenders from the current page content
      const tenders = await this.extractTendersFromPage(filters);
      console.log(`[Scraper] Extracted ${tenders.length} tenders from web page`);

      return tenders;

    } catch (error) {
      console.error('[Scraper] Web scraping failed:', error);
      throw error;
    } finally {
      // Clean up browser after use
      if (this.browserInstance?.browser) {
        await this.browserInstance.browser.close();
        this.browserInstance = null;
      }
    }
  }

  async initializeBrowser() {
    console.log('[Scraper] Launching browser for web scraping...');

    try {
      this.browserInstance = {};

      this.browserInstance.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });

      this.browserInstance.page = await this.browserInstance.browser.newPage();
      await this.browserInstance.page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36');
      await this.browserInstance.page.setViewport({ width: 1366, height: 768 });

      console.log('[Scraper] Browser initialized successfully');
    } catch (error) {
      console.error('[Scraper] Browser initialization failed:', error);
      throw error;
    }
  }

  async extractTendersFromPage(filters) {
    console.log('[Scraper] Extracting tender data from page...');

    try {
      // Extract tender information from the page
      const tenderData = await this.browserInstance.page.evaluate(() => {
        const tenders = [];

        // Look for tender listing elements (generic selectors that might work)
        const tenderSelectors = [
          '.tender-item, .tender-listing, [data-tender], .search-results tbody tr',
          '.tender-card, .tender-result, .procurement-item',
          '[class*="tender"], [class*="procurement"]',
          'tbody tr' // Table rows in case it's a table layout
        ];

        let tenderElements = [];
        for (const selector of tenderSelectors) {
          tenderElements = Array.from(document.querySelectorAll(selector));
          if (tenderElements.length > 0) {
            console.log(`Found ${tenderElements.length} tenders using selector: ${selector}`);
            break;
          }
        }

        console.log(`Found ${tenderElements.length} tender elements`);
        tenderElements.slice(0, 5).forEach((element, index) => {
          try {
            // Extract common patterns found in government tender portals
            const title = element.querySelector('h3, h4, .title, strong, a[href*="tender"]')?.textContent?.trim() ||
                         element.textContent.substring(0, 100).split('\n')[0].trim();

            const description = element.querySelector('.description, .summary, p, span')?.textContent?.trim() ||
                               element.textContent.substring(100, 300).trim();

            const organization = element.querySelector('[class*="org"], [class*="department"], [class*="buyer"]')?.textContent?.trim();

            const location = element.querySelector('[class*="location"], [class*="province"], [class*="area"]')?.textContent?.trim();

            // Look for amounts in the text
            const text = element.textContent;
            const amountMatch = text.match(/R?\s*\d{1,3}(?:,\d{3})*(?:\.\d{2})?/);
            const value = amountMatch ? parseFloat(amountMatch[0].replace(/[,R\s]/g, '')) : 0;

            // Look for deadlines
            const deadlineMatch = text.match(/\d{1,2}[-\/]\d{1,2}[-\/]\d{4}|\d{4}[-\/]\d{1,2}[-\/]\d{1,2}/);
            const deadline = deadlineMatch ? deadlineMatch[0] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

            // Generate a reasonable tender number if we don't have one
            const ref = element.querySelector('[class*="ref"], [class*="number"]')?.textContent?.trim();
            const tenderNumber = ref || `SCR-${Date.now().toString(36).substr(-6)}-${index}`;

            if (title && (title.length > 5 || description?.length > 10)) {
              tenders.push({
                title: title || 'Untitled Tender',
                description: description || '',
                organization: organization || 'Government Department',
                location: location || 'South Africa',
                estimated_value: value || 0,
                currency: 'ZAR',
                bid_submission_deadline: deadline,
                tender_number: tenderNumber,
                external_url: window.location.href,
                documents: [] // We'll add document links if we find them
              });
            }
          } catch (elementError) {
            console.warn('Error parsing tender element:', elementError.message);
          }
        });

        return tenders;
      });

      console.log(`[Scraper] Extracted ${tenderData.length} raw tenders from page`);

      // Apply the same filtering that we use for API data
      const filteredTenders = tenderData.filter(tender =>
        this.matchesFilters(tender, filters)
      );

      console.log(`[Scraper] After filtering: ${filteredTenders.length} tenders match criteria`);

      return filteredTenders;

    } catch (error) {
      console.error('[Scraper] Error extracting tenders from page:', error);
      throw error;
    }
  }

  // Start automated tender monitoring
  async startMonitoring() {
    console.log('[TenderIntegration] Starting automated tender monitoring service...');

    // Load existing monitor configurations
    await this.loadMonitorConfigurations();

    // Schedule different monitoring intervals
    await this.scheduleHourlyMonitoring();
    await this.scheduleDailyMonitoring();
    await this.scheduleWeeklyMonitoring();

    console.log('[TenderIntegration] Automated monitoring service started successfully');
  }

  // Load monitoring configurations from database
  async loadMonitorConfigurations() {
    try {
      const supabase = getSupabase();
      const { data: monitors, error } = await supabase
        .from('tender_monitors')
        .select('*')
        .eq('is_active', true);

      if (error) throw error;

      monitors.forEach(monitor => {
        this.activeMonitors.set(monitor.id, monitor);
      });

      console.log(`[TenderIntegration] Loaded ${monitors.length} active tender monitors`);
    } catch (error) {
      console.error('[TenderIntegration] Error loading monitor configurations:', error);
    }
  }

  // Schedule hourly monitoring (for urgent categories)
  async scheduleHourlyMonitoring() {
    setInterval(async () => {
      const urgentMonitors = Array.from(this.activeMonitors.values())
        .filter(m => m.frequency === 'hourly');

      for (const monitor of urgentMonitors) {
        await this.checkForNewTenders(monitor);
      }
    }, 60 * 60 * 1000); // Every hour

    console.log('[TenderIntegration] Hourly monitoring scheduled for urgent categories');
  }

  // Schedule daily monitoring (most common)
  async scheduleDailyMonitoring() {
    setInterval(async () => {
      const dailyMonitors = Array.from(this.activeMonitors.values())
        .filter(m => m.frequency === 'daily');

      for (const monitor of dailyMonitors) {
        await this.checkForNewTenders(monitor);
      }
    }, 24 * 60 * 60 * 1000); // Every day

    console.log('[TenderIntegration] Daily monitoring scheduled');
  }

  // Schedule weekly monitoring (for categories with less urgency)
  async scheduleWeeklyMonitoring() {
    const currentTime = new Date().getTime();
    const timeUntilNextMonday = this.getTimeUntilNextWeek();
    const weeklyInterval = 7 * 24 * 60 * 60 * 1000; // 7 days

    setTimeout(() => {
      setInterval(async () => {
        const weeklyMonitors = Array.from(this.activeMonitors.values())
          .filter(m => m.frequency === 'weekly');

        for (const monitor of weeklyMonitors) {
          await this.checkForNewTenders(monitor);
        }
      }, weeklyInterval);
    }, timeUntilNextMonday);

    console.log('[TenderIntegration] Weekly monitoring scheduled for Mondays');
  }

  // Check for new tenders based on monitor configuration
  async checkForNewTenders(monitor) {
    try {
      console.log(`[TenderIntegration] Checking for new tenders for monitor: ${monitor.name}`);

      // Fetch tenders using monitor's filters
      const newTenders = await this.fetchTendersWithFilters(monitor.filters);

      // Filter to only truly new tenders (not already in cache)
      const trulyNewTenders = newTenders.filter(tender => {
        const cacheKey = `${tender.issuing_organization}-${tender.tender_number}`;
        const isNew = !this.tenderCache.has(cacheKey);

        if (isNew) {
          this.tenderCache.set(cacheKey, tender);
        }

        return isNew;
      });

      // Send notifications for new tenders
      if (trulyNewTenders.length > 0) {
        await this.sendTenderNotifications(monitor, trulyNewTenders);

        // Store notification log
        await this.logTenderNotifications(monitor, trulyNewTenders);
      }

      console.log(`[TenderIntegration] Found ${trulyNewTenders.length} new tenders for monitor: ${monitor.name}`);

    } catch (error) {
      console.error(`[TenderIntegration] Error checking tenders for monitor ${monitor.name}:`, error);

      // Send error notification
      await this.sendErrorNotification(monitor, error.message);
    }
  }

  // Fetch tenders with specific filters (NO MOCK DATA FALLBACK)
  async fetchTendersWithFilters(filters) {
    console.log('[TenderIntegration] Starting tender retrieval process');
    console.log('[TenderIntegration] Applied filters:', {
      productCategories: filters?.productCategories || 'none',
      issuingOrganizations: filters?.issuingOrganizations || 'none',
      provinces: filters?.provinces || 'all',
      valueRange: filters?.valueRange || 'any',
      procurementMethods: filters?.procurementMethods || 'any'
    });

    let allTenders = [];

    // Main data source: South African eTenders OCDS API
    const source = 'etenders.gov.za';
    console.log(`[TenderIntegration] Retrieving tenders from OCDS API: ${source}`);

    // NO FALLBACK - If OCDS API fails, we return empty array and error message
    console.log(`[TenderIntegration] Processing OCDS API source: ${source}`);
    const tenders = await this.callOcdsApi(source, filters);
    console.log(`[TenderIntegration] Retrieved ${tenders.length} tenders from OCDS API`);
    if (tenders.length > 0) {
      console.log(`[TenderIntegration] Sample tender info:`, {
        title: tenders[0].title,
        issuing_org: tenders[0].issuing_organization,
        value: tenders[0].estimated_value,
        currency: tenders[0].currency
      });
    }
    allTenders.push(...tenders);

    console.log(`[TenderIntegration] Total tenders retrieved before filtering: ${allTenders.length}`);

    // Apply additional client-side filtering for filters not handled by API
    const filteredTenders = allTenders.filter(tender =>
      this.matchesFilters(tender, filters)
    );

    console.log(`[TenderIntegration] Tenders after applying filters: ${filteredTenders.length}`);
    console.log('[TenderIntegration] Tender retrieval completed successfully from OCDS API');

    return filteredTenders;
  }

  // Call South African eTenders OCDS API
  async callOcdsApi(source, filters) {
    console.log(`[TenderIntegration] Making OCDS API call to government source: ${source}`);
    console.log(`[TenderIntegration] Requesting data with filters:`, JSON.stringify(filters, null, 2));

    const startTime = Date.now();

    try {
      // Prepare API parameters based on filters
      const apiParams = this.buildOcdsApiParameters(filters);
      const apiUrl = `https://ocds-api.etenders.gov.za/api/OCDSReleases${apiParams}`;

      console.log(`[TenderIntegration] Calling OCDS API: ${apiUrl}`);

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'User-Agent': 'ConstructAI-TenderIntegration/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`OCDS API request failed: ${response.status} ${response.statusText}`);
      }

      // Log raw response details
      console.log(`[TenderIntegration] Raw response status: ${response.status}`);
      console.log(`[TenderIntegration] Raw response headers:`, Object.fromEntries(response.headers.entries()));

      // Get response as text first to check if it's JSON
      const responseText = await response.text();
      console.log(`[TenderIntegration] Raw response body (first 200 chars): ${responseText.substring(0, 200)}`);

      let releasePackage;
      try {
        releasePackage = JSON.parse(responseText);
      } catch (parseError) {
        console.error(`[TenderIntegration] Failed to parse OCDS API response as JSON:`, parseError);
        console.error(`[TenderIntegration] Response text:`, responseText);
        throw new Error(`Invalid JSON response from OCDS API: ${parseError.message}`);
      }

      const endTime = Date.now();
      console.log(`[TenderIntegration] OCDS API call completed in ${endTime - startTime}ms`);
      console.log(`[TenderIntegration] Release package structure:`, {
        hasReleases: !!releasePackage.releases,
        releasesCount: releasePackage.releases?.length || 0,
        hasLinks: !!releasePackage.links,
        hasPublisher: !!releasePackage.publisher,
        uri: releasePackage.uri,
        version: releasePackage.version,
        publishedDate: releasePackage.publishedDate
      });

      // Transform OCDS releases to our internal format
      const tenderResults = this.transformOcdsReleases(releasePackage, source);

      console.log(`[TenderIntegration] Retrieved ${tenderResults.length} tenders from OCDS API`);

      if (tenderResults.length > 0) {
        console.log(`[TenderIntegration] Sample processed tender:`, {
          id: tenderResults[0].id,
          tender_number: tenderResults[0].tender_number,
          title: tenderResults[0].title,
          issuing_org: tenderResults[0].issuing_organization,
          external_url: tenderResults[0].external_url
        });
      }

      return tenderResults;

    } catch (error) {
      const endTime = Date.now();
      console.error(`[TenderIntegration] OCDS API call failed after ${endTime - startTime}ms:`, error);
      throw error;
    }
  }

  // Build OCDS API query parameters from filters
  buildOcdsApiParameters(filters) {
    const params = new URLSearchParams();

    // PageSize: max 20000 per page, default to 1000 for better results
    params.append('PageSize', '1000');
    params.append('PageNumber', '1');

    // Date filtering - REQUIRED fields and MUST BE date-time format (not just date)
    // API expects date-time format like '2024-01-01T00:00:00.000Z'
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (filters?.dateFrom) {
      // Convert date string to date-time format
      const dateFrom = new Date(filters.dateFrom + 'T00:00:00.000Z');
      params.append('dateFrom', dateFrom.toISOString());
    } else {
      // Default to last 30 days for broader results
      params.append('dateFrom', thirtyDaysAgo.toISOString());
    }

    if (filters?.dateTo) {
      const dateTo = new Date(filters.dateTo + 'T23:59:59.999Z');
      params.append('dateTo', dateTo.toISOString());
    } else {
      params.append('dateTo', now.toISOString());
    }

    console.log(`[TenderIntegration] OCDS API params: ${params.toString()}`);
    return '?' + params.toString();
  }

  // Transform OCDS release data to internal tender format
  transformOcdsReleases(releasePackage, source) {
    if (!releasePackage?.releases || !Array.isArray(releasePackage.releases)) {
      console.warn('[TenderIntegration] No releases found in OCDS API response');
      return [];
    }

    return releasePackage.releases
      .map(release => this.transformSingleOcdsRelease(release, source))
      .filter(tender => tender !== null); // Remove invalid transformations
  }

  // Transform single OCDS release to internal tender format
  transformSingleOcdsRelease(release, source) {
    try {
      // Skip releases without tender data
      if (!release?.tender) {
        console.warn(`[TenderIntegration] Skipping release ${release.ocid}: no tender data`);
        return null;
      }

      const tender = release.tender;

      // Extract issuing organization from parties
      const issuingOrg = this.extractIssuingOrganization(release.parties);

      // Extract procurement method and other mapped fields
      const procurementMethod = this.mapProcurementMethod(tender.procurementMethod);

      // Extract documents from tender
      const documents = this.extractTenderDocuments(tender.documents, release.ocid);

      // Generate tender number from OCID
      const tenderNumber = `OCDS-${release.ocid.split('-').pop().slice(-8)}`;

      return {
        id: `ocds-${release.ocid.replace(/[^a-zA-Z0-9]/g, '-')}`,
        tender_number: tenderNumber,
        title: tender.title || 'Untitled Tender',
        description: tender.description || '',
        tender_type: this.mapTenderType(tender.mainProcurementCategory),
        procurement_method: procurementMethod,
        estimated_value: tender.value?.amount || 0,
        currency: tender.value?.currency || 'ZAR',
        location: issuingOrg?.region || 'South Africa',
        issuing_organization: issuingOrg?.name || 'Government Department',
        unspsc_code: this.extractUNSPSCode(tender.classification),
        government_category: tender.mainProcurementCategory || 'General',
        source_organization: source,
        bid_submission_deadline: this.extractTenderDeadline(tender.tenderPeriod?.endDate),
        discovered_at: new Date().toISOString(),
        external_url: `https://ocds-api.etenders.gov.za/swagger/index.html#/OCDSReleases/ApiOCDSReleasesReleaseOcIdGet?ocId=${encodeURIComponent(release.ocid)}`,
        status: tender.status || 'active',
        ocid: release.ocid,
        documents: documents
      };

    } catch (error) {
      console.error(`[TenderIntegration] Error transforming OCDS release ${release.ocid}:`, error);
      return null;
    }
  }

  // Extract issuing organization from parties array
  extractIssuingOrganization(parties) {
    if (!Array.isArray(parties)) return null;

    // Look for party with buyer role
    const buyer = parties.find(party =>
      party.roles && party.roles.includes('buyer')
    );

    if (buyer) {
      return {
        name: buyer.name || buyer.identifier?.legalName || 'Unknown',
        region: buyer.address?.region || 'Unknown'
      };
    }

    // Fallback to any party
    const firstParty = parties[0];
    if (firstParty) {
      return {
        name: firstParty.name || firstParty.identifier?.legalName || 'Unknown',
        region: firstParty.address?.region || 'Unknown'
      };
    }

    return null;
  }

  // Map OCDS procurement method to internal format
  mapProcurementMethod(procurementMethod) {
    if (!procurementMethod) return 'open';

    const method = procurementMethod.toLowerCase();
    if (method.includes('open')) return 'open';
    if (method.includes('restricted') || method.includes('limited')) return 'restricted';
    if (method.includes('competitive')) return 'competitive';
    return 'other';
  }

  // Map OCDS tender main category to internal tender type
  mapTenderType(mainProcurementCategory) {
    if (!mainProcurementCategory) return 'services';

    const category = mainProcurementCategory.toLowerCase();
    if (category.includes('goods') || category.includes('supplies')) return 'goods';
    if (category.includes('works') || category.includes('construction')) return 'works';
    if (category.includes('services') || category.includes('consulting')) return 'services';
    return 'services';
  }

  // Extract UNSPSC code from classification
  extractUNSPSCode(classification) {
    if (!classification) return '00000000';
    if (classification.scheme === 'UNSPSC') return classification.id;
    return '00000000';
  }

  // Extract tender deadline from tender period
  extractTenderDeadline(endDate) {
    if (endDate) {
      try {
        return new Date(endDate).toISOString();
      } catch (error) {
        console.warn(`[TenderIntegration] Invalid tender deadline: ${endDate}`);
      }
    }
    // Default: 30 days from now
    return new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  }

  // Extract documents from OCDS tender
  extractTenderDocuments(documents, ocid) {
    if (!Array.isArray(documents)) return [];

    return documents
      .filter(doc => doc.url) // Only documents with URLs
      .map((doc, index) => ({
        url: doc.url,
        type: this.mapDocumentType(doc.documentType),
        source: 'government_api',
        name: doc.title || `Document ${index + 1}`,
        priority: doc.documentType === 'tenderNotice' ? 2 : 1
      }));
  }

  // Map OCDS document types to internal types
  mapDocumentType(documentType) {
    if (!documentType) return 'main';

    const type = documentType.toLowerCase();
    if (type.includes('tender') || type.includes('notice')) return 'main';
    if (type.includes('spec') || type.includes('requirement')) return 'specification';
    if (type.includes('criteria') || type.includes('evaluation')) return 'evaluation';
    if (type.includes('contract') || type.includes('award')) return 'award';
    return 'main';
  }

  // Check if tender matches monitor filters
  matchesFilters(tender, filters) {
    if (!filters) return true;

    // Category filtering (NEW: based on selected categories)
    if (filters.categories && filters.categories.length > 0) {
      if (!this.matchesCategories(tender, filters.categories)) {
        return false;
      }
    }

    // Description search (NEW: keyword search in title and description)
    if (filters.description && filters.description.trim() !== '') {
      const searchTerm = filters.description.toLowerCase().trim();
      const tenderText = `${tender.title || ''} ${tender.description || ''}`.toLowerCase();
      if (!tenderText.includes(searchTerm)) {
        return false;
      }
    }

    // Product/Service Category (UNSPSC)
    if (filters.productCategories && filters.productCategories.length > 0) {
      if (!filters.productCategories.includes(tender.unspsc_code)) {
        return false;
      }
    }

    // Issuing Organization (supports both legacy and new format)
    if (filters.organizations && filters.organizations.length > 0) {
      const matched = filters.organizations.some(org =>
        tender.issuing_organization?.toLowerCase().includes(org.toLowerCase())
      );
      if (!matched) return false;
    } else if (filters.issuingOrganizations && filters.issuingOrganizations.length > 0) {
      const matched = filters.issuingOrganizations.some(org =>
        tender.issuing_organization?.toLowerCase().includes(org.toLowerCase())
      );
      if (!matched) return false;
    }

    // Provinces
    if (filters.provinces && filters.provinces.length > 0 && filters.provinces[0] !== 'all') {
      const provinceMatched = filters.provinces.some(province =>
        tender.location?.toLowerCase().includes(province.toLowerCase())
      );
      if (!provinceMatched) return false;
    }

    // Value Range
    if (filters.valueRange) {
      const value = tender.estimated_value || 0;
      const [min, max] = this.parseValueRange(filters.valueRange);
      if (value < min || (max && value > max)) {
        return false;
      }
    }

    // Procurement Method
    if (filters.procurementMethods && filters.procurementMethods.length > 0) {
      if (!filters.procurementMethods.includes(tender.procurement_method)) {
        return false;
      }
    }

    return true;
  }

  // Check if tender matches selected categories
  matchesCategories(tender, selectedCategories) {
    if (!selectedCategories || selectedCategories.length === 0) return true;

    // Get category keywords for each selected category
    const categoryKeywords = selectedCategories.map(category =>
      this.getCategoryKeywords(category)
    ).flat();

    // Combine tender text fields for searching
    const tenderText = `${tender.title} ${tender.description} ${tender.issuing_organization} ${tender.location} ${tender.tender_type} ${tender.gov_category || ''}`.toLowerCase();

    // Check if any keyword matches
    return categoryKeywords.some(keyword => {
      const match = tenderText.includes(keyword.toLowerCase());
      if (match) {
        console.log(`[TenderIntegration] Tender "${tender.title}" matches category keyword: "${keyword}"`);
      }
      return match;
    });
  }

  // Get keywords for each category
  getCategoryKeywords(category) {
    const keywordMap = {
      'clinics': ['clinic', 'health centre', 'medical centre', 'primary healthcare', 'community health'],
      'hospitals': ['hospital', 'medical center', 'provincial hospital', 'regional hospital', 'district hospital'],
      'schools': ['school', 'education', 'primary school', 'secondary school', 'high school', 'college'],
      'timber': ['timber', 'wood', 'lumber', 'sawmill', 'forestry', 'wood processing'],
      'feminine hygiene': ['sanitary', 'pad', 'tampon', 'menstrual', 'feminine hygiene', 'hygiene product'],
      'medical supplies': ['medical supply', 'pharmaceutical', 'medication', 'healthcare supply', 'medical equipment'],
      'construction materials': ['construction', 'building material', 'cement', 'steel', 'aggregate', 'concrete'],
      'infrastructure': ['infrastructure', 'road', 'bridge', 'highway', 'water', 'sanitation', 'transport'],
      'education supplies': ['education supply', 'school supply', 'textbook', 'stationery', 'educational material'],
      'healthcare services': ['healthcare service', 'medical service', 'health program', 'clinic service']
    };

    return keywordMap[category] || [category];
  }

  // Parse value range string into min/max
  parseValueRange(rangeString) {
    const [minStr, maxStr] = rangeString.replace('R', '').split('-');
    return [parseInt(minStr), maxStr ? parseInt(maxStr) : null];
  }

  // Send notifications for new tenders
  async sendTenderNotifications(monitor, tenders) {
    try {
      const supabase = getSupabase();

      // Get users subscribed to this monitor
      const users = Array.isArray(monitor.user_ids) ? monitor.user_ids : [monitor.created_by_user_id];

      for (const userId of users) {
        for (const tender of tenders) {
          // Create in-app notification
          await this.createInAppNotification(userId, monitor, tender);

          // Send email notification (would integrate with email service)
          await this.sendEmailNotification(userId, monitor, tender);

          // Log notification attempt
          console.log(`[TenderIntegration] Notification sent to user ${userId} for tender: ${tender.title}`);
        }
      }
    } catch (error) {
      console.error('[TenderIntegration] Error sending notifications:', error);
    }
  }

  // Create in-app notification
  async createInAppNotification(userId, monitor, tender) {
    try {
      const supabase = getSupabase();

      await supabase.from('notifications').insert({
        user_id: userId,
        type: 'tender_opportunity',
        title: 'New Tender Opportunity Available',
        message: `${tender.title} - ${tender.estimated_value} ${tender.currency} in ${tender.location}`,
        data: {
          tender_id: tender.id,
          monitor_id: monitor.id,
          external_url: tender.external_url,
          tender_details: tender
        },
        is_read: false,
        created_at: new Date().toISOString()
      });
    } catch (error) {
      console.error('[TenderIntegration] Error creating in-app notification:', error);
    }
  }

  // Send email notification (placeholder for email service integration)
  async sendEmailNotification(userId, monitor, tender) {
    // In a real implementation, this would integrate with an email service like SendGrid, Mailgun, etc.
    console.log(`[TenderIntegration] Email notification would be sent to user ${userId} for tender: ${tender.title}`);

    // For now, we'll just log the notification
    // TODO: Integrate with email service
  }

  // Log tender notifications
  async logTenderNotifications(monitor, tenders) {
    try {
      const supabase = getSupabase();

      const logEntries = tenders.map(tender => ({
        monitor_id: monitor.id,
        tender_id: tender.id,
        tender_title: tender.title,
        tender_number: tender.tender_number,
        issuing_organization: tender.issuing_organization,
        estimated_value: tender.estimated_value,
        currency: tender.currency,
        location: tender.location,
        notification_sent_at: new Date().toISOString()
      }));

      await supabase.from('tender_notification_logs').insert(logEntries);

    } catch (error) {
      console.error('[TenderIntegration] Error logging notifications:', error);
    }
  }

  // Send error notification
  async sendErrorNotification(monitor, errorMessage) {
    try {
      const supabase = getSupabase();

      // Notify monitor owner of errors
      await supabase.from('notifications').insert({
        user_id: monitor.created_by_user_id,
        type: 'monitor_error',
        title: 'Tender Monitor Error',
        message: `Error in monitor "${monitor.name}": ${errorMessage}`,
        data: { monitor_id: monitor.id, error: errorMessage },
        is_read: false,
        created_at: new Date().toISOString()
      });

    } catch (error) {
      console.error('[TenderIntegration] Error sending error notification:', error);
    }
  }

  // Create new monitor configuration
  async createMonitor(monitorConfig) {
    try {
      const supabase = getSupabase();

      const monitor = {
        id: this.generateMonitorId(),
        name: monitorConfig.name,
        description: monitorConfig.description,
        frequency: monitorConfig.frequency || 'daily',
        filters: monitorConfig.filters,
        user_ids: monitorConfig.user_ids || [],
        created_by_user_id: monitorConfig.created_by_user_id,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('tender_monitors')
        .insert(monitor)
        .select()
        .single();

      if (error) throw error;

      // Add to active monitors
      this.activeMonitors.set(data.id, data);

      console.log(`[TenderIntegration] Created new monitor: ${data.name}`);

      return data;
    } catch (error) {
      console.error('[TenderIntegration] Error creating monitor:', error);
      throw error;
    }
  }

  // Update monitor configuration
  async updateMonitor(monitorId, updates) {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('tender_monitors')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', monitorId)
        .select()
        .single();

      if (error) throw error;

      // Update active monitors
      this.activeMonitors.set(data.id, data);

      console.log(`[TenderIntegration] Updated monitor: ${data.name}`);

      return data;
    } catch (error) {
      console.error('[TenderIntegration] Error updating monitor:', error);
      throw error;
    }
  }

  // Delete monitor configuration
  async deleteMonitor(monitorId) {
    try {
      const supabase = getSupabase();

      const { error } = await supabase
        .from('tender_monitors')
        .delete()
        .eq('id', monitorId);

      if (error) throw error;

      // Remove from active monitors
      this.activeMonitors.delete(monitorId);

      console.log(`[TenderIntegration] Deleted monitor: ${monitorId}`);

      return true;
    } catch (error) {
      console.error('[TenderIntegration] Error deleting monitor:', error);
      throw error;
    }
  }

  // Get mock tender templates for simulation
  getMockTenderTemplates() {
    const now = new Date();

    return [
      {
        title: "Feminine Hygiene Products Supply",
        description: "Supply and delivery of sanitary napkins, pads, and menstrual hygiene products for educational institutions and healthcare facilities",
        tender_type: "goods",
        procurement_method: "open",
        estimated_value: Math.floor(Math.random() * 50000) + 25000,
        currency: "ZAR",
        bidirectional_deadline: new Date(now.getTime() + Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
        location: "Gauteng, South Africa",
        issuing_organization: "Provincial Department of Health",
        unspsc_code: "53131601",
        government_category: "Sanitary pads/tampons"
      },
      {
        title: "Medical Disposable Supplies",
        description: "Supply of medical disposables, bandages, gloves, and personal protective equipment for healthcare facilities",
        tender_type: "goods",
        procurement_method: "open",
        estimated_value: Math.floor(Math.random() * 200000) + 75000,
        currency: "ZAR",
        bidirectional_deadline: new Date(now.getTime() + Math.random() * 60 * 24 * 60 * 60 * 1000).toISOString(),
        location: "Western Cape, South Africa",
        issuing_organization: "Provincial Department of Health",
        unspsc_code: "42141500",
        government_category: "Medical disposable supplies"
      },
      {
        title: "School Health & Hygiene Supplies",
        description: "Provision of sanitary products and health supplies for school health programs and reproductive health education",
        tender_type: "services",
        procurement_method: "restricted",
        estimated_value: Math.floor(Math.random() * 75000) + 15000,
        currency: "ZAR",
        bidirectional_deadline: new Date(now.getTime() + Math.random() * 45 * 24 * 60 * 60 * 1000).toISOString(),
        location: "KwaZulu-Natal, South Africa",
        issuing_organization: "Department of Education",
        unspsc_code: "85101701",
        government_category: "School supplies"
      },
      {
        title: "Construction Equipment Maintenance",
        description: "Maintenance and servicing of construction equipment and machinery",
        tender_type: "services",
        procurement_method: "Competitive",
        estimated_value: Math.floor(Math.random() * 500000) + 200000,
        currency: "ZAR",
        bidirectional_deadline: new Date(now.getTime() + Math.random() * 120 * 24 * 60 * 60 * 1000).toISOString(),
        location: "Gauteng, South Africa",
        issuing_organization: "Department of Public Works",
        unspsc_code: "80161701",
        government_category: "Equipment maintenance"
      }
    ];
  }

  // Utility functions
  generateMonitorId() {
    return `monitor-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getTimeUntilNextWeek() {
    const now = new Date();
    const daysUntilMonday = (8 - now.getDay()) % 7;
    const mondayMidnight = new Date(now);
    mondayMidnight.setDate(now.getDate() + (daysUntilMonday === 0 ? 7 : daysUntilMonday));
    mondayMidnight.setHours(0, 0, 0, 0);

    return mondayMidnight.getTime() - now.getTime();
  }

  // Stop monitoring service
  async stopMonitoring() {
    console.log('[TenderIntegration] Stopping automated tender monitoring service...');

    this.activeMonitors.clear();
    this.tenderCache.clear();
    this.notificationQueue.length = 0;

    console.log('[TenderIntegration] Monitoring service stopped');
  }
}

export default TenderIntegrationService;
