import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { NurseStationPayload } from "@shared/models/payload/nurse-station.payload";
import { NurseStationViewModel, StationAssociationCheckViewModel } from "@shared/models/view/nurse-station.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class NurseStationWrapperService {
	constructor(
		private nurseStationHttpService: NurseStationHttpService,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService
	) {}

	getAllNurseStations(filters: ICustomFilters = {}): Observable<IPageableData<NurseStationViewModel>> {
		return this.nurseStationHttpService
			.getAllNurseStations(ErrorHandlerEnum.FACILITY_RESOURCE_NURSE_STATION, filters)
			.pipe(
				map(response => {
					const { items, ...pagination } = response;
					const data = items.map(item => NurseStationViewModel.mapFromHttpModel(item));
					return { ...pagination, items: data };
				})
			);
	}

	getAllNurseStationsForAutoComplete(
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<INurseStation>>> {
		return this.autocompleteService.getAutocompleteOptions(
			this.nurseStationHttpService.getAllNurseStationsOverview(filters),
			item => AutoCompleteOption.mapData<INurseStation>(item, ["idUlid"], ["title"])
		);
	}

	getNurseStation(nurseStationId: string, filters: ICustomFilters = {}): Observable<NurseStationViewModel> {
		return this.nurseStationHttpService.getNurseStation(nurseStationId, filters).pipe(
			map(response => {
				return NurseStationViewModel.mapFromHttpModel(response);
			})
		);
	}

	addUpdateNurseStation(payload: NurseStationPayload): Observable<NurseStationViewModel> {
		return this.nurseStationHttpService
			.addUpdateNurseStation(payload)
			.pipe(map(response => NurseStationViewModel.mapFromHttpModel(response)));
	}

	getNurseStationAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<INurseStation>>> {
		return this.autocompleteService.getAutocompleteOptions<INurseStation>(
			this.nurseStationHttpService.getAllNurseStationsOverview(filters),
			item => AutoCompleteOption.mapData<INurseStation>(item, ["idUlid"], ["title"])
		);
	}

	getAllNurseStationForAutoComplete(filters: ICommonFilters) {
		if (!filters.q.filters?.department && !filters.q.filters?.departmentIdUlids?.length) {
			return EMPTY;
		}
		return this.getNurseStationAutoComplete(filters);
	}

	getNurseStationForAutoComplete(filters: ICommonFiltersV2 = {}): any {
		let contenItems: any[] = [];

		let filter = {
			q: {
				filters: { status: true } as any,
				pageSize: 100,
				searches: {
					title: null,
					staffId: null,
					idCardNumber: null,
					registration: null,
					deptIdUlid: null,
					deptIdUlids: [],
					roleIds: []
				}
			}
		};

		this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES).subscribe(response => {
			if (response && response.items) {
				const nurseStation = response.items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION);
				if (nurseStation) {
					const nurseStationId = nurseStation.idInt;

					filter.q.filters = {
						...filter.q.filters,
						facilityResourceType: nurseStationId as number
					};

					this.getAllNurseStations(filter).subscribe(nurseStations => {
						nurseStations.items.map((item: any) => {
							contenItems.push({
								label: item.nurseStationName,
								value: item.nurseStationName,
								id: item.idUlid,
								data: item
							});
						});
					});
				}
			}
		});

		return contenItems;
	}

	checkStationAssociation(stationId: string): Observable<StationAssociationCheckViewModel> {
		return this.nurseStationHttpService.checkStationAssociation(stationId)
			.pipe(map(response => StationAssociationCheckViewModel.mapFromHttpModel(response.data[0])));
	}
}
