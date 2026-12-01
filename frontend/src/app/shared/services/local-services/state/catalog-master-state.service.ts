import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { FormGroup } from "@angular/forms";

@Injectable({ providedIn: "root" })
export class CatalogMasterStateService {
	public _isSaveTriggered$ = new BehaviorSubject<boolean>(false);
	public _isValidationTriggered$ = new BehaviorSubject<boolean>(false);
	public _isFormValid$ = new BehaviorSubject<boolean>(false);
	public _isRouteChangeable$ = new BehaviorSubject<boolean>(false);

	constructor(private router: Router) {}

	get isSaveTriggered(): boolean {
		return this._isSaveTriggered$.value;
	}

	get isValidationTriggered(): boolean {
		return this._isValidationTriggered$.value;
	}

	get isFormValid(): boolean {
		return this._isFormValid$.value;
	}

	get isRouteChangeable(): boolean {
		return this._isRouteChangeable$.value;
	}

	setSaveTriggered(isSaveTriggered: boolean) {
		this._isSaveTriggered$.next(isSaveTriggered);
	}

	setValidationTriggered(isValidationTriggered: boolean) {
		this._isValidationTriggered$.next(isValidationTriggered);
	}

	setFormValid(isFormValid: boolean) {
		this._isFormValid$.next(isFormValid);
	}

	setRouteChangeable(isRouteChangeable: boolean) {
		this._isRouteChangeable$.next(isRouteChangeable);
	}

	goBactToList() {
		if (this.isRouteChangeable) this.router.navigateByUrl(`corporate-management/catalog`);
	}

  private _currentMedicalPackageForm$ = new BehaviorSubject<FormGroup<any> | null>(null);
	
  setItemFormData(data: FormGroup<any> | null) {
		this._currentMedicalPackageForm$.next(data);
	}
  get currentItemFormData() {
		return this._currentMedicalPackageForm$.value;
	}

	resetState() {
		this.setSaveTriggered(false);
		this.setValidationTriggered(false);
		this.setFormValid(false);
	}
}
