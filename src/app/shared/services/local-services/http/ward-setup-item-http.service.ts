import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IWardSetupBed } from "@shared/models/interfaces/http/IWardSetupBed";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupBedPayload } from "@shared/models/payload/ward-setup-bed.payload";
import { WardSetupWardPayload } from "@shared/models/payload/ward-setup-ward.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IWardSetupInPatient } from "@shared/models/interfaces/http/IWardSetupInPatient";
import { IWardSetupInPatientRoomPayload } from "@shared/models/payload/ward-setup-in-patient-room.payload";

@Injectable()
export class WardSetupHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	// Ward Setup - Ward

	getWardsList(filters: IWardFilters): Observable<IDataV2<IWardSetupWard>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IWardSetupWard>>>(`wards/list`, filters)
			.pipe(map(response => response.data));
	}

	getWardById(wardId: number): Observable<IWardSetupWard> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IWardSetupWard>>(`wards/${wardId}`)
			.pipe(map(response => response.data));
	}

	updateWardById(wardId: number, payload: WardSetupWardPayload): Observable<IWardSetupWard> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IWardSetupWard>>(`wards/${wardId}`, payload)
			.pipe(map(response => response.data));
	}

	addWards(payload: WardSetupWardPayload): Observable<IWardSetupWard> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IWardSetupWard>>(`wards/`, payload)
			.pipe(map(response => response.data));
	}

	// Ward Setup - Bed

	getBedsList(filters: IWardFilters): Observable<IDataV2<IWardSetupBed>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IWardSetupBed>>>(`beds/list`, filters)
			.pipe(map(response => response.data));
	}

	getBedById(bedID: number): Observable<IWardSetupBed> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IWardSetupBed>>(`beds/${bedID}`)
			.pipe(map(response => response.data));
	}

	updateBedById(bedID: number, payload: WardSetupBedPayload): Observable<IWardSetupBed> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IWardSetupBed>>(`beds/${bedID}`, payload)
			.pipe(map(response => response.data));
	}

	addBed(payload: WardSetupBedPayload): Observable<IWardSetupBed> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IWardSetupBed>>(`beds/`, payload)
			.pipe(map(response => response.data));
	}

	getInPatientRoomList(filters: IWardFilters): Observable<IDataV2<IWardSetupInPatient>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IWardSetupInPatient>>>(`rooms/list`, filters)
			.pipe(map(response => response.data));
	}

	getInPatientRoomById(id: number): Observable<IWardSetupInPatient> {
		return this.baseGatewayHttpService.get<IBaseV2<IWardSetupInPatient>>(`rooms/${id}`).pipe(map(response => response.data));
	}

	updateInPatientRoom(id: number, payload: IWardSetupInPatientRoomPayload) {
		return this.baseGatewayHttpService.patch<IBaseV2<any>>(`rooms/${id}`, payload).pipe(map(response => response.data));
	}

	addInPatientRoom(payload: IWardSetupInPatientRoomPayload) {
		return this.baseGatewayHttpService.post<IBaseV2<any>>(`rooms`, payload).pipe(map(response => response.data));
	}

	// Bed-Overview
	transferBed(id: number, payload: any){
		return this.baseGatewayHttpService.patch<IBaseV2<any>>(`admission/transfer/${id}`, payload).pipe(map(response => response.data));
	}

	releaseBed(admissionId:number,payload: any){
		return this.baseGatewayHttpService.patch<IBaseV2<any>>(`admission/release/${admissionId}`, payload).pipe(map(response => response.data));
	}

	transferBedHoldCheck(admissionId:number){
		return this.baseGatewayHttpService.get<IBaseV2<any>>(`admission/check/hold-bed-status/${admissionId}`).pipe(map(response => response.data));
	}
}
