param([switch]$WaitForServer)

$ErrorActionPreference = 'Stop'
$width = 0
$height = 0
if (-not [int]::TryParse($env:WINDOW_WIDTH, [ref]$width) -or
    -not [int]::TryParse($env:WINDOW_HEIGHT, [ref]$height) -or $width -le 0 -or $height -le 0) {
    throw 'WINDOW_WIDTH and WINDOW_HEIGHT must be positive integers.'
}

$indexHtmlPath = Join-Path (Split-Path -Parent $PSScriptRoot) 'index.html'
$indexHtml = [IO.File]::ReadAllText($indexHtmlPath, [Text.Encoding]::UTF8)
$titleMatch = [regex]::Match($indexHtml, '<title>([^<]+)</title>')
if (-not $titleMatch.Success) {
    throw 'Could not determine the page title from index.html.'
}
$pageTitle = $titleMatch.Groups[1].Value
$pageTitleTag = $titleMatch.Value

if ($WaitForServer) {
    $probeUrls = New-Object System.Collections.Generic.List[string]
    $parsedUri = [Uri]$env:GAME_URL
    if ($parsedUri.Host -eq 'localhost') {
        $ipv4 = [UriBuilder]$parsedUri
        $ipv4.Host = '127.0.0.1'
        $probeUrls.Add($ipv4.Uri.AbsoluteUri)
    }
    $probeUrls.Add($env:GAME_URL)

    $deadline = (Get-Date).AddSeconds(30)
    $ready = $false
    do {
        foreach ($probeUrl in $probeUrls) {
            try {
                $page = Invoke-WebRequest -Uri $probeUrl -UseBasicParsing -TimeoutSec 2
                $html = [Text.Encoding]::UTF8.GetString($page.RawContentStream.ToArray())
                if ($html.Contains($pageTitleTag)) {
                    $ready = $true
                    break
                }
            } catch {
                # Vite has not started listening yet.
            }
        }
        if ($ready) { break }
        if ((Get-Date) -ge $deadline) { throw 'Timed out waiting for the Skarland server.' }
        Start-Sleep -Milliseconds 250
    } while ($true)
}

$association = Get-ItemPropertyValue -LiteralPath 'HKCU:\Software\Microsoft\Windows\Shell\Associations\UrlAssociations\https\UserChoice' -Name ProgId -ErrorAction SilentlyContinue
$preferredBrowser = switch -Wildcard ($association) {
    'ChromeHTML*' { 'chrome' }
    'MSEdgeHTM*' { 'msedge' }
    'FirefoxURL*' { 'firefox' }
}
$browser = $null
:findBrowser foreach ($name in (@($preferredBrowser, 'msedge', 'chrome', 'firefox') | Select-Object -Unique)) {
    if (-not $name) { continue }
    foreach ($root in 'HKCU:', 'HKLM:') {
        $key = Get-Item -LiteralPath "$root\Software\Microsoft\Windows\CurrentVersion\App Paths\$name.exe" -ErrorAction SilentlyContinue
        if ($key -and (Test-Path -LiteralPath $key.GetValue('') -PathType Leaf)) {
            $browser = $key.GetValue('')
            break findBrowser
        }
    }
}
if (-not $browser) { throw 'Microsoft Edge, Google Chrome, or Firefox is required to open the game window.' }

Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public static class SkarlandWindow {
    private delegate bool EnumCallback(IntPtr window, IntPtr state);
    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumCallback callback, IntPtr state);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] private static extern bool IsZoomed(IntPtr window);
    [DllImport("user32.dll")] private static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr window, out int processId);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetWindowText(IntPtr window, StringBuilder title, int length);
    [DllImport("user32.dll")] private static extern IntPtr SetThreadDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] private static extern bool SetWindowPos(IntPtr window, IntPtr after,
        int x, int y, int width, int height, uint flags);

    public static IntPtr[] Find(int[] processIds, string titleFragment) {
        var windows = new List<IntPtr>();
        EnumWindows(delegate(IntPtr window, IntPtr state) {
            int processId;
            GetWindowThreadProcessId(window, out processId);
            if (Array.IndexOf(processIds, processId) < 0 || !IsWindowVisible(window)) return true;
            var title = new StringBuilder(512);
            GetWindowText(window, title, title.Capacity);
            if (title.ToString().Contains(titleFragment)) windows.Add(window);
            return true;
        }, IntPtr.Zero);
        return windows.ToArray();
    }

    public static bool Resize(IntPtr window, int width, int height) {
        const int restore = 9;
        const uint keepPositionOrderAndFocus = 0x0002 | 0x0004 | 0x0010;
        if (IsZoomed(window)) {
            ShowWindowAsync(window, restore);
            return false;
        }
        // Apply physical pixels even on a display with Windows scaling enabled.
        IntPtr previous = SetThreadDpiAwarenessContext(new IntPtr(-4));
        try {
            return SetWindowPos(window, IntPtr.Zero, 0, 0, width, height, keepPositionOrderAndFocus);
        } finally {
            if (previous != IntPtr.Zero) SetThreadDpiAwarenessContext(previous);
        }
    }
}
'@

$processName = [IO.Path]::GetFileNameWithoutExtension($browser)
$existingWindows = [SkarlandWindow]::Find([int[]]@(Get-Process -Name $processName -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id), '')
$newWindow = if ($processName -eq 'firefox') { '-new-window' } else { '--new-window' }
Start-Process -FilePath $browser -ArgumentList $newWindow, $env:GAME_URL

$deadline = (Get-Date).AddSeconds(20)
do {
    $processIds = [int[]]@(Get-Process -Name $processName -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
    foreach ($window in [SkarlandWindow]::Find($processIds, $pageTitle)) {
        if ($window -notin $existingWindows -and [SkarlandWindow]::Resize($window, $width, $height)) { return }
    }
    Start-Sleep -Milliseconds 150
} while ((Get-Date) -lt $deadline)
throw 'Could not find or resize the new Skarland window.'
