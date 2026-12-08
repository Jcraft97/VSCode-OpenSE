# OpenSE Launcher

OpenSE Launcher adds a status bar button to VS Code for starting Space Engineers. Process detection and launching only supported on Windows.

## How it works

The extension first checks the standard Steam path under `C:\Program Files (x86)\Steam\steamapps\common\SpaceEngineers\Bin64`. If the executable is not there, select `SpaceEngineers.exe` when prompted. The selected path is saved to the user setting `spaceEngineers.executablePath`; you can also set it directly in VS Code Settings.


## Install a release

Download the `.vsix` file from the project's [GitHub Releases](https://github.com/Jcraft97/VSCode-OpenSE/releases), then in VS Code open the Extensions view, select **...** > **Install from VSIX...**, and choose the downloaded file.
