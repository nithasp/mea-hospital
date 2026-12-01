import { finalize } from "rxjs/operators";

import { ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { formatDate } from "@shared/functions/date.functions";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { validatorFnType } from "@shared/models/computed-types/types";
import {
	EquipmentDetailsForm,
	EquipmentDetailsFormModel,
	MaintenanceDetailsForm,
	MaintenanceDetailsFormModel,
	MAWarrantyForm,
	WarrantyDetailsFormModel
} from "@shared/models/forms/equipment.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IEquipment } from "@shared/models/interfaces/http/IEquipment";
import { EquipmentPayload } from "@shared/models/payload/equipment.payload";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-equipment-form",
	templateUrl: "./equipment-form.component.html",
	styleUrls: ["./equipment-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class EquipmentFormComponent extends BaseComponent implements OnInit {
	@Input() equipmentIdUlid: string | null;
	@Input() isEditMode: boolean = false;
	@Input() facilityResourceType: number;

	isLoading: boolean;
	currencySymbol = CURRENCY_SYMBOL;

	isServiceImageReset: boolean = false;
	isServiceImageEdit: boolean = false;

	/* Equipment Details	*/
	equipmentFormGroup: FormGroup<EquipmentDetailsForm>;
	types = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.EQUIPMENT_TYPES, pageConfig);
	};
	equipmentStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.EQUIPMENT_STATUS, pageConfig);
	};

	/* Maintenance Details	*/
	maintenanceFormGroup: FormGroup<MaintenanceDetailsForm>;
	calibrationRadioConfig: Array<IRadio> = [
		{ value: true, label: this.translocoService.translate("Yes", {}, "facilityResource") },
		{ value: false, label: this.translocoService.translate("No", {}, "facilityResource") }
	];
	serviceStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.SERVICE_STATUS, pageConfig);
	};
	locallyAddedMaintenanceDetails: MaintenanceDetailsFormModel[] = [];
	initialMaintenanceDetails: MaintenanceDetailsFormModel[] = [];
	deletedMaintenanceDetails: string[] = [];
	editIndex: number;
	duplicateEquipments: AutoCompleteOption<IEquipment>[] = [];
	organizationId: string;

	/* Maintenance Activity / Warranty Details	*/
	maWarrantyFormGroup: FormGroup<MAWarrantyForm>;
	uploadDocumentEnum = UploadDocumentEnum;
	isEquipmentNameExist = false;
	isDesc: boolean = true;
	maStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.WARRANTY_STATUS, pageConfig);
	};

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private route: ActivatedRoute,
		private companyWrapperService: CompanyWrapperService,
		private equipmentWrapperService: EquipmentWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private autocompleteService: AutocompleteService,
		private formService: FormService,
		private matDialog: MatDialog,
		private changeDetectorRef: ChangeDetectorRef
	) {
		super();
	}

	ngOnInit(): void {
		this.initializeForm();
		this.getCompanyDetails();
		if (this.equipmentIdUlid) {
			this.loadAndPatch();
		}
		this.handleFormValueChange();
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					this.organizationId = response?.idUlid;
				}
			});
	}

	initializeForm() {
		this.equipmentFormGroup = this.fb.group<EquipmentDetailsForm>(new EquipmentDetailsForm());
		this.maintenanceFormGroup = this.fb.group<MaintenanceDetailsForm>(new MaintenanceDetailsForm());
		this.maWarrantyFormGroup = this.fb.group<MAWarrantyForm>(new MAWarrantyForm());
	}

	onServiceStatusChange($event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const serviceStatus = $event as AutoCompleteOption<any>;
		this.maintenanceFormGroup.controls.serviceStatusLabel.patchValue(serviceStatus.value as string);
	}

	loadAndPatch() {
		this.isLoading = true;
		this.equipmentWrapperService
			.getEquipment(this.equipmentIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const equipmentDetailsFormModel = EquipmentDetailsFormModel.mapFromViewModel(response);
					this.initialMaintenanceDetails = response.maintenanceDetails.map(value =>
						MaintenanceDetailsFormModel.mapFromViewModel(value)
					);
					const warrantyDetailsFormModel = WarrantyDetailsFormModel.mapFromViewModel(response.warrantyDetails);
					// @ts-ignore
					this.equipmentFormGroup.patchValue(equipmentDetailsFormModel);
					this.locallyAddedMaintenanceDetails = JSON.parse(JSON.stringify(this.initialMaintenanceDetails));
					// @ts-ignore
					this.maWarrantyFormGroup.patchValue(warrantyDetailsFormModel);
					const initialFormValue = {
						...this.equipmentFormGroup.value,
						...this.initialMaintenanceDetails,
						...this.maWarrantyFormGroup.value
					};
					this.formService.setInitialFormValue(initialFormValue);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	addNewForm(isEditMode?: boolean) {
		this.maintenanceFormGroup.markAllAsTouched();
		if (this.maintenanceFormGroup.invalid) {
			return;
		}
		const formData = new MaintenanceDetailsFormModel();
		Object.assign(formData, this.maintenanceFormGroup.value as MaintenanceDetailsFormModel);
		formData.maintenanceDate = formatDate(formData.maintenanceDate);
		formData.serviceDocumentsView = formData.serviceDocuments
			? formData.serviceDocuments.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		if (isEditMode) {
			this.locallyAddedMaintenanceDetails.splice(this.editIndex, 1, formData);
		} else {
			this.locallyAddedMaintenanceDetails.push(formData);
		}
		this.resetForm();
		this.changeDetectorRef.detectChanges();
	}

	sortMaintainanceByDate() {
		this.isDesc = !this.isDesc;
		this.locallyAddedMaintenanceDetails.reverse();
	}

	resetForm() {
		this.editIndex = -1;
		this.maintenanceFormGroup.reset();
		this.maintenanceFormGroup.controls.addedServices.patchValue([]);
		this.maintenanceFormGroup.controls.serviceDocuments.patchValue([]);
		this.isServiceImageReset = !this.isServiceImageReset;
	}

	editMaintenanceDetail(maintenanceDetail: MaintenanceDetailsFormModel, i: number) {
		this.editIndex = i;
		this.maintenanceFormGroup.controls.addedServices.patchValue([]);
		this.maintenanceFormGroup.patchValue(maintenanceDetail);
		this.isServiceImageEdit = !this.isServiceImageEdit;
	}

	removeMaintenanceDetail(maintenanceDetail: MaintenanceDetailsFormModel, i: number) {
		if (maintenanceDetail.idUlid) {
			this.deletedMaintenanceDetails.push(maintenanceDetail.idUlid as string);
		}
		this.locallyAddedMaintenanceDetails.splice(i, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	openDeleteModal() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate(
						"Once deleted, the equipment will become inactive and will be detached from linked stations and room automatically. Are you sure you want to delete this equipment?",
						{},
						"shared"
					),
					title: this.translocoService.selectTranslate("Delete Equipment", {}, "shared"),
					deleteActionCallback: this.deleteEquipment,
					successMsg: this.translocoService.translate("Equipment detached successfully", {}, "facilityResource")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.navigateToListingWithPageState(this.router, [".."], { relativeTo: this.route });
					}
				}
			});
	}

	deleteEquipment = () => {
		return this.equipmentWrapperService.detachEquipment(this.equipmentIdUlid as string, {}, {} as EquipmentPayload);
	};

	serviceFileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.maintenanceFormGroup.controls.addedServices);
	}

	serviceFileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.maintenanceFormGroup.controls.deletedServices,
			this.maintenanceFormGroup.controls.serviceDocuments,
			this.maintenanceFormGroup.controls.addedServices
		);
	}

	fileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.maWarrantyFormGroup.controls.addedWarranty);
	}

	fileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.maWarrantyFormGroup.controls.deletedWarranty,
			this.maWarrantyFormGroup.controls.documents,
			this.maWarrantyFormGroup.controls.addedWarranty
		);
	}

	equipmentFormValue: validatorFnType<FormGroup<MaintenanceDetailsForm>> = () => {
		let formValue: Array<keyof FormGroup<MaintenanceDetailsForm>["controls"]> = [
			"maintenanceID",
			"maintenanceDate",
			"calibration",
			"serviceStatusId",
			"serviceNotes"
		];

		return {
			group: this.maintenanceFormGroup,
			fields: formValue
		};
	};

	onEquipmentNameBlur() {
		this.isEquipmentNameExist = false;
		this.duplicateEquipments = [];
		const filters: ICommonFilters = {
			q: {
				filters: {
					orgIdUlid: this.organizationId,
					facilityResourceType: this.facilityResourceType,
					title: this.equipmentFormGroup.value.equipmentName
				}
			}
		};
		this.equipmentWrapperService
			.getAllEquipmentForAutoComplete(filters)
			.pipe(this.pickUntil())
			.subscribe({
				next: response => {
					if (response.length) {
						this.isEquipmentNameExist = true;
					}

					this.duplicateEquipments = response;
				}
			});
	}

	handleFormValueChange() {
		this.equipmentFormGroup.controls.equipmentName.valueChanges.pipe(this.pickUntil()).subscribe({
			next: () => {
				this.isEquipmentNameExist = false;
			}
		});
	}
}
