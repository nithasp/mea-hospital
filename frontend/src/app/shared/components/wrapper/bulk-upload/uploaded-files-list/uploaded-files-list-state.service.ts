import { BehaviorSubject, Observable } from "rxjs";
import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class UploadedFilesListStateService {
	private _dialogData$ = new BehaviorSubject<any>({});

	get dialogData(): any {
		return this._dialogData$.value;
	}

	get dialogData$(): Observable<any> {
		return this._dialogData$;
	}

	setDialogData(dialogData: any) {
		this._dialogData$.next(dialogData);
	}
}
