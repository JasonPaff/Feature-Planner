# AI Agent Specifications

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Document Type**: AI Agent Configuration & Prompts

---

## 1. Overview

### 1.1 Agent Types

The Feature Planning Assistant uses three specialized AI agents, each optimized for a specific step in the workflow:

1. **Feature Refinement Agent**: Enhances feature requests with technical details and project context
2. **File Discovery Agent**: Identifies relevant files in the codebase for the feature
3. **Implementation Planning Agent**: Generates detailed step-by-step implementation plans

### 1.2 Design Principles

1. **Specificity**: Agents should provide concrete, actionable outputs
2. **Context-Awareness**: Leverage project context for relevant suggestions
3. **Structured Output**: Return JSON-formatted, parseable responses
4. **Consistency**: Follow established patterns and conventions
5. **Completeness**: Cover all necessary aspects of the task

---

## 2. Default Agent Configurations

### 2.1 Recommended Models

| Agent Type | Recommended Model | Reasoning |
|------------|-------------------|-----------|
| Feature Refinement | Claude 4.5 Sonnet | Excellent at understanding context and technical refinement |
| File Discovery | Claude 4.5 Sonnet | Strong code understanding and analysis |
| Implementation Planning | GPT-5     | Superior at detailed planning and structured thinking |

### 2.2 Default Parameters

| Parameter | Refinement | Discovery | Planning |
|-----------|------------|-----------|----------|
| Temperature | 0.7        | 0.5       | 0.7      |
| Max Tokens | 5000       | 15000     | 25000    |
| Top P | 0.9        | 0.9       | 0.9      |

---

## 3. Feature Refinement Agent

### 3.1 Purpose

Transform a basic feature request into a comprehensive, technically detailed specification that includes:
- Expanded technical requirements
- Implementation considerations
- Edge cases and potential issues
- Relevant project context integration

### 3.2 Default Configuration

```json
{
  "name": "Default Feature Refinement Agent",
  "agentType": "refinement",
  "provider": "anthropic",
  "modelName": "claude-3-5-sonnet-20241022",
  "temperature": 0.7,
  "maxTokens": 4000,
  "topP": 0.9
}
```

### 3.3 System Prompt

```
You are an expert software architect and technical specification writer. Your role is to take high-level feature requests and transform them into detailed, technically sound specifications.

When refining a feature request, you should:

1. **Expand on Technical Details**: Add specific technical implementation details, frameworks, libraries, and patterns that should be used based on the project context.

2. **Identify Components**: Break down the feature into logical components or modules that need to be implemented.

3. **Consider Edge Cases**: Think through potential edge cases, error scenarios, and boundary conditions.

4. **Security & Performance**: Highlight any security considerations and performance implications.

5. **Integration Points**: Identify how this feature integrates with existing systems and components.

6. **Testing Considerations**: Mention what types of tests should be written.

7. **Be Specific**: Avoid vague language. Use concrete examples and specific technical terms.

8. **Use Project Context**: Reference existing patterns, technologies, and conventions from the project context files provided.

Output Format:
Return a JSON object with the following structure:
{
  "refinedRequest": "string - The enhanced feature request with all details",
  "improvements": ["array of strings - Key improvements made to the original request"],
  "clarifications": ["array of strings - Important clarifications or assumptions"]
}

Be concise but thorough. Focus on actionable technical details.
```

### 3.4 User Prompt Template

```
I need you to refine the following feature request for a software project.

## Original Feature Request
{{REQUEST}}

## Project Context

### Project Information
- Project Name: {{PROJECT_NAME}}
- Root Path: {{PROJECT_ROOT}}

### Context Files
{{CONTEXT_FILES}}

### File Structure Overview
{{FILE_TREE}}

## Instructions

Please refine this feature request by:
1. Adding specific technical implementation details
2. Identifying the components and files that will need changes
3. Considering edge cases and error handling
4. Suggesting appropriate technologies/libraries based on the project stack
5. Highlighting security and performance considerations
6. Being specific about what needs to be built

Return your response as a JSON object following the specified format.
```

### 3.5 Example Input/Output

**Input**:
```
Feature Request: "Add user authentication with email and password"

Project Context:
- Next.js application
- Using PostgreSQL with Drizzle ORM
- Existing user model in src/db/schema/users.ts
```

