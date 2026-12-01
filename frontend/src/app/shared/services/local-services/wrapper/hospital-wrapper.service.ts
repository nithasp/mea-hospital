import { Observable, of, tap } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { HospitalPayload } from "@shared/models/payload/hospital.payload";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { setValuetoObject } from "@shared/functions";

@Injectable()
export class HospitalWrapperService {
	constructor(
		private hospitalHttpService: HospitalHttpService,
		private autocompleteService: AutocompleteService,
		private hospitalClinicStateService: HospitalClinicStateService
	) {}

	getAllHospital(filters: ICustomFilters = {}): Observable<IPageableData<HospitalViewModel>> {
		return this.hospitalHttpService.getAllHospital(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => HospitalViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getHospitalAutoCompleteFilter(filters: ICustomFilters = {}): any {
		let contenItems: any[] = [];
		this.hospitalHttpService
			.getAllHospital(filters)
			.pipe(
				map((response: any) => {
					if (response && response.items) {
						response.items.map((item: any) => {
							contenItems.push({
								label: item.title,
								value: item.title,
								id: item.idUlid,
								data: item
							});
						});
					}
				})
			)
			.subscribe();
		return contenItems;
	}

	getAllHospitalsForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IHospital>>> {
		return this.autocompleteService.getAutocompleteOptions<IHospital>(
			this.hospitalHttpService.getAllHospital(filters),
			item => AutoCompleteOption.mapData<IHospital>(item, ["idUlid"], ["title"])
		);
	}

  getAllHospitalsForAutoCompleteDropdown(filters: ICommonFilters = {q:{}}): Observable<Array<AutoCompleteOption<IHospital>>> {
		return this.autocompleteService.getAutocompleteOptions<IHospital>(
			this.hospitalHttpService.getAllHospital(filters),
			item => AutoCompleteOption.mapData<IHospital>(item, ["idUlid"], ["title"])
		);
	}

  //  TODO refactor this
	async getHospitalForOption(filter:ICustomFilters = {}){
		const contentItems = await this.getHospitalForOptionPromise(filter)
		return contentItems;
	}

getHospitalForOptionPromise(filter: ICustomFilters = {}): Promise<any[]> {
  return new Promise((resolve, reject) => {
    let contenItems: any[] = [];
		setValuetoObject(filter, "q.pageSize", 100);
		setValuetoObject(filter, "q.filters.status", true);
    this.hospitalHttpService.getBothHospitalAndClinic(filter).subscribe({
      next: (res) => {
        if (res && res.items) {
          res.items.forEach((item: IHospital) => {
            contenItems.push({
              value: item.title,
              label: item.title,
              id: item.idUlid,
              data: item
            });
          });
          resolve(contenItems); // Resolve the promise with contenItems when the API call is successful
        } else {
          reject(new Error("Response or items not available")); // Reject the promise if response or items are not available
        }
      },
      error: (error) => {
        reject(error); // Reject the promise if there's an error
      }
    });
  });
}

	getHospital(hospitalId: string, forceReload = true): Observable<HospitalViewModel> {
		if (this.hospitalClinicStateService.hospital && !forceReload) {
			return of(this.hospitalClinicStateService.hospital as HospitalViewModel);
		} else {
			return this.hospitalHttpService.getHospital(hospitalId).pipe(
				map(response => HospitalViewModel.mapFromHttpModel(response)),
				tap(response => this.hospitalClinicStateService.setHospital(response))
			);
		}
	}

	getHospitalMinified(hospitalId: string): Observable<string> {
		const filters: ICommonFilters = { q: { filters: { idUlids: [hospitalId] } } };
		return this.hospitalHttpService.getHospitalOverview(filters).pipe(
			map(response => {
				if (!response?.length) {
					return "";
				}
				return response[0].title;
			})
		);
	}

	getHospitalCount(filters: ICustomFilters = {}): Observable<number> {
		return this.hospitalHttpService.getHospitalCount(filters);
	}

	addHospital(payload: HospitalPayload): Observable<HospitalViewModel> {
		return this.hospitalHttpService
			.addHospital(payload)
			.pipe(map(response => HospitalViewModel.mapFromHttpModel(response)));
	}

	getBothHospitalsAndClinicForAutoCompleteDropdown(
		filters: ICommonFilters = { q: {} }
	): Observable<Array<AutoCompleteOption<IHospital>>> {
		return this.autocompleteService.getAutocompleteOptions<IHospital>(
			this.hospitalHttpService.getBothHospitalAndClinic(filters),
			item => AutoCompleteOption.mapData<IHospital>(item, ["idUlid"], ["title"])
		);
	}
}
