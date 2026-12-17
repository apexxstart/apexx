$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8787/')
$listener.Start()
Write-Output 'Listening on 8787'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $req = $ctx.Request
  $path = $req.Url.LocalPath
  if ($path -eq '/' ) { $path = '/index.html' }
  if ($path -eq '/api/admin-login' -and $req.HttpMethod -eq 'POST') {
    # Stub só pra teste local (dev-server.ps1 nunca roda na Vercel): credencial de teste fixa.
    $reader = New-Object System.IO.StreamReader($req.InputStream)
    $bodyText = $reader.ReadToEnd()
    $ok = $bodyText -match '"email"\s*:\s*"admin@apexx\.com"' -and $bodyText -match '"pass"\s*:\s*"teste-local"'
    $json = '{"ok":' + ($(if ($ok) { 'true' } else { 'false' })) + '}'
    $bytesOut = [System.Text.Encoding]::UTF8.GetBytes($json)
    $ctx.Response.ContentType = 'application/json'
    $ctx.Response.ContentLength64 = $bytesOut.Length
    $ctx.Response.OutputStream.Write($bytesOut, 0, $bytesOut.Length)
    $ctx.Response.OutputStream.Close()
    continue
  }
  $file = Join-Path $root ($path.TrimStart('/'))
  if (Test-Path $file -PathType Leaf) {
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $ext = [System.IO.Path]::GetExtension($file)
    $ct = 'text/plain'
    if ($ext -eq '.html') { $ct = 'text/html' } elseif ($ext -eq '.js') { $ct = 'application/javascript' } elseif ($ext -eq '.css') { $ct = 'text/css' }
    $ctx.Response.ContentType = $ct
    $ctx.Response.ContentLength64 = $bytes.Length
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.OutputStream.Close()
}
