# Outline MCP Server - START HERE

Welcome! This is your custom MCP server for integrating with your Outline notes app at `outline.sashi.online`.

## What is This?

This MCP (Model Context Protocol) server allows you to interact with your Outline notes through AI assistants like Claude. You can:

- Create, read, update, and delete notes
- Search through your knowledge base
- Organize documents into collections
- Automate note-taking workflows

## Quick Start (5 Minutes)

Follow these steps to get started:

### Step 1: Get Your API Key

1. Go to https://outline.sashi.online
2. Login to your account
3. Navigate to **Settings** → **API & Apps**
4. Click **Create Token**
5. Copy the API key

### Step 2: Configure the Server

```bash
# Navigate to the project
cd /Users/Sashi/outline-mcp-server

# Create environment file
cp .env.example .env

# Edit the .env file and paste your API key
nano .env
```

Your `.env` should look like:
```
OUTLINE_URL=https://outline.sashi.online
OUTLINE_API_KEY=ol_api_xxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 3: Build and Run

```bash
# Build the Docker image
docker-compose build

# Test it works
docker-compose up
```

You should see: `Outline MCP Server running on stdio`

Press Ctrl+C to stop.

### Step 4: Connect to Claude Desktop (Optional)

If you want to use this with Claude Desktop:

1. Edit your Claude config file:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
   - Linux: `~/.config/Claude/claude_desktop_config.json`

2. Add this configuration:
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

4. Test it: "List all my Outline collections"

## Documentation Overview

This project includes comprehensive documentation:

| File | Purpose |
|------|---------|
| **README.md** | Complete project documentation and API reference |
| **QUICKSTART.md** | Fast setup guide with step-by-step instructions |
| **EXAMPLES.md** | Practical usage examples and common patterns |
| **TESTING.md** | Testing procedures and troubleshooting |
| **DEPLOYMENT.md** | Production deployment and monitoring guide |
| **START_HERE.md** | This file - your starting point |

### Recommended Reading Order

1. **START_HERE.md** ← You are here
2. **QUICKSTART.md** - Get it running
3. **EXAMPLES.md** - Learn how to use it
4. **TESTING.md** - Verify everything works
5. **README.md** - Deep dive into all features
6. **DEPLOYMENT.md** - Production setup (optional)

## Available Tools

Your MCP server provides these tools:

| Tool | Purpose |
|------|---------|
| `outline_list_collections` | See all your collections |
| `outline_list_documents` | List documents with filtering |
| `outline_search_documents` | Search your notes |
| `outline_get_document` | Read a specific document |
| `outline_create_document` | Create new notes |
| `outline_update_document` | Edit existing notes |
| `outline_delete_document` | Archive or delete notes |

## Common Tasks

### View All Collections
```
"Show me all my Outline collections"
```

### Search for Something
```
"Search for 'docker' in my Outline notes"
```

### Create a Note
```
"Create a new note titled 'Meeting Notes' in collection ABC123"
```

### Read a Note
```
"Get the content of document XYZ789"
```

### Update a Note
```
"Update document XYZ789 with new content..."
```

## Project Structure

```
outline-mcp-server/
├── src/
│   └── index.ts              # Main MCP server code
├── dist/                     # Compiled JavaScript (auto-generated)
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker Compose setup
├── package.json              # Node.js dependencies
├── tsconfig.json             # TypeScript config
├── .env                      # Your API key (create this!)
├── .env.example              # Template
├── START_HERE.md             # This file
├── README.md                 # Full documentation
├── QUICKSTART.md             # Quick setup guide
├── EXAMPLES.md               # Usage examples
├── TESTING.md                # Testing guide
└── DEPLOYMENT.md             # Production guide
```

## Technology Stack

- **Language**: TypeScript
- **Runtime**: Node.js 20
- **Framework**: MCP SDK by Anthropic
- **HTTP Client**: Axios
- **Containerization**: Docker
- **API**: Outline REST API

## Key Features

### Fully Functional
- All CRUD operations (Create, Read, Update, Delete)
- Full-text search
- Collection management
- Document hierarchy support

### Docker Ready
- Pre-configured Docker setup
- Docker Compose for easy deployment
- Environment-based configuration

### MCP Compatible
- Works with Claude Desktop
- Compatible with any MCP client
- Stdio-based communication

### Well Documented
- Comprehensive guides
- Practical examples
- Troubleshooting tips
- Production best practices

## Security Notes

- **Never commit your `.env` file** - it contains your API key
- The `.gitignore` is already configured to exclude it
- Treat your API key like a password
- Rotate keys regularly in production

## Getting Help

### Documentation
- Check the relevant guide (QUICKSTART, EXAMPLES, etc.)
- All files are in Markdown and easy to read

### Outline API
- Official docs: https://www.getoutline.com/developers
- Your instance: https://outline.sashi.online

### MCP Protocol
- Documentation: https://modelcontextprotocol.io
- GitHub: https://github.com/anthropics/mcp

### Common Issues

**"Authentication failed"**
→ Check your API key in `.env`

**"Cannot connect to Outline"**
→ Verify outline.sashi.online is accessible

**"Docker won't start"**
→ Ensure Docker is running: `docker ps`

**"Tools not showing in Claude"**
→ Check config file path and restart Claude

## Next Steps

Now that you have an overview:

1. **Follow QUICKSTART.md** to get it running
2. **Try EXAMPLES.md** to learn usage patterns
3. **Run TESTING.md** to verify everything works
4. **Customize** the server for your needs
5. **Deploy** to production if needed

## Customization Ideas

You can extend this server with:

- Document templates
- Automated backups
- Comment support
- User management
- Webhook integrations
- Custom search filters
- Batch operations

All the code is in `src/index.ts` - feel free to modify!

## Project Info

- **Created**: 2024-11-16
- **Version**: 1.0.0
- **License**: MIT
- **Author**: Custom built for your homelab

## Support Your Journey

Remember:
- Start simple - get it working first
- Test each feature as you learn
- Read the error messages - they're helpful
- Experiment with different commands
- Build workflows that fit your needs

## Ready to Begin?

Head over to **QUICKSTART.md** and let's get your MCP server running! 🚀

---

**Questions?** Check the documentation files listed above.

**Found a bug?** The code is in `src/index.ts` - easy to fix!

**Want more features?** The Outline API has many more endpoints to explore!

Happy note-taking! 📝