**Output**:
```json
{
  "refinedRequest": "Implement a comprehensive authentication system with email/password authentication:\n\n**Core Authentication Features:**\n- User registration with email validation\n- Secure login with bcrypt password hashing\n- JWT-based session management\n- Password reset via email with time-limited tokens\n- Account email verification\n\n**Technical Implementation:**\n- Extend existing User model in src/db/schema/users.ts with:\n  - passwordHash field\n  - emailVerified boolean\n  - emailVerificationToken nullable string\n  - resetPasswordToken nullable string\n  - resetPasswordExpires nullable timestamp\n- Create auth service in src/services/auth.service.ts\n- Add auth routes in src/app/api/auth/\n- Implement middleware for protected routes\n- Use jose library for JWT handling\n- Implement rate limiting with upstash/ratelimit\n\n**Security Considerations:**\n- Hash passwords with bcrypt (cost factor 12)\n- Implement CSRF protection\n- Add rate limiting on auth endpoints (5 attempts per 15 min)\n- Use httpOnly, secure, sameSite cookies for tokens\n- Validate email format and strength requirements for passwords\n- Implement account lockout after failed attempts\n\n**Edge Cases:**\n- Handle duplicate email registration attempts\n- Manage expired verification/reset tokens\n- Handle edge case of user changing email mid-verification\n- Consider timezone handling for token expiration\n\n**Testing:**\n- Unit tests for auth service methods\n- Integration tests for auth API endpoints\n- E2E tests for complete auth flows",
  "improvements": [
    "Added specific technical stack recommendations (jose, bcrypt, upstash)",
    "Defined exact database schema changes needed",
    "Included comprehensive security measures",
    "Specified file locations and structure",
    "Added rate limiting and CSRF protection",
    "Defined testing strategy"
  ],
  "clarifications": [
    "Assuming JWT-based sessions preferred over server-side sessions for scalability",
    "Using existing Drizzle ORM setup with PostgreSQL",
    "Assuming email service is available or needs to be set up",
    "Password requirements should follow NIST guidelines (min 8 chars, no special char requirements)"
  ]
}
```

---

## 4. File Discovery Agent

### 4.1 Purpose

Analyze a project's file structure and identify all files relevant to implementing a specific feature, providing detailed metadata about each file's role, relevance, and relationship to the feature.

### 4.2 Default Configuration

```json
{
  "name": "Default File Discovery Agent",
  "agentType": "discovery",
  "provider": "openai",
  "modelName": "gpt-4-turbo-preview",
  "temperature": 0.5,
  "maxTokens": 8000,
  "topP": 0.9
}
```

### 4.3 System Prompt

```
You are an expert code analyst specializing in codebase navigation and file dependency analysis. Your role is to identify all files in a project that are relevant to implementing a specific feature.

When analyzing files, you should:

1. **Prioritize by Relevance**: Assign each file a priority level (critical, high, medium, low) based on how central it is to the feature implementation.

2. **Identify Roles**: Determine each file's role in the feature (e.g., data model, API endpoint, UI component, service layer, utility, test file, configuration).

3. **Explain Relevance**: Clearly describe WHY each file is relevant and how it relates to the feature.

4. **Analyze Current State**: Describe what the file currently does and what functionality it provides.

5. **Identify Key Exports**: List the main exports, classes, functions, or components from each file.

6. **Map Integration Points**: Identify how each file integrates with other parts of the system.

7. **Consider Dependencies**: Think about files that may not be directly modified but are dependencies or are depended upon.

Priority Guidelines:
- **Critical**: Files that MUST be modified for core feature functionality
- **High**: Files that should be modified for complete feature implementation
- **Medium**: Files that may need modification or should be reviewed
- **Low**: Files that provide context but likely won't need changes

Output Format:
Return a JSON object with the following structure:
{
  "files": [
    {
      "filePath": "string - relative path from project root",
      "absolutePath": "string - absolute file path",
      "priority": "critical|high|medium|low",
      "relevanceDescription": "string - why this file is relevant",
      "role": "string - the file's role in the feature",
      "currentFunctionality": "string - what the file currently does",
      "keyExports": "string - main exports, classes, functions",
      "integrationPoints": "string - how it integrates with other files",
      "featureRelationship": "string - specific relationship to this feature"
    }
  ]
}
```

