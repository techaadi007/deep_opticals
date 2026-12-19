$securePassword = Read-Host "Choose the Deep Optical admin password (10+ characters)" -AsSecureString
$passwordPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPtr)
  $env:HOST = "127.0.0.1"
  Set-Location -LiteralPath $PSScriptRoot
  Write-Host "Starting Deep Optical website and backend. Keep this window open."
  Write-Host "Store: http://127.0.0.1:3000  |  Admin: http://127.0.0.1:3000/admin.html"
  node local-backend/server.js
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPtr)
  Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
}
