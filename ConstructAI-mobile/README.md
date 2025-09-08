# ConstructAI Mobile App

## Setup Instructions

1. Ensure you have the following installed on your system:
   - Node.js (version 14 or higher)

2. Clone the ConstructAI mobile app repository:
   ```
   git clone https://github.com/Construct-AI-primary/construct_ai.git
   ```

3. Navigate to the `ConstructAI-mobile` directory:
   ```
   cd construct_ai/ConstructAI-mobile
   ```

4. Install the project dependencies:
   ```
   npm install
   ```

5. Start the Expo development server:
   ```
   npx expo start --web
   ```

   This will open the Expo development environment in your default web browser.

6. You can now test the ConstructAI mobile app's UI by interacting with the app running in the browser.

**Note on Expo CLI Setup**:
The global `expo-cli` package has been deprecated, and the new Expo CLI is now bundled within the `expo` package itself. To use the local Expo CLI, you should run the `npx expo <command>` syntax instead of relying on a global installation.

**Troubleshooting Web Bundling Issues**:
If you encounter issues with the web bundling process, such as the "Unable to resolve './services/storage' from 'src/App.tsx'" error, please try the following:

1. Verify that the `storage.ts` file is located in the correct directory relative to the `App.tsx` file.
2. Check the app's build configuration, specifically the Webpack setup, to ensure the app is properly bundling and resolving all the necessary dependencies.
3. Examine the `index.ts` (or the main entry point) file to see if there are any issues with the way the app is being bootstrapped or if there are any missing imports or setup steps.
4. Run the Expo development server in verbose mode by adding the `--verbose` flag to the `npx expo start --web` command. This will provide more detailed logs that may help identify the root cause of the issue.

If you continue to have trouble, please let me know, and I'll be happy to assist you further. I can provide remote assistance or have you share your screen so I can help you troubleshoot the web bundling issue directly.
