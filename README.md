# StickBuddy
A stickman that lives on top of every app and plays with your mouse.

## Download (Windows)
Get the latest version from the [Releases page](https://github.com/Radit-smpaha/stickbuddy/releases/latest):

- **StickBuddy-Setup.exe** - installer; adds a desktop shortcut and Start Menu entry.
- **StickBuddy.exe** - portable; just double-click, no install needed.

Windows SmartScreen may warn because the app is not code-signed: click **More info -> Run anyway**.

## Run from source
```
npm install
npm start
```

## Grab him
Hold **left click** on any body part (head, arm, leg, body) and he hangs from your cursor,
swinging and wriggling as you move. Let go and he falls, flops, and gets back up.
Your clicks pass through everywhere except directly on him.

## Disable / enable
- Click the orange stickman icon in the system tray, or press **Ctrl+Alt+S**
- Tray menu: turn him off, mute his talking, start with Windows, quit

## New in 1.2
- He **reacts to the app you open** (Spotify, VS Code, games, Discord, YouTube in your browser, and many more) and acts it out.
  Tray menu -> "React to the apps I open" turns this off. It only reads the app name and window title on your PC; nothing is sent anywhere.
- New tricks: backflips, jumping jacks, typing on a laptop, reading a book, playing ball (flick your cursor through the ball to hit it).
- Greets you by time of day, nags you when your battery is low, and asks "you still there?" if you go quiet.

## New in 1.3
- **Football:** he sometimes kicks a ball at a goal, scores, and does the Ronaldo "SIUUU!" celebration.
- **Hoops:** he sometimes jump-shoots a crumpled paper ball into a trash can and yells "KOBE!".
- **Right-click him** to open Settings: 37 skins, plus glasses, hats, earrings and toggle accessories.
  Skins and accessories are saved separately, so you can mix any look.
- **Gore mode** (Settings -> Features). Turn it on, then:
  - Right-click an arm or leg to tear it off, with blood spray.
  - Grab him and **fling him into the top, bottom, or side of the screen**. A fast enough impact makes him
    splat, lose limbs, and sometimes lose his head. Slamming him against the edges while dragging him fast
    also does damage, so repeated hard hits build up.
  - Blood particles fall, bounce, and fade on their own.
  - Lose your head or a leg and you stay down for good. Turn gore off and he is patched back up, good as new.

## Build the .exe yourself
```
npm install
npm run dist
```
That writes `dist\StickBuddy.exe` (portable, no install) and `dist\StickBuddy-Setup.exe` (installer).

## Update an existing install
Close StickBuddy from the tray (Quit), then double-click Setup-StickBuddy.bat again.
