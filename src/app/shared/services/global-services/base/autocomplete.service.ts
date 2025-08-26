import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { IEntity, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddressEntity } from "@shared/models/interfaces/http/IAddress";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable({
	providedIn: "root"
})
export class AutocompleteService {
	constructor(private masterDataService: MasterDataService) {}

	getMasterType(
		type: MasterDataEnum,
		filters: ICustomFilters = {},
		includedKeys: Array<any> | "all" = "all",
		language?: TranslationLanguageEnum,
		isForceCall: boolean = false
	): Observable<Array<AutoCompleteOption<IMasterData>>> {
		return this.getMedEnumMasterDataOptions(
			this.masterDataService.getMasterTypes(type, includedKeys, filters, isForceCall),
			language
		);
	}

	getSubDistrictsByDistrictId(
		districtId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IEntity>>> {
		return this.getEntityOptions(this.masterDataService.getSubDistrictsByDistrictId(districtId, filters));
	}

	getSubDistricts(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IAddressEntity>>> {
		return this.getAutocompleteOptions<IAddressEntity>(this.masterDataService.getSubDistricts(filters), item =>
			AutoCompleteOption.mapData<IAddressEntity>(item, ["idUlid"], ["title"], ["thaiTitle"])
		);
	}

	getDistrictsByProvinceId(
		provinceId: string,
		filters: ICustomFilters = {}
	): Observable<Array<AutoCompleteOption<IEntity>>> {
		return this.getEntityOptions(this.masterDataService.getDistrictsByProvinceId(provinceId, filters));
	}

	getDistricts(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IAddressEntity>>> {
		return this.getAutocompleteOptions<IAddressEntity>(this.masterDataService.getDistricts(filters), item =>
			AutoCompleteOption.mapData<IAddressEntity>(item, ["idUlid"], ["title"], ["thaiTitle"])
		);
	}

	getProvinces(countryId: string, filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IEntity>>> {
		return this.getEntityOptions(this.masterDataService.getProvinces(countryId, filters));
	}

	getSubDistrictByPostalCode(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IAddressEntity>>> {
		return this.getAutocompleteOptions<IAddressEntity>(
			this.masterDataService.getSubDistrictByPostalCode(filters),
			item => AutoCompleteOption.mapData<IAddressEntity>(item, ["idUlid"], ["zipcode"], ["thaiTitle"])
		);
	}

	getSubDistrictForPostalCode(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IAddressEntity>>> {
		return this.getAutocompleteOptions<IAddressEntity>(
			this.masterDataService.getSubDistrictByPostalCode(filters),
			item => AutoCompleteOption.mapData<IAddressEntity>(item, ["idUlid"], ["zipcode"])
		);
	}

	getDistrictByPostalCode(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IAddressEntity>>> {
		return this.getAutocompleteOptions<IAddressEntity>(this.masterDataService.getDistrictByPostalCode(filters), item =>
			AutoCompleteOption.mapData<IAddressEntity>(item, ["idUlid"], ["title"])
		);
	}

	getCountries(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IEntity>>> {
		return this.getEntityOptions(this.masterDataService.getCountries());
	}

	getAutocompleteOptions<T>(
		obs$: Observable<IPageableData<T>>,
		mapperFn: (item: T) => AutoCompleteOption<T>
	): Observable<Array<AutoCompleteOption<T>>> {
		return obs$.pipe(map(data => data.items.map(item => mapperFn(item))));
	}

	getAutocompleteOptionsV2<T>(
		obs$: Observable<IDataV2<T>>,
		mapperFn: (item: T) => AutoCompleteOption<T>
	): Observable<Array<AutoCompleteOption<T>>> {
		return obs$.pipe(
			map(data => {
				let item: any = {};
				item.content = data?.content?.map(item => mapperFn(item)) ?? [];
				item.total_pages = data.total_pages;
				item.total_elements = data.total_elements;
				return item;
			})
		);
	}

	private getMedEnumMasterDataOptions(
		obs$: Observable<IPageableData<IMasterData>>,
		language?: TranslationLanguageEnum
	): Observable<Array<AutoCompleteOption<IMasterData>>> {
		let mapperFn: (item: IMasterData) => AutoCompleteOption<IMasterData>;
		if (language === TranslationLanguageEnum.ENGLISH) {
			mapperFn = item => AutoCompleteOption.mapData<IMasterData>(item, ["idInt"], ["label"]);
		} else if (language === TranslationLanguageEnum.THAI) {
			mapperFn = item => AutoCompleteOption.mapData<IMasterData>(item, ["idInt"], ["thaiLabel"]);
		} else {
			mapperFn = item => AutoCompleteOption.mapData<IMasterData>(item, ["idInt"], ["label"], ["thaiLabel"]);
		}
		return this.getAutocompleteOptions<IMasterData>(obs$, mapperFn);
	}

	private getEntityOptions(obs$: Observable<IPageableData<IEntity>>): Observable<Array<AutoCompleteOption<IEntity>>> {
		return this.getAutocompleteOptions<IEntity>(obs$, (item: IEntity) =>
			AutoCompleteOption.mapData<IEntity>(item, ["idUlid"], ["title"], ["thaiTitle"])
		);
	}
}
