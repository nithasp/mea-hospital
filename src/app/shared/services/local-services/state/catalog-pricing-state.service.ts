import { BehaviorSubject, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { CorpCatalogPricingForm } from "@shared/models/forms/corp-catalog-pricing.form";
import { CorpRadiologyItemMedicalCodeList } from "@shared/models/interfaces/http/ICorpRadiologyItem";

@Injectable({ providedIn: "root" })
export class CatalogPricingStateService {
	private _currentItemFormData$ = new BehaviorSubject<FormGroup<any> | null>(null);
	private _basePricingFormData$ = new BehaviorSubject<FormGroup<CorpCatalogPricingForm> | null>(null);
  private _isGetPricingApiLoaded$ = new BehaviorSubject<boolean>(false);
  public _currentMedicalCodeList$ = new BehaviorSubject<CorpRadiologyItemMedicalCodeList[]>([]);


	setItemFormData(data: FormGroup<any> | null) {
		this._currentItemFormData$.next(data);
	}

	setBasePricingFormData(data: FormGroup<CorpCatalogPricingForm> | null) {
		this._basePricingFormData$.next(data);
	}

  setPricingGetLoaded(data: boolean) {
    this._isGetPricingApiLoaded$.next(data);
  }

	clearState(): void {
		this._currentItemFormData$.next(null);
		this._basePricingFormData$.next(null);
    this._isGetPricingApiLoaded$.next(false);
    this._currentMedicalCodeList$.next([]);
	}

	get currentItemFormData$() {
		return this._currentItemFormData$.asObservable();
	}

	get currentItemFormDataValue() {
		return this._currentItemFormData$.value;
	}

	get basePricingFormDataValue() {
		return this._basePricingFormData$.value;
	}

  get getPricingApiLoaded(){
    return this._isGetPricingApiLoaded$.value;
  }

  setMedicalCodeList(data: CorpRadiologyItemMedicalCodeList[]){
    this._currentMedicalCodeList$.next(data);
  }

  get currentMedicalCodeList() {
    return this._currentMedicalCodeList$.value;
  }
}
