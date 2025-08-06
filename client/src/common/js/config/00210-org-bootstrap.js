import api from "../../services/api.js";
import uiDisplaySettingsManager from "./00200-ui-display-settings.js";

/**
 * Resolve the active organization for current user and prime the sections.
 * - If user has an active org: use it
 * - Else: fallback to EPCM
 *
 * Optionally pass a userId for local dev via opts.userId
 */
export async function bootstrapOrganizationAndSections(opts = {}) {
  try {
    const headers = {};
    if (opts.userId) headers["x-user-id"] = opts.userId;

    const { data } = await api.get("/user-settings/active-organization", {
      headers
    });

    const orgId = data?.organization_id || "90cd635a-380f-4586-a3b7-a09103b6df94";
    uiDisplaySettingsManager.setOrganization(orgId);

    // Hydrate sections early so the UI has data fast
    await uiDisplaySettingsManager.refreshSections();

    console.log("[OrgBootstrap] Active organization:", orgId, "Sections primed.");
    return { orgId };
  } catch (e) {
    console.warn("[OrgBootstrap] Failed to resolve active organization, using EPCM:", e?.message);
    uiDisplaySettingsManager.setOrganization("90cd635a-380f-4586-a3b7-a09103b6df94");
    await uiDisplaySettingsManager.refreshSections();
    return { orgId: "90cd635a-380f-4586-a3b7-a09103b6df94" };
  }
}