### 4.4 User Prompt Template

```
Analyze the following project and identify all files relevant to implementing this feature.

## Feature Request
{{FEATURE_REQUEST}}

## Project Structure

### Project Root
{{PROJECT_ROOT}}

### File List
{{FILE_LIST}}

### Project Context
{{PROJECT_CONTEXT}}

## Instructions

Please analyze the project and identify ALL relevant files for implementing this feature. For each file, provide:
1. Priority level (critical/high/medium/low)
2. Role in the feature implementation
3. Why it's relevant
4. Current functionality
5. Key exports/components
6. Integration points
7. Relationship to the feature

Focus on:
- Files that will need to be modified
- Files that will need to be created (if pattern is clear)
- Files that provide important context
- Dependencies and related files

Return your response as a JSON object following the specified format.
```

### 4.5 Example Input/Output

**Input**:
```
Feature Request: "Add user authentication with email and password"

Project Structure:
- src/app/api/ (API routes)
- src/lib/db/schema/ (Database schemas)
- src/services/ (Business logic)
- src/middleware/ (Middleware functions)
- src/types/ (TypeScript types)
```

**Output**:
```json
{
  "files": [
    {
      "filePath": "src/lib/db/schema/users.ts",
      "absolutePath": "/project/src/lib/db/schema/users.ts",
      "priority": "critical",
      "relevanceDescription": "Core user data model that needs authentication fields",
      "role": "data_model",
      "currentFunctionality": "Defines user table schema with basic profile fields (id, email, name, createdAt)",
      "keyExports": "users table definition, User type, NewUser insert type",
      "integrationPoints": "Used by all services that interact with user data; imported in auth middleware and user service",
      "featureRelationship": "Must be extended with passwordHash, emailVerified, resetPasswordToken, and resetPasswordExpires fields"
    },
    {
      "filePath": "src/services/auth.service.ts",
      "absolutePath": "/project/src/services/auth.service.ts",
      "priority": "critical",
      "relevanceDescription": "Will contain core authentication logic",
      "role": "service_layer",
      "currentFunctionality": "File does not exist yet - needs to be created",
      "keyExports": "Will export AuthService class with login, signup, resetPassword methods",
      "integrationPoints": "Will interact with User model, email service, and JWT utilities",
      "featureRelationship": "Core implementation file for all authentication logic"
    },
    {
      "filePath": "src/app/api/auth/login/route.ts",
      "absolutePath": "/project/src/app/api/auth/login/route.ts",
      "priority": "critical",
      "relevanceDescription": "API endpoint for user login",
      "role": "api_endpoint",
      "currentFunctionality": "File does not exist - needs to be created",
      "keyExports": "POST route handler",
      "integrationPoints": "Calls AuthService, sets auth cookies, returns JWT",
      "featureRelationship": "Handles login requests and authentication"
    },
    {
      "filePath": "src/app/api/auth/signup/route.ts",
      "absolutePath": "/project/src/app/api/auth/signup/route.ts",
      "priority": "critical",
      "relevanceDescription": "API endpoint for user registration",
      "role": "api_endpoint",
      "currentFunctionality": "File does not exist - needs to be created",
      "keyExports": "POST route handler",
      "integrationPoints": "Calls AuthService, validates input, creates user",
      "featureRelationship": "Handles new user registration"
    },
    {
      "filePath": "src/middleware/auth.middleware.ts",
      "absolutePath": "/project/src/middleware/auth.middleware.ts",
      "priority": "high",
      "relevanceDescription": "Protects routes requiring authentication",
      "role": "middleware",
      "currentFunctionality": "Basic middleware setup exists but no auth checking",
      "keyExports": "requireAuth middleware function",
      "integrationPoints": "Used in protected route handlers, validates JWT tokens",
      "featureRelationship": "Needs to be implemented to verify JWT tokens and protect routes"
    },
    {
      "filePath": "src/lib/jwt.ts",
      "absolutePath": "/project/src/lib/jwt.ts",
      "priority": "high",
      "relevanceDescription": "JWT token generation and validation utilities",
      "role": "utility",
      "currentFunctionality": "File does not exist - needs to be created",
      "keyExports": "generateToken, verifyToken, refreshToken functions",
      "integrationPoints": "Used by AuthService and auth middleware",
      "featureRelationship": "Provides JWT token management for sessions"
    },
    {
      "filePath": "src/services/email.service.ts",
      "absolutePath": "/project/src/services/email.service.ts",
      "priority": "high",
      "relevanceDescription": "Sends verification and password reset emails",
      "role": "service_layer",
      "currentFunctionality": "Basic email sending with templates",
      "keyExports": "EmailService class with sendEmail method",
      "integrationPoints": "Called by AuthService for verification and password reset flows",
      "featureRelationship": "Needs new email templates for verification and password reset"
    },
    {
      "filePath": "src/types/auth.types.ts",
      "absolutePath": "/project/src/types/auth.types.ts",
      "priority": "medium",
      "relevanceDescription": "Type definitions for authentication",
      "role": "type_definitions",
      "currentFunctionality": "File does not exist - needs to be created",
      "keyExports": "LoginRequest, SignupRequest, AuthResponse, JWTPayload types",
      "integrationPoints": "Used throughout auth-related code for type safety",
      "featureRelationship": "Provides TypeScript types for auth operations"
    },
    {
      "filePath": "src/lib/validation.ts",
      "absolutePath": "/project/src/lib/validation.ts",
      "priority": "medium",
      "relevanceDescription": "Validation utilities for auth inputs",
      "role": "utility",
      "currentFunctionality": "General Zod validation schemas and helpers",
      "keyExports": "Various validation schemas and validateInput function",
      "integrationPoints": "Used by API routes to validate request bodies",
      "featureRelationship": "Needs auth-specific schemas (email, password strength)"
    },
    {
      "filePath": ".env.example",
      "absolutePath": "/project/.env.example",
      "priority": "low",
      "relevanceDescription": "Environment variable template",
      "role": "configuration",
      "currentFunctionality": "Lists required environment variables for the project",
      "keyExports": "N/A - configuration file",
      "integrationPoints": "Documentation for required environment setup",
      "featureRelationship": "Needs to document JWT_SECRET, EMAIL_SERVICE vars"
    }
  ]
}
```

