import { exec } from 'child_process';

export const updateServer = (req, res) => {
    console.log('updateServer function called');
    console.log('Request method:', req.method);
    console.log('Request headers:', req.headers);

    const updateToken = req.headers['x-update-token'];
    
    // Check if the update token is valid (you should replace this with your actual token)
    const validToken = process.env.UPDATE_TOKEN || 'your_update_token_here';
    
    if (updateToken !== validToken) {
        console.log('Invalid update token');
        return res.status(401).json({ error: 'Invalid update token' });
    }

    // Execute the update script
    exec('/Users/_PropAI/simandou-ai-bundle/update_server.sh', (error, stdout, stderr) => {
        if (error) {
            console.error(`Error executing update script: ${error}`);
            return res.status(500).json({ error: 'Failed to update server' });
        }
        console.log(`Update script output: ${stdout}`);
        res.json({ message: 'Server updated successfully' });
    });
};