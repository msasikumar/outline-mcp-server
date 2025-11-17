# Quick Start Guide

Get your Outline MCP server up and running in 5 minutes!

## Step-by-Step Setup

### 1. Get Your Outline API Key

1. Open your browser and go to: `https://outline.sashi.online`
2. Log in to your account
3. Click on your profile (top-right corner)
4. Select **Settings**
5. Navigate to **API & Apps** in the sidebar
6. Click **Create Token** or **New API Key**
7. **Copy the API key** - you'll need it in the next step!

### 2. Configure the Server

```bash
# Navigate to the project directory
cd /Users/Sashi/outline-mcp-server

# Create your environment file
cp .env.example .env

# Edit the .env file (use nano, vim, or any text editor)
nano .env
```

Paste your API key:
```
OUTLINE_URL=https://outline.sashi.online
OUTLINE_API_KEY=ol_api_xxxxxxxxxxxxxxxxxxxxxxxxx
```

Save and exit (Ctrl+X, then Y, then Enter if using nano)

### 3. Build the Docker Image

```bash
# Build the Docker image
docker-compose build

# This will take a few minutes the first time
```

Or build with a specific tag for MCP client usage:
```bash
docker build -t outline-mcp-server .
```

### 4. Test the Server

```bash
# Run a quick test
docker-compose up

# You should see: "Outline MCP Server running on stdio"
# Press Ctrl+C to stop
```

### 5. Configure with Claude Desktop (Optional)

If you want to use this with Claude Desktop:

1. Find your Claude Desktop config file:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. Add the Outline server configuration:

```json
{
  "mcpServers": {
    "outline": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--env-file",
        "/Users/Sashi/outline-mcp-server/.env",
        "outline-mcp-server"
      ]
    }
  }
}
```

3. Restart Claude Desktop

4. You should now see the Outline tools available!

### 6. Verify It Works

Test with a simple command in Claude:

```
"List all my Outline collections"
```

You should get a response with your collections!

## Common First Commands

Try these commands to explore your Outline workspace:

1. **See all collections**:
   ```
   List all my Outline collections
   ```

2. **Search for something**:
   ```
   Search for "docker" in my Outline notes
   ```

3. **List recent documents**:
   ```
   Show me the latest documents in Outline
   ```

4. **Create a test document**:
   ```
   Create a new document in Outline titled "Test Document"
   in collection [COLLECTION_ID] with the text "This is a test"
   ```

   (You'll need to get a collection ID from step 1 first)

## Next Steps

- Read the full README.md for detailed documentation
- Explore all available tools
- Customize the server for your needs
- Add more Outline API endpoints if needed

## Troubleshooting

### "Authentication failed"
- Double-check your API key in `.env`
- Make sure there are no extra spaces
- Verify the key is still valid in Outline settings

### "Cannot connect to Outline"
- Check that `outline.sashi.online` is accessible
- Verify your internet connection
- Try accessing the URL in your browser

### "Docker errors"
- Ensure Docker is running: `docker ps`
- Rebuild the image: `docker-compose build --no-cache`
- Check Docker logs: `docker-compose logs`

### "MCP server not showing up in Claude"
- Verify the config file path is correct
- Check that the Docker image tag matches: `outline-mcp-server`
- Restart Claude Desktop completely
- Check Claude Desktop logs for errors

## Need Help?

- Check the main README.md for detailed information
- Review Outline API docs: https://www.getoutline.com/developers
- Review MCP docs: https://modelcontextprotocol.io

Happy note-taking! 📝
