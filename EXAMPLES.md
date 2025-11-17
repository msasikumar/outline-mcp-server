# Usage Examples

This document provides practical examples of using the Outline MCP server.

## Getting Started

First, make sure you've completed the setup in QUICKSTART.md and have your server configured.

## Example 1: Exploring Your Outline Workspace

### List All Collections

**Natural Language (via Claude)**:
```
Show me all my Outline collections
```

**Expected Response**:
```json
{
  "ok": true,
  "data": [
    {
      "id": "abc123...",
      "name": "Engineering",
      "description": "Technical documentation",
      "color": "#4E5C6E"
    },
    {
      "id": "def456...",
      "name": "Personal Notes",
      "description": "Personal knowledge base",
      "color": "#2BC2A5"
    }
  ]
}
```

### List Documents in a Collection

**Natural Language**:
```
List all documents in collection abc123
```

This calls `outline_list_documents` with `collectionId: "abc123"`

## Example 2: Searching for Information

### Basic Search

**Natural Language**:
```
Search for documents about "Docker containers" in Outline
```

**Tool Call**: `outline_search_documents`
- `query`: "Docker containers"

### Search in Specific Collection

**Natural Language**:
```
Search for "API integration" in my Engineering collection (abc123)
```

**Tool Call**: `outline_search_documents`
- `query`: "API integration"
- `collectionId`: "abc123"

## Example 3: Reading Documents

### Get Document by ID

**Natural Language**:
```
Get the content of document xyz789
```

**Expected Response**:
```json
{
  "ok": true,
  "data": {
    "id": "xyz789",
    "title": "Docker Setup Guide",
    "text": "# Docker Setup\n\nThis guide covers...",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-20T14:45:00.000Z",
    "publishedAt": "2024-01-15T11:00:00.000Z",
    "collectionId": "abc123"
  }
}
```

## Example 4: Creating Documents

### Create a Simple Document

**Natural Language**:
```
Create a new document in my Engineering collection (abc123) titled "MCP Server Setup" with the following content:

# MCP Server Setup

This document describes how to set up an MCP server.

## Prerequisites
- Docker installed
- API key configured
```

**Tool Call**: `outline_create_document`
- `title`: "MCP Server Setup"
- `collectionId`: "abc123"
- `text`: The markdown content
- `publish`: false (draft by default)

### Create and Publish Immediately

**Natural Language**:
```
Create and publish a document titled "Quick Note" in collection abc123 with text "This is a quick note."
```

**Tool Call**: `outline_create_document`
- `title`: "Quick Note"
- `collectionId`: "abc123"
- `text`: "This is a quick note."
- `publish`: true

### Create Nested Document

**Natural Language**:
```
Create a child document under parent document xyz789 titled "Sub-section" in collection abc123
```

**Tool Call**: `outline_create_document`
- `title`: "Sub-section"
- `collectionId`: "abc123"
- `parentDocumentId`: "xyz789"

## Example 5: Updating Documents

### Update Document Title and Content

**Natural Language**:
```
Update document xyz789 with title "Docker Setup Guide (Updated)" and add this new section:

## Troubleshooting
- Check Docker daemon is running
- Verify network connectivity
```

**Tool Call**: `outline_update_document`
- `id`: "xyz789"
- `title`: "Docker Setup Guide (Updated)"
- `text`: The complete new content

### Append Content to Document

**Natural Language**:
```
Append the following to document xyz789:

## Additional Resources
- https://docs.docker.com
- https://www.docker.com/blog
```

**Tool Call**: `outline_update_document`
- `id`: "xyz789"
- `text`: The content to append
- `append`: true

### Publish a Draft Document

**Natural Language**:
```
Publish document xyz789
```

**Tool Call**: `outline_update_document`
- `id`: "xyz789"
- `publish`: true

## Example 6: Deleting Documents

### Archive a Document (Soft Delete)

**Natural Language**:
```
Archive document xyz789
```

**Tool Call**: `outline_delete_document`
- `id`: "xyz789"
- `permanent`: false

### Permanently Delete a Document

**Natural Language**:
```
Permanently delete document xyz789
```

**Tool Call**: `outline_delete_document`
- `id`: "xyz789"
- `permanent`: true

## Example 7: Workflow Examples

### Daily Standup Notes

**Natural Language**:
```
Create a daily standup note for today in my Personal Notes collection (def456):

# Daily Standup - 2024-01-20

## Yesterday
- Completed MCP server integration
- Fixed Docker configuration issues

## Today
- Documentation review
- Testing MCP tools

## Blockers
- None
```

### Meeting Notes Template

**Natural Language**:
```
Create a new meeting notes document in collection abc123 titled "Team Meeting - 2024-01-20":

# Team Meeting - January 20, 2024

## Attendees
-

## Agenda
1.
2.
3.

## Notes


## Action Items
- [ ]
- [ ]

## Next Meeting
Date:
```

### Knowledge Base Article

**Natural Language**:
```
Create a new KB article in collection abc123 titled "How to Deploy with Docker":

# How to Deploy with Docker

## Overview
This guide explains the deployment process using Docker containers.

## Prerequisites
- Docker installed
- Docker Compose
- Environment variables configured

## Steps
1. Build the image: `docker build -t myapp .`
2. Run the container: `docker run -d -p 8080:8080 myapp`
3. Verify deployment: `docker ps`

## Troubleshooting
See the troubleshooting section in the main documentation.
```

## Example 8: Advanced Use Cases

### Bulk Document Search and Update

**Natural Language**:
```
Search for all documents containing "TODO" and list them so I can review
```

Then follow up with updates to specific documents.

### Creating Document Hierarchies

1. Create parent document:
   ```
   Create a document titled "API Documentation" in collection abc123
   ```

2. Note the returned document ID (e.g., `parent123`)

3. Create child documents:
   ```
   Create a child document under parent123 titled "Authentication" in collection abc123
   Create a child document under parent123 titled "Endpoints" in collection abc123
   Create a child document under parent123 titled "Error Handling" in collection abc123
   ```

### Document Migration

**Natural Language**:
```
Get the content of document old123, then create a new document with the same content in collection new456
```

## Tips for Effective Usage

1. **Get Collection IDs First**: Always list collections first to get their IDs
2. **Use Search**: Search is powerful - use it to find documents quickly
3. **Draft First**: Create documents as drafts, review, then publish
4. **Markdown Format**: All content is in Markdown - use proper formatting
5. **Document IDs**: Save important document IDs for quick access
6. **Nested Structure**: Use parent documents to organize hierarchically
7. **Append for Logs**: Use append mode for log-style documents

## Common Patterns

### Pattern: Create → Review → Publish
```
1. Create document (publish: false)
2. Get document to review
3. Update if needed
4. Publish when ready
```

### Pattern: Search → Read → Update
```
1. Search for relevant documents
2. Get specific document content
3. Update with new information
```

### Pattern: Organize with Hierarchy
```
1. Create main topic document
2. Create sub-topic documents with parentDocumentId
3. Build knowledge tree structure
```

## Error Handling

If you encounter errors:

**Authentication Error**:
```
Error: Authentication failed
→ Check your API key in .env file
```

**Not Found Error**:
```
Error: Document not found
→ Verify the document ID is correct
→ Check if document was deleted
```

**Permission Error**:
```
Error: Forbidden
→ Verify you have edit permissions
→ Check if collection is accessible
```

## Next Steps

- Experiment with different commands
- Build workflows that fit your needs
- Combine multiple operations
- Automate repetitive tasks

Happy documenting! 📚
