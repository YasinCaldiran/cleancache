# Contributing to CleanCache

First off, thank you for considering contributing to CleanCache! It's people like you that make CleanCache such a great tool.

## How to Contribute

1. **Fork the Repository**: Start by forking the [CleanCache repository](https://github.com/YasinCaldiran/cleancache) on GitHub.
2. **Clone the Repo**: Clone your forked repository to your local machine.
3. **Create a Branch**: Create a new branch for your feature or bug fix (`git checkout -b feature/my-new-feature`).
4. **Make Changes**: Make your changes in the codebase. CleanCache uses pure Vanilla JS/HTML/CSS without external npm runtime dependencies.
5. **Run Tests**: Ensure all tests pass by running `npm test`.
6. **Commit**: Commit your changes (`git commit -m 'Add some feature'`).
7. **Push**: Push to the branch (`git push origin feature/my-new-feature`).
8. **Pull Request**: Open a pull request back to the main branch of the original repository.

## Development Setup

CleanCache does not require complex build tools for local development.

```bash
# Generate icons (run once)
npm run icons

# Build the extension for testing
npm run build
```
You can then load the unpacked extension from the `dist/chrome` or `dist/firefox` folder.
