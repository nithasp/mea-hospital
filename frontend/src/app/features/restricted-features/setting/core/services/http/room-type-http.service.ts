import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";
import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IRoomType } from "../../interfaces/http/IRoomType";
import { RoomTypePayload, UpdateRoomTypePayload } from "../../models/payloads/roomType.payload";

@Injectable()
export class RoomTypeHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	addRoomType(payload: RoomTypePayload): Observable<IRoomType> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IRoomType>>(`room-type`, payload)
			.pipe(map(response => response.data));
	}

	updateRoomType(RoomTypeId: number, payload: UpdateRoomTypePayload): Observable<IRoomType> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IRoomType>>(`room-type`, payload)
			.pipe(map(response => response.data));
	}

	getRoomTypeById(RoomTypeId: number): Observable<IRoomType> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IRoomType>>(`room-type/${RoomTypeId}`)
			.pipe(map(response => response.data));
	}

	getRoomTypeList(filters: any): Observable<IDataV2<IRoomType>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IRoomType>>>(`room-type/list`, filters)
			.pipe(map(response => response.data));
	}
}
