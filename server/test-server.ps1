# 내 컴퓨터 전용 테스트 서버 (인터넷에 열리지 않음: 127.0.0.1만 받음)
#  - 화면 파일(taste.html 등)을 보여 주고
#  - POST /recommend 요청을 server/queue/inbox 에 적어 두면, 하위 에이전트가 AI 역할로 답을 outbox 에 써 줍니다.
# 실행:  powershell -ExecutionPolicy Bypass -File server\test-server.ps1
param([int]$Port = 8765, [int]$WaitSec = 150)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$inbox = Join-Path $PSScriptRoot 'queue\inbox'; $outbox = Join-Path $PSScriptRoot 'queue\outbox'
New-Item -ItemType Directory -Force $inbox, $outbox | Out-Null
Get-ChildItem $inbox, $outbox -File -ErrorAction SilentlyContinue | Remove-Item -Force
$utf8 = New-Object Text.UTF8Encoding $false
$mime = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.md'='text/plain; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.txt'='text/plain; charset=utf-8' }
$blocked = @('\.git\', '\server\queue\', '\.env')   # 열어 주지 않는 곳

function Send($ctx, [int]$code, [string]$type, [byte[]]$bytes) {
  $ctx.Response.StatusCode = $code; $ctx.Response.ContentType = $type
  $ctx.Response.ContentLength64 = $bytes.Length; $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length); $ctx.Response.Close()
}
function SendText($ctx, [int]$code, [string]$text, [string]$type = 'text/plain; charset=utf-8') { Send $ctx $code $type ($utf8.GetBytes($text)) }

$l = New-Object Net.HttpListener
$l.Prefixes.Add("http://127.0.0.1:$Port/")
$l.Start()
Write-Host "테스트 서버 시작: http://127.0.0.1:$Port/taste.html  (끄려면 Ctrl+C)"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($ctx.Request.HttpMethod -eq 'POST' -and $path -eq '/recommend') {
      $body = (New-Object IO.StreamReader($ctx.Request.InputStream, $utf8)).ReadToEnd()
      $id = (Get-Date).ToString('HHmmss') + '-' + (Get-Random -Maximum 9999)
      [IO.File]::WriteAllText((Join-Path $inbox "$id.json"), $body, $utf8)
      Write-Host "[요청] $id 받음 — 하위 에이전트 답을 기다리는 중"
      $ans = Join-Path $outbox "$id.txt"; $deadline = (Get-Date).AddSeconds($WaitSec)
      while (-not (Test-Path $ans) -and (Get-Date) -lt $deadline) { Start-Sleep -Milliseconds 300 }
      if (Test-Path $ans) {
        Start-Sleep -Milliseconds 300
        $text = [IO.File]::ReadAllText($ans, $utf8)
        Write-Host "[답] $id 돌려줌"
        SendText $ctx 200 (@{ text = $text } | ConvertTo-Json -Compress) 'application/json; charset=utf-8'
      } else {
        Write-Host "[시간 초과] $id"
        SendText $ctx 504 '{"error":"timeout"}' 'application/json; charset=utf-8'
      }
    }
    elseif ($ctx.Request.HttpMethod -eq 'GET') {
      if ($path -eq '/') { $path = '/index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $path.TrimStart('/').Replace('/', '\')))
      $bad = -not $file.StartsWith($root) -or ($blocked | Where-Object { $file.Contains($_) })
      if ($bad -or -not (Test-Path $file -PathType Leaf)) { SendText $ctx 404 'not found' }
      else {
        $t = $mime[[IO.Path]::GetExtension($file).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }
        Send $ctx 200 $t ([IO.File]::ReadAllBytes($file))
      }
    }
    else { SendText $ctx 405 'method not allowed' }
  } catch { try { SendText $ctx 500 ("error: " + $_.Exception.Message) } catch {} ; Write-Host "[오류] $($_.Exception.Message)" }
}
