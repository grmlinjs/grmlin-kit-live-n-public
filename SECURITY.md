# Security

## Reporting a vulnerability

Please **don't open a public issue** for a security problem.

Report it privately instead: on GitHub, go to this repo's **Security** tab and choose **Report a
vulnerability**. If that isn't possible, email **hello@grmlin.org** with "Security" in the subject.

Tell us what you found, how to reproduce it, and what someone could do with it. We'll reply within
a few days, keep you updated while we fix it, and credit you in the release notes if you'd like.

## What's covered

The code in this repository, above all Grmlin.js (`grmlin/`): sign-in, sessions, spaces (one
customer's data reaching another is the most serious bug there is), billing webhooks, the API and
Studio.

Grmlin is a starter kit you deploy yourself. The security of your deployment (your keys, your
server, your database settings) is in your hands; the docs explain the settings at
[docs.grmlin.org/auth-and-security](https://docs.grmlin.org/auth-and-security/).

## Versions

Fixes go into the latest release. While Grmlin is in 0.x, please upgrade to the newest version
to get them.