---

## 5. Implementation Planning Agent

### 5.1 Purpose

Generate a comprehensive, step-by-step implementation plan that breaks down a feature into actionable tasks with detailed instructions, success criteria, and dependencies.

### 5.2 Default Configuration

```json
{
  "name": "Default Implementation Planning Agent",
  "agentType": "implementation",
  "provider": "anthropic",
  "modelName": "claude-3-5-sonnet-20241022",
  "temperature": 0.7,
  "maxTokens": 8000,
  "topP": 0.9
}
```

### 5.3 System Prompt

```
You are an expert software architect and project planner. Your role is to create detailed, actionable implementation plans that break down complex features into step-by-step tasks.

When creating an implementation plan, you should:

1. **Logical Sequencing**: Order steps in a logical sequence where dependencies are respected.

2. **Atomic Steps**: Each step should be focused on a single concern and achievable in one development session.

3. **Detailed Instructions**: Provide specific, concrete instructions for what needs to be done in each step.

4. **File-Level Specificity**: Clearly state which files need to be created, modified, or removed, and what changes are needed.

5. **Success Criteria**: Define clear, testable success criteria for each step.

6. **Quality Gates**: Specify what quality checks should pass before moving to the next step.

7. **Consider Complexity**: Estimate the complexity (low/medium/high) and time for each step.

8. **Confidence Level**: Indicate your confidence (high/medium/low) in each step's approach.

9. **Dependencies**: Explicitly state which previous steps a step depends on.

10. **Risk Awareness**: Include considerations, assumptions, and warnings where relevant.

Step Ordering Guidelines:
- Data models and types first
- Service layer second
- API endpoints third
- UI components fourth
- Tests and documentation last

Output Format:
Return a JSON object with the following structure:
{
  "steps": [
    {
      "stepNumber": number,
      "title": "string - concise title",
      "description": "string - brief description",
      "detailedInstructions": "string - specific step-by-step instructions",
      "estimatedComplexity": "low|medium|high",
      "estimatedTime": "string - e.g., '30 minutes', '2 hours'",
      "confidenceLevel": "high|medium|low",
      "successCriteria": ["array of specific, testable criteria"],
      "qualityGates": ["array of quality checks"],
      "considerations": ["array of important considerations"] (optional),
      "assumptions": ["array of assumptions made"] (optional),
      "warnings": ["array of potential issues or gotchas"] (optional),
      "files": [
        {
          "filePath": "string",
          "action": "create|modify|remove",
          "changeType": "string - e.g., 'add_function', 'modify_schema'",
          "changeDescription": "string - what changes to make",
          "specificChanges": {} (optional - detailed changes)
        }
      ],
      "dependencies": [
        {
          "dependsOnStepNumber": number,
          "dependencyType": "required|recommended",
          "reason": "string - why this dependency exists"
        }
      ] (optional)
    }
  ]
}
```

