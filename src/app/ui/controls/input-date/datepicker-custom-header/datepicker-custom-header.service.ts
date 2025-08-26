import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DatepickerCustomHeaderService {
  public _monthNavigationChange$ = new BehaviorSubject<string | null>(null);

  constructor() { }

  get currentMonthInfo(): string | null{
    return this._monthNavigationChange$.value
  }

  setCurrentMonthInfo(currentMonthDate: string | null) {
    this._monthNavigationChange$.next(currentMonthDate);
  }
}
