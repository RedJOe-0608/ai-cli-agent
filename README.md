# AI CLI Agent

An autonomous Node.js CLI AI assistant that can read, explain, refactor, and execute code inside a sandboxed environment.

## Features
- **Explains** code using your connected LLM.
- **Refactors** and suggests improvements safely.
- **Commits** generated summaries based on `git diff`.
- **Runs** autonomous free-form tasks using tool-calling.
- **Sandboxed execution** falling back from Docker (`node:20`) to local directory restriction.

## Architecture

1. **CLI Layer**: Commander.js handling arguments and initializing the agent.
2. **Agent Loop**: Communicates with OpenAI-compatible APIs using max 10 steps to prevent infinite loops. Prompts force step-by-step planning.
3. **Tools**: Agent uses structured Tools -> `Read`, `Write`, and `Bash`.
4. **Sandbox**: Executes `Bash` either via Docker or restricted `.ai-sandbox` local folder. File paths are strictly validated to prevent `../` traversal. Max write sizes are restricted.

## Installation

```bash
git clone <this-repo> ai-cli-agent
cd ai-cli-agent
npm install
npm link
```

## Configuration

Set up your `~/.ai-agent/config.json`:

```json
{
  "apiKey": "your-openai-api-key",
  "baseURL": "https://api.openai.com/v1",
  "model": "gpt-4o",
  "sandboxMode": "docker" 
}
```

## Security Sandbox Explanation
All bash executions go through the `Sandbox` interface.
- **Docker (Preferred)**: Runs commands in a disposable `node:20` container mounting your CWD to `/workspace`.
- **Local (Fallback)**: If Docker is unavailable or configured as `local`, bash commands are restricted to a `.ai-sandbox` folder. Dangerous commands like `rm -rf` and `sudo` are blocked at the application level.

## Usage Commands

### Explain Code
\`\`\`bash
ai explain src/index.js
\`\`\`

### Refactor
\`\`\`bash
ai refactor src/utils/
ai refactor src/utils/ --dry-run
\`\`\`

### Commit
\`\`\`bash
ai commit
\`\`\`

### Run arbitrary instructions
\`\`\`bash
ai run "create a hello world python script"
\`\`\`

## Roadmap & Stretch Goals
- Streaming token output (Currently uses spinners).
- Persistent agent memory via SQLite.
- Chat mode (\`ai chat\`).
- Plugin system for new tools.
