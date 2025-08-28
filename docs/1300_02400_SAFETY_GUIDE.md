# 02400 Safety Guide

## Status
- [x] Initial draft
- [ ] Tech review
- [ ] Approved for use
- [ ] Audit completed

## Version History
- v1.0 (2025-08-27): Initial Safety Page Guide

## Overview
Documentation for the Safety page (02400) covering health and safety, risk management, and incident reporting.

## Accordion Integration
Added contractor vetting sub-section:
```javascript
{
  id: 'accordion-button-02400',
  title: 'Safety',
  display_order: 2400,
  subsections: {
    '02400-1': {
      title: 'Contractor Vetting',
      links: [{ url: '/contractor-vetting' }]
    }
  }
}
```

## Page Structure
**File Location:** `client/src/pages/02400-safety`
```javascript
export default function SafetyPage() {
  return (
    <PageLayout>
      <SafetyDashboard />
      <HealthAndSafety />
      <RiskManagement />
      <IncidentReporting />
    </PageLayout>
  );
}
```

## Requirements
1. Use 02400-series safety components (02401-02499)
2. Implement health and safety workflows
3. Support risk management tools
4. Maintain incident reporting systems

## Implementation
```bash
node scripts/safety-system/setup.js --full-config
```

## Related Documentation
- [0600_HEALTH_AND_SAFETY.md](../docs/0600_HEALTH_AND_SAFETY.md)
- [0700_RISK_MANAGEMENT.md](../docs/0700_RISK_MANAGEMENT.md)
- [0800_INCIDENT_REPORTING.md](../docs/0800_INCIDENT_REPORTING.md)

## Status
- [x] Core safety dashboard implemented
- [ ] Health and safety module integration
- [ ] Risk management tools
- [ ] Incident reporting system

## Version History
- v1.0 (2025-08-27): Initial safety page structure
