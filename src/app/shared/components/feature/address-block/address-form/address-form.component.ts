import { EMPTY, of, switchMap, tap } from "rxjs";
import { mergeMap } from "rxjs/operators";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnInit,
	Output,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { COUNTRY_NAME } from "@shared/constants/hospital-information";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { AddressEntityEnum } from "@shared/enums/address-entity.enum";
import { AddressTypeEnum } from "@shared/enums/address-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import { isEmptyObj } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { AddressForm, AddressFormModel } from "@shared/models/forms/address.form";
import { IEntity } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAddressEntity } from "@shared/models/interfaces/http/IAddress";
import { AddressViewModel } from "@shared/models/view/address.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-address-form",
	templateUrl: "./address-form.component.html",
	styleUrls: ["./address-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AddressFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() showAddMoreOption = false;
	@Input() showAddressType = true;
	@Input() addressData?: AddressViewModel;
	@Input() entityName: string | undefined = "";
	@Input() savedAddresses?: AddressViewModel[] = [];
	@Input() addressEntity: AddressEntityEnum;
	@Input() isEditMode: boolean;
	@Input() isPopupView = false;
	@Input() showContactFrom: boolean = false;
	@Input() setFirstValueDefault = false;
	@Input() isSetDefaultValue = false;
	@Input() showPrimaryOption = false;
	@Input() addressId = "";
	@Input() isCardRead: boolean = false;

	@Output() addressUpdatedLocally = new EventEmitter<AddressViewModel[]>();

	@ViewChild("selectProvince") selectProvince: SelectComponent;
	@ViewChild("selectDistrict") selectDistrict: SelectComponent;
	@ViewChild("selectSubDistrict") selectSubDistrict: SelectComponent;
	@ViewChild("selectPostalCode") selectPostalCode: SelectComponent;

	languageEnum = TranslationLanguageEnum;
	radioAddressTypes: Array<IRadio> = [];
	staffAddressType: Array<AutoCompleteOption<IMasterData | null>> = [];
	addressTypes: Array<IMasterData> = [];

	locallyAddedAddresses: Array<AddressFormModel> = [];
	deletedAddresses: Array<string> = [];
	addressFormGroup: FormGroup<AddressForm>;

	addressTypeEnum = AddressTypeEnum;
	addressEntityEnum = AddressEntityEnum;

	provinceResetFlag = false;
	districtResetFlag = false;
	subDistrictResetFlag = false;
	postalCodeResetFlag = false;

	editFlag = false;
	postalCodeEditFlag = false;
	editIndex: number;
	countriesList: Array<AutoCompleteOption<IEntity>> = [];

	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		address: AddressViewModel | AddressFormModel | null;
	}>();

	constructor(
		private fb: FormBuilder,
		private masterDataService: MasterDataService,
		private autocompleteService: AutocompleteService,
		private changeDetectorRef: ChangeDetectorRef,
		private formService: FormService,
		private nidCardService: NIDCardReaderService
	) {
		super();
	}

	get isPatientAddress(): boolean {
		return this.addressEntity === AddressEntityEnum.PATIENT;
	}

	get isStaffAddress(): boolean {
		return this.addressEntity === AddressEntityEnum.STAFF;
	}

	subDistricts = (pageConfig: ICommonFilters, search: string) => {
		const subDistrictId = this.addressFormGroup.controls.subDistrictId.value;
		const provinceId = this.addressFormGroup.controls.provinceId.value;
		pageConfig.q.selectedIdOnTop = subDistrictId ? [subDistrictId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		const districtId = this.addressFormGroup.controls.districtId.value as string;
		if (districtId) {
			return this.autocompleteService.getSubDistrictsByDistrictId(districtId, pageConfig);
		}
		return this.setFirstValueDefault && !provinceId ? this.autocompleteService.getSubDistricts(pageConfig) : EMPTY;
	};

	subDistrictsForPostalCode = (pageConfig: ICommonFilters, search: string) => {
		const postalCode = search || this.addressFormGroup.getRawValue().postalCodeValue;
		const subDistrictId = this.addressFormGroup.getRawValue().subDistrictId;
		if (!postalCode) {
			return EMPTY;
		}
		pageConfig.q.selectedIdOnTop = subDistrictId ? [subDistrictId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, zipcode: postalCode };
		return this.autocompleteService.getSubDistrictForPostalCode(pageConfig);
	};

	districts = (pageConfig: ICommonFilters, search: string) => {
		const provinceId = this.addressFormGroup.getRawValue().provinceId as string;
		const districtId = this.addressFormGroup.getRawValue().districtId;
		pageConfig.q.selectedIdOnTop = districtId ? [districtId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getDistrictsByProvinceId(provinceId, pageConfig);
	};

	provinces = (pageConfig: ICommonFilters, search: string) => {
		const provinceId = this.addressFormGroup.controls.provinceId.value;
		pageConfig.q.selectedIdOnTop = provinceId ? [provinceId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.autocompleteService.getProvinces(this.addressFormGroup.controls.countryId.value as string, pageConfig);
	};

	countries = () => {
		return this.autocompleteService.getCountries().pipe(
			tap(response => {
				this.countriesList = response;
				this.setDefaultCountry();
			})
		);
	};

	ngOnInit() {
		this.initializeForm();
		this.getAddressTypes();
		this.setAddressFromCard();
	}

	setAddressFromCard() {
		const NIDCardData = this.nidCardService.getCurrentCardData();
		if (!NIDCardData) {
			return;
		}

		const address = NIDCardData.addresses[0];

		this.addressFormGroup.patchValue({
			addressLine1: address?.addressLine1 || "",
			addressLine2: address?.addressLine2 || ""
		});

		const province = address.provinceValue.replace("จังหวัด", "").trim();
		const district = address.districtValue.replace("อำเภอ", "").replace("เขต", "").trim();
		const subDistrict = address.subDistrictValue.replace("ตำบล", "").replace("แขวง", "").trim();
		const getProvince = () => {
			const pageConfig: ICommonFilters = {
				page: 1,
				q: {
					selectedIdOnTop: [],
					filters: {},
					searches: {
						title: province
					},
					pageSize: 15
				}
			};
			return this.autocompleteService
				.getProvinces(this.addressFormGroup.getRawValue().countryId as string, pageConfig)
				.pipe(
					tap({
						next: response => {
							const data = response.find(item => item.thaiValue === province);
							if (data) {
								this.addressFormGroup.controls.provinceId.patchValue(data.id);
								this.selectProvince.reloadDataAPI();
							} else {
								console.log("province not found");
							}
						},
						error: err => console.error("Error in getProvinces", err)
					})
				);
		};

		const getDistrict = () => {
			const pageConfig: ICommonFilters = {
				page: 1,
				q: {
					selectedIdOnTop: [],
					filters: {},
					searches: {
						title: district
					},
					pageSize: 15
				}
			};
			return this.autocompleteService
				.getDistrictsByProvinceId(this.addressFormGroup.getRawValue().provinceId as string, pageConfig)
				.pipe(
					tap({
						next: response => {
							const data = response.find(item => String(item.thaiValue).includes(district));
							if (data) {
								this.addressFormGroup.controls.districtId.patchValue(data.id);
								this.selectDistrict.reloadDataAPI();
							} else {
								console.log("district not found");
							}
						},
						error: err => console.error("Error in getDistricts", err)
					})
				);
		};

		const getSubDistrict = () => {
			const pageConfig: ICommonFilters = {
				page: 1,
				q: {
					selectedIdOnTop: [],
					filters: {},
					searches: {
						title: subDistrict
					},
					pageSize: 15
				}
			};
			return this.masterDataService
				.getSubDistrictsByDistrictId(this.addressFormGroup.getRawValue().districtId as string, pageConfig)
				.pipe(
					tap({
						next: response => {
							const data = response.items.find(item => item.thaiTitle === subDistrict);
							if (data) {
								this.addressFormGroup.controls.subDistrictId.patchValue(data.idUlid);
								this.addressFormGroup.controls.postalCode.patchValue(data.idUlid);
								this.addressFormGroup.controls.postalCodeValue.patchValue(data.zipcode);
								this.selectSubDistrict.reloadDataAPI();
								this.selectPostalCode.reloadDataAPI();
							} else {
								console.log("subDistrict not found");
							}
						},
						error: err => console.error("Error in getSubDistricts", err)
					})
				);
		};

		this.countries()
			.pipe(
				mergeMap(() => getProvince()),
				mergeMap(() => getDistrict()),
				mergeMap(() => getSubDistrict())
			)
			.subscribe();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	onPostalCodeChange(postalCode: string) {
		this.addressFormGroup.controls.postalCodeValue.setValue(postalCode);
	}

	getAddressTypes() {
		this.staffAddressType = [
			{ id: "Registration", value: "Registration", data: null },
			{
				id: "Current",
				value: "Current",
				data: null
			}
		];
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ADDRESS_TYPES, [
				AddressTypeEnum.HEADQUARTER,
				AddressTypeEnum.BILLING,
				AddressTypeEnum.MAILING,
				AddressTypeEnum.OTHER
			])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.addressTypes = response.items;
					this.radioAddressTypes = response.items.map(type => getRadioButtonInfoFromMasterData(type));
					this.setDefaultAddressType();
				}
			});
	}

	initializeForm() {
		this.addressFormGroup = this.fb.group<AddressForm>(new AddressForm());
		if (!this.showAddMoreOption && this.addressData) {
			this.addressFormGroup.patchValue(AddressFormModel.mapFromViewModel(this.addressData));
			this.addressFormGroup.controls.isNew.setValue(false);
			this.toggleEditFlag();
			this.formService.setInitialFormValue(this.addressFormGroup.value);
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.addressFormGroup.markAllAsTouched();
		if (this.addressFormGroup.invalid) {
			return;
		}
		const formData = new AddressFormModel();
		Object.assign(formData, this.addressFormGroup.value as AddressFormModel);
		if (formData.isPrimaryAddress) {
			const index = this.locallyAddedAddresses.findIndex(item => item.isPrimaryAddress);
			if (index > -1 && index !== this.editIndex) this.locallyAddedAddresses[index].isPrimaryAddress = false;
		}
		if (isEditMode) {
			this.locallyAddedAddresses.splice(this.editIndex, 1, formData);
			this.editIndex = -1;
		} else {
			this.locallyAddedAddresses.push(formData);
		}
		this.addressUpdatedLocally.emit(this.locallyAddedAddresses.map(item => AddressViewModel.convertToViewModel(item)));
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.addressFormGroup.reset();
		this.setDefaultAddressType();
		this.setDefaultCountry();
		this.resetProvinceFlag();
		this.toggleEditFlag();
	}

	copyAddress(address: AddressViewModel | AddressFormModel) {
		const {
			addressType,
			addressTypeValue,
			otherAddressType,
			addressLine1,
			addressLine2,
			addressLine3,
			subDistrictId,
			subDistrictValue,
			subDistrictThaiValue,
			districtId,
			districtValue,
			districtThaiValue,
			provinceId,
			provinceValue,
			provinceThaiValue,
			countryId,
			countryValue,
			countryThaiValue,
			postalCodeValue
		} = address;
		this.addressFormGroup.patchValue({
			addressType,
			addressTypeValue,
			otherAddressType,
			addressLine1,
			addressLine2,
			addressLine3,
			subDistrictId,
			subDistrictValue,
			subDistrictThaiValue,
			districtId,
			districtValue,
			districtThaiValue,
			countryId,
			countryValue,
			countryThaiValue,
			provinceId,
			provinceValue,
			provinceThaiValue,
			postalCode: subDistrictId,
			postalCodeValue
		});

		this.toggleEditFlag();
		this.selectPostalCode?.reloadDataAPI();
		this.selectProvince?.reloadDataAPI();
		this.selectDistrict?.reloadDataAPI();
		this.selectSubDistrict?.reloadDataAPI();
	}

	onAddressTypeChange(addressType: number) {
		const selectedAddressType = this.addressTypes.find(address => address.idInt === addressType);
		if (selectedAddressType) {
			this.addressFormGroup.controls.addressTypeValue.patchValue(selectedAddressType.label);
			if (selectedAddressType?.label === AddressTypeEnum.OTHER) {
				this.addressFormGroup.controls.otherAddressType.setValidators([Validators.required]);
			} else {
				this.addressFormGroup.controls.otherAddressType.clearValidators();
			}
			this.addressFormGroup.controls.otherAddressType.updateValueAndValidity();
		}
	}

	editClickHandler(data: { index: number | null; address: AddressViewModel | AddressFormModel | null }) {
		this.editIndex = data.index as number;
		this.addressFormGroup.patchValue(data.address as AddressFormModel);

		console.log({ address: data.address });

		this.addressFormGroup.controls.isNew.setValue(false);
		this.onAddressTypeChange((data.address as AddressFormModel).addressType as number);

		if (this.addressFormGroup.value.isNew || this.addressFormGroup.value.id) {
			this.editPostalCodeFlag();
		}

		this.toggleEditFlag();
		this.selectProvince?.reloadDataAPI();
		this.selectDistrict?.reloadDataAPI();
		this.selectSubDistrict?.reloadDataAPI();

		console.log("data.address", data.address);
		if (data.address?.postalCode && data.address?.postalCodeValue) {
			const address: AutoCompleteOption<IEntity> = {
				// @ts-ignore
				data: {
					idUlid: data.address?.postalCode,
					zipcode: data.address?.postalCodeValue
				}
			};
			this.setPostalCodeValue(address);
		}
		this.changeDetectorRef.detectChanges();
	}

	deleteClickHandler(data: { index: number | null; address: AddressViewModel | AddressFormModel | null }) {
		if (this.locallyAddedAddresses[data.index as number].id) {
			this.deletedAddresses.push(this.locallyAddedAddresses[data.index as number].id as string);
			this.deleteClicked.emit(data);
		}
		this.locallyAddedAddresses.splice(data.index as number, 1);
		this.editIndex = -1;
		this.addressUpdatedLocally.emit(this.locallyAddedAddresses.map(item => AddressViewModel.convertToViewModel(item)));
		this.resetForm();
	}

	countryChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (!!data) {
			this.addressFormGroup.controls.countryValue.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
			this.addressFormGroup.controls.countryThaiValue.patchValue(
				(data as AutoCompleteOption<IEntity>)?.thaiValue as string
			);
			this.setPostalCode();
			this.resetProvinceFlag();
			return;
		}
		this.resetControls(true);
	}

	provinceChanged() {
		this.addressFormGroup.controls.districtId.reset();
		this.selectDistrict.resetState();
		this.addressFormGroup.controls.subDistrictId.reset();
		this.selectSubDistrict.resetState();
	}

	districtChanged() {
		this.addressFormGroup.controls.subDistrictId.reset();
		this.selectSubDistrict.resetState();
	}

	setPostalCodeValue(selectedAddress: AutoCompleteOption<IEntity>) {
		console.log("selectedAddress", selectedAddress);
		this.addressFormGroup.controls.postalCode.patchValue((selectedAddress?.data?.idUlid as string) || null);
		this.addressFormGroup.controls.postalCodeValue.patchValue((selectedAddress?.data?.zipcode as string) || null);

		console.log("\t\tthis.addressFormGroup", this.addressFormGroup.getRawValue());

		this.selectPostalCode.reloadDataAPI();
	}

	subDistrictChanged(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.addressFormGroup.controls.subDistrictValue.patchValue((data as AutoCompleteOption<IEntity>)?.value as string);
		this.addressFormGroup.controls.subDistrictThaiValue.patchValue(
			(data as AutoCompleteOption<IEntity>)?.thaiValue as string
		);
		if (this.setFirstValueDefault) {
			const selectedAddress = (data as any)?.data as IAddressEntity;
			if (
				selectedAddress?.provinceIdUlid &&
				selectedAddress?.districtIdUlid &&
				!this.addressFormGroup.controls.provinceId.value
			) {
				this.setZipCodeDistrictAndProvinceValues(selectedAddress);
			} else {
				this.setPostalCode(selectedAddress);
			}
		}
		this.changeDetectorRef.detectChanges();
	}

	private setPostalCode(selectedAddress?: IAddressEntity) {
		this.addressFormGroup.controls.postalCode.patchValue((selectedAddress?.idUlid as string) || null);
		this.addressFormGroup.controls.postalCodeValue.patchValue((selectedAddress?.zipcode as string) || null);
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
			this.addressFormGroup.controls.postalCode.reset();
			this.addressFormGroup.controls.postalCodeValue.reset();
		}
	}

	private resetProvinceFlag() {
		this.provinceResetFlag = !this.provinceResetFlag;
		this.resetDistrictFlag();
	}

	private setDefaultAddressType() {
		if (this.addressTypes?.length) {
			/* for staff address, we do not ask user to select address type (mailing / headquarter / billing) address
			 * we need to set "Other" as address type and value selected from "Address Type" dropdown (registration / current)
			 * will be set as the other address type label */
			if (this.isStaffAddress || this.isPatientAddress) {
				const otherType = this.addressTypes.find(type => type.label === AddressTypeEnum.OTHER);
				this.addressFormGroup.patchValue({ addressType: otherType?.idInt, addressTypeValue: otherType?.label });
				if (!isEmptyObj(this.addressData)) {
					this.addressFormGroup.controls.otherAddressType.patchValue(this.addressData?.otherAddressType as string);
				} else if (this.isPatientAddress) {
					this.addressFormGroup.controls.otherAddressType.patchValue("Current");
				}
			} else if ((!this.addressData || this.showAddMoreOption) && this.addressTypes?.length) {
				/* for company / clinic / hospital department address, we need to set the first address type as the default one */
				/*this.addressFormGroup.patchValue({
				 addressType: this.addressTypes[0].idInt,
				 addressTypeValue: this.addressTypes[0].label
				 });*/
			} else if (this.addressData) {
				this.onAddressTypeChange(this.addressData.addressTypeId);
			}
		}
	}

	addressFormValue: validatorFnType<FormGroup<AddressForm>> = () => {
		let formValue: Array<keyof FormGroup<AddressForm>["controls"]> = [
			"subDistrictId",
			"districtId",
			"addressLine2",
			"addressLine1",
			"postalCode",
			"provinceId",
			"countryId"
		];

		if (!this.isStaffAddress && !this.isPatientAddress) {
			formValue.push("addressType");
			formValue.push("otherAddressType");
		}

		return {
			group: this.addressFormGroup,
			fields: formValue
		};
	};

	onPostalCodeBlur() {
		if (!this.setFirstValueDefault) {
			return;
		}
		const postalCode = this.addressFormGroup.controls.postalCode.value;
		const countryIdUlid = this.addressFormGroup.controls.countryId.value;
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
							this.addressFormGroup.controls.provinceId.patchValue(selectedProvinceId);
							this.addressFormGroup.controls.provinceValue.patchValue(subDistrictsList[0].data?.province?.title);
							this.addressFormGroup.controls.provinceThaiValue.patchValue(
								subDistrictsList[0].data?.province?.thaiTitle
							);
							this.addressFormGroup.controls.subDistrictId.patchValue(subDistrictsList[0]?.data.idUlid);
							this.addressFormGroup.controls.subDistrictValue.patchValue(subDistrictsList[0].data.title);
							this.addressFormGroup.controls.subDistrictThaiValue.patchValue(subDistrictsList[0].data.thaiTitle);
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
							this.addressFormGroup.controls.districtId.patchValue(districtsList[0].data.idUlid);
							this.addressFormGroup.controls.districtValue.patchValue(districtsList[0].data.title);
							this.addressFormGroup.controls.districtThaiValue.patchValue(districtsList[0].data.thaiTitle);
							this.toggleEditFlag();
						}
					}
				});
		}
	}

	toggleEditFlag() {
		this.editFlag = !this.editFlag;
	}

	resetControls(isResetPostalCodeControl: boolean = false) {
		this.addressFormGroup.controls.subDistrictId.patchValue(null);
		this.addressFormGroup.controls.subDistrictThaiValue.patchValue(null);
		this.addressFormGroup.controls.subDistrictValue.patchValue(null);
		this.addressFormGroup.controls.districtId.patchValue(null);
		this.addressFormGroup.controls.districtThaiValue.patchValue(null);
		this.addressFormGroup.controls.districtValue.patchValue(null);
		this.addressFormGroup.controls.provinceId.patchValue(null);
		this.addressFormGroup.controls.provinceValue.patchValue(null);
		this.addressFormGroup.controls.provinceThaiValue.patchValue(null);
		if (isResetPostalCodeControl) {
			this.setPostalCode();
		}
	}

	onPostalCodeSelected(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (this.addressFormGroup.value?.isNew) {
			this.resetControls();
		}
		if (data) {
			const selectedAddress = (data as any)?.data as IAddressEntity;
			if (!this.addressFormGroup.controls.countryId.value) {
				this.setDefaultCountry();
			}
			if (
				selectedAddress?.provinceIdUlid &&
				selectedAddress?.districtIdUlid &&
				(!this.addressFormGroup.controls.provinceId.value ||
					selectedAddress.zipcode !== this.addressFormGroup.controls.postalCodeValue.value)
			) {
				this.setZipCodeDistrictAndProvinceValues(selectedAddress, false);
			}
			if (selectedAddress?.idUlid) {
				this.addressFormGroup.patchValue({
					subDistrictId: selectedAddress?.idUlid,
					subDistrictValue: selectedAddress?.title,
					subDistrictThaiValue: selectedAddress?.thaiTitle,
					districtId: selectedAddress?.districtIdUlid,
					districtValue: selectedAddress?.district?.title,
					districtThaiValue: selectedAddress?.district?.thaiTitle,
					provinceId: selectedAddress?.provinceIdUlid,
					provinceValue: selectedAddress?.province?.title,
					provinceThaiValue: selectedAddress?.province?.thaiTitle
				});
				// this.toggleEditFlag();
				this.selectProvince?.reloadDataAPI();
				this.selectDistrict?.reloadDataAPI();
				this.selectSubDistrict?.reloadDataAPI();
			}
		} else if (this.addressFormGroup.value?.isNew) {
			this.resetPostalCodeFlag(true);
		}
	}

	setZipCodeDistrictAndProvinceValues(selectedAddress: IAddressEntity, toggleEditPostalCodeFlag = true) {
		this.addressFormGroup.controls.postalCode.patchValue(selectedAddress?.idUlid);
		this.addressFormGroup.controls.postalCodeValue.patchValue(selectedAddress?.zipcode);
		this.setDistrictAndProvinceValues(selectedAddress);
		this.toggleEditFlag();
		if (toggleEditPostalCodeFlag) {
			this.postalCodeEditFlag = !this.postalCodeEditFlag;
		}
	}

	setDistrictAndProvinceValues(selectedAddress: IAddressEntity) {
		this.addressFormGroup.controls.provinceId.patchValue(selectedAddress?.provinceIdUlid);
		this.addressFormGroup.controls.provinceValue.patchValue(selectedAddress?.province?.title);
		this.addressFormGroup.controls.provinceThaiValue.patchValue(selectedAddress?.province?.thaiTitle);
		this.addressFormGroup.controls.districtId.patchValue(selectedAddress?.districtIdUlid);
		this.addressFormGroup.controls.districtValue.patchValue(selectedAddress?.district?.title);
		this.addressFormGroup.controls.districtThaiValue.patchValue(selectedAddress?.district?.thaiTitle);
	}

	setDefaultCountry() {
		const defaultCountry = this.countriesList.find(country => country.value === COUNTRY_NAME);
		if (defaultCountry) {
			this.addressFormGroup.controls.countryId.patchValue(defaultCountry.id);
			this.addressFormGroup.controls.countryValue.patchValue(defaultCountry.value as string);
			this.addressFormGroup.controls.countryThaiValue.patchValue(defaultCountry.thaiValue as string);
		}
	}
}
