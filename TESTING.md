# Testing Guide

This guide helps you test your Outline MCP server to ensure everything is working correctly.

## Pre-Testing Checklist

Before testing, make sure:

- [ ] Docker is installed and running (`docker --version`)
- [ ] You have your Outline API key
- [ ] The `.env` file is created with your API key
- [ ] The Docker image is built (`docker images | grep outline-mcp`)

## Test 1: Verify Environment Setup

### Check Docker

```bash
# Verify Docker is running
docker --version
docker ps

# Should show Docker version and running containers
```

### Check Environment File

```bash
cd /Users/Sashi/outline-mcp-server

# Verify .env exists
ls -la .env

# Check contents (API key will be visible!)
cat .env
```

Expected output:
```
OUTLINE_URL=https://outline.sashi.online
OUTLINE_API_KEY=ol_api_xxxxxxxxxxxxx
```

## Test 2: Build the Docker Image

```bash
# Clean build
docker-compose build --no-cache

# Verify image was created
docker images | grep outline-mcp
```

Expected output should show the image:
```
outline-mcp-server   latest   abc123def456   2 minutes ago   XXX MB
```

## Test 3: Manual Server Test

### Start the Server

```bash
docker-compose up
```

Expected output:
```
outline-mcp-server | Outline MCP Server running on stdio
```

If you see errors:
- **Authentication error**: Check your API key
- **Connection error**: Verify outline.sashi.online is accessible
- **Module errors**: Rebuild with `docker-compose build --no-cache`

Press `Ctrl+C` to stop.

## Test 4: API Key Validation

Let's verify your API key works by testing a simple API call:

```bash
# Test API key directly with curl
curl -X POST https://outline.sashi.online/api/collections.list \
  -H "Authorization: Bearer YOUR_API_KEY_HERE" \
  -H "Content-Type: application/json" \
  -d '{"limit": 1}'
```

Expected response (success):
```json
{
  "ok": true,
  "data": [...]
}
```

Error responses:
```json
{
  "ok": false,
  "error": "authentication_required"
}
```
→ API key is invalid or missing

## Test 5: Test Each Tool

### Test Collections List

Using the MCP server (via Claude or direct testing):

**Expected Success**:
```json
{
  "ok": true,
  "data": [
    {
      "id": "...",
      "name": "...",
      "description": "..."
    }
  ]
}
```

### Test Document Creation

Create a test document:

**Parameters**:
- `title`: "Test Document"
- `collectionId`: [Get from collections list]
- `text`: "This is a test"

**Expected Success**:
```json
{
  "ok": true,
  "data": {
    "id": "newly-created-doc-id",
    "title": "Test Document",
    ...
  }
}
```

Save the document ID for further tests!

### Test Document Retrieval

Get the document you just created:

**Parameters**:
- `id`: [Document ID from creation]

**Expected Success**:
```json
{
  "ok": true,
  "data": {
    "id": "...",
    "title": "Test Document",
    "text": "This is a test"
  }
}
```

### Test Document Search

Search for your test document:

**Parameters**:
- `query`: "Test Document"

**Expected Success**:
```json
{
  "ok": true,
  "data": [
    {
      "id": "...",
      "title": "Test Document",
      ...
    }
  ]
}
```

### Test Document Update

Update your test document:

**Parameters**:
- `id`: [Document ID]
- `text`: "This is an updated test"

**Expected Success**:
```json
{
  "ok": true,
  "data": {
    "title": "Test Document",
    "text": "This is an updated test"
  }
}
```

### Test Document Deletion

Delete (archive) your test document:

**Parameters**:
- `id`: [Document ID]
- `permanent`: false

**Expected Success**:
```json
{
  "ok": true
}
```

## Test 6: Integration with MCP Client

### Test with Claude Desktop

1. **Configure Claude Desktop**:

