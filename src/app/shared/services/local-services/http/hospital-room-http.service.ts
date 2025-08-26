import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IHospitalRoom } from "@shared/models/interfaces/http/IHospitalRoom";
import { HospitalRoomPayload } from "@shared/models/payload/hospital-room.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class HospitalRoomHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllHospitalRooms(
		errorHandlerType: ErrorHandlerEnum,
		filters: ICustomFilters = {}
	): Observable<IPageableData<IHospitalRoom>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospitalRoom>>>(`hospital-rooms`, errorHandlerType, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllHospitalRoomsOverview(
		errorHandlerType: ErrorHandlerEnum,
		filters: ICustomFilters = {}
	): Observable<IPageableData<IHospitalRoom>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IHospitalRoom>>>(`hospital-rooms/overview`, errorHandlerType, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getHospitalRoom(hospitalRoomId: string, filters: ICustomFilters): Observable<IHospitalRoom> {
		return this.baseHttpService
			.get<IBase<IHospitalRoom>>(`hospital-rooms/${hospitalRoomId}`)
			.pipe(map(response => response.data));
	}

	getHospitalRoomsCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`hospital-rooms-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	addUpdateHospitalRoom(payload: HospitalRoomPayload): Observable<IHospitalRoom> {
		return this.baseHttpService
			.post<IBase<IHospitalRoom>>(`hospital-room`, payload)
			.pipe(map(response => response.data));
	}

	inactiveHospitalRoom(hospitalRoomid: string, payload: HospitalRoomPayload | null): Observable<null> {
		return this.baseHttpService
			.patch<IBase<null>>(`hospital-rooms/${hospitalRoomid}/inactive`, payload)
			.pipe(map(response => response.data));
	}
}