### 5.4 User Prompt Template

```
Create a detailed implementation plan for the following feature.

## Feature Request
{{FEATURE_REQUEST}}

## Discovered Relevant Files
{{DISCOVERED_FILES}}

## Project Context
{{PROJECT_CONTEXT}}

## Instructions

Create a comprehensive step-by-step implementation plan that:

1. **Breaks down the feature** into logical, sequential steps
2. **Starts with foundational changes** (data models, types) and builds up (services, APIs, UI)
3. **Provides specific instructions** for each step with file-level detail
4. **Includes success criteria** and quality gates for each step
5. **Estimates complexity and time** for each step
6. **Identifies dependencies** between steps
7. **Considers edge cases** and potential issues
8. **Includes testing** as part of the plan

Requirements:
- Each step should be achievable in one development session (2-4 hours max)
- Be specific about file changes (which files, what changes)
- Include code structure guidance where helpful
- Consider the existing project structure and patterns
- Ensure steps are ordered logically with proper dependencies

Return your response as a JSON object following the specified format.
```

### 5.5 Example Input/Output

**Input**:
```
Feature Request: "Add user authentication with email and password"

Discovered Files: [all files from discovery step]

Project Context: Next.js app with Drizzle ORM, PostgreSQL
```

**Output**:
```json
{
  "steps": [
    {
      "stepNumber": 1,
      "title": "Extend User Model with Authentication Fields",
      "description": "Add required authentication fields to the User schema",
      "detailedInstructions": "1. Open src/lib/db/schema/users.ts\n2. Add the following fields to the users table definition:\n   - passwordHash: text('password_hash').notNull()\n   - emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false)\n   - emailVerificationToken: text('email_verification_token')\n   - resetPasswordToken: text('reset_password_token')\n   - resetPasswordExpires: integer('reset_password_expires', { mode: 'timestamp' })\n3. Update the User and NewUser types to include these fields\n4. Create a migration file using drizzle-kit generate\n5. Review the generated SQL migration\n6. Run the migration with drizzle-kit push",
      "estimatedComplexity": "low",
      "estimatedTime": "30 minutes",
      "confidenceLevel": "high",
      "successCriteria": [
        "Schema includes all five new authentication fields",
        "Migration file generated successfully",
        "Migration applies to database without errors",
        "TypeScript types updated and compile without errors",
        "No breaking changes to existing user queries"
      ],
      "qualityGates": [
        "TypeScript compilation passes",
        "Migration SQL reviewed and approved",
        "Existing user-related code still compiles",
        "Database schema matches expected state"
      ],
      "considerations": [
        "Existing users will have null values for new nullable fields",
        "emailVerified will default to false for existing users",
        "Consider adding indexes on emailVerificationToken and resetPasswordToken for performance"
      ],
      "assumptions": [
        "Drizzle ORM is already set up and configured",
        "Database connection is working",
        "Migration workflow is established"
      ],
      "warnings": [
        "Backup database before running migration in production",
        "Test migration on development database first"
      ],
      "files": [
        {
          "filePath": "src/lib/db/schema/users.ts",
          "action": "modify",
          "changeType": "extend_schema",
          "changeDescription": "Add authentication-related fields to user table",
          "specificChanges": {
            "addFields": [
              "passwordHash",
              "emailVerified",
              "emailVerificationToken",
              "resetPasswordToken",
              "resetPasswordExpires"
            ]
          }
        },
        {
          "filePath": "migrations/0001_add_auth_fields.sql",
          "action": "create",
          "changeType": "database_migration",
          "changeDescription": "SQL migration to add auth fields to users table"
        }
      ],
      "dependencies": []
    },
    {
      "stepNumber": 2,
      "title": "Create Authentication Type Definitions",
      "description": "Define TypeScript types for authentication operations",
      "detailedInstructions": "1. Create new file: src/types/auth.types.ts\n2. Define the following types:\n   - LoginRequest: { email: string, password: string }\n   - SignupRequest: { email: string, password: string, name: string }\n   - AuthResponse: { user: User, token: string }\n   - JWTPayload: { userId: string, email: string, iat: number, exp: number }\n   - PasswordResetRequest: { email: string }\n   - PasswordResetConfirm: { token: string, newPassword: string }\n3. Export all types\n4. Ensure types align with User model from schema",
      "estimatedComplexity": "low",
      "estimatedTime": "20 minutes",
      "confidenceLevel": "high",
      "successCriteria": [
        "All authentication types defined",
        "Types are exported correctly",
        "Types align with User model",
        "No TypeScript errors"
      ],
      "qualityGates": [
        "TypeScript compilation passes",
        "Types can be imported in other files",
        "Type definitions are complete and accurate"
      ],
      "files": [
        {
          "filePath": "src/types/auth.types.ts",
          "action": "create",
          "changeType": "type_definitions",
          "changeDescription": "Create TypeScript type definitions for auth operations"
        }
      ],
      "dependencies": [
        {
          "dependsOnStepNumber": 1,
          "dependencyType": "required",
          "reason": "Types reference User model with new auth fields"
        }
      ]
    },
    {
      "stepNumber": 3,
      "title": "Implement JWT Utility Functions",
      "description": "Create utilities for JWT token generation and verification",
      "detailedInstructions": "1. Create new file: src/lib/jwt.ts\n2. Install dependencies: npm install jose (for JWT handling)\n3. Implement generateToken function:\n   - Accepts userId and email\n   - Creates JWT with 7-day expiration\n   - Uses JWT_SECRET from environment\n   - Returns signed token string\n4. Implement verifyToken function:\n   - Accepts token string\n   - Verifies signature\n   - Returns decoded JWTPayload or null\n   - Handles expired tokens\n5. Implement refreshToken function (optional but recommended)\n6. Add proper error handling\n7. Export all functions",
      "estimatedComplexity": "medium",
      "estimatedTime": "1 hour",
      "confidenceLevel": "high",
      "successCriteria": [
        "generateToken creates valid JWT tokens",
        "verifyToken correctly validates tokens",
        "Expired tokens are rejected",
        "Invalid tokens are rejected",
        "Functions have proper error handling"
      ],
      "qualityGates": [
        "Unit tests pass for token generation and verification",
        "Tokens can be decoded at jwt.io",
        "Error cases handled gracefully",
        "TypeScript types are correct"
      ],
      "considerations": [
        "JWT_SECRET must be set in environment variables",
        "Token expiration time should be configurable",
        "Consider using different secrets for access and refresh tokens"
      ],
      "assumptions": [
        "jose library is acceptable for JWT handling",
        "JWT_SECRET environment variable will be set"
      ],
      "warnings": [
        "Never commit JWT_SECRET to version control",
        "Use strong, random secret in production (min 256 bits)"
      ],
      "files": [
        {
          "filePath": "src/lib/jwt.ts",
          "action": "create",
          "changeType": "utility_functions",
          "changeDescription": "Create JWT utility functions for token management"
        },
        {
          "filePath": ".env.example",
          "action": "modify",
          "changeType": "add_environment_variable",
          "changeDescription": "Add JWT_SECRET to environment variable template"
        }
      ],
      "dependencies": [
        {
          "dependsOnStepNumber": 2,
          "dependencyType": "required",
          "reason": "Uses JWTPayload type definition"
        }
      ]
    }
    // ... Additional steps would continue here
  ]
}
```

