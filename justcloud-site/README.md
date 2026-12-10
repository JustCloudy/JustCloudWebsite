# JustCloud — website

Plain HTML, CSS and JavaScript. No build step, no framework. Upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages or regular web hosting) and it works.

```
index.html      home: hero, beat store, about, collab
contact.html    contact form
css/style.css   all styles + the four colour schemes
js/script.js    contact form logic
assets/         storm + cloud photos, favicon, social preview image
```

## Before going live

**1. Connect the contact form (2 minutes, free).**
Go to https://web3forms.com, type the inbox that should receive briefs (hribar.hal@gmail.com), and Web3Forms emails an access key to that inbox. Paste it into `js/script.js`:

```js
const WEB3FORMS_KEY = 'paste-the-key-here';
```

Upload, send yourself a test from the live site, and check the spam folder the first time (mark it "not spam"). The free plan covers 250 messages a month. Prefer Formspree? Paste its endpoint into `FORMSPREE_ENDPOINT` instead.

Until a key is set, "Send it" opens the visitor's own mail app with the brief filled in, so nothing is lost.

**2. Check the ® after JUSTCLOUD.** Keep it only if the name is a registered trademark; otherwise use ™ or remove it (in the nav and footer of both pages).

**3. Have Cloud check the copy** written for the site: "Sold once", "Ask about an exclusive", "Built from the first 808 around all three.", "Let's cook.", "Get in touch".

## Change the colour scheme

On the first line of `index.html` and `contact.html`:

```html
<html lang="en" data-scheme="overcast">
```

Options: `overcast` (default), `frosted`, `thunder`, `dusk`. Set the same value in both files.

## Notes

- The beat store is the BeatStars player (store ID 153301), embedded in `index.html`. "Open on BeatStars" links to https://www.beatstars.com/JustCloudy.
- The hero wordmark is sized by `js/script.js` to fill the screen edge to edge (CSS fallback if scripts are off).
- Collab cards link to `contact.html?need=exclusive|custom|collab` and preselect that option in the form.
- Scroll animations use CSS scroll timelines (Chrome, Edge, Safari 26+). Other browsers show everything in its final state. Visitors who turn on "reduce motion" get no animation.
- Fonts load from Google Fonts: Anton, Barlow, Barlow Condensed, DM Mono, Grenze.
