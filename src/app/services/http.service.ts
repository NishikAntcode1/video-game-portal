import {Inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {forkJoin, Observable} from 'rxjs';
import {ApiResponse, Game} from '../models';
import {environment as env} from '../../environments/environment';
import {map} from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  // http = Inject(HttpClient);

  constructor(private http: HttpClient) { }

  getGameList(
    ordering: string,
    search?: string
  ): Observable<ApiResponse<Game>> {
    let params = new HttpParams().set('ordering', ordering);

    if (search) {
      params = new HttpParams().set('ordering', ordering).set('search', search);
    }

    return this.http.get<ApiResponse<Game>>(`${env.BASE_URL}/api/games`, {
      params,
    });
  }

  getGameDetails(
    id: string
  ): Observable<Game> {
    const gameInfoRequest = this.http.get<ApiResponse<Game>>(`${env.BASE_URL}/api/games/${id}`);
    const gameTrailersRequest = this.http.get(
      `${env.BASE_URL}/api/games/${id}/movies`
    );
    const gameScreenshotsRequest = this.http.get(
      `${env.BASE_URL}/api/games/${id}/screenshots`
    );

    return forkJoin ({
      gameInfoRequest,
      gameScreenshotsRequest,
      gameTrailersRequest,
    }).pipe(
      map((resp: any) => {
        return {
          ...resp.gameInfoRequest,
          screenshots: resp.gameScreenshotsRequest?.results,
          trailers: resp.gameTrailersRequest?.results,
        };
      })
    );
  }

}
