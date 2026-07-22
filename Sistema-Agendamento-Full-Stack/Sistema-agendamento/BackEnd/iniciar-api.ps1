param(
    [string]$DbUser,
    [string]$DbUrl,
    [SecureString]$DbPassword,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$senhaDefinidaPeloScript = $false

if ($DbUser) {
    $env:BIOCLIN_DB_USER = $DbUser
}

if ($DbUrl) {
    $env:BIOCLIN_DB_URL = $DbUrl
}

if (-not $env:BIOCLIN_DB_URL -or -not $env:BIOCLIN_DB_USER) {
    throw "Defina BIOCLIN_DB_URL e BIOCLIN_DB_USER no ambiente ou informe -DbUrl e -DbUser."
}

if ($null -ne $DbPassword) {
    $ponteiroSenha = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($DbPassword)
    try {
        $env:BIOCLIN_DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroSenha)
        $senhaDefinidaPeloScript = $true
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroSenha)
    }
} elseif ($null -eq (Get-Item Env:BIOCLIN_DB_PASSWORD -ErrorAction SilentlyContinue)) {
    $senhaInformada = Read-Host "Senha do MySQL" -AsSecureString
    $ponteiroSenha = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($senhaInformada)
    try {
        $env:BIOCLIN_DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ponteiroSenha)
        $senhaDefinidaPeloScript = $true
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ponteiroSenha)
    }
}

try {
    $raizProjeto = Resolve-Path (Join-Path $PSScriptRoot "..")
    Push-Location $raizProjeto
    if (-not $SkipBuild) {
        & mvn clean package
        if ($LASTEXITCODE -ne 0) {
            throw "A compilacao Maven da API falhou."
        }
    }

    $jar = Join-Path $PSScriptRoot "..\target\bioclin-api.jar"
    if (-not (Test-Path -LiteralPath $jar)) {
        throw "JAR nao encontrado. Execute mvn clean package ou remova -SkipBuild."
    }

    $porta = if ($env:BIOCLIN_API_PORT) { $env:BIOCLIN_API_PORT } else { "8080" }
    Write-Host "API BioClin iniciando em http://localhost:$porta/api"
    & java --add-modules jdk.httpserver -jar $jar
} finally {
    Pop-Location -ErrorAction SilentlyContinue
    if ($senhaDefinidaPeloScript) {
        Remove-Item Env:BIOCLIN_DB_PASSWORD -ErrorAction SilentlyContinue
    }
}
