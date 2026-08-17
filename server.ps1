# DealNest Multi-Threaded Local HTTP Server (PowerShell Native)
$port = 8080
$root = "c:\Users\USER\Documents\antigravity"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")

try {
    $listener.Start()
    Write-Host "DealNest server running at http://localhost:$port/"
} catch {
    Write-Host "Error starting listener: $_"
    exit 1
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

while ($listener.IsListening) {
    try {
        $contextTask = $listener.GetContextAsync()
        while (-not $contextTask.IsCompleted -and $listener.IsListening) {
            [System.Threading.Thread]::Sleep(20)
        }
        if (-not $listener.IsListening) { break }
        
        $context = $contextTask.Result
        
        [System.Threading.ThreadPool]::QueueUserWorkItem({
            param($state)
            $ctx = $state.Context
            $rootDir = $state.RootDir
            $mimes = $state.Mimes

            $req = $ctx.Request
            $res = $ctx.Response
            try {
                $path = $req.Url.LocalPath
                if ($path -eq "/" -or [string]::IsNullOrEmpty($path)) {
                    $path = "/index.html"
                }
                $cleanPath = $path.TrimStart('/').Replace('/', '\')
                $fullPath = [System.IO.Path]::Combine($rootDir, $cleanPath)

                if ([System.IO.File]::Exists($fullPath)) {
                    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                    $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
                    if ($mimes.ContainsKey($ext)) {
                        $res.ContentType = $mimes[$ext]
                    } else {
                        $res.ContentType = "application/octet-stream"
                    }
                    $res.ContentLength64 = $bytes.Length
                    $res.AddHeader("Access-Control-Allow-Origin", "*")
                    $res.OutputStream.Write($bytes, 0, $bytes.Length)
                } else {
                    $res.StatusCode = 404
                    $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                    $res.ContentLength64 = $msg.Length
                    $res.OutputStream.Write($msg, 0, $msg.Length)
                }
            } catch {
                # Handle connection resets gracefully
            } finally {
                try { $res.OutputStream.Close() } catch {}
                try { $res.Close() } catch {}
            }
        }, @{ Context = $context; RootDir = $root; Mimes = $mimeTypes }) | Out-Null
    } catch {
        # Loop error safety
    }
}
