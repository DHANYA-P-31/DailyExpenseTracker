<#
  run-staging-and-push.ps1
  Auto-stages files based on `git status --porcelain`, commits and pushes.
  Usage examples:
    # Dry run (shows the git commands that would run)
    .\run-staging-and-push.ps1 -ProjectRoot 'c:\CODING\WebProgramming\Expense-tracker\ExpenseTracker' -DryRun

    # Execute (will run git add/git rm, commit and push)
    .\run-staging-and-push.ps1 -ProjectRoot 'c:\CODING\WebProgramming\Expense-tracker\ExpenseTracker'
#>

param(
  [string]$ProjectRoot = 'c:\CODING\WebProgramming\Expense-tracker\ExpenseTracker',
  [switch]$DryRun
)

function Write-Info($s){ Write-Host $s -ForegroundColor Cyan }
function Write-Warn($s){ Write-Host $s -ForegroundColor Yellow }
function Write-Ok($s){ Write-Host $s -ForegroundColor Green }

# Ensure git is available
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Warn "git CLI not found in PATH. Install git or run this script in an environment with git."
  exit 1
}

# Switch to project root
if (-not (Test-Path $ProjectRoot)) {
  Write-Warn "Project root path not found: $ProjectRoot"
  exit 1
}
Set-Location $ProjectRoot
Write-Info "Working in: $(Get-Location)"

# Get porcelain status lines
$porcelain = & git status --porcelain
if (-not $porcelain) {
  Write-Ok "No working-tree changes found. Nothing to stage."
  exit 0
}

Write-Info "Parsing git status --porcelain ..."
$commands = @()

foreach ($line in $porcelain) {
  $trim = $line.Trim()
  # Untracked files: "?? path"
  if ($trim -match '^\?\?\s+(.+)$') {
    $path = $matches[1].Trim()
    $commands += @{ type='add'; path=$path }
    continue
  }

  # Standard XY path format begins with two chars then space
  if ($trim.Length -ge 3) {
    $status = $trim.Substring(0,2)
    $rest = $trim.Substring(3).Trim()

    # Handle renames "R  old -> new" - keep the new path (right side of ->)
    if ($rest -match '(.+?)\s+->\s+(.+)$') {
      $path = $matches[2].Trim()
    } else {
      $path = $rest
    }

    if ($status -match 'D') {
      $commands += @{ type='rm'; path=$path }
    } else {
      $commands += @{ type='add'; path=$path }
    }
    continue
  }

  # Fallback - treat as add
  $commands += @{ type='add'; path=$trim }
}

# Preview
Write-Info "`nPreview of actions to perform:"
foreach ($c in $commands) {
  if ($c.type -eq 'add') {
    Write-Host "git add -- \"$($c.path)\""
  } elseif ($c.type -eq 'rm') {
    Write-Host "git rm -- \"$($c.path)\""
  }
}

if ($DryRun) {
  Write-Warn "`nDry run mode enabled. No git commands will be executed."
  exit 0
}

# Execute actions
Write-Info "`nExecuting staging actions ..."
foreach ($c in $commands) {
  try {
    if ($c.type -eq 'add') {
      Write-Host "Running: git add -- `"$($c.path)`""
      & git add -- "$($c.path)"
    } elseif ($c.type -eq 'rm') {
      Write-Host "Running: git rm -- `"$($c.path)`""
      & git rm -- "$($c.path)"
    }
  } catch {
    Write-Warn "Command failed for path: $($c.path) - $_"
  }
}

Write-Info "`nStaged changes (git status --porcelain):"
& git status --porcelain

# Check if anything is staged
$staged = & git diff --cached --name-only
if (-not $staged) {
  Write-Warn "No changes staged. Aborting commit/push."
  exit 0
}

# Prompt for commit message
$commitMessage = Read-Host "Enter commit message (leave blank to abort)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
  Write-Warn "Empty commit message - aborting. You can re-run the script after staging as desired."
  exit 1
}

# Commit
Write-Info "Committing..."
& git commit -m $commitMessage

if ($LASTEXITCODE -ne 0) {
  Write-Warn "git commit failed (exit code $LASTEXITCODE). Check output above."
  exit $LASTEXITCODE
}

# Determine current branch
$branch = (& git rev-parse --abbrev-ref HEAD).Trim()
if (-not $branch) { $branch = 'main' }

Write-Info "Pushing to origin/$branch ..."
# Push and set upstream (-u) on first push
& git push -u origin $branch

if ($LASTEXITCODE -ne 0) {
  Write-Warn "git push failed (exit code $LASTEXITCODE). Check auth/remote configuration."
  exit $LASTEXITCODE
}

Write-Ok "`nPush complete. Last commit:"
& git log -1 --oneline
