import { BehaviorSubject} from "rxjs";

import { Injectable } from "@angular/core";
import { CorpMedicalPackageItemFormModel } from "@shared/models/forms/corp-medical-package-item.form";

@Injectable({ providedIn: "root" })
export class CatalogMedicalPackageStateService {
  
	public _medicalPackageItemFormData$ = new BehaviorSubject<CorpMedicalPackageItemFormModel| null >(null);
  public _currentMedicalPacakgeId$ = new BehaviorSubject<number | null>(null);
  public _medicalPacakgeGetLoaded$ = new BehaviorSubject<boolean>(false);
  public _isCustomPrice$ = new BehaviorSubject<boolean>(false);

  get currentMedicalPackageItemFormData$() {
		return this._medicalPackageItemFormData$.value;
	}

  get currentMedicalPacakgeGetLoadStatus(){
    return this._medicalPacakgeGetLoaded$.value;
  }

  get currentMedicalPacakgeId(): number | null {
    if (this._currentMedicalPacakgeId$.value) {
      return this._currentMedicalPacakgeId$.value
    }
    return null
  }

  setCurrentMedicalPacakgeId(packageId: number | null) {
    this._currentMedicalPacakgeId$.next(packageId);
  }

  setMedicalPackageItemFormData(currentMedicalPacakgeItem: CorpMedicalPackageItemFormModel | null) {
		this._medicalPackageItemFormData$.next(currentMedicalPacakgeItem);
	}

  setMedicalPackageItemGetLoaded(status: boolean){
    this._medicalPacakgeGetLoaded$.next(status);
  }

  setIsCustomPricing(data: boolean) {
    this._isCustomPrice$.next(data);
  }
  
  get isCustomPrice$() {
    return this._isCustomPrice$.value; 
  }

  
}