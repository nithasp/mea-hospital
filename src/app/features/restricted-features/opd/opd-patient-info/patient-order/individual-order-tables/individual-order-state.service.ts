import { Injectable } from "@angular/core";
import { BehaviorSubject, finalize } from "rxjs";

@Injectable({
	providedIn: "root"
})
export class IndividualOrderStateService {
	public _isRadiologyNoteChanged = new BehaviorSubject<any>({});
	public _isLabNoteChanged = new BehaviorSubject<any>({});
	public _isServiceNoteChanged = new BehaviorSubject<any>({});
	public _isSupplyNoteChanged = new BehaviorSubject<any>({});

	setModuleNote(data: any) {
		if (data.module == "lab") {
			this._isLabNoteChanged.next(data);
		}
		if (data.module == "radiology") {
			this._isRadiologyNoteChanged.next(data);
		}
		if (data.module == "procedure_service") {
			this._isServiceNoteChanged.next(data);
		}
		if (data.module == "supply") {
			this._isSupplyNoteChanged.next(data);
		}
	}
}
