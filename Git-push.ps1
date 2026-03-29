Set-Location -Path $PSScriptRoot

if (-not (Test-Path ".git")) {
  git init
}

git branch -M main
git add .
git commit -m "Initial website backup"
git remote remove origin 2>$null
git remote add origin "https://github.com/Gamerintheschool/IAAS-NOHU-website.git"
git push -u origin main
