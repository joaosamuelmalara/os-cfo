#!/bin/bash

# Script para atualizar design system em todos os componentes
# Substitui cores antigas pelo novo design system

cd "$(dirname "$0")/.."

# Lista de substituições
declare -A replacements=(
  ["bg-indigo-"]="bg-primary-"
  ["text-indigo-"]="text-primary-"
  ["border-indigo-"]="border-primary-"
  ["ring-indigo-"]="ring-primary-"
  ["bg-gray-"]="bg-neutral-"
  ["text-gray-"]="text-neutral-"
  ["border-gray-"]="border-neutral-"
  ["bg-green-"]="bg-success-"
  ["text-green-"]="text-success-"
  ["bg-red-"]="bg-error-"
  ["text-red-"]="text-error-"
  ["bg-yellow-"]="bg-warning-"
  ["text-yellow-"]="text-warning-"
  ["bg-blue-"]="bg-primary-"
  ["text-blue-"]="text-primary-"
)

# Arquivos para atualizar
files=(
  "app/login/page.tsx"
  "app/register/page.tsx"
  "components/*.tsx"
)

for file in "${files[@]}"; do
  for old in "${!replacements[@]}"; do
    new="${replacements[$old]}"
    find . -path "./node_modules" -prune -o -name "$file" -type f -exec sed -i '' "s/$old/$new/g" {} \;
  done
done

echo "✅ Design system atualizado!"
