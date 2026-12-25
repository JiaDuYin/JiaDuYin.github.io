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

The public site is published through Cloudflare Pages at <https://yaoshu.pages.dev/>. Pushing to the `main` branch of `JiaDuYin/JiaDuYin.github.io` continues to update the GitHub Pages mirror at <https://jiaduyin.github.io/>.

Cloudflare Pages is deployed as a direct upload. Package the site files without the `.git` directory and upload the resulting archive from the Cloudflare Pages project.
