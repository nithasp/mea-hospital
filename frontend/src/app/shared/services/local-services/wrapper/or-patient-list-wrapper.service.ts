import { BehaviorSubject, map, Observable, of, Subject } from "rxjs";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IPatientJourneyV2 } from "@shared/models/interfaces/http/IAppointment";
import { IOperationReviewCount } from "@shared/models/interfaces/http/IOperationReviewCount";
import { IORReviews, ORSurgeryName } from "@shared/models/interfaces/http/IORReviews";
import { IRoomInfo } from "@shared/models/interfaces/http/IOrRoom";
import { IAnesthetistNotePreOperationPayload } from "@shared/models/payload/anesthetist-note-pre-operation.payload";
import { GetRoomSlotsPayload } from "@shared/models/payload/get-room-slots";
import { AnesthetistNotePostOpView } from "@shared/models/view/anesthetist-note-post-operation.view";
import { AnesthetistNotePreOpView } from "@shared/models/view/anesthetist-note-pre-operation.view";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ORPatientListHttpService } from "../http/or-patient-list-http.service";

@Injectable()
export class ORPatientListWrapperService {

  public _currentORrequest$ = new BehaviorSubject<ORReviewsViewModel | null>(null);
  public _operationSaveAll$ = new Subject<string>();

	constructor(
		private orPatientListHttpService: ORPatientListHttpService,
		private autocompleteService: AutocompleteService
	) {}

  get currentORrequest(): ORReviewsViewModel | null {
		return this._currentORrequest$.value;
	}

  setCurrentORrequest(currentORrequest: ORReviewsViewModel) {
		this._currentORrequest$.next(currentORrequest);
	}

  emitSaveAllOperation(){
    this._operationSaveAll$.next('emit')
  }
  
  getObservableSaveAllOperation () {
    return this._operationSaveAll$.asObservable();
  }

	getAllORReviewsList(searchFilters: any): Observable<IDataV2<ORReviewsViewModel>> {
		return this.orPatientListHttpService.getAllORReviewList(searchFilters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: IORReviews) => ORReviewsViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getSurgeryNames(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<ORSurgeryName>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<ORSurgeryName>(
			this.orPatientListHttpService.getORFormSurgeryNames(searchFilters),
			item => AutoCompleteOption.mapData<ORSurgeryName>(item, ["name"], ["name"])
		);
	}

	getORRoomList(searchFilters: ICommonORFiltersV2): Observable<AutoCompleteOption<IRoomInfo>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IRoomInfo>(
			this.orPatientListHttpService.getORRoomList(searchFilters),
			item => AutoCompleteOption.mapData<IRoomInfo>(item, ["id"], ["room_name"])
		);
	}

	getORReviewById(id: number): Observable<ORReviewsViewModel> {
		return this.orPatientListHttpService
			.getORReviewById(id)
			.pipe(map(response => ORReviewsViewModel.mapFromHttpModel(response)));
	}

	getDetailAnesthetistNotePreOp(id: number): Observable<AnesthetistNotePreOpView> {
		return this.orPatientListHttpService
			.getDetailAnesthetistNotePreOp(id)
			.pipe(map(response => AnesthetistNotePreOpView.mapFromHttpModel(response)));
	}

	addAnesthetistNotePreOp(payload: IAnesthetistNotePreOperationPayload): Observable<AnesthetistNotePreOpView> {
		return this.orPatientListHttpService
			.addAnesthetistNotePreOp(payload)
			.pipe(map(response => AnesthetistNotePreOpView.mapFromHttpModel(response)));
	}

	updateAnesthetistNotePreOp(
		id: number,
		payload: IAnesthetistNotePreOperationPayload
	): Observable<AnesthetistNotePreOpView> {
		return this.orPatientListHttpService
			.updateAnesthetistNotePreOp(id, payload)
			.pipe(map(response => AnesthetistNotePreOpView.mapFromHttpModel(response)));
	}

	getDetailAnesthetistNotePostOp(id: number): Observable<AnesthetistNotePostOpView> {
		return this.orPatientListHttpService
			.getDetailAnesthetistNotePostOp(id)
			.pipe(map(response => AnesthetistNotePostOpView.mapFromHttpModel(response)));
	}

	addAnesthetistNotePostOp(payload: any): Observable<AnesthetistNotePostOpView> {
		return this.orPatientListHttpService
			.addAnesthetistNotePostOp(payload)
			.pipe(map(response => AnesthetistNotePostOpView.mapFromHttpModel(response)));
	}

	updateAnesthetistNotePostOp(id: number, payload: any): Observable<AnesthetistNotePostOpView> {
		return this.orPatientListHttpService
			.updateAnesthetistNotePostOp(id, payload)
			.pipe(map(response => AnesthetistNotePostOpView.mapFromHttpModel(response)));
	}

	getDetailNurseNotePreOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getDetailNurseNotePreOp(id);
	}

	addNurseNotePreOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addDetailNurseNotePreOp(payload);
	}

	updateDetailNurseNotePreOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateDetailNurseNotePreOp(id, payload);
	}

	getDetailNurseNoteIntraOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getDetailNurseNoteIntraOp(id);
	}

	addDetailNurseNoteIntraOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addDetailNurseNoteIntraOp(payload);
	}

	updateDetailNurseNoteIntraOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateDetailNurseNoteIntraOp(id, payload);
	}

	getDetailNurseNotePostOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getDetailNurseNotePostOp(id);
	}

	addDetailNurseNotePostOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addDetailNurseNotePostOp(payload);
	}

	updateDetailNurseNotePostOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateDetailNurseNotePostOp(id, payload);
	}

	getInfoNurseNotePreOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getInfoNurseNotePreOp(id);
	}

	getInfoTime(id: number): Observable<any> {
		return this.orPatientListHttpService.getInfoTime(id);
	}

	addInfoTime(payload: any): Observable<any> {
		return this.orPatientListHttpService.addInfoTime(payload);
	}

	updateInfoTime(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateInfoTime(id, payload);
	}

	addInfoNurseNotePreOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addInfoNurseNotePreOp(payload);
	}

	updateInfoNurseNotePreOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateInfoNurseNotePreOp(id, payload);
	}

	getInfoNurseNoteIntraOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getInfoNurseNoteIntraOp(id);
	}

	addInfoNurseNoteIntraOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addInfoNurseNoteIntraOp(payload);
	}

	updateInfoNurseNoteIntraOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateInfoNurseNoteIntraOp(id, payload);
	}

	getDetailAnesthetistNoteIntraOp(id: number): Observable<any> {
		return this.orPatientListHttpService.getDetailAnesthetistNoteIntraOp(id);
	}

	addDetailAnesthetistNoteIntraOp(payload: any): Observable<any> {
		return this.orPatientListHttpService.addDetailAnesthetistNoteIntraOp(payload);
	}

	updateDetailAnesthetistNoteIntraOp(id: number, payload: any): Observable<any> {
		return this.orPatientListHttpService.updateDetailAnesthetistNoteIntraOp(id, payload);
	}

	cancelOrRequest(requestId: number, cancellationNote: string): Observable<string> {
		return this.orPatientListHttpService.cancelOrRequest(requestId, cancellationNote);
	}

	confirmOrRequest(requestId: number): Observable<string> {
		return this.orPatientListHttpService.confirmOrRequest(requestId);
	}

	rescheduleOrRequest(
		requestId: number,
		data: { reschedule_note: string; reschedule_to_date: string; reschedule_to_time: string }
	): Observable<string> {
		return this.orPatientListHttpService.rescheduleOrRequest(requestId, data);
	}

	getUploadOrRequest(requestId: number): any {
		return this.orPatientListHttpService.getUploadOrRequest(requestId);
	}

	uploadMutipleOrRequest(requestId: number, data: any): any {
		return this.orPatientListHttpService.uploadMutipleOrRequest(requestId, data);
	}

	getReviewCount(): Observable<IOperationReviewCount> {
		return this.orPatientListHttpService.getReviewCount();
	}

	getRoomSlots(payload: GetRoomSlotsPayload): Observable<Array<IORReviews>> {
		return this.orPatientListHttpService.getRoomSlots(payload);
	}

	addDischarge(payload: any): Observable<Array<any>> {
		return this.orPatientListHttpService.addDischarge(payload);
	}

	getPatientJourney(id: number): Observable<Array<IPatientJourneyV2>> {
		return this.orPatientListHttpService.getPatientJourney(id);
	}

	orRequestCheckIn(id: number, payload: { status: number }): Observable<string> {
		return this.orPatientListHttpService.orRequestCheckIn(id, payload);
	}

	getOrRequestPriorityType(filter: any): Observable<any> {
		return this.orPatientListHttpService.getOrRequestPriorityType(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.map((item: any) => {
						formattedContent.push({
							label: item.name,
							value: item.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getOrRequestAptType(filter: any): Observable<any> {
		return this.orPatientListHttpService.getOrRequestPriorityType(filter).pipe(
			map((response: any) => {
				let formattedContent: Array<any> = [];
				if (response) {
					response.map((item: any) => {
						formattedContent.push({
							label: item.name,
							value: item.id,
							checked: false
						});
					});
				}
				return formattedContent as any;
			})
		);
	}

	getORRequestSatus(): Observable<any> {
		return of([
			{ value: 1, label: "Pending" },
			{ value: 2, label: "Scheduled" },
			{ value: 3, label: "Rescheduled" },
			{ value: 4, label: "Confirmed" },
			{ value: 5, label: "Completed" },
			{ value: 6, label: "Cancelled" }
		]);
	}

	getORAptSatus(): Observable<any> {
		return of([
			{ value: 1, label: "Waiting" },
			{ value: 2, label: "Scheduled" },
			{ value: 3, label: "Visited" },
			{ value: 4, label: "Missed" },
			{ value: 5, label: "Rescheduled" },
			{ value: 6, label: "Canceled" }
		]);
	}


}
