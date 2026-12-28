# VialTrack

An offline-capable app for vial calculations, inventory, history, weight tracking, and a local status board. Personal records stay on the device unless the user exports a backup.

Version 14.8.0 brings the layout every DesignWelldone product shares: slim top and bottom rows, the menu as a narrow box at the left when a phone is sideways or the screen is wide (⋮ > Appearance > Menu position still decides), plain soft boxes without outlines, one line per value in the calculators, and two or three columns on computers. Weight's + is in the top row; Home no longer repeats the date, and its Board button is gone (the status board is under Tools). The sizes come from the paper-one kit (`paper-one-layout.css`); VialTrack's own rules are in `slim.css`, loaded last. Records and calculations are unchanged.

Version 14.7.2 fixes: the Today list and the Track date follow the calendar when the app stays open overnight; Log Use always starts on today; importing a backup only adds what is missing and never doubles, changes or removes what is already on the device, and it asks first because entries deleted since the backup come back; vials restored from a backup keep the right history link; editing an old entry keeps its archived vial; a calculator hides its last answer while an input is blank or zero; Erase All waits until other open VialTrack tabs are closed; and a host error page, a wifi sign-in page or a half-arrived update can no longer replace the saved offline app.

Version 14.7.1 brings the house menu: a bottom bar (Home, Track, Vials, Weight, Tools) in place of the menu drawer, the page name at top left (its arrow lists the parts of Vials and Tools), Settings in ⋮ > Settings & backup, and ⋮ > Appearance > Menu position (Auto, Bottom or Side, saved on this device).

Version 14.6.0 adds a Main color choice (⋮ > Appearance: sky by default, or any Paper One color, saved on this device), an Auto color theme that follows the phone, the ⋮ menu as a bottom sheet on phones, a top that slides away while scrolling, and a hard pull-down to redraw the page.

Version 14.5.1 updated the VialTrack app icon, favicon and home-screen icons to the approved Paper One product family.

Version 14.3.0 adds local protocol planning with daily, weekday, interval, and on/rest schedules; a Today board with complete, skip, and undo; linked-vial inventory updates; pause/resume/end controls; and protocol backup/restore.

Version 14.1.1 improved light-theme contrast across calculator controls, labels, status accents, and secondary actions.

VialTrack follows the device color setting on first launch. Light and dark modes can then be selected from the app header and are remembered on the device.

The Status Board summarizes active-vial levels, unopened stock, tracker activity, recent entries, and weight trends from records stored on the current device. It can expand into a board-focused full-screen layout without uploading any data.

## GitHub Pages
Publish from the repository root on the `main` branch.

Settings > Pages > Build and deployment:
- Source: Deploy from a branch
- Branch: main
- Folder: /(root)

After Pages publishes, open the site on a phone.

### Android
Open in Chrome and choose Install App.

### iPhone/iPad
Open in Safari, tap Share, then Add to Home Screen.

The calculator runs locally in the browser and stores its settings locally.
