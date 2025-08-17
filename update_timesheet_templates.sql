-- Update timesheet templates to be construction/engineering related
UPDATE timesheet_templates 
SET 
  name = 'Weekly Construction Tasks',
  tasks = '[{"fri":8,"mon":8,"sat":0,"sun":0,"thu":8,"tue":8,"wed":8,"project":"Foundation Work","description":"Excavation and Concrete Pouring"},{"fri":8,"mon":8,"sat":0,"sun":0,"thu":8,"tue":8,"wed":8,"project":"Structural Framing","description":"Steel and Timber Framing"},{"fri":8,"mon":8,"sat":0,"sun":0,"thu":8,"tue":8,"wed":8,"project":"Mechanical Installation","description":"HVAC and Plumbing Systems"},{"fri":4,"mon":4,"sat":0,"sun":0,"thu":4,"tue":4,"wed":4,"project":"Site Management","description":"Safety Inspections and Coordination"}]'
WHERE name LIKE '%Development%';

UPDATE timesheet_templates 
SET 
  name = 'Weekly Engineering Tasks',
  tasks = '[{"fri":8,"mon":8,"sat":0,"sun":0,"thu":8,"tue":8,"wed":8,"project":"Structural Analysis","description":"Load Calculations and Modeling"},{"fri":6,"mon":6,"sat":0,"sun":0,"thu":6,"tue":6,"wed":6,"project":"Design Review","description":"Engineering Drawings Review"},{"fri":2,"mon":2,"sat":0,"sun":0,"thu":2,"tue":2,"wed":2,"project":"Quality Assurance","description":"Materials Testing and Inspection"}]'
WHERE name LIKE '%Design%';

UPDATE timesheet_templates 
SET 
  name = 'Weekly Project Management Tasks',
  tasks = '[{"fri":4,"mon":4,"sat":0,"sun":0,"thu":4,"tue":4,"wed":4,"project":"Construction Management","description":"Site Supervision"},{"fri":2,"mon":2,"sat":0,"sun":0,"thu":2,"tue":2,"wed":2,"project":"Subcontractor Coordination","description":"Vendor Management"},{"fri":2,"mon":2,"sat":0,"sun":0,"thu":2,"tue":2,"wed":2,"project":"Progress Reporting","description":"Client Updates and Documentation"}]'
WHERE name LIKE '%Project Management%';

UPDATE timesheet_templates 
SET 
  name = 'Weekly Administrative Tasks',
  tasks = '[{"fri":2,"mon":2,"sat":0,"sun":0,"thu":2,"tue":2,"wed":2,"project":"Permit Processing","description":"Building Permits and Approvals"},{"fri":3,"mon":3,"sat":0,"sun":0,"thu":3,"tue":3,"wed":3,"project":"Documentation","description":"As-Built Drawings and Reports"},{"fri":3,"mon":3,"sat":0,"sun":0,"thu":3,"tue":3,"wed":3,"project":"Procurement","description":"Material Ordering and Tracking"}]'
WHERE name LIKE '%Administrative%';
