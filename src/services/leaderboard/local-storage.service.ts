import type { ILeaderboardService } from './interface';
import type { LeaderboardEntry } from '../../types';
import { logger } from '../../utils/logger';

const LEADERBOARD_KEY = 'snake_v1_leaderboard';
// NOTE: This salt lives in client-side JS and is fully visible to anyone who
// inspects the bundle, so the signature below is NOT real security. It only
// deters casual tampering (e.g. hand-editing localStorage). A determined user
// can recompute valid signatures. Real anti-cheat would require server-side
// validation.
const SECRET_SALT = 'retro-snake-super-secret-salt-2026';

// Pure JS synchronous SHA-256 implementation for anti-tamper signature checking
function sha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }
  
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  const lengthProperty = 'length';
  let i, j;
  let result = '';

  const words: number[] = [];
  const asciiLength = ascii[lengthProperty] * 8;
  
  let hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ];

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  let asciiBitLength = asciiLength;
  const asciiWords: number[] = [];
  for (i = 0; i < ascii[lengthProperty]; i++) {
    const code = ascii.charCodeAt(i);
    const wordIdx = i >> 2;
    const byteIdx = 3 - (i % 4);
    asciiWords[wordIdx] = (asciiWords[wordIdx] || 0) | (code << (byteIdx * 8));
  }
  
  const padWordIdx = (asciiLength + 64 >> 9) << 4;
  asciiWords[padWordIdx + 15] = asciiLength;
  asciiWords[asciiLength >> 5] |= 0x80 << (24 - (asciiLength & 31));

  for (i = 0; i < asciiWords[lengthProperty]; i += 16) {
    const w: number[] = [];
    let a = hash[0], b = hash[1], c = hash[2], d = hash[3], e = hash[4], f = hash[5], g = hash[6], h = hash[7];

    for (j = 0; j < 64; j++) {
      if (j < 16) {
        w[j] = asciiWords[i + j] || 0;
      } else {
        const s0 = rightRotate(w[j - 15], 7) ^ rightRotate(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rightRotate(w[j - 2], 17) ^ rightRotate(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }

      const ch = (e & f) ^ (~e & g);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      
      const temp1 = (h + S1 + ch + k[j] + w[j]) | 0;
      const temp2 = (S0 + maj) | 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }

    hash[0] = (hash[0] + a) | 0;
    hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0;
    hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0;
    hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0;
    hash[7] = (hash[7] + h) | 0;
  }

  for (i = 0; i < 8; i++) {
    result += (hash[i] >>> 0).toString(16).padStart(8, '0');
  }
  
  return result;
}

export function generateScoreSignature(name: string, score: number, speedLevel: number): string {
  return sha256(`${name.trim().toLowerCase()}_${score}_${speedLevel}_${SECRET_SALT}`);
}

export class LocalStorageLeaderboardService implements ILeaderboardService {
  public async getTopScores(limit: number = 10): Promise<LeaderboardEntry[]> {
    if (typeof window === 'undefined' || !window.localStorage) return [];

    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (!raw) return [];

      const parsed: (LeaderboardEntry & { signature?: string })[] = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      const verifiedEntries: LeaderboardEntry[] = [];

      for (const entry of parsed) {
        const expectedSig = generateScoreSignature(entry.playerName, entry.score, entry.speedLevel);
        
        // If entry signature is missing or mismatched, discard it and audit log it
        if (!entry.signature || entry.signature !== expectedSig) {
          logger.warn(`SECURITY_SIGNATURE_MISMATCH: Score entry for player ${entry.playerName} with score ${entry.score} is tampered or lacks signature. Discarding.`);
          continue;
        }

        // Keep the signature key on the entry so it persists across subsequent writes
        verifiedEntries.push(entry as any);
      }

      // Sort verified entries by score DESC, timestamp ASC
      verifiedEntries.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      });

      return verifiedEntries.slice(0, limit);
    } catch (e) {
      logger.error('ERR_STORAGE_READ_001: Failed to read or parse leaderboard scores from LocalStorage', e);
      return [];
    }
  }

  public async submitScore(
    playerName: string,
    score: number,
    speedLevel: number,
    isCheat: boolean = false
  ): Promise<boolean> {
    if (typeof window === 'undefined' || !window.localStorage) return false;

    // Strict security guardrail: cheat runs are disallowed from scoreboard
    if (isCheat) {
      logger.warn(`GAME_CHEAT_DETECTED: Disqualifying score of ${score} by ${playerName} due to cheat flags.`, { score, playerName });
      return false;
    }

    try {
      const topScores = await this.getTopScores(100); // Get all stored verified scores
      
      const newEntry: LeaderboardEntry & { signature: string } = {
        id: 's-' + Math.random().toString(36).substring(2, 11),
        playerName: playerName.trim(),
        score,
        speedLevel,
        timestamp: new Date().toISOString(),
        signature: generateScoreSignature(playerName, score, speedLevel),
      };

      topScores.push(newEntry as any);

      // Sort verified entries
      topScores.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      });

      // Truncate to top 10
      const truncated = topScores.slice(0, 10);
      
      // Store back to LocalStorage
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(truncated));
      logger.info(`Score of ${score} submitted successfully for ${playerName}`);

      // Check if the new score made it into the top 10
      const isTopTen = truncated.some((item) => item.id === newEntry.id);
      return isTopTen;
    } catch (e) {
      logger.error('ERR_STORAGE_WRITE_002: Failed to submit and write high score to LocalStorage', e);
      return false;
    }
  }

  public async clearLeaderboard(): Promise<void> {
    if (typeof window === 'undefined' || !window.localStorage) return;

    try {
      localStorage.removeItem(LEADERBOARD_KEY);
      logger.info('Leaderboard scores cleared successfully.');
    } catch (e) {
      logger.error('Failed to clear leaderboard in LocalStorage', e);
    }
  }
}

export const LeaderboardService = new LocalStorageLeaderboardService();
export default LeaderboardService;
