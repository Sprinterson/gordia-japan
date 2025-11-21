# Guide de Génération de l'Icône Gordia Japan

## 🎨 Design Concept

**Identité visuelle :**
- **Symbole** : 虎 (tora = tigre) - Force, détermination, courage
- **Couleur** : Tokiwa Green (#007B43) - Pin éternel japonais, longévité
- **Style** : Minimaliste, moderne, zen

---

## 📱 Méthode 1 : Conversion SVG → PNG (Recommandée)

### Outils nécessaires
- [Inkscape](https://inkscape.org/) (gratuit) ou Figma

### Étapes

1. **Ouvrir le SVG**
   ```bash
   open assets/app-icon-template.svg
   ```

2. **Exporter en PNG 1024x1024**
   - Inkscape: `File > Export PNG Image > 1024x1024px`
   - Figma: Importer SVG, `Export > PNG > @1x`

3. **Générer toutes les tailles iOS**
   - Aller sur https://appicon.co/
   - Upload le PNG 1024x1024
   - Télécharger le `.zip` avec toutes les variantes

4. **Intégrer dans Expo**
   ```bash
   # Remplacer l'icône par défaut
   cp ~/Downloads/AppIcon.appiconset/icon-1024.png assets/icon.png
   
   # Rebuild l'app
   npx expo prebuild --clean
   npm run ios
   ```

---

## 🚀 Méthode 2 : Générateur en Ligne (Rapide)

### Option A : Canva (Gratuit)

1. Aller sur [Canva](https://www.canva.com/)
2. Chercher "iOS App Icon" template
3. Paramètres :
   - Background: `#007B43`
   - Texte: `虎`
   - Font: Noto Sans JP Bold (ou "Japanese Bold")
   - Couleur texte: `#FFFFFF`
   - Centrer parfaitement
4. Export: PNG 1024x1024px
5. Utiliser https://appicon.co/ pour générer variantes

### Option B : Figma (Professionnel)

1. Créer un carré 1024x1024
2. Fond: `#007B43`
3. Texte: `虎`
   - Font: Noto Sans JP Bold, 600px
   - Couleur: `#FFFFFF`
   - Centrage: Centre absolu (512, 512)
4. Export: PNG @1x
5. Générer variantes via appicon.co

---

## 📦 Méthode 3 : Script Python (Automatisé)

Si tu as Python + PIL installé :

```python
from PIL import Image, ImageDraw, ImageFont

# Créer l'image
img = Image.new('RGB', (1024, 1024), color='#007B43')
draw = ImageDraw.Draw(img)

# Charger font (adapter le path)
font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Hiragino Sans GB.ttc', 600)

# Dessiner le kanji
text = '虎'
bbox = draw.textbbox((0, 0), text, font=font)
text_width = bbox[2] - bbox[0]
text_height = bbox[3] - bbox[1]
x = (1024 - text_width) / 2
y = (1024 - text_height) / 2 - 50  # Ajustement vertical

draw.text((x, y), text, fill='#FFFFFF', font=font)

# Sauvegarder
img.save('assets/icon-1024.png')
print('✅ Icône générée: assets/icon-1024.png')
```

Puis :
```bash
python3 generate_icon.py
open https://appicon.co/  # Upload icon-1024.png
```

---

## 🔧 Intégration dans Expo/React Native

### 1. Remplacer l'icône par défaut

```bash
# Backup de l'ancienne icône
mv assets/icon.png assets/icon-old.png

# Copier la nouvelle (1024x1024)
cp ~/Downloads/icon-1024.png assets/icon.png
```

### 2. Configurer `app.json`

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "ios": {
      "icon": "./assets/icon.png"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/icon.png",
        "backgroundColor": "#007B43"
      }
    }
  }
}
```

### 3. Rebuild (important!)

```bash
# Clean build directories
npx expo prebuild --clean

# Rebuild pour iOS
npm run ios

# Ou rebuild natif
cd ios && pod install && cd ..
npx react-native run-ios
```

---

## ✅ Checklist de Validation

- [ ] Icône 1024x1024px générée
- [ ] Fond Tokiwa Green (#007B43) correct
- [ ] Kanji 虎 centré et lisible
- [ ] Contraste texte/fond > 4.5:1 (WCAG AA)
- [ ] Toutes les variantes iOS générées (180px, 120px, etc.)
- [ ] `assets/icon.png` remplacé
- [ ] App rebuilée avec `npx expo prebuild --clean`
- [ ] Icône visible sur l'écran d'accueil iPhone
- [ ] Pas de bords blancs ou artifacts

---

## 🎨 Variante Alternative (Optionnelle)

Si le kanji seul semble trop minimaliste, considérer :

**Option A : Kanji + Cercle**
- Cercle blanc (stroke only, 2px) autour du kanji
- Style "sceau japonais"

**Option B : Kanji + Gradient subtil**
- Fond: Gradient vertical #007B43 → #005A32
- Plus de profondeur

**Option C : Kanji stylisé**
- Font calligraphique au lieu de bold
- Plus "traditionnel"

Pour l'instant, rester sur **Design Simple = Design Fort**.

---

## 📚 Ressources

- [Apple Human Interface Guidelines - App Icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [Expo Icon Guide](https://docs.expo.dev/develop/user-interface/app-icons/)
- [AppIcon.co](https://appicon.co/) - Générateur automatique
- [Noto Sans JP Font](https://fonts.google.com/noto/specimen/Noto+Sans+JP)

---

**Note :** L'icône actuelle (G sur fond de couleur) sera remplacée après génération et rebuild.

