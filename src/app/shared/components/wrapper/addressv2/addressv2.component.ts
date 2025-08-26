import { EMPTY, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, Input, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { COUNTRY_NAME } from "@shared/constants/hospital-information";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { AddressV2Form, AddressV2FormModel } from "@shared/models/forms/addressv2.form";
import { IEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IAddressEntity } from "@shared/models/interfaces/http/IAddress";
import { AddressV2ViewModal } from "@shared/models/view/addressV2.view";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-address-v2",
	templateUrl: "./addressv2.component.html",
	styleUrls: ["./addressv2.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [CommonModule, MatTooltipModule, InputTextComponent, SelectComponent, TranslocoModule, BlockInfoComponent]
})
export class Addressv2Component extends BaseComponent {
	@Input({ required: true }) addressFormGroup: FormGroup<AddressV2Form>;
	@Input({ required: true }) tittle: string;

	@Input() addressData?: AddressV2ViewModal;
	@Input() showContactFrom: boolean = false;
	@Input() setFirstValueDefault = false;
	@Input() isSetDefaultValue = false;

	@ViewChild("selectProvince") selectProvince: SelectComponent;
	@ViewChild("selectDistrict") selectDistrict: SelectComponent;
	@ViewChild("selectSubDistrict") selectSubDistrict: SelectComponent;
	@ViewChild("selectPostalCode") selectPostalCode: SelectComponent;

	countriesList: Array<AutoCompleteOption<IEntity>> = [];
	currentNIDCardData: CardReaderDecodedDataViewModel | null;
	provinceResetFlag = false;
	postalCodeEditFlag = false;
	districtResetFlag = false;
	subDistrictResetFlag = false;
	postalCodeResetFlag = false;
	editFlag = false;
	languageEnum = TranslationLanguageEnum;
	@Input() hideContactForm?: boolean = false;

	constructor(private autocompleteService: AutocompleteService, private cdRef: ChangeDetectorRef) {
		super();
	}

	public subDistricts = (pageConfig: ICommonFilters, search: string) => {
		const subDistrictId = this.addressFormGroup.controls.sub_district_uuid.value;
		const provinceId = this.addressFormGroup.controls.province_uuid.value;
		pageConfig.q.selectedIdOnTop = subDistrictId ? [subDistrictId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		const districtId = this.addressFormGroup.controls.district_uuid.value as string;
		if (districtId) {
			return this.autocompleteService.getSubDistrictsByDistrictId(districtId, pageConfig);
		}
		return this.setFirstValueDefault && !provinceId ? this.autocompleteService.getSubDistricts(pageConfig) : EMPTY;
	};

	public subDistrictsForPostalCode = (pageConfig: ICommonFilters, search: string) => {
		const postalCode = search || this.addressFormGroup.controls.postal_code.value;
		pageConfig.q.selectedIdOnTop = postalCode ? [postalCode] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, zipcode: postalCode };
		if (!postalCode) {
			return EMPTY;
		}
		return this.autocompleteService.getSubDistrictForPostalCode(pageConfig);
	};

	public districts = (pageConfig: ICommonFilters, search: string) => {
		const provinceId = this.addressFormGroup.getRawValue().province_uuid as string;
		const districtId = this.addressFormGroup.getRawValue().district_uuid;
		pageConfig.q.selectedIdOnTop = districtId ? [districtId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getDistrictsByProvinceId(provinceId, pageConfig);
	};

	public provinces = (pageConfig: ICommonFilters, search: string) => {
		const provinceId = this.addressFormGroup.controls.province_uuid.value;
		pageConfig.q.selectedIdOnTop = provinceId ? [provinceId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getProvinces(
			this.addressFormGroup.controls.country_uuid.value as string,
			pageConfig
		);
	};

	public countries = () => {
		return this.autocompleteService.getCountries().pipe(
			tap(response => {
				this.countriesList = response;
			})
		);
	};

	ngOnInit() {
		this.initializeForm();
	}

	ngAfterViewInit() {
		this.cdRef.detectChanges();
	}

	public initializeForm() {
		if (this.addressData) {
			this.addressFormGroup.patchValue(AddressV2FormModel.mapFromViewModel(this.addressData));
			this.toggleEditFlag();
		}
	}

	public onCountryChanged(data: any) {
		if (!!data) {
			this.addressFormGroup.controls.country.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
			this.setPostalCode(data.data);
			this.resetProvinceFlag();
			return;
		}
		this.resetControls(true);
	}

	public districtChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.sub_district_uuid.reset();
		this.selectSubDistrict.resetState();
		this.addressFormGroup.controls.district.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
	}

	public provinceChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.district_uuid.reset();
		this.selectDistrict.resetState();
		this.addressFormGroup.controls.sub_district_uuid.reset();
		this.selectSubDistrict.resetState();
		this.addressFormGroup.controls.province.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
	}

