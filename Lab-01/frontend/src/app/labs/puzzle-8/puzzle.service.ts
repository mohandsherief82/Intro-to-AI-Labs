import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

import { SolveRequest, SolveResponse, Stats } from './puzzle.models';

const API_BASE = 'http://localhost:8000/api/puzzle';

/**
 * Talks to the puzzle-8 backend. solve() is a plain HTTP call for the
 * "full response" mode; solveStream() opens an SSE connection for the
 * "stream" mode and pushes one board per event through the returned
 * Subject, completing it when the server sends { done: true, stats }.
 */
@Injectable({ providedIn: 'root' })
export class PuzzleService {
  constructor(private http: HttpClient) {}

  solve(req: SolveRequest): Observable<SolveResponse> {
    return this.http.post<SolveResponse>(`${API_BASE}/solve`, req);
  }

  solveStream(req: SolveRequest): {
    // each board arrives as either a flat 9-array or a 3x3 grid — callers
    // should run it through flattenBoard() either way.
    boards$: Subject<number[] | number[][]>;
    stats$: Subject<Stats>;
    close: () => void;
  } {
    const boards$ = new Subject<number[] | number[][]>();
    const stats$ = new Subject<Stats>();

    // EventSource is GET-only, so the request body is sent via POST first
    // using fetch, then the readable stream is parsed as SSE by hand.
    const controller = new AbortController();

    fetch(`${API_BASE}/solve/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.body) return;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        // eslint-disable-next-line no-constant-condition
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const evt of events) {
            const line = evt.replace(/^data: /, '').trim();
            if (!line) continue;
            const payload = JSON.parse(line);
            if (payload.done) {
              stats$.next(payload.stats);
              stats$.complete();
              boards$.complete();
            } else {
              boards$.next(payload.board);
            }
          }
        }
      })
      .catch((err) => {
        boards$.error(err);
        stats$.error(err);
      });

    return { boards$, stats$, close: () => controller.abort() };
  }
}
