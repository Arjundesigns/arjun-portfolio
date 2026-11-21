# Arjun K — Portfolio

React + Vite. Editorial cinematic, black + amber.

## Run locally
```bash
cd site
npm install
npm run dev
```
Open http://localhost:5173

## Edit content
Everything (text, numbers, experience, services, reviews, links) is in `src/data.js`.

## Add a video
1. Compress it (keeps the site fast):
   ```bash
   ffmpeg -i "IN.mp4" -vf scale=540:960 -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart public/media/video/NAME.mp4
   ffmpeg -ss 2 -i "IN.mp4" -frames:v 1 -vf scale=540:960 -q:v 4 public/media/poster/NAME.jpg
   ```
2. Add a line to `videos` in `src/data.js`: `v('NAME', 'Title', 'Ad Film', 'Edit · Motion · Sound'),`

## Add a design
Drop a webp/jpg into `public/media/design/<posters|packaging|thumbnails|ai>/` and add a line to `designs` in `src/data.js`.

## Deploy (Netlify — free)
```bash
npm run build
```
Drag the `site/dist` folder onto https://app.netlify.com/drop
(or connect the repo: build command `npm run build`, publish directory `dist`).
