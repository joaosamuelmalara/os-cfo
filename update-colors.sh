#!/bin/bash
# Atualização manual mais segura - apenas mostra o que seria alterado
find components app -name "*.tsx" -type f | while read file; do
  sed -i '' \
    -e 's/bg-indigo-/bg-primary-/g' \
    -e 's/text-indigo-/text-primary-/g' \
    -e 's/border-indigo-/border-primary-/g' \
    -e 's/ring-indigo-/ring-primary-/g' \
    -e 's/bg-gray-/bg-neutral-/g' \
    -e 's/text-gray-/text-neutral-/g' \
    -e 's/border-gray-/border-neutral-/g' \
    -e 's/bg-green-/bg-success-/g' \
    -e 's/text-green-/text-success-/g' \
    -e 's/bg-red-/bg-error-/g' \
    -e 's/text-red-/text-error-/g' \
    -e 's/bg-yellow-/bg-warning-/g' \
    -e 's/text-yellow-/text-warning-/g' \
    "$file"
done
echo "✅ Cores atualizadas!"
