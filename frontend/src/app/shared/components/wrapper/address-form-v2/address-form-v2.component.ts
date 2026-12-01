import { EMPTY, map, of, switchMap, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { AddressV2Form } from "@shared/models/forms/addressv2.form";
import { IEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IAddressEntity } from "@shared/models/interfaces/http/IAddress";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-address-form-v2",
	standalone: true,
	templateUrl: "./address-form-v2.component.html",
	styleUrls: ["./address-form-v2.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [CommonModule, MatTooltipModule, InputTextComponent, SelectComponent, TranslocoModule, BlockInfoComponent]
})
export class AddressV2FormComponent extends BaseComponent {
	@Input({ required: true }) addressFormGroup: FormGroup<AddressV2Form>;
	@Input({ required: true }) tittle: string;
	countriesList: Array<AutoCompleteOption<IEntity>> = [];
	currentNIDCardData: CardReaderDecodedDataViewModel | null;
	provinceResetFlag = false;
	postalCodeEditFlag = false;
	districtResetFlag = false;
	subDistrictResetFlag = false;
	postalCodeResetFlag = false;
	editFlag = false;
	languageEnum = TranslationLanguageEnum;
	setFirstValueDefault = false;
	@Input() hideContactForm?: boolean = false;

	constructor(
    private autocompleteService: AutocompleteService,
    private cdRef: ChangeDetectorRef
  ) {
		super();
	}

	onCountryChanged(data: any) {
		if (!!data) {
			this.addressFormGroup.controls.country.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
			this.setPostalCode();
			this.resetProvinceFlag();
			return;
		}
		this.resetControls(true);
	}

	private setPostalCode(selectedAddress?: any) {
		this.addressFormGroup.controls.postal_code.patchValue((selectedAddress?.zipcode as string) || null);
		this.addressFormGroup.controls.postal_code_uuid.patchValue((selectedAddress?.idUlid as string) || null);
		this.editPostalCodeFlag();
	}

	private resetProvinceFlag() {
		this.provinceResetFlag = !this.provinceResetFlag;
		this.resetDistrictFlag();
	}

	onPostalCodeSelected(data: any) {
    if (this.addressFormGroup.controls.postal_code_uuid.value && data?.value) {
			this.addressFormGroup.controls.postal_code.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
		} else if (!this.addressFormGroup.controls.postal_code_uuid.value && !data?.value) {
      this.addressFormGroup.controls.postal_code.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
    }
		if (!this.setFirstValueDefault) {
			return;
		}
		const postalCode = this.addressFormGroup.controls.postal_code_uuid.value;
		const countryIdUlid = this.addressFormGroup.controls.country_uuid.value;
		if (postalCode && countryIdUlid) {
			let pageConfig: ICommonFilters = {
				q: {
					pageSize: DEFAULT_PAGE_SIZE,
					filters: {
						countryIdUlid
					},
					searches: {
						zipcode: postalCode
					}
				}
			};
			this.autocompleteService
				.getSubDistrictByPostalCode(pageConfig)
				.pipe(
					switchMap(subDistrictsList => {
						if (subDistrictsList?.length) {
							const selectedProvinceId = subDistrictsList[0].data.provinceIdUlid;
							this.addressFormGroup.controls.province_uuid.patchValue(selectedProvinceId);
							this.addressFormGroup.controls.province.patchValue(subDistrictsList[0].data?.province?.title);

							this.addressFormGroup.controls.sub_district_uuid.patchValue(subDistrictsList[0]?.data.idUlid);
							this.addressFormGroup.controls.sub_district.patchValue(subDistrictsList[0].data.title);
							this.toggleEditFlag();
							pageConfig.q = {
								...pageConfig.q,
								filters: {
									...pageConfig.q.filters,
									provinceIdUlid: selectedProvinceId
								},
								selectedIdOnTop: [subDistrictsList[0].data.districtIdUlid]
							};
							return this.autocompleteService.getDistrictByPostalCode(pageConfig);
						}
						return of(null);
					})
				)
				.pipe(this.pickUntil())
				.subscribe({
					next: districtsList => {
						if (districtsList?.length) {
							this.addressFormGroup.controls.district_uuid.patchValue(districtsList[0].data.idUlid);
							this.addressFormGroup.controls.district.patchValue(districtsList[0].data.title);
							this.toggleEditFlag();
						}
					}
				});
		}
	}

