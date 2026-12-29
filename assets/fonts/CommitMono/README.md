# CommitMono DrD4 — font assets (transportation)

This folder holds the locally installed variation of CommitMono (DrD4 cut)
referenced by `Editors/emacs/init.el`.

## Source location (this machine)

Installed at:

```
C:\Users\tony.dunsworth\AppData\Local\Microsoft\Windows\Fonts\CommitMonoDrD4-*.ttf
```

The following files were copied here for transportation (2026-12-29):

| File | Size |
|------|------|
| `CommitMonoDrD4-400-Regular.ttf` | 249,308 |
| `CommitMonoDrD4-400-Italic.ttf` | 257,772 |
| `CommitMonoDrD4-700-Regular.ttf` | 247,820 |
| `CommitMonoDrD4-700-Italic.ttf` | 256,688 |

## How the init.el uses them

`Editors/emacs/init.el` defines `my/commitmono-font-dir`, which:

1. **On Windows**: tries `C:/Users/tony.dunsworth/AppData/Local/Microsoft/Windows/Fonts/`
2. **Elsewhere / fallback**: tries `assets/fonts/CommitMono/` (this folder, relative to vault root)

It then attempts these candidates in order:

```
CommitMonoDrD4-400-Regular.ttf
CommitMonoDrD4-400-Italic.ttf
CommitMonoDrD4-700-Regular.ttf
CommitMonoDrD4-700-Italic.ttf
CommitMonoDrD4.ttf
CommitMono DrD4.ttf   (fallback to registered font name)
```

The first match is loaded as the default frame face at height 140.

## To re-sync from the source machine

```powershell
Copy-Item "C:\Users\tony.dunsworth\AppData\Local\Microsoft\Windows\Fonts\CommitMonoDrD4-*.ttf" `
  -Destination "C:\Users\tony.dunsworth\projects\second_brain\assets\fonts\CommitMono\"
```
