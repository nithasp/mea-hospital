import { Observable, forkJoin } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { EquipmentPayload } from "@shared/models/payload/equipment.payload";
import { EquipmentViewModel } from "@shared/models/view/equipment.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { EquipmentHttpService } from "@shared/services/local-services/http/equipment-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class EquipmentWrapperService {
	constructor(private equipmentHttpService: EquipmentHttpService, private autocompleteService: AutocompleteService) {}

	getAllEquipments(filters: ICustomFilters = {}): Observable<IPageableData<EquipmentViewModel>> {
		return this.equipmentHttpService.getAllEquipments(ErrorHandlerEnum.FACILITY_RESOURCE_EQUIPMENT, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => EquipmentViewModel.mapFromHttpModel(item));
				return { ...pagination, items: data };
			})
		);
	}

	getAllEquipmentForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IEquipment>>> {
		return this.autocompleteService.getAutocompleteOptions(
			this.equipmentHttpService.getAllEquipmentsForAutoComplete(filters),
			item => AutoCompleteOption.mapData<IEquipment>(item, ["idUlid"], ["title"])
		);
	}

	getEquipment(equipmentId: string, filters: ICustomFilters = {}): Observable<EquipmentViewModel> {
		return this.equipmentHttpService.getEquipment(equipmentId, filters).pipe(
			map(response => {
				return EquipmentViewModel.mapFromHttpModel(response);
			})
		);
	}

	getEquipmentAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IEquipment>>> {
		let equipmentOptions$ = this.autocompleteService.getAutocompleteOptions<IEquipment>(
			this.equipmentHttpService.getAllEquipments(ErrorHandlerEnum.FACILITY_RESOURCE_EQUIPMENT, filters),
			item => AutoCompleteOption.mapData<IEquipment>(item, ["idUlid"], ["title"])
		);

    let allEquipments$ = this.equipmentHttpService.getAllEquipments(ErrorHandlerEnum.FACILITY_RESOURCE_EQUIPMENT, filters);
    return forkJoin([equipmentOptions$, allEquipments$]).pipe(
      map(([equipmentOptions, allEquipmentsResponse]) => {
          let options: Array<AutoCompleteOption<IEquipment>> = [];

          allEquipmentsResponse.items.forEach(element => {
            let data = {
                data: element,
                id: element.idUlid,
                thaiValue: element.title,
                value: element.title,
                disabled: element.assignedStationStatus ? true : false
            };
            options.push(data);
          });

          return [...equipmentOptions, ...options];
      })
    );
	}

	addUpdateEquipment(payload: EquipmentPayload): Observable<EquipmentViewModel> {
		return this.equipmentHttpService
			.addUpdateEquipment(payload)
			.pipe(map(response => EquipmentViewModel.mapFromHttpModel(response)));
	}

	detachEquipment(equipmentId: string, filters: ICustomFilters, payload: EquipmentPayload): Observable<string> {
		return this.equipmentHttpService.detachEquipment(equipmentId, filters, payload);
	}
}
