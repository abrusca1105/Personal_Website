<#
.SYNOPSIS
  Zero-dependency local static web server for previewing the website on Windows.
.DESCRIPTION
  Serves the current folder at http://localhost:8080 so the browser can fetch
  resume.yaml without file:// CORS restrictions. Press Ctrl+C to stop.
#>
param(
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$Root = $PSScriptRoot
if (-not $Root) { $Root = (Get-Location).Path }
$RootFull = [System.IO.Path]::GetFullPath($Root)
$RootPrefix = $RootFull.TrimEnd('\', '/') + [System.IO.Path]::DirectorySeparatorChar

$MimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.yaml' = 'text/yaml; charset=utf-8'
  '.yml'  = 'text/yaml; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.pdf'  = 'application/pdf'
  '.ico'  = 'image/x-icon'
}

$Prefix = "http://localhost:$Port/"
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)

try {
  $Listener.Start()
} catch {
  Write-Error "Could not start preview server on $Prefix. Try another port: .\preview.ps1 -Port 8081"
  exit 1
}

Write-Host "Preview server running at $Prefix" -ForegroundColor Cyan
Write-Host "Edit resume.yaml and refresh your browser to see changes. Press Ctrl+C to stop." -ForegroundColor Gray

if (-not $NoBrowser) {
  Start-Process $Prefix
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $ReqPath = [System.Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($ReqPath)) {
      $ReqPath = 'index.html'
    }

    $Candidate = [System.IO.Path]::GetFullPath((Join-Path $RootFull $ReqPath))
    $Response = $Context.Response
    $Response.Headers.Add('Cache-Control', 'no-cache, no-store, must-revalidate')

    if ($Candidate.StartsWith($RootPrefix, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $Candidate -PathType Leaf)) {
      $Ext = [System.IO.Path]::GetExtension($Candidate).ToLowerInvariant()
      $Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }
      $Bytes = [System.IO.File]::ReadAllBytes($Candidate)
      $Response.ContentLength64 = $Bytes.Length
      $Response.StatusCode = 200
      $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    } else {
      $Response.StatusCode = 404
      $NotFound = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
      $Response.ContentLength64 = $NotFound.Length
      $Response.OutputStream.Write($NotFound, 0, $NotFound.Length)
    }

    $Response.OutputStream.Close()
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
