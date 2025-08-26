import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { EquipmentPayload } from "@shared/models/payload/equipment.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class EquipmentHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllEquipments(
		errorHandlerType: ErrorHandlerEnum,
		filters: ICustomFilters = {}
	): Observable<IPageableData<IEquipment>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IEquipment>>>(`equipments`, errorHandlerType, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllEquipmentsForAutoComplete(filters: ICustomFilters = {}): Observable<IPageableData<IEquipment>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IEquipment>>>(`equipments/overview`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getEquipment(equipmentId: string, filters: ICustomFilters): Observable<IEquipment> {
		return this.baseHttpService
			.get<IBase<IEquipment>>(`equipments/${equipmentId}`)
			.pipe(map(response => response.data));
	}

	detachEquipment(equipmentId: string, filters: ICustomFilters, payload: EquipmentPayload): Observable<string> {
		return this.baseHttpService.patch<string>(`equipments/${equipmentId}/inactive`, payload);
	}

	addUpdateEquipment(payload: EquipmentPayload): Observable<IEquipment> {
		return this.baseHttpService.post<IBase<IEquipment>>(`equipment`, payload).pipe(map(response => response.data));
	}
}
