# Hosting: GitHub Pages + GoDaddy domain

## 1. Push the site to GitHub
From the `site` folder:

```bash
git init -b main
git add .
git commit -m "Portfolio site"
gh repo create arjun-portfolio --public --source=. --push
```

## 2. Turn on GitHub Pages
GitHub → your repo → **Settings → Pages** → **Source: GitHub Actions**.
The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`.
Check progress in the **Actions** tab (about 1–2 minutes).

## 3. Add your domain in GitHub
**Settings → Pages → Custom domain** → type `yourdomain.com` → **Save**.

## 4. Point GoDaddy to GitHub
GoDaddy → **My Products → your domain → DNS → Manage DNS**.

Delete any existing **A** record for `@` (and GoDaddy "Parked"/forwarding records), then add:

| Type  | Name | Value                   |
|-------|------|-------------------------|
| A     | @    | 185.199.108.153         |
| A     | @    | 185.199.109.153         |
| A     | @    | 185.199.110.153         |
| A     | @    | 185.199.111.153         |
| CNAME | www  | `<your-github-username>.github.io` |

Optional IPv6 (AAAA, Name `@`): 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153

## 5. Wait, then turn on HTTPS
DNS can take from a few minutes up to 24–48 hours.
When GitHub shows "DNS check successful", tick **Enforce HTTPS** in Settings → Pages.

## Updating the site later
Edit, then:
```bash
git add .
git commit -m "Update"
git push
```
GitHub rebuilds and publishes automatically.
