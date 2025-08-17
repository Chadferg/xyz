// API endpoint to fetch accordion sections
// This should mirror the structure from client-side ui-display-mappings.js
export default async function handler(req, res) {
  if (req.method === 'GET') {
    // Return the complete accordion structure that aligns with the frontend configuration
    const accordionSections = [
      {
        id: 'accordion-button-00100',
        title: 'Home',
        visible: true,
        optionId: 1,
        sector: 'global',
        allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
        links: [{ title: 'Home', url: '/home', id: 'home-link', optionId: 1 }],
        subsections: {}
      },
      {
        id: 'accordion-button-00102',
        title: 'Administration',
        visible: true,
        optionId: 2,
        sector: 'global',
        allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
        links: [
          { title: 'Administration', url: '/administration', id: 'admin-link', optionId: 2 },
          { title: 'All Documents', url: '/all-documents', id: 'all-docs-link', optionId: 200 },
          { title: 'Email Management', url: '/email-management', id: 'email-mgmt-link', optionId: 3010 },
          { title: 'Timesheet Management', url: '/timesheet', id: 'timesheet-link', optionId: 106 },
          { title: 'Travel Arrangements', url: '/travel-arrangements', id: 'travel-link', optionId: 105 }
        ],
        subsections: {}
      },
      // Information Technology section with Developer settings that includes Page Management link
      {
        id: 'accordion-button-02050',
        title: 'Information Technology',
        visible: true,
        optionId: 15,
        sector: 'contractor',
        allowedOrganizations: ["Simandou", "PropAI"],
        links: [
          { title: 'Information Technology', url: '/information-technology', id: 'it-link', optionId: 15 },
          { title: 'All Documents', url: '/all-documents', id: 'it-all-docs-link', optionId: 200 },
          { title: 'Email Management', url: '/email-management', id: 'it-email-mgmt-link', optionId: 3010 }
        ],
        subsections: {
          "accordion-button-02050-dev-settings": {
            id: 'accordion-button-02050-dev-settings',
            title: 'Developer settings',
            visible: true,
            optionId: 1501,
            sector: 'global',
            allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
            links: [
              { title: 'Chatbots', url: '/pages/02050-chatbots.html', id: 'chatbots-link', optionId: 150101 },
              { title: 'Modal Management', url: '/pages/00170-modal-management.html', id: 'modal-mgmt-link', optionId: 150102 },
              { title: 'Image Theme Settings', url: '/pages/02050-image-theme-settings.html', id: 'image-theme-link', optionId: 150103 },
              { title: 'Sector Management', url: '/information-technology/sector-management', id: 'sector-mgmt-link', optionId: 150104 },
              { title: 'UI Settings', url: '/pages/00165-ui-settings.html', id: 'ui-settings-link', optionId: 150105 },
              { title: 'Pages Management', url: '/pages/02050-page-management', id: 'pages-mgmt-link', optionId: 150106 }
            ]
          },
          "accordion-button-02050-user-settings": {
            id: 'accordion-button-02050-user-settings',
            title: 'User settings',
            visible: true,
            optionId: 1502,
            sector: 'global',
            allowedOrganizations: ["Simandou", "PropAI", "Organisations - EPCM"],
            links: [
              { title: 'Password Reset', url: '/pages/00175-password-reset.html', id: 'password-reset-link', optionId: 150201 },
              { title: 'User Management', url: '/pages/00155-user-management.html', id: 'user-mgmt-link', optionId: 150202 },
              { title: 'User Signup', url: '/pages/00150-user-signup.html', id: 'user-signup-link', optionId: 150203 }
            ]
          }
        }
      }
    ];
    
    res.status(200).json(accordionSections);
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
