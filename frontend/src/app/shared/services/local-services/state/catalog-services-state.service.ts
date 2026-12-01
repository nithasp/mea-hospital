import { Injectable } from "@angular/core";
import { CorpServiceItemFormModel } from "@shared/models/forms/corp-service-item.form";
import { BehaviorSubject } from "rxjs";
import { isEqual } from "lodash";

@Injectable({ providedIn: "root" })

export class CatalogServicesStateService {


  public _currentServicesId$ = new BehaviorSubject<number | null>(null);
  public _currentServicesFormValue$ = new BehaviorSubject<CorpServiceItemFormModel | null>(null);

  get currentServiceId(): number | null {
    if (this._currentServicesId$.value) {
      return this._currentServicesId$.value
    }
    return null
  }

  setCurrentServiceId(serviceId: number | null) {
    this._currentServicesId$.next(serviceId);
  }

  get currentRadiologyItemFormValue(): CorpServiceItemFormModel | null {
    if (this._currentServicesFormValue$.value) {
      return this._currentServicesFormValue$.value
    } else {
      return null;
    }
  }

  setServicesFormValue(formData: CorpServiceItemFormModel | null) {
    if (!isEqual(formData, this._currentServicesFormValue$.value)) {
      this._currentServicesFormValue$.next(formData);
    }
  }
}