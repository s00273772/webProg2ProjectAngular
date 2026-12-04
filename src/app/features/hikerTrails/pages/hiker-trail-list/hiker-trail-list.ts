import { Component, inject } from '@angular/core';
import { HikerTrailService } from '../../services/hiker-trail.service';
import { AsyncPipe } from '@angular/common';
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

//ChatGPT
import { combineLatest } from 'rxjs';

@Component({
  selector: 'app-hiker-trail-list',
  imports: [AsyncPipe, HikerTrailCard, ReactiveFormsModule, MatInputModule, MatSelectModule, MatFormFieldModule],
  templateUrl: './hiker-trail-list.html',
  styleUrl: './hiker-trail-list.scss',
})

export class HikerTrailList {
  private hikerTrailService = inject(HikerTrailService);

  private formBuilder = inject(FormBuilder);

  readonly rating = signal<number | null>(null);

  readonly initial: LoadState<HikerTrail[]> = {status: 'loading'};
  
    filterHikerTrailsForm = this.formBuilder.nonNullable.group({
      rating: this.formBuilder.control<number | null>(null)
    });
  
  hikerTrails = toSignal(this.hikerTrailService.getHikerTrails());

  ratingChanged(){
   const rating = this.filterHikerTrailsForm.controls['rating'].value;
    
    this.rating.set(rating);
  }



  state = toSignal(
      toObservable(this.rating)
    .pipe(
      switchMap((rating) => withLoadState(this.hikerTrailService.getHikerTrails(rating ?? undefined))),
    ),
    {initialValue: this.initial},
  );
}
