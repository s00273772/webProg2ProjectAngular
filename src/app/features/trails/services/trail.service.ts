import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { Trail, TrailList, CreateTrailDto, UpdateTrailDto } from '../models/trail.model';
import { map } from 'rxjs';
import { throwError } from 'rxjs';
import { environment } from '../../../../environments/environment.development';


@Injectable({
  providedIn: 'root',
})
export class TrailService {
  private http = inject(HttpClient);

  //should be read from an env variable
  private apiUrl = `${environment.apiUri}/trails`;
  

  //ChatGPT needed to create an interface for the trails object as the trails are stored inside a trails object
  //Angular documentation for HttpParams
  getTrails(trailName? : string, difficultyLevel?: string): Observable<Trail[]>{
    let baseParams = new HttpParams();

    if (trailName){
      baseParams = baseParams.set('trailName', trailName)
    } 

    if(difficultyLevel){
      baseParams = baseParams.set('difficultyLevel', difficultyLevel)
    }

    return this.http
    .get<TrailList>(this.apiUrl, {params: baseParams})
    .pipe(
      map(response => response.trails),
      catchError((err) => this.handleError(err)));
  }

  getTrailById(id: string): Observable<Trail>{
    return this.http.get<Trail>(`${this.apiUrl}/${id}`)
    .pipe(catchError((err) => this.handleError(err)));
  }

  addTrail(trail: CreateTrailDto): Observable<Trail>{
    return this.http.post<Trail>(this.apiUrl, trail)
    .pipe(
      catchError((err) => this.handleError(err))
    )
  }

  updateTrail(id: string, changes: UpdateTrailDto): Observable<Trail>{
    return this.http.put<Trail>(`${this.apiUrl}/${id}`, changes)
  }

  deleteTrail(id: string): Observable<void> {
      return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }


  private handleError(error: HttpErrorResponse): Observable<never>{
    let message: string;

    switch(error.status){
      case 0:
        message = 'Cannot reach the server. Check that the API is running.';
        break;
      case 400:
        message = 'Some of the data was not valid.';
        break;
      case 401:
        message = 'Please log in to continue.';
        break;
      case 403:
        message = 'You are not allowed to do that.';
        break;
      case 404:
        message = 'That trail could not be found.';
        break;
      default:
        message = 'Something went wrong on the server. Please try again later.';
    }

    console.error(`HTTP ${error.status} from ${error.url}`, error);
    return throwError(() => new Error(message));
  }
}