Edit your config file:
```bash
# macOS
nano ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

Add:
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

2. **Restart Claude Desktop**

3. **Test in Claude**:
   - Start a new conversation
   - Type: "List all my Outline collections"
   - You should see Claude use the `outline_list_collections` tool

4. **Verify Tools Are Available**:
   - You should see the Outline tools in the available tools list
   - Try each tool with natural language commands

## Test 7: Error Handling

### Test Invalid API Key

1. Modify `.env` with an invalid key
2. Restart the server
3. Try listing collections

**Expected**: Error message about authentication failure

### Test Invalid Document ID

Try to get a document with ID "invalid-id-123":

**Expected**: Error message about document not found

### Test Missing Required Parameters

Try to create a document without a collection ID:

**Expected**: Error about missing required parameter

## Test 8: Performance Testing

### Test Pagination

List documents with different limits:

```
- limit: 5
- limit: 25
- limit: 100
```

Verify results are correctly limited.

### Test Search Performance

Search for common terms and verify response time is reasonable.

## Test Checklist

Use this checklist to verify all functionality:

### Environment
- [ ] Docker installed and running
- [ ] `.env` file created with valid API key
- [ ] Docker image builds successfully
- [ ] Server starts without errors

### Basic Operations
- [ ] List collections works
- [ ] List documents works
- [ ] Search documents works
- [ ] Get document works

### Document Lifecycle
- [ ] Create document works
- [ ] Update document works
- [ ] Append to document works
- [ ] Delete (archive) document works

### Advanced Features
- [ ] Create nested documents works
- [ ] Publish documents works
- [ ] Pagination works
- [ ] Collection filtering works

### Error Handling
- [ ] Invalid API key shows error
- [ ] Invalid document ID shows error
- [ ] Missing parameters show error
- [ ] Network errors are handled gracefully

### Integration
- [ ] MCP client can connect
- [ ] Tools appear in client
- [ ] Natural language commands work
- [ ] Responses are properly formatted

## Troubleshooting Test Failures

### Server Won't Start

**Issue**: `docker-compose up` fails

**Solutions**:
1. Check Docker is running: `docker ps`
2. Rebuild image: `docker-compose build --no-cache`
3. Check logs: `docker-compose logs`
4. Verify `.env` file exists and is readable

### Authentication Failures

**Issue**: "Authentication failed" errors

**Solutions**:
1. Verify API key in `.env` is correct
2. Check for extra spaces or newlines
3. Regenerate API key in Outline
4. Test API key with curl (see Test 4)

### Connection Failures

**Issue**: Cannot connect to Outline

**Solutions**:
1. Verify `outline.sashi.online` is accessible:
   ```bash
   curl https://outline.sashi.online
   ```
2. Check internet connection
3. Verify DNS resolution
4. Check firewall settings

### Tool Not Found

**Issue**: MCP client can't find tools

**Solutions**:
1. Verify server is running
2. Check MCP client configuration
3. Restart MCP client
4. Check client logs for errors
5. Verify Docker image tag matches config

### Response Format Issues

**Issue**: Unexpected response format

**Solutions**:
1. Check Outline API version compatibility
2. Verify request parameters
3. Check server logs
4. Test API endpoint directly with curl

## Automated Testing

For automated testing, you could create a test script:

```bash
#!/bin/bash
# test.sh - Run automated tests

echo "Testing Outline MCP Server..."

# Test 1: Check environment
echo "1. Checking environment..."
if [ ! -f .env ]; then
    echo "❌ .env file not found"
    exit 1
fi
echo "✓ .env file exists"

# Test 2: Build image
echo "2. Building Docker image..."
docker-compose build --quiet
echo "✓ Image built"

# Test 3: Start server
echo "3. Starting server..."
docker-compose up -d
sleep 5
echo "✓ Server started"

# Test 4: Check server is running
echo "4. Checking server status..."
docker-compose ps | grep -q "Up"
if [ $? -eq 0 ]; then
    echo "✓ Server is running"
else
    echo "❌ Server is not running"
    docker-compose logs
    exit 1
fi

# Cleanup
echo "5. Cleaning up..."
docker-compose down
echo "✓ Tests complete!"
```

Make it executable:
```bash
chmod +x test.sh
./test.sh
```

## Next Steps After Testing

Once all tests pass:

1. Document any custom configurations
2. Set up regular backups of your notes
3. Consider monitoring/logging solutions
4. Explore additional Outline API features to add
5. Share your setup with team members

## Getting Help

If tests fail and you can't resolve:

1. Check the main README.md
2. Review Outline API docs: https://www.getoutline.com/developers
3. Check MCP documentation: https://modelcontextprotocol.io
4. Review Docker logs: `docker-compose logs`
5. Check Outline server logs at outline.sashi.online

Happy testing! ✅
