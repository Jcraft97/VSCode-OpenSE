# OpenSE Launcher

OpenSE Launcher adds a status bar button to VS Code for starting Space Engineers. The status bar checks every five seconds and changes to **SE: Running** when `SpaceEngineers.exe` is detected.

The extension first checks the standard Steam path under `C:\Program Files (x86)\Steam\steamapps\common\SpaceEngineers\Bin64`. If the executable is not there, select `SpaceEngineers.exe` when prompted. The selected path is saved to the user setting `spaceEngineers.executablePath`; you can also set it directly in VS Code Settings.

Process detection and launching are supported on Windows.

## Install a release

Download the `.vsix` file from the project's [GitHub Releases](https://github.com/Jcraft97/VSCode-OpenSE/releases), then in VS Code open the Extensions view, select **...** > **Install from VSIX...**, and choose the downloaded file.

To publish a release, push a version tag such as `v0.0.1`. GitHub Actions packages the extension and attaches the `.vsix` to a GitHub Release.
