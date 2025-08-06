// Audit logging functionality

async function logAuditEvent(action, userId) {
    try {
        const supabase = await getSupabase(window);
        const { error } = await supabase.from("audit_log").insert({
            action,
            user_id: userId,
            timestamp: new Date().toISOString(),
        });

        if (error) throw error;
    } catch (error) {
        console.error("Error logging audit event:", error);
    }
}

async function refreshAuditLog() {
    try {
        const supabase = await getSupabase(window);
        const { data: logs, error } = await supabase
            .from("audit_log")
            .select("*")
            .order("timestamp", { ascending: false })
            .limit(100);

        if (error) throw error;

        const auditLog = document.getElementById("auditLog");
        auditLog.innerHTML = logs
            .map(
                (log) => `
                    <div>
                        <strong>${new Date(log.timestamp).toLocaleString()}</strong> - 
                        ${log.action} (User: ${log.user_id})
                    </div>
                `
            )
            .join("");
    } catch (error) {
        showError("Error loading audit log:", error);
    }
}

async function exportAuditLog() {
    try {
        const supabase = await getSupabase(window);
        const { data: logs, error } = await supabase
            .from("audit_log")
            .select("*")
            .order("timestamp", { ascending: false });

        if (error) throw error;

        const csvContent = [
            ["Timestamp", "Action", "User ID"],
            ...logs.map(log => [
                new Date(log.timestamp).toLocaleString(),
                log.action,
                log.user_id
            ])
        ].map(row => row.join(",")).join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit_log_${new Date().toISOString()}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        showError("Error exporting audit log:", error);
    }
}

// Export functions that need to be accessed from HTML
window.logAuditEvent = logAuditEvent;
window.refreshAuditLog = refreshAuditLog;
window.exportAuditLog = exportAuditLog;

export {
    logAuditEvent,
    refreshAuditLog,
    exportAuditLog
};
