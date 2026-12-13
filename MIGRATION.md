# Replacing the old site

The new site is self-contained, but the old `.md` blog reader and the 1.5 MB favicon should not stay in the repo.

## Delete these old files

```
style.css
script.js
favicon.ico                  (the old 1.5 MB PNG/ICO)
blogs/blog.html
blogs/blogs.json
blogs/script.js
blogs/style.css
blogs/index.html
blogs/*.md
blogs/posts/
blogs/images/
projects/index.html
404.html
```

`blogs/index.html`, `projects/index.html` and `404.html` are regenerated, but deleting the old copies first avoids stale markup.

## Keep this

```
google867aaa357789871f.html   (Google Search Console verification)
```

## Then upload

Copy the contents of this project into the repository root. The new build creates:

```
.github/
index.html
404.html
blogs/
projects/
about/
assets/
content/
sitemap.xml
rss.xml
robots.txt
.nojekyll
build.mjs
new-post.mjs
serve.mjs
package.json
package-lock.json
README.md
MIGRATION.md
```

## After uploading

```bash
npm install
npm run build
```

Then check the old URLs:

- `/blogs/blog.html?file=how-i-escalated-a-simple-email-html-injection-from-p4-to-p3.md` → `/blogs/email-html-injection-p4-to-p3/`
- `/blogs/how-i-escalated-a-simple-email-html-injection-from-p4-to-p3.md` → `/blogs/email-html-injection-p4-to-p3/`

The new reading URLs are:

```
/blogs/one-click-ai-data-exfiltration/
/blogs/email-html-injection-p4-to-p3/
/blogs/iis-filename-enum-to-rce/
```
