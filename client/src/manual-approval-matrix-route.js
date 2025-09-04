// ============================================================================
// MANUAL APPROVAL MATRIX ROUTE ADDITION
// Instructions for manually adding the approval matrix route to App.js
// ============================================================================

/*
To add the Approval Matrix route manually to client/src/App.js:

1. FIND THIS SECTION (around line 380):
   <Route path="/governance" element={<GovernancePage />} />
   <Route path="/01700-document-approval" element={<DocumentApprovalPage />} />
   <Route path="/health" element={<HealthPage />} />

2. ADD THIS LINE AFTER DocumentApprovalPage route:
   <Route path="/approval-matrix" element={<ApprovalMatrixPage />} />

3. VERIFY THE COMPLETER SECTIONS LOOKS LIKE:
   <Route path="/governance" element={<GovernancePage />} />
   <Route path="/01700-document-approval" element={<DocumentApprovalPage />} />
   <Route path="/approval-matrix" element={<ApprovalMatrixPage />} />  // ← ADD THIS LINE
   <Route path="/health" element={<HealthPage />} />

4. VERIFY IMPORT STATEMENT EXISTS:
   import ApprovalMatrixPage from "./pages/01300-governance/01300-approval-matrix-page.js";

The route will then be accessible at:
http://localhost:3001/#/approval-matrix

If you still get "Page Not Found", try the direct approach:
*/
