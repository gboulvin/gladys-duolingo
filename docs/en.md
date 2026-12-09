# Duolingo

Follow your Duolingo day streak, daily goal and XP in Gladys.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Duolingo** and click **Install**.

## Configuration

Open the **Configuration** tab and enter your **Duolingo username**. Only the public profile is read (no password, no token): the profile must be public. Optionally set your **time zone** (it decides when your day starts for the daily goal) and the **refresh interval** (5 minutes minimum). Use the **Test the connection** button to check. The integration is cloud only: Duolingo has no local API.

## Devices

The integration creates one device, _Duolingo (username)_, with three sensors: **Day streak** (days), **Daily goal reached** (1 once the streak was extended today) and **Total XP**.

## Scenes and dashboards

**Triggers**: _Daily goal reached_ (variables `streak`, `total_xp`) and _Streak lost_ (variable `previous_streak`). **Action**: _Refresh Duolingo_ reads the profile now and returns `streak`, `goal_reached` and `total_xp`. **Widget**: _Duolingo progress_ shows the streak, the XP, the daily goal, the course and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-duolingo/issues).
