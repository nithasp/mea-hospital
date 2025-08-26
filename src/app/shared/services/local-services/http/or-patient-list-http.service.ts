import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { IAnesthetistNotePostOpResponse } from "@shared/models/interfaces/http/IAnesthetistNotePostOp";
import { IAnesthetistNotePreOp } from "@shared/models/interfaces/http/IAnesthetistNotePreOp";
import { IPatientJourneyV2 } from "@shared/models/interfaces/http/IAppointment";
import { IOperationReviewCount } from "@shared/models/interfaces/http/IOperationReviewCount";
import { IORReviews } from "@shared/models/interfaces/http/IORReviews";
import { IRoomInfo } from "@shared/models/interfaces/http/IOrRoom";
import { IAnesthetistNotePreOperationPayload } from "@shared/models/payload/anesthetist-note-pre-operation.payload";
import { GetRoomSlotsPayload } from "@shared/models/payload/get-room-slots";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class ORPatientListHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllORReviewList(filters: ORRequestFilter): Observable<IDataV2<IORReviews>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IORReviews>>>(`or_request/or_review`, filters)
			.pipe(map(response => response.data));
	}

	getORFormSurgeryNames(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService
			.get(`or_request/surgery`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}

	getORRoomList(filters: ICommonORFiltersV2): Observable<IDataV2<IRoomInfo>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IRoomInfo>>>(`or_request/rooms`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getORReviewById(id: number): Observable<IORReviews> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IORReviews>>(`or_request/${id}`)
			.pipe(map(response => response.data));
	}

	getDetailAnesthetistNotePreOp(id: number): Observable<IAnesthetistNotePreOp> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IAnesthetistNotePreOp>>(`operations/anesthetist/preop/${id}`)
			.pipe(map(response => response.data));
	}

	addAnesthetistNotePreOp(payload: IAnesthetistNotePreOperationPayload): Observable<IAnesthetistNotePreOp> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IAnesthetistNotePreOp>>(`operations/anesthetist/preop`, payload)
			.pipe(map(response => response.data));
	}

	updateAnesthetistNotePreOp(
		id: number,
		payload: IAnesthetistNotePreOperationPayload
	): Observable<IAnesthetistNotePreOp> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IAnesthetistNotePreOp>>(`operations/anesthetist/preop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getDetailAnesthetistNotePostOp(id: number): Observable<IAnesthetistNotePostOpResponse> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IAnesthetistNotePostOpResponse>>(`operations/anesthetist/postop/${id}`)
			.pipe(map(response => response.data));
	}

	addAnesthetistNotePostOp(payload: any): Observable<IAnesthetistNotePostOpResponse> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IAnesthetistNotePostOpResponse>>(`operations/anesthetist/postop`, payload)
			.pipe(map(response => response.data));
	}

	updateAnesthetistNotePostOp(id: number, payload: any): Observable<IAnesthetistNotePostOpResponse> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IAnesthetistNotePostOpResponse>>(`operations/anesthetist/postop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getDetailNurseNotePreOp(id: number): any {
		return this.baseGatewayHttpService.get<any>(`operations/surgeon/preop/${id}`).pipe(map(response => response.data));
	}

	addDetailNurseNotePreOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/surgeon/preop`, payload)
			.pipe(map(response => response.data));
	}

	updateDetailNurseNotePreOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/surgeon/preop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getDetailNurseNoteIntraOp(id: number): any {
		return this.baseGatewayHttpService
			.get<any>(`operations/surgeon/intraop/${id}`)
			.pipe(map(response => response.data));
	}

	addDetailNurseNoteIntraOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/surgeon/intraop`, payload)
			.pipe(map(response => response.data));
	}

	updateDetailNurseNoteIntraOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/surgeon/intraop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getDetailAnesthetistNoteIntraOp(id: number): any {
		return this.baseGatewayHttpService
			.get<any>(`operations/anesthetist/intraop/${id}`)
			.pipe(map(response => response.data));
	}

	addDetailAnesthetistNoteIntraOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/anesthetist/intraop`, payload)
			.pipe(map(response => response.data));
	}

	updateDetailAnesthetistNoteIntraOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/anesthetist/intraop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getDetailNurseNotePostOp(id: number): any {
		return this.baseGatewayHttpService.get<any>(`operations/surgeon/postop/${id}`).pipe(map(response => response.data));
	}

	addDetailNurseNotePostOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/surgeon/postop`, payload)
			.pipe(map(response => response.data));
	}

	updateDetailNurseNotePostOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/surgeon/postop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getInfoNurseNotePreOp(id: number): any {
		return this.baseGatewayHttpService.get<any>(`operations/nurse/preop/${id}`).pipe(map(response => response.data));
	}

	getInfoTime(id: number): any {
		return this.baseGatewayHttpService.get<any>(`operations/time/${id}`).pipe(map(response => response.data));
	}

	addInfoTime(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService.post<any>(`operations/time`, payload).pipe(map(response => response.data));
	}

	updateInfoTime(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/time/${id}`, payload)
			.pipe(map(response => response.data));
	}

	addInfoNurseNotePreOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/nurse/preop`, payload)
			.pipe(map(response => response.data));
	}

	updateInfoNurseNotePreOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/nurse/preop/${id}`, payload)
			.pipe(map(response => response.data));
	}

	cancelOrRequest(requestId: number, cancellationNote: string): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`or_request/${requestId}/cancel`, { note: cancellationNote })
			.pipe(map(response => response.data));
	}

	confirmOrRequest(requestId: number): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`or_request/${requestId}/confirm`, {})
			.pipe(map(response => response.data));
	}

	rescheduleOrRequest(
		requestId: number,
		data: { reschedule_note: string; reschedule_to_date: string; reschedule_to_time: string }
	): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`or_request/${requestId}/reschedule_or`, data)
			.pipe(map(response => response.data));
	}

	uploadMutipleOrRequest(requestId: number, data: any): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`or_request/or_bucket/${requestId}`, data)
			.pipe(map(response => response.data));
	}

	getUploadOrRequest(requestId: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`or_request/${requestId}`)
			.pipe(map(response => response.data));
	}

	getReviewCount(): Observable<IOperationReviewCount> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IOperationReviewCount>>(`or_request/counts`)
			.pipe(map(response => response.data));
	}

	getRoomSlots(payload: GetRoomSlotsPayload): Observable<Array<IORReviews>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<IORReviews>>>(`or_request/or_review/list_view`, payload)
			.pipe(map(response => response.data));
	}

	addDischarge(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<Array<any>>>(`or_request/discharge`, payload)
			.pipe(map(response => response.data));
	}

	getPatientJourney(id: number): Observable<Array<IPatientJourneyV2>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<Array<IPatientJourneyV2>>>(`or_request/${id}/schedule_status`)
			.pipe(map(response => response.data));
	}

	orRequestCheckIn(id: number, payload: { status: number }): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`or_request/${id}/schedule_status`, payload)
			.pipe(map(response => response.data));
	}

	getOrRequestPriorityType(filters: any): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<any>>>(`enum_list`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getOrRequestAptType(filters: any): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<any>>>(`enum_list`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getInfoNurseNoteIntraOp(id: number): any {
		return this.baseGatewayHttpService.get<any>(`operations/nurse/intraop/${id}`).pipe(map(response => response.data));
	}

	addInfoNurseNoteIntraOp(payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.post<any>(`operations/nurse/intraop`, payload)
			.pipe(map(response => response.data));
	}

	updateInfoNurseNoteIntraOp(id: number, payload: any): Observable<Array<any>> {
		return this.baseGatewayHttpService
			.patch<any>(`operations/nurse/intraop/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
