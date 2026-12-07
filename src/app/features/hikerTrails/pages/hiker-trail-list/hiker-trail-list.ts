import { Component, inject } from '@angular/core';
import { HikerTrailService } from '../../services/hiker-trail.service';
import { HikerTrailCard } from '../hiker-trail-card/hiker-trail-card';
import { toSignal, toObservable} from '@angular/core/rxjs-interop';
import { withLoadState } from '../../../../shared/load-state';
import { LoadState } from '../../../../shared/load-state';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormBuilder} from '@angular/forms';
import { signal } from '@angular/core';
import { HikerTrail } from '../../models/hikerTrail';
import { switchMap } from 'rxjs';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
//ChatGPT
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-hiker-trail-list',
  imports: [HikerTrailCard, ReactiveFormsModule, MatInputModule, MatSelectModule, MatFormFieldModule],
  templateUrl: './hiker-trail-list.html',
  styleUrl: './hiker-trail-list.scss',
})

export class HikerTrailList {
  protected auth = inject(AuthCustomService);
  private hikerTrailService = inject(HikerTrailService);

  private formBuilder = inject(FormBuilder);

  readonly rating = signal<number | null>(null);
  readonly trail = signal<string | null>(null);
  readonly hikerId = signal(this.auth.currentUser()?._id);

  readonly initial: LoadState<HikerTrail[]> = {status: 'loading'};
  
    filterHikerTrailsForm = this.formBuilder.nonNullable.group({
      rating: this.formBuilder.control<number | null>(null),
      trail: this.formBuilder.control('')
    });
  
  hikerTrails = toSignal(this.hikerTrailService.getHikerTrails());

  ratingChanged(){
   const rating = this.filterHikerTrailsForm.controls['rating'].value;
    
    this.rating.set(rating);
  }

  trailChanged(){
   const trail = this.filterHikerTrailsForm.controls['trail'].value;
    
    this.trail.set(trail);
  }



  state = toSignal(
    combineLatest([
      toObservable(this.rating),
      toObservable(this.trail),
      toObservable(this.hikerId)
      
    ])
    .pipe(
      switchMap(([rating, trail, hikerId,]) => withLoadState(this.hikerTrailService.getHikerTrails(rating ?? undefined, trail ?? undefined, hikerId))),
    ),
    {initialValue: this.initial},
  );
}
