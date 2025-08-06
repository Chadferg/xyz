/**
 * Update Workflow Tool
 *
 * This tool updates an existing workflow in n8n.
 */
import { BaseWorkflowToolHandler } from './base-handler.js';
import { ToolCallResult, ToolDefinition } from '../../types/index.js';
/**
 * Handler for the update_workflow tool
 */
export declare class UpdateWorkflowHandler extends BaseWorkflowToolHandler {
    /**
     * Execute the tool
     *
     * @param args Tool arguments containing workflow updates
     * @returns Updated workflow information
     */
    execute(args: Record<string, any>): Promise<ToolCallResult>;
}
/**
 * Get tool definition for the update_workflow tool
 *
 * @returns Tool definition
 */
export declare function getUpdateWorkflowToolDefinition(): ToolDefinition;
