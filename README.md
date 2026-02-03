# project-picker

Open any project in Claude Code from an interactive list.

## Requirements

- Node.js 18+
- Claude Code CLI available as `claude`

## Install

### From npm (after publishing)
```bash
npm install -g project-picker
```

### From GitHub
```bash
git clone https://github.com/your-username/project-picker.git
cd project-picker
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

## Publish to GitHub

1. Create a new GitHub repo
2. From this project directory:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/project-picker.git
git push -u origin main
```

## Homebrew install

### Create a Homebrew tap (recommended)

1. Create a repo named `homebrew-project-picker`
2. Copy the formula file from `homebrew/project-picker.rb` into the root of that repo
3. Update the `url` and `sha256` in the formula to match your GitHub release tarball
4. Tag a release in this repo (e.g. `v1.0.0`)
5. Install with:
```bash
brew tap your-username/project-picker
brew install project-picker
```

### Quick local install (for testing)

```bash
brew install --build-from-source ./homebrew/project-picker.rb
```

## Publish to npm (optional)

```bash
npm login
npm publish
```

## License

MIT
