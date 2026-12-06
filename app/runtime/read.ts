import { Effect } from 'effect';
import { attempt } from './boundary';
import type { Env } from './bindings';
import type { Viewer, CommentRow, PostRow, AuthorRow } from './models';
import { query, rows, visible, fields, author, post, getPost } from './posts';
import { json, HttpError, body, txt, page } from './http';
import { classify } from './moderation';
export const readRoute = Effect.fn('Social.readRoute')(function* (
  request: Request,
  env: Env,
  url: URL,
  pathname: string,
  method: string,
  viewerAccount: Viewer | null,
  id: string,
) {
  if (pathname === '/api/user/me' && method === 'GET')
    return json({ handle: viewerAccount?.handle ?? null });
  if (pathname === '/api/analyze' && method === 'POST') {
    if (!viewerAccount) return yield* new HttpError({ status: 401, message: 'Please log in' });
    const d = yield* attempt(() => body(request));
    return json(yield* attempt(() => classify(env, txt(d.text, 800))));
  }
  let m;
  if (method === 'POST' && (m = pathname.match(/^\/api\/post\/timeline\/(\d+)$/))) {
    const match = m;
    const limitToFollowing = env.TIMELINE_MODE !== 'public';
    if (limitToFollowing && !viewerAccount)
      return yield* new HttpError({ status: 401, message: 'Please log in to view your timeline' });
    const source =
      fields +
      ' WHERE ' +
      visible +
      (limitToFollowing
        ? ' AND (p.poster=?1 OR EXISTS(SELECT 1 FROM follows f WHERE f.followed=p.poster AND f.follower=?1))'
        : '') +
      ' ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?2';
    return json({
      timeline: (yield* attempt(() => rows<PostRow>(query(env, source, id, page(match[1]))))).map(
        post,
      ),
    });
  }
  if (method === 'GET' && (m = pathname.match(/^\/api\/post\/one\/([a-f0-9]{24})$/))) {
    const match = m;
    const postRow = yield* attempt(() => getPost(env, match[1], id));
    if (!postRow) return yield* new HttpError({ status: 404, message: 'Post not found' });
    const comments = yield* attempt(() =>
      rows<CommentRow>(
        query(
          env,
          'SELECT c.id,c.content,u.id AS authorId,u.handle,u.name,u.pfp FROM comments c JOIN users u ON u.id=c.user WHERE c.post=? ORDER BY c.id',
          postRow.id,
        ),
      ),
    );
    return json({
      post: post(postRow),
      comments: comments.map((a) => ({
        _id: a.id,
        user: author(a),
        content: a.content,
      })),
    });
  }
  if (method === 'GET' && (m = pathname.match(/^\/api\/user\/profile\/([^/]+)\/(\d+)$/))) {
    const match = m;
    const a = yield* attempt(() =>
      query(
        env,
        'SELECT id AS authorId,name,handle,pfp FROM users WHERE handle=? AND active=1',
        decodeURIComponent(match[1]),
      ).first<AuthorRow>(),
    );
    if (!a) return yield* new HttpError({ status: 404, message: 'Profile not found' });
    const profilePosts = yield* attempt(() =>
      rows<PostRow>(
        query(
          env,
          fields +
            ' WHERE p.poster=?2 AND ' +
            visible +
            ' ORDER BY p.created DESC,p.id DESC LIMIT 35 OFFSET ?3',
          id,
          a.authorId,
          page(match[2]),
        ),
      ),
    );
    const counts = yield* attempt(() =>
      query(
        env,
        'SELECT (SELECT COUNT(*) FROM follows WHERE follower=?1) AS followingCount,(SELECT COUNT(*) FROM follows WHERE followed=?1) AS followerCount,EXISTS(SELECT 1 FROM follows WHERE follower=?2 AND followed=?1) AS clientIsFollowing',
        a.authorId,
        id,
      ).first(),
    );
    return json({
      profile: {
        ...author(a),
        userID: a.authorId,
        posts: profilePosts.map(post),
        ...counts,
        clientIsUser: id === a.authorId,
        isWalletUser: false,
      },
    });
  }
  if (method === 'GET' && (m = pathname.match(/^\/api\/user\/(followers|following)\/([^/]+)$/))) {
    const match = m;
    const a = yield* attempt(() =>
      query(
        env,
        'SELECT id FROM users WHERE name=? OR handle=? LIMIT 1',
        decodeURIComponent(match[2]),
        decodeURIComponent(match[2]),
      ).first<{ id: string }>(),
    );
    if (!a) return yield* new HttpError({ status: 404, message: 'Profile not found' });
    const [left, right] =
      match[1] === 'followers' ? ['follower', 'followed'] : ['followed', 'follower'];
    return json({
      userList: (yield* attempt(() =>
        rows<AuthorRow>(
          query(
            env,
            `SELECT u.id AS authorId,u.handle,u.name,u.pfp FROM follows f JOIN users u ON u.id=f.${left} WHERE f.${right}=?`,
            a.id,
          ),
        ),
      )).map(author),
    });
  }

  return undefined;
});
