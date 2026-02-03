# project-picker

Open any project in Claude Code from an interactive list.

## Requirements

- Node.js 18+
- Claude Code CLI available as `claude`

## Install

### From GitHub
```bash
git clone https://github.com/joshsorenson/project-tool.git
cd project-tool
npm install
npm link
```

## First-time setup

Run the setup command and choose your projects folder:
```bash
project-picker --setup
```

## Usage

Open a project:
```bash
project-picker
```

Aliases:
```bash
pproj
proj
```

View current config:
```bash
project-picker --config
```

Re-run setup:
```bash
project-picker --setup
```

## Configuration

Config file location:
```
~/.config/project-picker/config.json
```

Environment override:
```bash
export PROJECTS_DIR=/path/to/your/projects
project-picker
```

## License

MIT