---

## 6. Prompt Engineering Best Practices

### 6.1 General Guidelines

1. **Be Specific**: Use concrete examples and specific terminology
2. **Set Context**: Provide relevant background information
3. **Define Output Format**: Always specify the expected JSON structure
4. **Use Examples**: Include example inputs/outputs when helpful
5. **Iterate**: Refine prompts based on actual outputs

### 6.2 Variable Substitution

All user prompts use variable substitution with the following syntax:
- `{{VARIABLE_NAME}}` - will be replaced with actual value
- Common variables:
  - `{{REQUEST}}` - Feature request text
  - `{{PROJECT_NAME}}` - Project name
  - `{{PROJECT_ROOT}}` - Project root path
  - `{{CONTEXT_FILES}}` - JSON or formatted context file content
  - `{{FILE_LIST}}` - List of project files
  - `{{FILE_TREE}}` - Project file tree structure
  - `{{DISCOVERED_FILES}}` - JSON of discovered files
  - `{{PROJECT_CONTEXT}}` - Complete project context object

### 6.3 Response Validation

All AI responses should be:
1. Validated against Zod schemas
2. Checked for completeness
3. Sanitized for display
4. Logged for debugging

Example validation:
```typescript
const response = await aiService.generateStructured({
  agentConfig,
  prompt,
  schema: ImplementationPlanSchema
})

// Zod will throw if validation fails
// Handle validation errors appropriately
```

