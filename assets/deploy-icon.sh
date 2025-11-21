#!/bin/bash

# Script de déploiement de l'icône Gordia Japan
# Remplace l'icône par défaut par la nouvelle icône 虎 (tigre)

set -e

echo "🎨 Déploiement de l'icône Gordia Japan"
echo ""

# Vérifier que l'icône générée existe
if [ ! -f "assets/icon-1024.png" ]; then
  echo "❌ Erreur: assets/icon-1024.png n'existe pas"
  echo ""
  echo "📖 Générer l'icône d'abord:"
  echo "   1. Suivre ICON_GENERATION_GUIDE.md"
  echo "   2. Placer l'icône 1024x1024 dans assets/icon-1024.png"
  echo "   3. Relancer ce script"
  exit 1
fi

echo "✅ Icône source trouvée: assets/icon-1024.png"
echo ""

# Backup de l'ancienne icône
if [ -f "assets/images/icon.png" ]; then
  echo "📦 Backup de l'ancienne icône..."
  cp assets/images/icon.png assets/images/icon-old-$(date +%Y%m%d-%H%M%S).png
  echo "   → assets/images/icon-old-*.png"
fi

# Copier la nouvelle icône
echo "📥 Déploiement de la nouvelle icône..."
cp assets/icon-1024.png assets/images/icon.png
echo "   → assets/images/icon.png (1024x1024)"

# Note pour les variantes
echo ""
echo "⚠️  Note: Pour générer toutes les variantes iOS:"
echo "   1. Aller sur https://appicon.co/"
echo "   2. Upload assets/icon-1024.png"
echo "   3. Télécharger le .zip"
echo "   4. Extraire dans ios/GordiaJapan/Images.xcassets/AppIcon.appiconset/"
echo ""

# Rebuild
echo "🔨 Pour voir l'icône sur l'iPhone:"
echo "   npx expo prebuild --clean"
echo "   npm run ios"
echo ""

echo "✅ Déploiement terminé!"

