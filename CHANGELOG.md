# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-11

### Added

- First version of the BVG / VBB Berlin integration: a departure-board device per stop (minutes, delay, line, direction), read from the public VBB transport.rest API.
- Scene triggers `departure_delayed` and `departure_cancelled`, scene action `refresh_departures`, dashboard widget `next_departures`.
- Configuration actions to test the API and search a stop by name.
- Manifest texts and documentation in English, French, German and Spanish; countries limited to `DE`, transport `cloud`.

### Removed

- The template's demo devices, weather example, scene entries and widget.

[Unreleased]: https://github.com/gboulvin/gladys-bvg-vbb-berlin/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-bvg-vbb-berlin/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-bvg-vbb-berlin/releases/tag/v1.1.0
