const vscode = require('vscode');
const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');

const processName = 'SpaceEngineers.exe';
const refreshIntervalMs = 5000;

function getDefaultExecutablePath() {
  const programFilesX86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)';
  return path.join(
    programFilesX86,
    'Steam',
    'steamapps',
    'common',
    'SpaceEngineers',
    'Bin64',
    processName
  );
}

function activate(context) {
  const statusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  const output = vscode.window.createOutputChannel('OpenSE Launcher');
  let isRunning = false;
  let launchInProgress = false;

  statusBar.command = 'opense.launchSpaceEngineers';
  statusBar.show();

  function updateStatus() {
    if (process.platform !== 'win32') {
      statusBar.text = '$(warning) SE: Windows only';
      statusBar.tooltip = 'Space Engineers process detection is supported on Windows.';
      statusBar.color = new vscode.ThemeColor('editorWarning.foreground');
      return;
    }

    if (isRunning) {
      statusBar.text = '$(circle-filled) SE: Running';
      statusBar.tooltip = 'Space Engineers is running. Click to check again.';
      statusBar.color = new vscode.ThemeColor('charts.green');
    } else if (launchInProgress) {
      statusBar.text = '$(loading~spin) Launching SE...';
      statusBar.tooltip = 'Space Engineers is starting.';
      statusBar.color = new vscode.ThemeColor('charts.yellow');
    } else {
      statusBar.text = '$(play) Launch SE';
      statusBar.tooltip = 'Launch Space Engineers.';
      statusBar.color = new vscode.ThemeColor('charts.blue');
    }
  }

  function checkRunning() {
    if (process.platform !== 'win32') {
      updateStatus();
      return Promise.resolve(undefined);
    }

    return new Promise((resolve) => {
      childProcess.execFile(
        'tasklist',
        ['/FI', `IMAGENAME eq ${processName}`, '/FO', 'CSV', '/NH'],
        { windowsHide: true },
        (error, stdout, stderr) => {
          if (error) {
            statusBar.text = '$(warning) SE status unavailable';
            statusBar.tooltip = 'Could not check whether Space Engineers is running. See the OpenSE Launcher output.';
            statusBar.color = new vscode.ThemeColor('editorWarning.foreground');
            output.appendLine(`Process check failed: ${error.message}${stderr ? `; ${stderr.trim()}` : ''}`);
            resolve(undefined);
            return;
          }

          isRunning = new RegExp(`^"${processName}"`, 'im').test(stdout);
          if (isRunning) {
            launchInProgress = false;
          }
          updateStatus();
          resolve(isRunning);
        }
      );
    });
  }

  async function getExecutablePath() {
    const config = vscode.workspace.getConfiguration('spaceEngineers');
    let executablePath = config.get('executablePath', '').trim();

    if (executablePath && fs.existsSync(executablePath)) {
      return executablePath;
    }

    const defaultExecutablePath = getDefaultExecutablePath();
    if (fs.existsSync(defaultExecutablePath)) {
      return defaultExecutablePath;
    }

    const selected = await vscode.window.showOpenDialog({
      canSelectFiles: true,
      canSelectFolders: false,
      canSelectMany: false,
      filters: { 'Space Engineers executable': ['exe'] },
      title: 'Space Engineers was not found in the default Steam location. Select SpaceEngineers.exe'
    });

    if (!selected || selected.length === 0) {
      return undefined;
    }

    executablePath = selected[0].fsPath;
    if (path.basename(executablePath).toLowerCase() !== processName.toLowerCase()) {
      vscode.window.showErrorMessage(`Select ${processName}.`);
      return undefined;
    }

    await config.update('executablePath', executablePath, vscode.ConfigurationTarget.Global);
    return executablePath;
  }

  const launch = async () => {
    if (process.platform !== 'win32') {
      vscode.window.showErrorMessage('Launching Space Engineers is supported on Windows only.');
      return;
    }

    const runningState = await checkRunning();
    if (launchInProgress || runningState === true) {
      vscode.window.showInformationMessage('Space Engineers is already running or starting.');
      return;
    }
    if (runningState === undefined) {
      vscode.window.showErrorMessage('Could not check whether Space Engineers is running. See the OpenSE Launcher output.');
      return;
    }

    const executablePath = await getExecutablePath();
    if (!executablePath) {
      return;
    }

    launchInProgress = true;
    updateStatus();

    const game = childProcess.spawn(executablePath, [], {
      cwd: path.dirname(executablePath),
      detached: true,
      stdio: 'ignore',
      windowsHide: false
    });
    game.once('error', (error) => {
      launchInProgress = false;
      updateStatus();
      vscode.window.showErrorMessage(`Could not launch Space Engineers: ${error.message}`);
      output.appendLine(`Launch failed: ${error.message}`);
    });
    game.once('spawn', () => {
      game.unref();
      setTimeout(() => {
        launchInProgress = false;
        checkRunning();
      }, 10000);
    });
  };

  const pollingTimer = setInterval(checkRunning, refreshIntervalMs);
  context.subscriptions.push(
    statusBar,
    output,
    vscode.commands.registerCommand('opense.launchSpaceEngineers', launch),
    { dispose: () => clearInterval(pollingTimer) }
  );

  checkRunning();
}

function deactivate() {}

module.exports = { activate, deactivate };
