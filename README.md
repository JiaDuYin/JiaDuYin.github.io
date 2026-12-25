# YAOSHU corporate website

Static corporate website for Guangzhoushi Yaoshu Dianzi Shangwu Youxian Gongsi (YAOSHU). No build step is required.

## Local preview

```powershell
python -m http.server 4173
```

Open `http://localhost:4173/`.

## Content scope

- Company: Guangzhoushi Yaoshu Dianzi Shangwu Youxian Gongsi
- Facts: founded on 31 March 2017, based in Tianhe, Guangzhou; online retail and import and export of goods
- Products: two SUPRENT grooming sets currently sold by the Yaoshu seller on Amazon.de
- Rating snapshot: Amazon.de seller profile, viewed December 2026; live data belongs to the marketplace

## Structure

- `index.html`: semantic content, SEO, Open Graph and structured data
- `styles.css`: apricot visual system, light and dark themes, responsive layout and shared motion
- `script.js`: theme, menu, product switcher, order-path progress, rating animation and FAQ
- `assets/`: site icon and product images

## Deployment

Pushing to the `main` branch of `JiaDuYin/JiaDuYin.github.io` publishes the site automatically through GitHub Pages at <https://jiaduyin.github.io/>.
