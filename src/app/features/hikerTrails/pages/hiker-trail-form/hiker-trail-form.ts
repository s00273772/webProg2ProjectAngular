import { Component, inject, OnInit, signal, computed} from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { CreateHikerTrailDto } from '../../models/hikerTrail';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink} from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { input } from '@angular/core';
import { HikerTrailService } from '../../services/hiker-trail.service';
import { notBlank } from '../../../../shared/validators/not-blank.validator';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-hiker-trail-form',
  imports: [ReactiveFormsModule, RouterLink, MatDatepickerModule, MatNativeDateModule, MatProgressBarModule, MatSelect, MatOption, MatButtonModule, MatFormFieldModule, MatInputModule, MatCardModule],
  templateUrl: './hiker-trail-form.html',
  styleUrl: './hiker-trail-form.scss',
})



export class HikerTrailForm {

  protected auth = inject(AuthCustomService);

  readonly hikerId = signal(this.auth.currentUser()?._id);
  

  //ChatGPT
  readonly hiker = computed(() => String(this.hikerId() ?? ''));

  private formBuilder = inject(FormBuilder);
  private hikerTrailService = inject(HikerTrailService);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);
   private route = inject(ActivatedRoute);

  private readonly _currentYear = new Date().getFullYear();
  readonly minDate = new Date(this._currentYear - 20, 0, 1);
  readonly maxDate = new Date();

  saving = signal(false);
  saveError = signal<string | null>(null);
  
  readonly id = input<string>();

  isEdit = signal(false);
  trailId: string = '';

  
  
  ngOnInit(): void{
    //ChatGPT
    if(this.router.url.includes('edit')){
      this.isEdit.set(true);
     // console.log(String(this.isEdit));
      const id = this.id();
     // console.log(String(id));
      if (!id) return;

      //console.log(String(this.hiker));

      //Had to ask ChatGPT how to format dateHiked to send it to the backend in the correct format
      this.hikerTrailService.getHikerTrailById(id).subscribe({
        next: (hikerTrail) =>{
          this.trailId = hikerTrail.trail;
          this.hikerTrailForm.patchValue({dateHiked: new Date(hikerTrail.dateHiked), rating: hikerTrail.rating ?? undefined, picture: hikerTrail.picture ?? ""})},
        error: (err: Error) => this.saveError.set(err.message),
      });
      

    }else{
      const trail = this.route.snapshot.paramMap.get('id');
      if (!trail) return;

      this.trailId = trail;
    }

    
    

    
  }

  hikerTrailForm = this.formBuilder.nonNullable.group({
    //trail: ['', [Validators.required, notBlank]],
   // hiker: ['', [Validators.required, notBlank]],
    dateHiked: [new Date(), [Validators.required]],
    rating: this.formBuilder.control<number | null>(null, [Validators.min(1),
      Validators.max(5),
    ]),
    picture: this.formBuilder.control(''),
  });
  
  onSubmit(): void{

    const {dateHiked, rating, picture} = this.hikerTrailForm.getRawValue();
    const newHikerTrail: CreateHikerTrailDto = {trail: this.trailId, hiker: this.hiker(), 
      //Had to ask ChatGPT how to format dateHiked to send it to the backend in the correct format
      dateHiked: [
        dateHiked.getFullYear(),
        String(dateHiked.getMonth() + 1).padStart(2,'0'),
        String(dateHiked.getDate()).padStart(2, '0')].join('-'), 
      rating: rating ?? undefined, picture: picture ?? ""};
    
    this.saving.set(true);
    this.saveError.set(null);


    this.hikerTrailForm.disable();

    
    const id = this.id();
    const edit = this.isEdit()

    const request = id && edit ? this.hikerTrailService.updateHikerTrail(id, newHikerTrail)
    : this.hikerTrailService.addHikerTrail(newHikerTrail);
  
    request.subscribe({
      next: (response) => {
        this.snackBar.open(`${newHikerTrail.hiker} saved`, 'Close', {
          duration: 10000
        });
        console.log('HikerTrail added successfully:', response);
        this.router.navigate(['/hikerTrails']); 
      },
      error: (error)=>{
        this.saveError.set(error.message);
        this.saving.set(false);
        this.hikerTrailForm.enable();
      }
    });
  }
}
