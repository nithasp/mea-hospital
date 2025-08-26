import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IHospitalRoom } from "@shared/models/interfaces/http/IHospitalRoom";
import { HospitalRoomPayload } from "@shared/models/payload/hospital-room.payload";
import { HospitalRoomViewModel } from "@shared/models/view/hospital-room.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { HospitalRoomHttpService } from "@shared/services/local-services/http/hospital-room-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class HospitalRoomWrapperService {
	constructor(
		private hospitalRoomHttpService: HospitalRoomHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getAllHospitalRooms(filters: ICustomFilters = {}): Observable<IPageableData<HospitalRoomViewModel>> {
		return this.hospitalRoomHttpService
			.getAllHospitalRooms(ErrorHandlerEnum.FACILITY_RESOURCE_HOSPITAL_ROOM, filters)
			.pipe(
				map(response => {
					const { items, ...pagination } = response;
					const data = items.map(item => HospitalRoomViewModel.mapFromHttpModel(item));
					return { ...pagination, items: data };
				})
			);
	}

	getAllHospitalRoomsForAutoComplete(
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IHospitalRoom>>> {
		return this.autocompleteService.getAutocompleteOptions(
			this.hospitalRoomHttpService.getAllHospitalRoomsOverview(
				ErrorHandlerEnum.FACILITY_RESOURCE_HOSPITAL_ROOM,
				filters
			),
			item => AutoCompleteOption.mapData<IHospitalRoom>(item, ["idUlid"], ["title"])
		);
	}

	getHospitalRoom(hospitalRoomId: string, filters: ICustomFilters = {}): Observable<HospitalRoomViewModel> {
		return this.hospitalRoomHttpService.getHospitalRoom(hospitalRoomId, filters).pipe(
			map(response => {
				return HospitalRoomViewModel.mapFromHttpModel(response);
			})
		);
	}

	getHospitalRoomsCount(filters: ICustomFilters = {}): Observable<number> {
		return this.hospitalRoomHttpService.getHospitalRoomsCount(filters);
	}

	addUpdateHospitalRoom(payload: HospitalRoomPayload): Observable<HospitalRoomViewModel> {
		return this.hospitalRoomHttpService
			.addUpdateHospitalRoom(payload)
			.pipe(map(response => HospitalRoomViewModel.mapFromHttpModel(response)));
	}

	inactiveHospitalRoom(hospitalRoomId: string): Observable<null> {
		return this.hospitalRoomHttpService.inactiveHospitalRoom(hospitalRoomId, null);
	}
}
