import { mcpServers } from '../../src/mcp-servers.js';

export function initializeMcpServers(server) {
  mcpServers.forEach(mcpServer => {
    mcpServer.connect(server);
  });
}
