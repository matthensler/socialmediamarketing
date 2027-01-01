# Social Media Marketing Agency website

Static site for thesocialmediamarketing.agency. Everything in this folder is what gets served. No build step.

## Go live
1. Create a GitHub repo and upload everything in this folder, including the hidden `.github` folder and `.nojekyll`.
2. Settings > Pages > Deploy from a branch > main, root.
3. Point thesocialmediamarketing.agency at GitHub Pages at your registrar. The CNAME file is already here. Tick Enforce HTTPS once it is offered.
4. Send one test lead from the live site. It should land in the Playbook lead sheet and email hello@playbookgroup.net and matt@playbookgroup.net.
5. Google Search Console: add the domain and submit `https://thesocialmediamarketing.agency/sitemap.xml`.
6. Bing Webmaster Tools: import the site from Search Console.
7. IndexNow (Bing and others) runs by itself after each push. To send every page once: Actions > IndexNow > Run workflow.

## Search engines
478 of 1081 pages are open to search engines. The rest are city + service pages that are live and linked but marked noindex, so the new domain does not launch with a flood of similar pages. Once the first group is indexed, set `wave=2` in the brand file and rebuild.

## Before launch
Have an attorney read the privacy and terms pages. Check the city pages for places you know.

## Change something
Copy lives in `_builder/brands/social.py` in the full download. Then run `OUT=/path/to/this/folder python3 build.py social`.