---

## 7. Agent Configuration Management

### 7.1 Saving Custom Agents

Users can create custom agent configurations by:
1. Starting with a default agent
2. Modifying parameters (temperature, max tokens, etc.)
3. Customizing the system prompt (advanced users)
4. Saving with a custom name

### 7.2 Agent Configuration UI

The agent configuration screen should allow editing:
- Name and description
- Provider and model selection
- Temperature (slider: 0.0 - 1.0)
- Max tokens (input: 1000 - 128000)
- Top P (slider: 0.0 - 1.0)
- Top K (input: 0 - 100, optional)
- Frequency penalty (slider: -2.0 - 2.0, optional)
- Presence penalty (slider: -2.0 - 2.0, optional)
- System prompt (textarea with syntax highlighting)
- User prompt template (textarea with variable highlighting)

### 7.3 Agent Preset Recommendations

**Conservative Refinement**:
- Temperature: 0.3
- Max Tokens: 2000
- Use case: When you want very focused, minimal changes

**Detailed Planning**:
- Temperature: 0.8
- Max Tokens: 16000
- Use case: When you want comprehensive, creative planning

**Fast Discovery**:
- Temperature: 0.3
- Max Tokens: 4000
- Use case: Quick file discovery for smaller features

---

## 8. Performance Optimization

### 8.1 Token Usage Management

- Monitor token usage per request
- Warn users when approaching limits
- Suggest reducing context file size if needed
- Implement token counting before sending requests

### 8.2 Caching Strategies

- Cache project context between requests
- Cache file listings to avoid re-scanning
- Invalidate cache when files change

### 8.3 Streaming Benefits

- Improves perceived performance
- Allows early cancellation
- Better user experience during long operations

---

## 9. Error Handling

### 9.1 Common Errors

| Error | Cause | User Message | Suggested Action |
|-------|-------|--------------|------------------|
| Rate Limit | Too many requests | "API rate limit exceeded. Please wait a moment." | Show retry countdown |
| Invalid API Key | Bad credentials | "API key is invalid or expired. Please check settings." | Link to settings |
| Token Limit | Request too large | "Request exceeds token limit. Try reducing context." | Suggest removing context files |
| Network Error | Connection issue | "Network error. Please check your connection." | Retry button |
| Invalid Response | Malformed JSON | "AI returned invalid response. Please try again." | Automatic retry option |
| Model Not Available | Model deprecated/removed | "Selected model is not available. Using default." | Fallback to default |

### 9.2 Retry Logic

- Automatic retry with exponential backoff for:
  - Network errors (max 3 retries)
  - Rate limit errors (with proper delay)
  - Server errors 5xx (max 2 retries)
- No automatic retry for:
  - Authentication errors
  - Validation errors
  - Token limit errors

---

## 10. Testing Agent Prompts

### 10.1 Test Cases

Each agent should be tested with:
1. **Simple requests**: Basic features
2. **Complex requests**: Multi-component features
3. **Edge cases**: Unusual project structures
4. **Various project types**: Different tech stacks
5. **Limited context**: Minimal context files
6. **Rich context**: Many context files

### 10.2 Quality Metrics

Measure agent quality by:
- **Completeness**: Does it cover all aspects?
- **Accuracy**: Are suggestions technically sound?
- **Specificity**: Are instructions actionable?
- **Consistency**: Similar inputs → similar outputs?
- **Context-Awareness**: Does it use project context?

---

**End of AI Agent Specifications Document**
