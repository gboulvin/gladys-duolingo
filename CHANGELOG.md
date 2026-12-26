# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-09

## [1.1.0] - 2026-12-09

### Added

- Duolingo integration: a device with the day streak, the daily goal and the total XP, read from the public profile (cloud only).
- Scene triggers `goal_reached` and `streak_lost`, scene action `refresh_profile`, dashboard widget `duolingo_progress`.
- Manifest texts and documentation in English, French, German and Spanish, and a Duolingo cover image.

### Removed

- The template demo devices and the Open-Meteo example.

### Changed

- The SDK is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-duolingo/compare/v1.2.2...HEAD
[1.2.2]: https://github.com/gboulvin/gladys-duolingo/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/gboulvin/gladys-duolingo/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-duolingo/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-duolingo/releases/tag/v1.1.0
