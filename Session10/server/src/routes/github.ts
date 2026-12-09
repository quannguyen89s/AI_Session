import { Router } from 'express';
import { z } from 'zod';

export const githubRouter = Router();

const issueLink = z.object({
  url: z.string().trim().max(240).regex(
    /^https:\/\/github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,100})\/issues\/([1-9]\d{0,9})\/?$/i,
    'Paste a public GitHub issue URL, such as https://github.com/owner/repo/issues/42',
  ),
});
const githubIssue = z.object({
  title: z.string().trim().min(1),
  body: z.string().nullish(),
  pull_request: z.unknown().optional(),
});

githubRouter.post('/issue', async (req, res) => {
  const parsed = issueLink.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0].message });
    return;
  }
  const [, owner, repo, , number] = new URL(parsed.data.url).pathname.split('/');
  if (repo === '.' || repo === '..') {
    res.status(400).json({ error: 'Invalid GitHub repository name' });
    return;
  }
  try {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${number}`, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Team-Board' },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      if (response.status === 404 || response.status === 410) {
        res.status(404).json({ error: 'GitHub issue is unavailable. Check that the link is public and current.' });
      } else if (response.status === 429 || response.status === 403) {
        res.status(503).json({ error: 'GitHub is limiting requests. Try again later.' });
      } else {
        res.status(502).json({ error: 'GitHub is unavailable. Try again or enter the task manually.' });
      }
      return;
    }
    const issue = githubIssue.safeParse(await response.json());
    if (!issue.success || issue.data.pull_request) {
      res.status(422).json({ error: 'GitHub did not return a public issue at that link.' });
      return;
    }
    const source = `https://github.com/${owner}/${repo}/issues/${number}`;
    res.json({
      title: issue.data.title.slice(0, 80),
      description: [source, issue.data.body?.trim()].filter(Boolean).join('\n\n').slice(0, 500),
    });
  } catch {
    res.status(502).json({ error: 'Could not reach GitHub. Try again or enter the task manually.' });
  }
});
