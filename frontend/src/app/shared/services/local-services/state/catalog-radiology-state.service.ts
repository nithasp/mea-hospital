import { Injectable } from "@angular/core";
import { RadiologyItemFormModel } from "@shared/models/forms/corp-radiology-item.form";
import { BehaviorSubject } from "rxjs";
import { isEqual } from "lodash";
@Injectable({ providedIn: "root" })
export class CatalogRadiologyStateService {

  public _currentRadiologyId$ = new BehaviorSubject<number | null>(null);
  public _currentRadiologyItemFormValue$ = new BehaviorSubject<RadiologyItemFormModel | null>(null);


  get currentRadiologyId(): number | null {
    if (this._currentRadiologyId$.value) {
      return this._currentRadiologyId$.value
    }
    return null
  }

  setCurrentRadiologyId(radiologyId: number | null) {
    this._currentRadiologyId$.next(radiologyId);
  }

  get currentRadiologyItemFormValue(): RadiologyItemFormModel | null {
    if (this._currentRadiologyItemFormValue$.value) {
      return this._currentRadiologyItemFormValue$.value
    } else {
      return null;
    }
  }

  setRadiologyItemFormValue(formData: RadiologyItemFormModel | null) {
    if (!isEqual(formData, this._currentRadiologyItemFormValue$.value)) {
      this._currentRadiologyItemFormValue$.next(formData);
    }
  }


}