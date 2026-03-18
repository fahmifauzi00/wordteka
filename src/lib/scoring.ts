import { getDb } from './db';
import type { LeaderboardEntry, LeaderboardPeriod, RankInfo } from './types';

export function upsertPlayer(uniqueId: string, nickname: string, avatar: string): number {
  const db = getDb();
  db.prepare(`
    INSERT INTO players (tiktok_unique_id, nickname, profile_picture_url, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(tiktok_unique_id) DO UPDATE SET
      nickname = excluded.nickname,
      profile_picture_url = excluded.profile_picture_url,
      updated_at = datetime('now')
  `).run(uniqueId, nickname, avatar);

  const row = db.prepare('SELECT id FROM players WHERE tiktok_unique_id = ?').get(uniqueId) as { id: number };
  return row.id;
}

export function createRound(word: string, wordLength: number, language: string): number {
  const db = getDb();
  const result = db.prepare(
    `INSERT INTO rounds (word, word_length, language, started_at) VALUES (?, ?, ?, datetime('now'))`
  ).run(word, wordLength, language);
  return Number(result.lastInsertRowid);
}

export function endRound(roundId: number, winnerId: number | null, points: number, status: 'won' | 'expired'): void {
  const db = getDb();
  db.prepare(
    `UPDATE rounds SET winner_player_id = ?, points_awarded = ?, status = ?, ended_at = datetime('now') WHERE id = ?`
  ).run(winnerId, points, status, roundId);
}

export function awardPoints(playerId: number, roundId: number, points: number): void {
  const db = getDb();
  db.prepare('INSERT INTO scores (player_id, round_id, points) VALUES (?, ?, ?)').run(playerId, roundId, points);
}

export function getLeaderboard(period: LeaderboardPeriod, limit = 50): LeaderboardEntry[] {
  const db = getDb();
  let dateFilter: string;
  switch (period) {
    case 'daily':
      dateFilter = "date('now', 'start of day')";
      break;
    case 'weekly':
      dateFilter = "date('now', '-6 days', 'start of day')";
      break;
    case 'monthly':
      dateFilter = "date('now', 'start of month')";
      break;
  }

  const rows = db.prepare(`
    SELECT
      p.tiktok_unique_id as tiktokUniqueId,
      p.nickname,
      p.profile_picture_url as profilePictureUrl,
      SUM(s.points) as totalScore
    FROM scores s
    JOIN players p ON s.player_id = p.id
    WHERE s.scored_at >= ${dateFilter}
    GROUP BY s.player_id
    ORDER BY totalScore DESC
    LIMIT ?
  `).all(limit) as Omit<LeaderboardEntry, 'rank'>[];

  return rows.map((row, i) => ({ ...row, rank: i + 1 }));
}

export function getPlayerRank(uniqueId: string): RankInfo | null {
  const db = getDb();

  const player = db.prepare(
    'SELECT id, nickname, profile_picture_url FROM players WHERE tiktok_unique_id = ?'
  ).get(uniqueId) as { id: number; nickname: string; profile_picture_url: string } | undefined;

  if (!player) return null;

  // Monthly rank
  const scoreRow = db.prepare(`
    SELECT SUM(s.points) as totalScore
    FROM scores s
    WHERE s.player_id = ? AND s.scored_at >= date('now', 'start of month')
  `).get(player.id) as { totalScore: number | null } | undefined;

  const totalScore = scoreRow?.totalScore || 0;
  if (totalScore === 0) return null;

  // Count how many players have a higher score this month
  const rankRow = db.prepare(`
    SELECT COUNT(*) + 1 as rank
    FROM (
      SELECT player_id, SUM(points) as total
      FROM scores
      WHERE scored_at >= date('now', 'start of month')
      GROUP BY player_id
      HAVING total > ?
    )
  `).get(totalScore) as { rank: number };

  return {
    nickname: player.nickname,
    uniqueId,
    avatar: player.profile_picture_url || '',
    rank: rankRow.rank,
    score: totalScore,
  };
}
