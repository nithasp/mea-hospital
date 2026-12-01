import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { RoomTypeHttpService } from "../http/room-type-http.service";
import { RoomTypeViewModal } from "../../models/views/roomType.view";
import { RoomTypePayload, UpdateRoomTypePayload } from "../../models/payloads/roomType.payload";

@Injectable()
export class RoomTypeWrapperService {
	constructor(private roomTypeHttpService: RoomTypeHttpService) {}

	addRoomType(payload: RoomTypePayload): Observable<RoomTypeViewModal> {
		return this.roomTypeHttpService
			.addRoomType(payload)
			.pipe(map(response => RoomTypeViewModal.mapFromHttpModel(response)));
	}

	updateRoomType(RoomTypeId: number, payload: UpdateRoomTypePayload): Observable<RoomTypeViewModal> {
		return this.roomTypeHttpService
			.updateRoomType(RoomTypeId, payload)
			.pipe(map(response => RoomTypeViewModal.mapFromHttpModel(response)));
	}

	getRoomTypeById(RoomTypeId: number): Observable<RoomTypeViewModal> {
		return this.roomTypeHttpService
			.getRoomTypeById(RoomTypeId)
			.pipe(map(response => RoomTypeViewModal.mapFromHttpModel(response)));
	}

	getRoomTypeList(filters: any): Observable<IDataV2<RoomTypeViewModal>> {
		return this.roomTypeHttpService.getRoomTypeList(filters).pipe(
			map(response => {
        console.log(response, "response");
				if (response?.content) {
					let formattedContent = response.content.map(item => RoomTypeViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}
}