	countries = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getCountries().pipe(
			tap(response => {
				this.countriesList = response;
			})
		);
	};

	private resetDistrictFlag() {
		this.districtResetFlag = !this.districtResetFlag;
		this.resetSubDistrictFlag();
	}

	private resetSubDistrictFlag() {
		this.subDistrictResetFlag = !this.subDistrictResetFlag;
		this.resetPostalCodeFlag();
	}

	private resetPostalCodeFlag(resetValue = false) {
		this.postalCodeResetFlag = !this.postalCodeResetFlag;
		if (resetValue) {
			this.addressFormGroup.controls.postal_code_uuid.reset();
			this.addressFormGroup.controls.postal_code.reset();
		}
	}

	districtChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.district.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
		this.setPostalCode();
		this.resetSubDistrictFlag();
	}

	provinceChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.province.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
		this.resetPostalCodeFlag(true);
		this.setPostalCode();
		this.resetDistrictFlag();
	}

	subDistrictChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.sub_district.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
		const selectedAddress = (data as any)?.data as IAddressEntity;
		if (
			selectedAddress?.provinceIdUlid &&
			selectedAddress?.districtIdUlid &&
			!this.addressFormGroup.controls.province_uuid.value
		) {
			this.setZipCodeDistrictAndProvinceValues(selectedAddress);
		} else {
			this.setPostalCode(selectedAddress);
		}
	}

	setZipCodeDistrictAndProvinceValues(selectedAddress: IAddressEntity, toggleEditPostalCodeFlag = true) {
	  this.addressFormGroup.controls.postal_code_uuid.patchValue(selectedAddress?.idUlid);
		this.addressFormGroup.controls.postal_code.patchValue(selectedAddress?.zipcode);
		this.setDistrictAndProvinceValues(selectedAddress);
		this.toggleEditFlag();
		if (toggleEditPostalCodeFlag) {
			this.postalCodeEditFlag = !this.postalCodeEditFlag;
		}
	}

	setDistrictAndProvinceValues(selectedAddress: IAddressEntity) {
		this.addressFormGroup.controls.province_uuid.patchValue(selectedAddress?.provinceIdUlid);
		this.addressFormGroup.controls.province.patchValue(selectedAddress?.province?.title);
		this.addressFormGroup.controls.district_uuid.patchValue(selectedAddress?.districtIdUlid);
		this.addressFormGroup.controls.district_uuid.patchValue(selectedAddress?.district?.title);
	}

	toggleEditFlag() {
		this.editFlag = !this.editFlag;
	}

	subDistrictsForPostalCode = (pageConfig: ICommonFilters, search: string) => {
		const postalCode: any =
			this.addressFormGroup.controls.postal_code.value || this.addressFormGroup.controls.postal_code_uuid.value;
		const postalCodeId = this.addressFormGroup.controls.postal_code_uuid.value;
		pageConfig.q.filters = {
			...pageConfig.q.filters,
			countryIdUlid: this.addressFormGroup.controls.country_uuid.value as string
		};
		pageConfig.q.selectedIdOnTop = postalCode ? [postalCode] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, zipcode: postalCodeId };
		if (!postalCode) {
			return EMPTY;
		}
		return this.autocompleteService.getSubDistrictForPostalCode(pageConfig).pipe(
			tap(response => {
				if (postalCodeId && response?.length) {
					// this.addressFormGroup.controls.postal_code_uuid.patchValue(postalCodeId);
				}
			}),
			map(response => {
				if (!response.length) {
					response.push({
						id: postalCodeId || null,
						value: this.addressFormGroup.controls.postal_code.value || null,
						data: null
					} as AutoCompleteOption<any>);

          this.addressFormGroup.controls.postal_code_uuid.setValue(postalCodeId);
          this.cdRef.markForCheck();
				}
				return response;
			})
		);
	};

	provinces = (pageConfig: ICommonFilters, search: string) => {
		const provinceId = this.addressFormGroup.controls.province_uuid.value;
		pageConfig.q.selectedIdOnTop = provinceId ? [provinceId] : [];
		const provinceSearch =
			this.currentNIDCardData && this.currentNIDCardData?.addresses.length && this.currentNIDCardData?.addresses[0]
				? this.currentNIDCardData?.addresses[0].provinceValue
				: search;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: provinceSearch };
		return this.autocompleteService
			.getProvinces(this.addressFormGroup.controls.country_uuid.value as string, pageConfig)
			.pipe(
				tap(response => {
					if (
						this.currentNIDCardData &&
						this.currentNIDCardData?.addresses.length &&
						this.currentNIDCardData?.addresses[0]
					) {
						const data = response.find(item => item.value === provinceSearch);
						if (data) {
							this.addressFormGroup.controls.province_uuid.patchValue(data.id);
						}
					}
				})
			);
	};

	private editPostalCodeFlag() {
		this.postalCodeEditFlag = !this.postalCodeEditFlag;
	}

	districts = (pageConfig: ICommonFilters, search: string) => {
		const districtId = this.addressFormGroup.controls.district_uuid.value;
		pageConfig.q.selectedIdOnTop = districtId ? [districtId] : [];
		const districtSearch =
			this.currentNIDCardData && this.currentNIDCardData?.addresses.length && this.currentNIDCardData?.addresses[0]
				? this.currentNIDCardData?.addresses[0].districtValue
				: search;
		pageConfig.q.searches = { ...pageConfig.q.searches, title: districtSearch };
		return this.autocompleteService
			.getDistrictsByProvinceId(this.addressFormGroup.controls.province_uuid.value as string, pageConfig)
			.pipe(
				tap(response => {
					if (
						this.currentNIDCardData &&
						this.currentNIDCardData?.addresses.length &&
						this.currentNIDCardData?.addresses[0]
					) {
						const data = response.find(item => item.value === districtSearch);
						if (data) {
							this.addressFormGroup.controls.district_uuid.patchValue(data.id);
						}
					}
				})
			);
	};

	subDistricts = (pageConfig: ICommonFilters, search: string) => {
		const subDistrictId = this.addressFormGroup.controls.sub_district_uuid.value;
		const provinceId = this.addressFormGroup.controls.province_uuid.value;
		const subDistrictSearch =
			this.currentNIDCardData && this.currentNIDCardData?.addresses[0]
				? this.currentNIDCardData?.addresses[0].subDistrictValue
				: search;
		pageConfig.q.selectedIdOnTop = subDistrictId ? [subDistrictId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: subDistrictSearch };
		const districtId = this.addressFormGroup.controls.district_uuid.value as string;
		if (districtId) {
			return this.autocompleteService.getSubDistrictsByDistrictId(districtId, pageConfig);
		}
		return !provinceId ? this.autocompleteService.getSubDistricts(pageConfig) : EMPTY;
	};

	resetControls(isResetPostalCodeControl: boolean = false) {
		this.addressFormGroup.controls.sub_district.patchValue(null);
		this.addressFormGroup.controls.sub_district_uuid.patchValue(null);
		this.addressFormGroup.controls.district_uuid.patchValue(null);
		this.addressFormGroup.controls.district.patchValue(null);
		this.addressFormGroup.controls.province.patchValue(null);
		this.addressFormGroup.controls.province_uuid.patchValue(null);
		if (isResetPostalCodeControl) {
			this.setPostalCode();
		}
	}
}
