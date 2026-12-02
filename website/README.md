# Zunotube promotional website

Static, responsive landing page. No build step is required.

## GitHub Pages
The workflow `.github/workflows/deploy-zunotube-site.yml` deploys the `website/` folder when changes are pushed to `main`.

In repository Settings → Pages, set the publishing source to **GitHub Actions** if it is not already configured. The public site URL will be the repository's GitHub Pages URL.

The download buttons link to the latest GitHub Release page rather than a hard-coded APK filename, so they continue to work when release asset names or versions change.
