# 🎯 Contributor Hub VS Code Extension Setup Guide

## 📦 Installation Steps

### Step 1: Install the Extension
```bash
./install-contributor-hub-extension.sh
```

### Step 2: Restart VS Code
- Close VS Code completely
- Reopen VS Code in this project directory

### Step 3: Verify Installation
The extension should auto-activate and you'll see a welcome message.

## 🔍 Where to Find Each Access Method

### 1. 🎯 Status Bar Icon (ENHANCED!)
**Location**: Bottom of VS Code window, right side
- Look for "🎯 Hub" text in the blue status bar
- **NEW**: Now shows a menu with 2 options:
  - 🌐 **Open Hub in Browser** - Starts dev server and opens the actual contributor hub interface
  - 📝 **Open Hub Code** - Opens the source code file for editing
- **If you don't see it**: The extension may not be installed properly - run the install script again

### 2. ⌨️ Keyboard Shortcut
**Shortcut**: `Cmd+Shift+H` (Mac) or `Ctrl+Shift+H` (Windows/Linux)
- Works from anywhere in VS Code
- No need to look for anything - just press the keys

### 3. 📋 Command Palette
**How to access**:
1. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
2. Type "Open Contributor Hub"
3. Press Enter

### 4. 📁 Explorer Panel
**Location**: Left sidebar in the Explorer view
- Look for "🎯 Contributor Hub" section
- Should appear below your file tree
- Contains multiple quick action buttons

### 5. 🖱️ Right-Click Context Menu
**How to access**:
- Right-click anywhere in the editor
- Right-click in the Explorer panel
- Look for "🎯 Open Contributor Hub Page" in the context menu

### 6. 🌐 Browser Integration
**How to access**:
- Use Command Palette: "🌐 Open Contributor Hub in Browser"
- Or click the browser button in the Explorer panel section

## 🚨 Troubleshooting

### Status Bar Icon Not Visible?
1. **Check if extension is installed**:
   ```bash
   ls ~/.vscode/extensions/ | grep contributor-hub
   ```

2. **Reinstall the extension**:
   ```bash
   ./install-contributor-hub-extension.sh
   ```

3. **Restart VS Code completely**

4. **Check VS Code Extensions panel**:
   - Press `Cmd+Shift+X`
   - Look for "Contributor Hub" in installed extensions

### Keyboard Shortcut Not Working?
1. **Check for conflicts**:
   - Go to VS Code Settings → Keyboard Shortcuts
   - Search for "cmd+shift+h"
   - Make sure no other extension is using this shortcut

2. **Try the Command Palette instead**:
   - `Cmd+Shift+P` → "Open Contributor Hub"

### Explorer Panel Section Missing?
1. **Make sure Explorer is open**:
   - Press `Cmd+Shift+E` to open Explorer panel
   - Look for "🎯 Contributor Hub" section below file tree

2. **Refresh the extension**:
   - Press `Cmd+Shift+P`
   - Type "Developer: Reload Window"

## 📍 Target File Location
```
/Users/_PropAI/simandou-ai-bundle/client/src/pages/00000-contributor-hub/00000-contributor-hub-page.js
```

## ✅ Success Indicators
When properly installed, you should see:
- ✅ "🎯 Hub" in the status bar (bottom-right)
- ✅ "🎯 Contributor Hub" section in Explorer panel
- ✅ Welcome message when extension activates
- ✅ Keyboard shortcut `Cmd+Shift+H` works
- ✅ Context menu items appear when right-clicking
- ✅ Development server runs on **port 3001** (not 3000)

## 🔧 Manual Installation (Alternative)
If the script doesn't work:

1. **Copy extension manually**:
   ```bash
   cp -r .vscode/extensions/contributor-hub-extension ~/.vscode/extensions/contributor-hub-1.0.0
   ```

2. **Restart VS Code**

3. **Enable the extension**:
   - Go to Extensions panel (`Cmd+Shift+X`)
   - Find "Contributor Hub"
   - Click "Enable" if needed

## 🚀 Quick Launch (Alternative Method)
If you prefer to run the contributor hub directly without VS Code:

```bash
./run-contributor-hub.sh
```

This script will:
- ✅ Check dependencies and install if needed
- ✅ Start the development server
- ✅ Automatically open the contributor hub in your browser
- ✅ Show you the URL: `http://localhost:3001/00000-contributor-hub`

## 📞 Need Help?
If you still can't find the status bar icon or other features:
1. Check that VS Code is version 1.74.0 or higher
2. Make sure you're in the correct workspace
3. Try reloading the window: `Cmd+Shift+P` → "Developer: Reload Window"
4. Try the direct launcher: `./run-contributor-hub.sh`
