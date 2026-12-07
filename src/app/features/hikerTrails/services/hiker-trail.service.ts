import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { HikerTrail, HikerTrailList, CreateHikerTrailDto, UpdateHikerTrailDto } from '../models/hikerTrail';
import { map } from 'rxjs';
import { throwError } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class HikerTrailService {
  private http = inject(HttpClient);
  
    //should be read from an env variable
    private apiUrl = `${environment.apiUri}/hikerTrails`;
  
    
    getHikerTrails(rating?: number, trail?: string, hikerId?: string): Observable<HikerTrail[]>{

      let baseParams = new HttpParams();

      if (rating){
        baseParams = baseParams.set('rating', rating)
      } 

      if (trail){
        baseParams = baseParams.set('trail', trail)
      } 

      if (hikerId){
        baseParams = baseParams.set('hiker', hikerId)
      } 

      return this.http
      .get<HikerTrailList>(this.apiUrl, {params: baseParams})
      .pipe(
            map(response => response.hikerTrails),
            catchError((err) => this.handleError(err)));;
    }
  
    getHikerTrailById(id: string): Observable<HikerTrail>{
      return this.http.get<HikerTrail>(`${this.apiUrl}/${id}`)
      .pipe(catchError((err) => this.handleError(err)));
    }
  
    addHikerTrail(hikerTrail: CreateHikerTrailDto): Observable<HikerTrail>{
      return this.http.post<HikerTrail>(this.apiUrl, hikerTrail)
      .pipe(
        catchError((err) => this.handleError(err))
      )
    }
  
    updateHikerTrail(id: string, changes: UpdateHikerTrailDto): Observable<HikerTrail>{
      return this.http.put<HikerTrail>(`${this.apiUrl}/${id}`, changes)
    }
  
    deleteHikerTrail(id: string): Observable<void> {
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
          message = 'That hiker trail could not be found.';
          break;
        default:
          message = 'Something went wrong on the server. Please try again later.';
      }
  
      console.error(`HTTP ${error.status} from ${error.url}`, error);
      return throwError(() => new Error(message));
    }
}
