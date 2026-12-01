import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HealthCareService {

  imageUrlAddMode = new BehaviorSubject<string>("");

  constructor() { }

  getImageUrlAddMode() {
    return this.imageUrlAddMode.asObservable();
  }
}
