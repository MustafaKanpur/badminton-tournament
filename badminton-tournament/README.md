# Badminton tournament on Vercel

Viewers open the site link. They need no account. Only someone with the admin password can make changes, and the server checks the password, so it never appears in the page's code.

## Files

- `index.html`: the tournament page
- `api/state.js`: the server function that reads and saves the shared state in Upstash Redis
- `api/_core.js`: password check and input validation (the underscore keeps Vercel from serving it as its own route)
- `package.json`: the Redis library

## Deploy (about 10 minutes)

1. **Put the folder on Vercel.** Pick one:
   - **CLI:** install Node, then run `npm i -g vercel`. In this folder run `vercel`, log in, and accept the defaults.
   - **GitHub:** push this folder to a new repo. In the Vercel dashboard, click Add New > Project and import the repo. Leave Framework Preset as "Other" and deploy.
2. **Add the database.** Open the project in Vercel, go to the **Storage** tab, add **Upstash Redis** (free plan), and connect it to this project. That adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
3. **Set the admin password.** Go to Settings > Environment Variables and add `ADMIN_PASSWORD` with value `123`, for all environments.
4. **Redeploy** so the new variables load: Deployments > the latest one > Redeploy, or run `vercel --prod`.
5. Open the `.vercel.app` link. The line under the tabs should read "Live: everyone with this link sees the same scores."

## Using it

- Everyone: open the link. Scores refresh every few seconds.
- Admins: tap **Admin login**, enter the password. Edit controls unlock on that device until **Exit admin**.
- To change the password later, edit `ADMIN_PASSWORD` in Vercel and redeploy. Admins who are logged in get logged out on their next change and must log in again.

## Notes

- To start fresh, delete the `badminton:tournament` key in the Upstash dashboard (Data Browser).
- Use **Export backup** on the first tab before the event, and again after, to keep a copy.