	public subDistrictChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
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
		this.cdRef.detectChanges();
	}

	public setPostalCodeValue(selectedAddress: AutoCompleteOption<IEntity>) {
		this.addressFormGroup.controls.postal_code.patchValue((selectedAddress?.data?.idUlid as string) || null);
		this.addressFormGroup.controls.postal_code_uuid.patchValue((selectedAddress?.data?.zipcode as string) || null);
		this.selectPostalCode.reloadDataAPI();
	}

	public onPostalCodeSelected(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (data) {
			const selectedAddress = (data as any)?.data as IAddressEntity;
			if (!this.addressFormGroup.controls.country.value) {
				this.setDefaultCountry();
			}
			if (
				selectedAddress?.provinceIdUlid &&
				selectedAddress?.districtIdUlid &&
				(!this.addressFormGroup.controls.province_uuid.value ||
					selectedAddress.zipcode !== this.addressFormGroup.controls.postal_code.value)
			) {
				this.setZipCodeDistrictAndProvinceValues(selectedAddress, false);
			}
			if (selectedAddress?.idUlid) {
				this.addressFormGroup.patchValue({
					sub_district_uuid: selectedAddress?.idUlid,
					sub_district: selectedAddress?.title,
					district_uuid: selectedAddress?.districtIdUlid,
					district: selectedAddress?.district?.title,
					province_uuid: selectedAddress?.provinceIdUlid,
					province: selectedAddress?.province?.title
				});
				this.selectProvince?.reloadDataAPI();
				this.selectDistrict?.reloadDataAPI();
				this.selectSubDistrict?.reloadDataAPI();
			}
		}
	}

	private setPostalCode(selectedAddress?: any) {
		this.addressFormGroup.controls.postal_code.patchValue((selectedAddress?.zipcode as string) || null);
		this.addressFormGroup.controls.postal_code_uuid.patchValue((selectedAddress?.idUlid as string) || null);
		this.editPostalCodeFlag();
	}

	private editPostalCodeFlag() {
		this.postalCodeEditFlag = !this.postalCodeEditFlag;
	}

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

	private resetProvinceFlag() {
		this.provinceResetFlag = !this.provinceResetFlag;
		this.resetDistrictFlag();
	}

	public toggleEditFlag() {
		this.editFlag = !this.editFlag;
	}

	public setZipCodeDistrictAndProvinceValues(selectedAddress: IAddressEntity, toggleEditPostalCodeFlag = true) {
		this.addressFormGroup.controls.postal_code_uuid.patchValue(selectedAddress?.idUlid);
		this.addressFormGroup.controls.postal_code.patchValue(selectedAddress?.zipcode);
		this.setDistrictAndProvinceValues(selectedAddress);
		this.toggleEditFlag();
		if (toggleEditPostalCodeFlag) {
			this.postalCodeEditFlag = !this.postalCodeEditFlag;
		}
	}

	public setDistrictAndProvinceValues(selectedAddress: IAddressEntity) {
		this.addressFormGroup.controls.province_uuid.patchValue(selectedAddress?.provinceIdUlid);
		this.addressFormGroup.controls.province.patchValue(selectedAddress?.province?.title);
		this.addressFormGroup.controls.district_uuid.patchValue(selectedAddress?.districtIdUlid);
		this.addressFormGroup.controls.district_uuid.patchValue(selectedAddress?.district?.title);
	}

	private setDefaultCountry() {
		const defaultCountry = this.countriesList.find(country => country.value === COUNTRY_NAME);
		if (defaultCountry) {
			this.addressFormGroup.controls.country_uuid.patchValue(defaultCountry.id);
			this.addressFormGroup.controls.country.patchValue(defaultCountry.value as string);
		}
	}

	public resetControls(isResetPostalCodeControl: boolean = false) {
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
