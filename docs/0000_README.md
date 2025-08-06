# 0000_README.md

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Approved for use
- [x] Audit completed (2025-07-09)

## Version History
- v1.2 (2025-07-09): Added AI features documentation
- v1.1 (2025-06-15): Updated deployment procedures
- v1.0 (2025-05-01): Initial version

# Construct.AI

A modern construction project management system with isolated customer deployments for maximum security and customization.

## Architecture Overview

Each customer deployment includes:
- Dedicated Render deployment
- Independent Supabase instance
- Isolated codebase
- Custom domain (e.g., customer1.construct-ai.onrender.com)

This approach provides:
- Maximum security through complete isolation
- Independent scaling and updates
- Customer-specific customizations
- Simplified maintenance

## Features

### Core Features
- AI-enhanced document management
- Team collaboration tools with real-time chat
- Project tracking with Gantt charts
- Safety management with automated compliance checks
- Contract management with AI analysis
- Role-based access control with MFA

### AI Capabilities
- Document analysis and summarization
- Automated metadata extraction
- Smart document classification
- Contract clause detection
- Compliance checking against regulations
- Vector search with semantic understanding
- Chat-based document interaction

### Technical Features
- Customizable workflows with Flowise integration
- Real-time updates and notifications
- Document numbering system with organization-based rules
- Isolated customer deployments
- Automated testing and validation

## Quick Start

1. Clone the repository
```bash
git clone https://github.com/yourusername/construct-ai.git your-customer-name
cd your-customer-name
```

2. Create new repository for customer
```bash
git remote remove origin
git remote add origin https://github.com/yourusername/customer-construct-ai.git
git push -u origin main
```

3. Install dependencies
```bash
npm install
```

4. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. Start the development server
```bash
npm run dev
```

## Production Setup

### Supabase Configuration
1. Create new project in Supabase
2. Configure authentication providers
3. Run database migrations:
```bash
psql -h YOUR_SUPABASE_URL -p 5432 -U postgres -d postgres -f sql/create_projects_table.sql
```
4. Set up Row Level Security policies
5. Configure storage buckets

### Render Deployment
1. Create new Web Service
2. Connect to customer repository
3. Configure environment variables:
   - SUPABASE_URL
   - SUPABASE_KEY  
   - SUPABASE_JWT_SECRET
   - NODE_ENV=production
4. Set build command: `npm run build`
5. Set start command: `npm start`
6. Configure custom domain and SSL
7. Set up auto-deploy from main branch

## Version Management

The system uses a careful update process to preserve customer-specific configurations:
- UI display settings stored in Supabase
- Custom workflows and preferences
- Role configurations
- Customer-specific features

See [Migration Guide](docs/0000_MIGRATION_EXECUTION_GUIDE.md) for detailed procedures on:
- Updating customer deployments
- Preserving configurations
- Handling database migrations
- Emergency procedures

## Documentation

- [Getting Started](docs/0100_GETTING_STARTED.md)
- [System Architecture](docs/0200_SYSTEM_ARCHITECTURE.md)
- [Database Schema](docs/0300_DATABASE_SCHEMA.md)
- [Security Model](docs/0400_SECURITY_MODEL.md)
- [Supabase Integration](docs/0500_SUPABASE.md)
- [Company Management](docs/0600_COMPANY_MANAGEMENT.md)
- [UI Settings](docs/0700_UI_SETTINGS.md)
- [Client JS](docs/0800_CLIENT_JS.md)
- [Documentation Guide](docs/0000_DOCUMENTATION_GUIDE.md)
- [Core Components](docs/1000_CORE_COMPONENTS.md)
- [AI Document Analysis](docs/AI_DOCUMENT_ANALYSIS_SYSTEM_STATUS.md)
- [Document Numbering System](docs/1600_DOCUMENT_NUMBERING_SYSTEM.md)
- [Migration Guide](docs/0000_MIGRATION_EXECUTION_GUIDE.md)
- [Upsert Modal AI Plan](docs/1650_UPSERT_FILE_MODAL_AI_ENHANCEMENT_PLAN.md)

## Development

### Local Development
```bash
npm run dev
```
Access at: http://localhost:3000

### Production Deployment
```bash
# Automatic deployment through Render
git push origin main
```

## Security

- Complete deployment isolation
- Independent database
- Separate authentication system
- Isolated file storage
- Customer-specific domain

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## Maintenance

### Updates

Base template:
```bash
# In base repository
git commit -m "Update: New feature"
git push origin main
```

Customer-specific:
```bash
# In customer repository
git commit -m "Customer: Custom feature"
git push origin main
```

### Configuration Preservation

Before any update:
1. Backup Supabase data
2. Export UI settings
3. Document custom features
4. Test in staging

After update:
1. Verify configurations
2. Test custom features
3. Check integrations
4. Monitor performance

See [Version Management Guide](docs/VERSION_MANAGEMENT.md) for detailed procedures.

### Monitoring

Each deployment includes:
- Independent logging
- Error tracking
- Custom monitoring
- Usage analytics

## Troubleshooting

### Common Issues

**Database Connection Errors**
- Verify SUPABASE_URL and SUPABASE_KEY in .env
- Check network connectivity to Supabase
- Validate database permissions

**Build Failures**
- Clear node_modules and reinstall dependencies
- Check for version conflicts in package.json
- Verify Node.js version compatibility

**Authentication Issues**  
- Confirm JWT secret matches Supabase configuration
- Check allowed redirect URLs in Supabase auth settings
- Verify CORS configuration

**AI Feature Problems**
- Check Flowise API endpoint connectivity
- Verify document processing permissions
- Monitor vector search index status

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
