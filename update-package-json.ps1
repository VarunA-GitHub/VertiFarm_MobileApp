# PowerShell script to add missing modules from node_modules to package.json

# Read the current package.json
$packageJsonPath = "package.json"
$packageJson = Get-Content $packageJsonPath | ConvertFrom-Json

# Get all directories in node_modules (excluding .bin and other non-package directories)
$nodeModules = Get-ChildItem -Path "node_modules" -Directory | Where-Object { 
    $_.Name -notmatch '^\.' -and 
    $_.Name -ne '.bin' -and
    (Test-Path "$($_.FullName)\package.json")
} | Select-Object -ExpandProperty Name

# Get current dependencies and devDependencies
$currentDeps = @()
if ($packageJson.dependencies) {
    $currentDeps += $packageJson.dependencies.PSObject.Properties.Name
}
if ($packageJson.devDependencies) {
    $currentDeps += $packageJson.devDependencies.PSObject.Properties.Name
}

# Find missing modules
$missingModules = $nodeModules | Where-Object { $_ -notin $currentDeps }

Write-Host "Found $($missingModules.Count) missing modules:" -ForegroundColor Yellow
$missingModules | ForEach-Object { Write-Host "  - $_" -ForegroundColor Cyan }

if ($missingModules.Count -eq 0) {
    Write-Host "No missing modules found!" -ForegroundColor Green
    exit
}

# Ask for confirmation
$response = Read-Host "Do you want to add these modules to package.json? (y/n)"
if ($response -ne 'y' -and $response -ne 'Y') {
    Write-Host "Operation cancelled." -ForegroundColor Yellow
    exit
}

# Add missing modules to dependencies
foreach ($module in $missingModules) {
    Write-Host "Adding $module to package.json..." -ForegroundColor Green
    
    # Try to get the version from the module's package.json
    $modulePackageJsonPath = "node_modules\$module\package.json"
    if (Test-Path $modulePackageJsonPath) {
        $modulePackageJson = Get-Content $modulePackageJsonPath | ConvertFrom-Json
        $version = $modulePackageJson.version
        
        # Add to dependencies (you can modify this logic to determine if it should be devDependency)
        if (-not $packageJson.dependencies) {
            $packageJson.dependencies = @{}
        }
        $packageJson.dependencies.$module = "^$version"
        
        Write-Host "  Added $module@$version" -ForegroundColor Green
    } else {
        Write-Host "  Warning: Could not find package.json for $module" -ForegroundColor Yellow
    }
}

# Save the updated package.json
$packageJson | ConvertTo-Json -Depth 10 | Set-Content $packageJsonPath

Write-Host "`nPackage.json updated successfully!" -ForegroundColor Green
Write-Host "You may want to run 'npm install' or 'yarn install' to ensure everything is properly synchronized." -ForegroundColor Yellow 