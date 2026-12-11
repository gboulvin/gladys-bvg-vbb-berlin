# BVG / VBB Berlin

Next BVG / VBB departures in Berlin (buses, trams, U-Bahn, S-Bahn) in Gladys.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **BVG / VBB Berlin** and click **Install**.
3. Wait for the container to start.

## Configuration

Open the **Configuration** tab:

- **Stop id**: the VBB id of your stop (default `900100003`, Alexanderplatz). Use the **Search a stop** action to find it by name.
- **Walking time**: departures sooner than this are ignored.
- **Lines** and **Transport modes**: restrict the departures shown.
- **Delay threshold**: delay from which the _Departure delayed_ trigger fires.
- **Refresh interval**: 60 s minimum.

The **Test the VBB API** action checks the connection. Data comes from the free public transport.rest API (cloud, no account or key); the service only covers Berlin-Brandenburg (VBB).

## Usage

The integration creates one **BVG / VBB** device per stop with four sensors: minutes before the next departure, its delay, its line and its direction.

## Scenes and dashboards

- **Triggers**: _Departure delayed_ and _Departure cancelled_, filterable by stop and line; variables: line, direction, delay, minutes.
- **Action**: _Read the next departure_ (optionally for one line) returns found, minutes, line, direction and delay for the next actions of the scene.
- **Widget**: _Next departures_ lists the next departures with their delays and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-bvg-vbb-berlin/issues).
